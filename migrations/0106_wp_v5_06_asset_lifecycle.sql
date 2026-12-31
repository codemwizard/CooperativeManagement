BEGIN;

CREATE TABLE symphony.assets (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  asset_reference TEXT NOT NULL CHECK (length(trim(asset_reference)) BETWEEN 1 AND 200),
  asset_class TEXT NOT NULL CHECK (length(trim(asset_class)) BETWEEN 1 AND 100),
  legal_owner_reference TEXT NOT NULL CHECK (length(trim(legal_owner_reference)) BETWEEN 1 AND 200),
  custodian_reference TEXT NOT NULL CHECK (length(trim(custodian_reference)) BETWEEN 1 AND 200),
  project_reference TEXT NOT NULL CHECK (length(trim(project_reference)) BETWEEN 1 AND 200),
  location_reference TEXT NOT NULL CHECK (length(trim(location_reference)) BETWEEN 1 AND 200),
  registered_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  UNIQUE (tenant_id, asset_reference),
  UNIQUE (id, tenant_id)
);

CREATE TABLE symphony.asset_lifecycle_events (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  asset_id UUID NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('commissioned')),
  evidence_reference TEXT NOT NULL CHECK (length(trim(evidence_reference)) BETWEEN 1 AND 500),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (asset_id,tenant_id) REFERENCES symphony.assets(id,tenant_id),
  UNIQUE (id,tenant_id)
);

CREATE FUNCTION symphony.reject_asset_lifecycle_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'asset lifecycle records are append-only'; END $$;
CREATE TRIGGER asset_lifecycle_events_append_only BEFORE UPDATE OR DELETE ON symphony.asset_lifecycle_events
FOR EACH ROW EXECUTE FUNCTION symphony.reject_asset_lifecycle_mutation();

DO $wp06_rls$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['assets','asset_lifecycle_events'] LOOP
    EXECUTE format('ALTER TABLE symphony.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('ALTER TABLE symphony.%I FORCE ROW LEVEL SECURITY', table_name);
    EXECUTE format('CREATE POLICY %I ON symphony.%I FOR ALL TO symphony_app, %I USING (true) WITH CHECK (true)', table_name || '_tenant_admission', table_name, current_user);
    EXECUTE format('CREATE POLICY %I ON symphony.%I AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) WITH CHECK (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))', table_name || '_tenant_scope', table_name);
    EXECUTE format('GRANT SELECT, INSERT ON symphony.%I TO symphony_app', table_name);
    EXECUTE format('REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.%I FROM symphony_app, PUBLIC', table_name);
  END LOOP;
END
$wp06_rls$;

COMMIT;
