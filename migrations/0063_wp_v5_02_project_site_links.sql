BEGIN;

CREATE TABLE symphony.project_sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  site_id UUID NOT NULL,
  land_use_authority_id UUID NOT NULL,
  site_use_role TEXT NOT NULL CHECK (site_use_role IN ('core','activity_hub','both')),
  linked_by_actor_id UUID NOT NULL,
  linked_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  UNIQUE (tenant_id,project_id,site_id),
  UNIQUE (id,tenant_id),
  FOREIGN KEY (project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id),
  FOREIGN KEY (site_id,tenant_id) REFERENCES symphony.sites(id,tenant_id),
  FOREIGN KEY (land_use_authority_id,tenant_id) REFERENCES symphony.land_use_authorities(id,tenant_id),
  FOREIGN KEY (linked_by_actor_id,tenant_id) REFERENCES symphony.users(id,tenant_id)
);

CREATE TABLE symphony.project_site_areas (
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_site_id UUID NOT NULL,
  site_area_id UUID NOT NULL,
  boundary_version INTEGER NOT NULL CHECK(boundary_version>0),
  linked_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  PRIMARY KEY (tenant_id,project_site_id,site_area_id),
  FOREIGN KEY (project_site_id,tenant_id) REFERENCES symphony.project_sites(id,tenant_id),
  FOREIGN KEY (site_area_id,tenant_id) REFERENCES symphony.site_areas(id,tenant_id),
  FOREIGN KEY (site_area_id,tenant_id,boundary_version) REFERENCES symphony.site_area_boundary_versions(site_area_id,tenant_id,version)
);

ALTER TABLE symphony.project_sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.project_sites FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.project_site_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.project_site_areas FORCE ROW LEVEL SECURITY;
CREATE POLICY project_sites_tenant_admission ON symphony.project_sites FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY project_sites_tenant_scope ON symphony.project_sites AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),'')) WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
CREATE POLICY project_site_areas_tenant_admission ON symphony.project_site_areas FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY project_site_areas_tenant_scope ON symphony.project_site_areas AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),'')) WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));

GRANT SELECT,INSERT ON symphony.project_sites,symphony.project_site_areas TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE ON symphony.project_sites,symphony.project_site_areas FROM symphony_app;
COMMIT;
