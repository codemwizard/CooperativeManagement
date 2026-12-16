BEGIN;

CREATE TABLE symphony.bank_account_verification_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  actor_user_id UUID NOT NULL REFERENCES symphony.users(id),
  verification_evidence_ref TEXT NOT NULL CHECK (length(trim(verification_evidence_ref)) > 0),
  requested_recipient TEXT NOT NULL,
  requested_product TEXT NOT NULL,
  requested_purpose TEXT NOT NULL,
  match_status TEXT NOT NULL CHECK (match_status IN ('match','mismatch')),
  bureau_check_initiated BOOLEAN NOT NULL,
  consent_scope JSONB,
  assessed_at TIMESTAMPTZ NOT NULL,
  CONSTRAINT bank_assessment_id_tenant_key UNIQUE (id,tenant_id),
  CONSTRAINT bank_bureau_gate_ck CHECK (match_status='match' OR bureau_check_initiated=FALSE),
  CONSTRAINT bank_consent_scope_object_ck CHECK (consent_scope IS NULL OR jsonb_typeof(consent_scope)='object')
);

ALTER TABLE symphony.bank_account_verification_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.bank_account_verification_assessments FORCE ROW LEVEL SECURITY;
CREATE POLICY bank_account_verification_admission
  ON symphony.bank_account_verification_assessments FOR ALL TO symphony_app, CURRENT_USER USING (true) WITH CHECK (true);
CREATE POLICY bank_account_verification_tenant_scope
  ON symphony.bank_account_verification_assessments AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''))
  WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
GRANT SELECT,INSERT ON symphony.bank_account_verification_assessments TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON symphony.bank_account_verification_assessments FROM symphony_app,PUBLIC;

COMMIT;
