BEGIN;

CREATE TABLE symphony.evidence_object_registry (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  evidence_version_id UUID NOT NULL REFERENCES symphony.evidence_versions(id),
  storage_provider TEXT NOT NULL CHECK (length(trim(storage_provider)) BETWEEN 1 AND 100),
  object_key TEXT NOT NULL CHECK (length(trim(object_key)) BETWEEN 1 AND 1000),
  content_sha256 TEXT NOT NULL CHECK (content_sha256 ~ '^[0-9a-f]{64}$'),
  byte_length BIGINT NOT NULL CHECK (byte_length >= 0),
  registered_by UUID NOT NULL REFERENCES symphony.users(id),
  registered_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  UNIQUE (tenant_id, evidence_version_id),
  UNIQUE (storage_provider, object_key)
);

CREATE TABLE symphony.evidence_integrity_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  evidence_version_id UUID NOT NULL REFERENCES symphony.evidence_versions(id),
  object_registry_id UUID NOT NULL REFERENCES symphony.evidence_object_registry(id),
  checked_by UUID NOT NULL REFERENCES symphony.users(id),
  result TEXT NOT NULL CHECK (result IN ('passed', 'failed')),
  expected_sha256 TEXT NOT NULL CHECK (expected_sha256 ~ '^[0-9a-f]{64}$'),
  observed_sha256 TEXT NOT NULL CHECK (observed_sha256 ~ '^[0-9a-f]{64}$'),
  expected_byte_length BIGINT NOT NULL CHECK (expected_byte_length >= 0),
  observed_byte_length BIGINT NOT NULL CHECK (observed_byte_length >= 0),
  checked_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  CHECK ((result = 'passed') = (expected_sha256 = observed_sha256 AND expected_byte_length = observed_byte_length))
);

CREATE TABLE symphony.evidence_custody_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  evidence_version_id UUID NOT NULL REFERENCES symphony.evidence_versions(id),
  integrity_check_id UUID NOT NULL REFERENCES symphony.evidence_integrity_checks(id),
  event_kind TEXT NOT NULL CHECK (event_kind = 'integrity_checked'),
  result TEXT NOT NULL CHECK (result IN ('passed', 'failed')),
  actor_user_id UUID NOT NULL REFERENCES symphony.users(id),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
);

CREATE FUNCTION symphony.reject_wp504_custody_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'evidence custody and integrity records are append-only'; END $$;
CREATE TRIGGER evidence_object_registry_append_only BEFORE UPDATE OR DELETE ON symphony.evidence_object_registry FOR EACH ROW EXECUTE FUNCTION symphony.reject_wp504_custody_mutation();
CREATE TRIGGER evidence_integrity_checks_append_only BEFORE UPDATE OR DELETE ON symphony.evidence_integrity_checks FOR EACH ROW EXECUTE FUNCTION symphony.reject_wp504_custody_mutation();
CREATE TRIGGER evidence_custody_events_append_only BEFORE UPDATE OR DELETE ON symphony.evidence_custody_events FOR EACH ROW EXECUTE FUNCTION symphony.reject_wp504_custody_mutation();


DO $$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['evidence_object_registry','evidence_integrity_checks','evidence_custody_events'] LOOP
    EXECUTE format('ALTER TABLE symphony.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('ALTER TABLE symphony.%I FORCE ROW LEVEL SECURITY', table_name);
    EXECUTE format('CREATE POLICY %I ON symphony.%I AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) WITH CHECK (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))', table_name || '_tenant_scope', table_name);
    EXECUTE format('CREATE POLICY %I ON symphony.%I FOR ALL TO symphony_app USING (true) WITH CHECK (true)', table_name || '_app_admission', table_name);
  END LOOP;
END $$;

GRANT SELECT, INSERT ON symphony.evidence_object_registry, symphony.evidence_integrity_checks, symphony.evidence_custody_events TO symphony_app;
REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.evidence_object_registry, symphony.evidence_integrity_checks, symphony.evidence_custody_events FROM symphony_app, PUBLIC;

REVOKE ALL ON FUNCTION symphony.reject_wp504_custody_mutation() FROM PUBLIC, symphony_app;
COMMIT;
