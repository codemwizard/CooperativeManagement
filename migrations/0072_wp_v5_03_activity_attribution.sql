BEGIN;

CREATE TABLE symphony.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  assignment_id UUID NOT NULL,
  assignment_version INTEGER NOT NULL CHECK (assignment_version > 0),
  scope_version INTEGER NOT NULL CHECK (scope_version > 0),
  activity_class TEXT NOT NULL CHECK (length(trim(activity_class)) > 0),
  record_type TEXT NOT NULL CHECK (length(trim(record_type)) > 0),
  agreement_basis TEXT NOT NULL CHECK (length(trim(agreement_basis)) > 0),
  occurred_at TIMESTAMPTZ NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  recorded_by_actor_id UUID NOT NULL,
  quantity NUMERIC(18,3) NOT NULL CHECK (quantity > 0),
  unit TEXT NOT NULL CHECK (length(trim(unit)) > 0),
  evidence_ref TEXT NOT NULL CHECK (length(trim(evidence_ref)) > 0),
  source_event_id UUID NOT NULL DEFAULT gen_random_uuid(),
  UNIQUE (tenant_id,source_event_id),
  UNIQUE (id,tenant_id),
  FOREIGN KEY (project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id),
  FOREIGN KEY (tenant_id,assignment_id,assignment_version)
    REFERENCES symphony.project_assignment_versions(tenant_id,assignment_id,assignment_version),
  FOREIGN KEY (recorded_by_actor_id,tenant_id) REFERENCES symphony.users(id,tenant_id)
);

CREATE TABLE symphony.activity_locations (
  tenant_id UUID NOT NULL,
  activity_id UUID NOT NULL,
  project_site_id UUID NOT NULL,
  site_area_id UUID NOT NULL,
  PRIMARY KEY (tenant_id,activity_id,project_site_id,site_area_id),
  FOREIGN KEY (activity_id,tenant_id) REFERENCES symphony.activities(id,tenant_id),
  FOREIGN KEY (tenant_id,project_site_id,site_area_id)
    REFERENCES symphony.project_site_areas(tenant_id,project_site_id,site_area_id)
);

ALTER TABLE symphony.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.activities FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.activity_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.activity_locations FORCE ROW LEVEL SECURITY;
CREATE POLICY activities_tenant_admission ON symphony.activities FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY activities_tenant_scope ON symphony.activities AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''))
  WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
CREATE POLICY activity_locations_tenant_admission ON symphony.activity_locations FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY activity_locations_tenant_scope ON symphony.activity_locations AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''))
  WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
GRANT SELECT,INSERT ON symphony.activities,symphony.activity_locations TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON symphony.activities,symphony.activity_locations FROM symphony_app,PUBLIC;

COMMIT;
