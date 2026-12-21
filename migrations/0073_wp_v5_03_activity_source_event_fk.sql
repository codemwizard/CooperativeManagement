BEGIN;
ALTER TABLE symphony.activities
  ADD CONSTRAINT activities_source_event_tenant_fk
  FOREIGN KEY (source_event_id,tenant_id) REFERENCES symphony.domain_events(id,tenant_id);
COMMIT;
