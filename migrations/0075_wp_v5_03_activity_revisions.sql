BEGIN;

CREATE TABLE symphony.activity_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  activity_id UUID NOT NULL,
  revision_number INTEGER NOT NULL CHECK (revision_number > 1),
  quantity NUMERIC(18,3) NOT NULL CHECK (quantity > 0),
  unit TEXT NOT NULL CHECK (length(trim(unit)) > 0),
  evidence_ref TEXT NOT NULL CHECK (length(trim(evidence_ref)) > 0),
  change_reason TEXT NOT NULL CHECK (length(trim(change_reason)) > 0),
  recorded_by_actor_id UUID NOT NULL,
  assignment_id UUID NOT NULL,
  assignment_version INTEGER NOT NULL CHECK (assignment_version > 0),
  scope_version INTEGER NOT NULL CHECK (scope_version > 0),
  source_event_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  UNIQUE (tenant_id,activity_id,revision_number),
  FOREIGN KEY (activity_id,tenant_id) REFERENCES symphony.activities(id,tenant_id),
  FOREIGN KEY (recorded_by_actor_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  FOREIGN KEY (tenant_id,assignment_id,assignment_version)
    REFERENCES symphony.project_assignment_versions(tenant_id,assignment_id,assignment_version),
  FOREIGN KEY (source_event_id,tenant_id) REFERENCES symphony.domain_events(id,tenant_id)
);

ALTER TABLE symphony.activity_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.activity_revisions FORCE ROW LEVEL SECURITY;
CREATE POLICY activity_revisions_tenant_admission ON symphony.activity_revisions FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY activity_revisions_tenant_scope ON symphony.activity_revisions AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''))
  WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
GRANT SELECT,INSERT ON symphony.activity_revisions TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON symphony.activity_revisions FROM symphony_app,PUBLIC;

COMMIT;
