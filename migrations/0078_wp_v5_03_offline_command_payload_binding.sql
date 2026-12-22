BEGIN;

ALTER TABLE symphony.activities ADD COLUMN offline_command_payload JSONB;
ALTER TABLE symphony.activities ADD CONSTRAINT activities_offline_command_payload_ck CHECK
  (offline_command_id IS NOT NULL OR offline_command_payload IS NULL);

COMMIT;
