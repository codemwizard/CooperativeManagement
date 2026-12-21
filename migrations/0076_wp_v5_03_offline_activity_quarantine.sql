BEGIN;

CREATE TABLE symphony.offline_activity_commands (
  tenant_id UUID NOT NULL,
  command_id UUID NOT NULL,
  actor_user_id UUID NOT NULL,
  project_id UUID NOT NULL,
  original_payload JSONB NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome='quarantined'),
  denial_reason TEXT NOT NULL CHECK (denial_reason IN ('ASSIGNMENT_REVOKED','CURRENT_SCOPE_DENIES_COMMAND')),
  synced_at TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (tenant_id,command_id),
  FOREIGN KEY (actor_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  FOREIGN KEY (project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id)
);

ALTER TABLE symphony.offline_activity_commands ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.offline_activity_commands FORCE ROW LEVEL SECURITY;
CREATE POLICY offline_activity_commands_tenant_admission ON symphony.offline_activity_commands
  FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY offline_activity_commands_tenant_scope ON symphony.offline_activity_commands AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''))
  WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
GRANT SELECT,INSERT ON symphony.offline_activity_commands TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON symphony.offline_activity_commands FROM symphony_app,PUBLIC;
COMMENT ON TABLE symphony.offline_activity_commands IS
  'Immutable original offline activity submissions and their sync-time quarantine disposition.';

COMMIT;
