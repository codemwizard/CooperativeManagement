BEGIN;

CREATE TABLE symphony.evidence_acquisition_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  evidence_item_id UUID NOT NULL REFERENCES symphony.evidence_items(id),
  actor_user_id UUID NOT NULL REFERENCES symphony.users(id),
  idempotency_key TEXT NOT NULL CHECK (length(trim(idempotency_key)) BETWEEN 1 AND 200),
  evidence_type TEXT NOT NULL CHECK (length(trim(evidence_type)) BETWEEN 1 AND 120),
  claim_ref TEXT NOT NULL CHECK (length(trim(claim_ref)) BETWEEN 1 AND 300),
  source_channel TEXT NOT NULL CHECK (source_channel IN ('offline_capture','online_upload','assisted_capture')),
  capture_method TEXT NOT NULL CHECK (capture_method IN ('chunked_upload')),
  purpose TEXT NOT NULL CHECK (length(trim(purpose)) BETWEEN 1 AND 120),
  content_length BIGINT NOT NULL CHECK (content_length BETWEEN 0 AND 104857600),
  expected_sha256 TEXT NOT NULL CHECK (expected_sha256 ~ '^[0-9a-f]{64}$'),
  staging_reference TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','finalized','quarantined','rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  UNIQUE (tenant_id, evidence_item_id, actor_user_id, idempotency_key),
  FOREIGN KEY (actor_user_id, tenant_id) REFERENCES symphony.users(id, tenant_id)
);

CREATE FUNCTION symphony.guard_evidence_acquisition_session_tenant() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, symphony AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM symphony.evidence_items item
    JOIN symphony.organizations organization ON organization.id=item.organization_id
    WHERE item.id=NEW.evidence_item_id AND organization.tenant_id=NEW.tenant_id) THEN
    RAISE EXCEPTION 'evidence acquisition item is outside the active tenant' USING ERRCODE='42501';
  END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER evidence_acquisition_session_tenant_guard BEFORE INSERT ON symphony.evidence_acquisition_sessions
FOR EACH ROW EXECUTE FUNCTION symphony.guard_evidence_acquisition_session_tenant();

ALTER TABLE symphony.evidence_acquisition_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.evidence_acquisition_sessions FORCE ROW LEVEL SECURITY;
CREATE POLICY evidence_acquisition_sessions_tenant_scope ON symphony.evidence_acquisition_sessions AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''))
  WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
CREATE POLICY evidence_acquisition_sessions_app_admission ON symphony.evidence_acquisition_sessions FOR ALL TO symphony_app USING(true) WITH CHECK(true);
GRANT SELECT, INSERT ON symphony.evidence_acquisition_sessions TO symphony_app;
REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.evidence_acquisition_sessions FROM symphony_app, PUBLIC;
REVOKE ALL ON FUNCTION symphony.guard_evidence_acquisition_session_tenant() FROM PUBLIC,symphony_app;

COMMIT;
