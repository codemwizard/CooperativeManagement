BEGIN;

CREATE UNIQUE INDEX users_id_tenant_key ON symphony.users(id,tenant_id);

CREATE TABLE symphony.sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  creator_profile_id UUID NOT NULL,
  description TEXT NOT NULL CHECK (length(trim(description)) BETWEEN 1 AND 500),
  geometry JSONB NOT NULL CHECK (geometry->>'type'='Polygon'),
  area_hectares NUMERIC(14,6) NOT NULL CHECK (area_hectares>0),
  site_use TEXT NOT NULL CHECK (length(trim(site_use)) BETWEEN 1 AND 80),
  source TEXT NOT NULL CHECK (length(trim(source)) BETWEEN 1 AND 120),
  effective_from DATE NOT NULL,
  created_by_actor_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  UNIQUE (id,tenant_id),
  FOREIGN KEY (creator_profile_id,tenant_id) REFERENCES symphony.persons(id,tenant_id),
  FOREIGN KEY (created_by_actor_id,tenant_id) REFERENCES symphony.users(id,tenant_id)
);

CREATE TABLE symphony.site_areas (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  site_id UUID NOT NULL,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 200),
  area_hectares NUMERIC(14,6) NOT NULL CHECK (area_hectares>0),
  area_use TEXT NOT NULL CHECK (length(trim(area_use)) BETWEEN 1 AND 80),
  geometry JSONB NOT NULL CHECK (geometry->>'type'='Polygon'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  UNIQUE (id,tenant_id),
  FOREIGN KEY (site_id,tenant_id) REFERENCES symphony.sites(id,tenant_id)
);

CREATE TABLE symphony.site_area_boundary_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  site_area_id UUID NOT NULL,
  version INTEGER NOT NULL CHECK(version>0),
  area_hectares NUMERIC(14,6) NOT NULL CHECK(area_hectares>0),
  area_use TEXT NOT NULL CHECK(length(trim(area_use)) BETWEEN 1 AND 80),
  geometry JSONB NOT NULL CHECK(geometry->>'type'='Polygon'),
  change_reason TEXT NOT NULL CHECK(length(trim(change_reason)) BETWEEN 1 AND 500),
  changed_by_actor_id UUID NOT NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  UNIQUE(tenant_id,site_area_id,version),
  UNIQUE(site_area_id,tenant_id,version),
  FOREIGN KEY(site_area_id,tenant_id) REFERENCES symphony.site_areas(id,tenant_id),
  FOREIGN KEY(changed_by_actor_id,tenant_id) REFERENCES symphony.users(id,tenant_id)
);

CREATE TABLE symphony.land_use_authorities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  site_id UUID NOT NULL,
  area_id UUID,
  covered_geometry JSONB CHECK (covered_geometry IS NULL OR covered_geometry->>'type'='Polygon'),
  holder_id UUID NOT NULL,
  grantor TEXT NOT NULL CHECK (length(trim(grantor)) BETWEEN 1 AND 200),
  evidence_type TEXT NOT NULL CHECK (length(trim(evidence_type)) BETWEEN 1 AND 80),
  evidence_ref TEXT NOT NULL CHECK (length(trim(evidence_ref)) BETWEEN 1 AND 500),
  validation_status TEXT NOT NULL CHECK (validation_status='pending_review'),
  effective_from DATE NOT NULL,
  effective_until DATE CHECK (effective_until IS NULL OR effective_until>=effective_from),
  recorded_by_actor_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  UNIQUE (id,tenant_id),
  FOREIGN KEY (site_id,tenant_id) REFERENCES symphony.sites(id,tenant_id),
  FOREIGN KEY (area_id,tenant_id) REFERENCES symphony.site_areas(id,tenant_id),
  FOREIGN KEY (holder_id,tenant_id) REFERENCES symphony.persons(id,tenant_id),
  FOREIGN KEY (recorded_by_actor_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  CHECK (area_id IS NOT NULL OR covered_geometry IS NOT NULL)
);

CREATE TABLE symphony.land_use_authority_attestations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  authority_id UUID NOT NULL,
  version INTEGER NOT NULL CHECK(version>0),
  holder_id UUID NOT NULL,
  decision TEXT NOT NULL CHECK(decision IN ('holder_confirmed','holder_withdrawn')),
  reason TEXT NOT NULL CHECK(length(trim(reason)) BETWEEN 1 AND 500),
  attested_by_actor_id UUID NOT NULL,
  attested_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  UNIQUE(tenant_id,authority_id,version),
  FOREIGN KEY(authority_id,tenant_id) REFERENCES symphony.land_use_authorities(id,tenant_id),
  FOREIGN KEY(holder_id,tenant_id) REFERENCES symphony.persons(id,tenant_id),
  FOREIGN KEY(attested_by_actor_id,tenant_id) REFERENCES symphony.users(id,tenant_id)
);

ALTER TABLE symphony.sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.sites FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.site_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.site_areas FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.site_area_boundary_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.site_area_boundary_versions FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.land_use_authorities ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.land_use_authorities FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.land_use_authority_attestations ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.land_use_authority_attestations FORCE ROW LEVEL SECURITY;
CREATE POLICY sites_tenant_admission ON symphony.sites FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY sites_tenant_scope ON symphony.sites AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),'')) WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
CREATE POLICY site_areas_tenant_admission ON symphony.site_areas FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY site_areas_tenant_scope ON symphony.site_areas AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),'')) WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
CREATE POLICY site_area_boundary_versions_tenant_admission ON symphony.site_area_boundary_versions FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY site_area_boundary_versions_tenant_scope ON symphony.site_area_boundary_versions AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),'')) WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
CREATE POLICY land_use_authorities_tenant_admission ON symphony.land_use_authorities FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY land_use_authorities_tenant_scope ON symphony.land_use_authorities AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),'')) WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
CREATE POLICY land_use_authority_attestations_tenant_admission ON symphony.land_use_authority_attestations FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY land_use_authority_attestations_tenant_scope ON symphony.land_use_authority_attestations AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),'')) WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));

GRANT SELECT,INSERT ON symphony.sites,symphony.site_areas,symphony.site_area_boundary_versions,symphony.land_use_authorities,symphony.land_use_authority_attestations TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE ON symphony.sites,symphony.site_areas,symphony.site_area_boundary_versions,symphony.land_use_authorities,symphony.land_use_authority_attestations FROM symphony_app;
COMMIT;
