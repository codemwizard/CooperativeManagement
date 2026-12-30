BEGIN;
CREATE TABLE symphony.evidence_authority_evaluation_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  actor_user_id UUID NOT NULL,
  evidence_item_id UUID NOT NULL,
  evidence_version_id UUID NOT NULL,
  mandate_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (length(trim(action)) BETWEEN 1 AND 100),
  purpose TEXT NOT NULL CHECK (length(trim(purpose)) BETWEEN 1 AND 120),
  authorized BOOLEAN NOT NULL,
  decision_reason TEXT NOT NULL CHECK (decision_reason IN ('matched_active_mandate','no_matching_active_mandate')),
  evaluated_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  FOREIGN KEY (actor_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  CHECK (authorized = (decision_reason='matched_active_mandate'))
);
CREATE FUNCTION symphony.reject_evidence_authority_audit_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'evidence authority evaluation events are append-only'; END $$;
CREATE TRIGGER evidence_authority_evaluation_events_append_only BEFORE UPDATE OR DELETE ON symphony.evidence_authority_evaluation_events
FOR EACH ROW EXECUTE FUNCTION symphony.reject_evidence_authority_audit_mutation();
ALTER TABLE symphony.evidence_authority_evaluation_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.evidence_authority_evaluation_events FORCE ROW LEVEL SECURITY;
CREATE POLICY evidence_authority_evaluation_events_tenant_scope ON symphony.evidence_authority_evaluation_events AS RESTRICTIVE FOR ALL TO PUBLIC
USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''))
WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
CREATE POLICY evidence_authority_evaluation_events_app_admission ON symphony.evidence_authority_evaluation_events FOR ALL TO symphony_app USING(true) WITH CHECK(true);
GRANT SELECT,INSERT ON symphony.evidence_authority_evaluation_events TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON symphony.evidence_authority_evaluation_events FROM symphony_app,PUBLIC;
REVOKE ALL ON FUNCTION symphony.reject_evidence_authority_audit_mutation() FROM symphony_app,PUBLIC;
COMMIT;
