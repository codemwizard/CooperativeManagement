BEGIN;

-- Shared source events are recorded once per tenant. Allocation revisions are
-- append-only snapshots so every prior project split remains auditable.
CREATE UNIQUE INDEX domain_events_id_tenant_uq ON symphony.domain_events (id, tenant_id);

CREATE TABLE symphony.shared_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  source_event_id UUID NOT NULL,
  resource_id UUID NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL,
  basis_kind TEXT NOT NULL CHECK (basis_kind IN ('quantity','time','usage','percentage','direct','approved_custom')),
  unit TEXT NOT NULL CHECK (length(trim(unit)) > 0),
  source_total NUMERIC(24,8) NOT NULL CHECK (source_total >= 0),
  created_by_actor_id UUID NOT NULL REFERENCES symphony.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT wp503_shared_allocation_source_event_tenant_fk
    FOREIGN KEY (source_event_id, tenant_id) REFERENCES symphony.domain_events(id, tenant_id),
  CONSTRAINT wp503_shared_allocation_source_once_uq UNIQUE (tenant_id, source_event_id),
  CONSTRAINT wp503_shared_allocation_tenant_id_uq UNIQUE (tenant_id, id),
  CONSTRAINT wp503_shared_allocation_money_precision_ck
    CHECK (unit !~ '^[A-Z]{3}$' OR source_total = trunc(source_total, 2))
);

CREATE TABLE symphony.shared_allocation_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  allocation_id UUID NOT NULL,
  version INTEGER NOT NULL CHECK (version > 0),
  actor_user_id UUID NOT NULL REFERENCES symphony.users(id),
  change_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT wp503_shared_allocation_version_root_fk
    FOREIGN KEY (tenant_id, allocation_id) REFERENCES symphony.shared_allocations(tenant_id, id),
  CONSTRAINT wp503_shared_allocation_version_reason_ck
    CHECK ((version = 1 AND change_reason IS NULL) OR (version > 1 AND length(trim(change_reason)) > 0)),
  CONSTRAINT wp503_shared_allocation_version_uq UNIQUE (tenant_id, allocation_id, version),
  CONSTRAINT wp503_shared_allocation_version_id_tenant_uq UNIQUE (tenant_id, id),
  CONSTRAINT wp503_shared_allocation_version_snapshot_key UNIQUE (tenant_id, allocation_id, version, id)
);

CREATE TABLE symphony.shared_allocation_lines (
  tenant_id UUID NOT NULL,
  allocation_version_id UUID NOT NULL,
  allocation_id UUID NOT NULL,
  version INTEGER NOT NULL,
  project_id UUID NOT NULL,
  amount NUMERIC(24,8) NOT NULL CHECK (amount >= 0),
  unit TEXT NOT NULL CHECK (length(trim(unit)) > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  PRIMARY KEY (tenant_id, allocation_id, version, project_id),
  CONSTRAINT wp503_shared_allocation_line_version_fk
    FOREIGN KEY (tenant_id, allocation_id, version, allocation_version_id)
    REFERENCES symphony.shared_allocation_versions(tenant_id, allocation_id, version, id),
  CONSTRAINT wp503_shared_allocation_line_project_fk
    FOREIGN KEY (project_id, tenant_id) REFERENCES symphony.projects(id, tenant_id),
  CONSTRAINT wp503_shared_allocation_line_unit_ck
    CHECK (unit !~ '^[A-Z]{3}$' OR amount = trunc(amount, 2))
);
CREATE INDEX wp503_shared_allocation_lines_project_idx
  ON symphony.shared_allocation_lines (tenant_id, project_id, allocation_id, version);

DO $wp503_rls$
DECLARE table_name TEXT;
BEGIN
  ALTER TABLE symphony.shared_allocations ENABLE ROW LEVEL SECURITY;
  ALTER TABLE symphony.shared_allocations FORCE ROW LEVEL SECURITY;
  ALTER TABLE symphony.shared_allocation_versions ENABLE ROW LEVEL SECURITY;
  ALTER TABLE symphony.shared_allocation_versions FORCE ROW LEVEL SECURITY;
  ALTER TABLE symphony.shared_allocation_lines ENABLE ROW LEVEL SECURITY;
  ALTER TABLE symphony.shared_allocation_lines FORCE ROW LEVEL SECURITY;
  FOREACH table_name IN ARRAY ARRAY['shared_allocations','shared_allocation_versions','shared_allocation_lines'] LOOP
    EXECUTE format('CREATE POLICY %I_tenant_admission ON symphony.%I FOR ALL TO symphony_app, %I USING (true) WITH CHECK (true)', table_name, table_name, current_user);
    EXECUTE format('CREATE POLICY %I_tenant_scope ON symphony.%I AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) WITH CHECK (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))', table_name, table_name);
    EXECUTE format('GRANT SELECT, INSERT ON symphony.%I TO symphony_app', table_name);
    EXECUTE format('REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.%I FROM symphony_app, PUBLIC', table_name);
  END LOOP;
END
$wp503_rls$;

COMMIT;
