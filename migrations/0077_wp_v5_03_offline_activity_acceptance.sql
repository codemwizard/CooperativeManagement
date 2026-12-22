BEGIN;
ALTER TABLE symphony.activities ADD COLUMN offline_command_id UUID;
CREATE UNIQUE INDEX activities_tenant_offline_command_unique
  ON symphony.activities(tenant_id,offline_command_id) WHERE offline_command_id IS NOT NULL;
ALTER TABLE symphony.offline_activity_commands DROP CONSTRAINT offline_activity_commands_outcome_check;
ALTER TABLE symphony.offline_activity_commands ADD CONSTRAINT offline_activity_commands_outcome_check
  CHECK (outcome IN ('accepted','quarantined'));
ALTER TABLE symphony.offline_activity_commands ALTER COLUMN denial_reason DROP NOT NULL;
ALTER TABLE symphony.offline_activity_commands ADD COLUMN activity_id UUID;
ALTER TABLE symphony.offline_activity_commands ADD CONSTRAINT offline_activity_commands_activity_fk
  FOREIGN KEY (activity_id,tenant_id) REFERENCES symphony.activities(id,tenant_id);
ALTER TABLE symphony.offline_activity_commands ADD CONSTRAINT offline_activity_commands_outcome_activity_check
  CHECK ((outcome='accepted' AND activity_id IS NOT NULL AND denial_reason IS NULL) OR
         (outcome='quarantined' AND activity_id IS NULL AND denial_reason IS NOT NULL));
COMMIT;
