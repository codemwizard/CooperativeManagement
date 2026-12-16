BEGIN;
CREATE TABLE symphony.project_observation_authorizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  actor_user_id UUID NOT NULL REFERENCES symphony.users(id),
  recipient_tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  recipient_organization_id UUID NOT NULL,
  source_authorization_evidence_ref TEXT NOT NULL CHECK (length(trim(source_authorization_evidence_ref))>0),
  selected_fields JSONB NOT NULL CHECK (selected_fields='["ownershipClass"]'::jsonb),
  authorized_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT project_observation_auth_project_fk FOREIGN KEY (project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id)
);
CREATE INDEX project_observation_auth_lookup_idx ON symphony.project_observation_authorizations(tenant_id,project_id,authorized_at DESC);
ALTER TABLE symphony.project_observation_authorizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.project_observation_authorizations FORCE ROW LEVEL SECURITY;
CREATE POLICY project_observation_auth_tenant_access ON symphony.project_observation_authorizations
  FOR ALL TO symphony_app,CURRENT_USER USING (true) WITH CHECK (true);
CREATE POLICY project_observation_auth_tenant_scope ON symphony.project_observation_authorizations AS RESTRICTIVE
  FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''))
  WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
GRANT SELECT,INSERT ON symphony.project_observation_authorizations TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON symphony.project_observation_authorizations FROM symphony_app,PUBLIC;
COMMIT;
