BEGIN;
CREATE TABLE symphony.evidence_acquisition_chunks (
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  session_id UUID NOT NULL REFERENCES symphony.evidence_acquisition_sessions(id),
  chunk_number INTEGER NOT NULL CHECK (chunk_number BETWEEN 0 AND 999),
  chunk_sha256 TEXT NOT NULL CHECK (chunk_sha256 ~ '^[0-9a-f]{64}$'),
  chunk_bytes BYTEA NOT NULL CHECK (octet_length(chunk_bytes) BETWEEN 1 AND 1048576),
  received_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id,session_id,chunk_number)
);
CREATE TABLE symphony.evidence_acquisition_finalizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  session_id UUID NOT NULL REFERENCES symphony.evidence_acquisition_sessions(id),
  evidence_version_id UUID NOT NULL REFERENCES symphony.evidence_versions(id),
  object_registry_id UUID NOT NULL REFERENCES symphony.evidence_object_registry(id),
  finalized_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  UNIQUE (tenant_id,session_id),
  UNIQUE (tenant_id,evidence_version_id)
);
CREATE TABLE symphony.evidence_acquisition_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  session_id UUID NOT NULL REFERENCES symphony.evidence_acquisition_sessions(id), actor_user_id UUID NOT NULL REFERENCES symphony.users(id),
  event_kind TEXT NOT NULL CHECK (event_kind IN ('quarantined')), reason TEXT NOT NULL CHECK (length(trim(reason)) BETWEEN 1 AND 300),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
);
DO $$ DECLARE t TEXT; BEGIN
  FOREACH t IN ARRAY ARRAY['evidence_acquisition_chunks','evidence_acquisition_finalizations','evidence_acquisition_events'] LOOP
    EXECUTE format('ALTER TABLE symphony.%I ENABLE ROW LEVEL SECURITY',t);
    EXECUTE format('ALTER TABLE symphony.%I FORCE ROW LEVEL SECURITY',t);
    EXECUTE format('CREATE POLICY %I ON symphony.%I AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting(''app.tenant_id'',true),'''')) WITH CHECK (tenant_id::text=NULLIF(current_setting(''app.tenant_id'',true),''''))',t||'_tenant_scope',t);
    EXECUTE format('CREATE POLICY %I ON symphony.%I FOR ALL TO symphony_app USING(true) WITH CHECK(true)',t||'_app_admission',t);
  END LOOP;
END $$;
GRANT SELECT,INSERT ON symphony.evidence_acquisition_chunks,symphony.evidence_acquisition_finalizations,symphony.evidence_acquisition_events TO symphony_app;
COMMIT;
