-- Bounded D-02 takeover authority extension approved for WP1.7/WP2.3.
-- A cooperative Chair/Vice may assign a named member to handle reconciliation
-- inbox cases. Acting officers qualify only through the existing trusted,
-- source-backed acting appointment resolver.
CREATE UNIQUE INDEX IF NOT EXISTS domain_events_id_tenant_key
  ON symphony.domain_events (id, tenant_id);

CREATE TABLE symphony.reconciliation_takeover_assignments (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES symphony.tenants(id),
  organization_id uuid NOT NULL,
  user_id uuid NOT NULL,
  granted_by_user_id uuid NOT NULL,
  source_ref text NOT NULL CHECK (length(btrim(source_ref)) BETWEEN 1 AND 256),
  active_from timestamptz NOT NULL,
  active_to timestamptz NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  revoked_at timestamptz,
  source_event_id uuid,
  revoked_event_id uuid,
  CHECK (active_from < active_to),
  CHECK (revoked_at IS NULL OR revoked_at >= granted_at),
  FOREIGN KEY (organization_id, tenant_id) REFERENCES symphony.organizations(id, tenant_id),
  FOREIGN KEY (user_id, tenant_id) REFERENCES symphony.users(id, tenant_id),
  FOREIGN KEY (granted_by_user_id, tenant_id) REFERENCES symphony.users(id, tenant_id),
  FOREIGN KEY (source_event_id, tenant_id) REFERENCES symphony.domain_events(id, tenant_id),
  FOREIGN KEY (revoked_event_id, tenant_id) REFERENCES symphony.domain_events(id, tenant_id),
  UNIQUE (id, organization_id, tenant_id)
);
CREATE INDEX reconciliation_takeover_active_lookup
  ON symphony.reconciliation_takeover_assignments (tenant_id, organization_id, user_id, active_from, active_to)
  WHERE revoked_at IS NULL;
CREATE UNIQUE INDEX reconciliation_takeover_active_semantic_key
  ON symphony.reconciliation_takeover_assignments
    (tenant_id, organization_id, user_id, active_from, active_to, source_ref)
  WHERE revoked_at IS NULL;

ALTER TABLE symphony.reconciliation_takeover_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.reconciliation_takeover_assignments FORCE ROW LEVEL SECURITY;
DO $$ BEGIN
  EXECUTE format('CREATE POLICY reconciliation_takeover_assignments_tenant_admission ON symphony.reconciliation_takeover_assignments FOR ALL TO symphony_app, %I USING (true) WITH CHECK (true)', current_user);
END $$;
CREATE POLICY reconciliation_takeover_assignments_tenant_scope
  ON symphony.reconciliation_takeover_assignments AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));

REVOKE ALL ON symphony.reconciliation_takeover_assignments FROM PUBLIC;
GRANT SELECT ON symphony.reconciliation_takeover_assignments TO symphony_app;
GRANT INSERT (id, tenant_id, organization_id, user_id, granted_by_user_id, source_ref, active_from, active_to, source_event_id)
  ON symphony.reconciliation_takeover_assignments TO symphony_app;
GRANT UPDATE (source_event_id, revoked_at, revoked_event_id)
  ON symphony.reconciliation_takeover_assignments TO symphony_app;
COMMENT ON TABLE symphony.reconciliation_takeover_assignments IS
  'D-02 cooperative-scoped reconciliation takeover grants; grants are immutable and revocation is retained as an audit fact.';

ALTER TABLE symphony.reconciliation_inbox
  ADD CONSTRAINT reconciliation_inbox_id_tenant_key UNIQUE (reconciliation_id, tenant_id);

CREATE TABLE symphony.reconciliation_inbox_access_audit (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES symphony.tenants(id),
  reconciliation_id uuid NOT NULL,
  actor_user_id uuid NOT NULL,
  organization_id uuid NOT NULL,
  access_basis text NOT NULL CHECK (access_basis IN ('original_actor_current_authority', 'reconciliation_takeover')),
  accessed_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (reconciliation_id, tenant_id) REFERENCES symphony.reconciliation_inbox(reconciliation_id, tenant_id),
  FOREIGN KEY (actor_user_id, tenant_id) REFERENCES symphony.users(id, tenant_id),
  FOREIGN KEY (organization_id, tenant_id) REFERENCES symphony.organizations(id, tenant_id)
);
ALTER TABLE symphony.reconciliation_inbox_access_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.reconciliation_inbox_access_audit FORCE ROW LEVEL SECURITY;
DO $$ BEGIN
  EXECUTE format('CREATE POLICY reconciliation_inbox_access_audit_tenant_admission ON symphony.reconciliation_inbox_access_audit FOR ALL TO symphony_app, %I USING (true) WITH CHECK (true)', current_user);
END $$;
CREATE POLICY reconciliation_inbox_access_audit_tenant_scope
  ON symphony.reconciliation_inbox_access_audit AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));
REVOKE ALL ON symphony.reconciliation_inbox_access_audit FROM PUBLIC;
GRANT INSERT ON symphony.reconciliation_inbox_access_audit TO symphony_app;
COMMENT ON TABLE symphony.reconciliation_inbox_access_audit IS
  'Append-only audit of authorized reconciliation inbox reads; no command payload or secret is copied into the audit.';



