BEGIN;

CREATE TABLE symphony.project_access_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  actor_user_id UUID NOT NULL REFERENCES symphony.users(id),
  action TEXT NOT NULL CHECK (action IN ('assignment.create', 'assignment.scope.modify', 'assignment.end', 'project.administer')),
  outcome TEXT NOT NULL CHECK (outcome = 'denied'),
  reason_code TEXT NOT NULL CHECK (length(trim(reason_code)) > 0),
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT project_access_audit_project_tenant_fk FOREIGN KEY (project_id, tenant_id)
    REFERENCES symphony.projects(id, tenant_id)
);
CREATE INDEX project_access_audit_lookup_idx
  ON symphony.project_access_audit (tenant_id, project_id, occurred_at DESC);

ALTER TABLE symphony.project_access_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.project_access_audit FORCE ROW LEVEL SECURITY;
CREATE POLICY project_access_audit_tenant_admission
  ON symphony.project_access_audit FOR ALL TO symphony_app, CURRENT_USER USING (true) WITH CHECK (true);
CREATE POLICY project_access_audit_tenant_scope
  ON symphony.project_access_audit AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));
GRANT SELECT, INSERT ON symphony.project_access_audit TO symphony_app;
REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.project_access_audit FROM symphony_app, PUBLIC;

COMMIT;
