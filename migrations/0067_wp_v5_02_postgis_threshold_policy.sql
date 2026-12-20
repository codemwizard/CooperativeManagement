BEGIN;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname='postgis') THEN
    RAISE EXCEPTION 'PostGIS 3.7 must be provisioned by the database administrator before application migrations';
  END IF;
END $$;

ALTER TABLE symphony.project_sites DROP CONSTRAINT project_sites_site_use_role_check;
UPDATE symphony.project_sites SET site_use_role=CASE site_use_role
  WHEN 'core' THEN 'ELIGIBILITY_CORE' WHEN 'activity_hub' THEN 'ACTIVITY_HUB' WHEN 'both' THEN 'BOTH' ELSE site_use_role END;
ALTER TABLE symphony.project_sites ADD CONSTRAINT project_sites_site_use_role_check
  CHECK(site_use_role IN ('ELIGIBILITY_CORE','ACTIVITY_HUB','BOTH'));

ALTER TABLE symphony.site_areas ADD COLUMN source_provenance TEXT;
ALTER TABLE symphony.site_areas ADD COLUMN effective_from DATE;
ALTER TABLE symphony.site_areas ADD COLUMN effective_until DATE;
UPDATE symphony.site_areas a SET source_provenance=s.source,effective_from=s.effective_from
  FROM symphony.sites s WHERE s.id=a.site_id AND s.tenant_id=a.tenant_id;
ALTER TABLE symphony.site_areas ALTER COLUMN source_provenance SET NOT NULL;
ALTER TABLE symphony.site_areas ALTER COLUMN effective_from SET NOT NULL;
ALTER TABLE symphony.site_areas ADD CONSTRAINT site_areas_effective_interval_ck
  CHECK(effective_until IS NULL OR effective_until>=effective_from);

CREATE TABLE symphony.site_water_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  site_id UUID NOT NULL, site_area_id UUID, source_kind TEXT NOT NULL CHECK(length(trim(source_kind)) BETWEEN 1 AND 80),
  description TEXT NOT NULL CHECK(length(trim(description)) BETWEEN 1 AND 500),
  provenance_ref TEXT NOT NULL CHECK(length(trim(provenance_ref)) BETWEEN 1 AND 500),
  effective_from DATE NOT NULL, effective_until DATE CHECK(effective_until IS NULL OR effective_until>=effective_from),
  capture_status TEXT NOT NULL DEFAULT 'reported' CHECK(capture_status IN ('reported','inactive')),
  schema_version INTEGER NOT NULL DEFAULT 1 CHECK(schema_version=1), recorded_by_actor_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY(site_id,tenant_id) REFERENCES symphony.sites(id,tenant_id),
  FOREIGN KEY(site_area_id,tenant_id) REFERENCES symphony.site_areas(id,tenant_id),
  FOREIGN KEY(recorded_by_actor_id,tenant_id) REFERENCES symphony.users(id,tenant_id)
);

CREATE TABLE symphony.site_responsible_parties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  site_id UUID NOT NULL, site_area_id UUID, person_id UUID NOT NULL,
  responsibility_scope TEXT NOT NULL DEFAULT 'site_custodian_contact' CHECK(responsibility_scope='site_custodian_contact'),
  evidence_ref TEXT NOT NULL CHECK(length(trim(evidence_ref)) BETWEEN 1 AND 500),
  effective_from DATE NOT NULL, effective_until DATE CHECK(effective_until IS NULL OR effective_until>=effective_from),
  capture_status TEXT NOT NULL DEFAULT 'reported' CHECK(capture_status IN ('reported','inactive')),
  schema_version INTEGER NOT NULL DEFAULT 1 CHECK(schema_version=1), recorded_by_actor_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY(site_id,tenant_id) REFERENCES symphony.sites(id,tenant_id),
  FOREIGN KEY(site_area_id,tenant_id) REFERENCES symphony.site_areas(id,tenant_id),
  FOREIGN KEY(person_id,tenant_id) REFERENCES symphony.persons(id,tenant_id),
  FOREIGN KEY(recorded_by_actor_id,tenant_id) REFERENCES symphony.users(id,tenant_id)
);

ALTER TABLE symphony.site_water_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.site_water_sources FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.site_responsible_parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.site_responsible_parties FORCE ROW LEVEL SECURITY;
CREATE POLICY site_water_sources_tenant_admission ON symphony.site_water_sources FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY site_water_sources_tenant_scope ON symphony.site_water_sources AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),'')) WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
CREATE POLICY site_responsible_parties_tenant_admission ON symphony.site_responsible_parties FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY site_responsible_parties_tenant_scope ON symphony.site_responsible_parties AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),'')) WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
GRANT SELECT,INSERT ON symphony.site_water_sources,symphony.site_responsible_parties TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE ON symphony.site_water_sources,symphony.site_responsible_parties FROM symphony_app;

CREATE TABLE symphony.land_threshold_policies (
  id TEXT NOT NULL,
  version INTEGER NOT NULL CHECK (version > 0),
  threshold_hectares NUMERIC(14,6) NOT NULL CHECK (threshold_hectares > 0),
  status TEXT NOT NULL CHECK (status IN ('provisional','approved','retired')),
  synthetic_only BOOLEAN NOT NULL,
  geometry_method TEXT NOT NULL CHECK (geometry_method = 'postgis-geography-union-v1'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  PRIMARY KEY (id,version),
  CHECK (status <> 'approved' OR synthetic_only = FALSE)
);

INSERT INTO symphony.land_threshold_policies(id,version,threshold_hectares,status,synthetic_only,geometry_method)
VALUES ('wp-v5-02-default',1,5,'provisional',TRUE,'postgis-geography-union-v1');

ALTER TABLE symphony.land_eligibility_assessments
  ADD COLUMN threshold_policy_version INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN geometry_method TEXT NOT NULL DEFAULT 'postgis-geography-union-v1',
  ADD COLUMN reason_codes JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(reason_codes)='array'),
  ADD CONSTRAINT land_eligibility_policy_fk FOREIGN KEY(threshold_policy_ref,threshold_policy_version)
    REFERENCES symphony.land_threshold_policies(id,version);

CREATE TABLE symphony.land_eligibility_assessment_components (
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  assessment_id UUID NOT NULL,
  component_order INTEGER NOT NULL CHECK(component_order > 0),
  site_id UUID NOT NULL,
  site_area_id UUID NOT NULL,
  project_site_id UUID NOT NULL,
  boundary_version INTEGER NOT NULL CHECK(boundary_version > 0),
  authority_id UUID NOT NULL,
  area_hectares NUMERIC(14,6) NOT NULL CHECK(area_hectares > 0),
  contiguous BOOLEAN NOT NULL,
  included BOOLEAN NOT NULL,
  exclusion_reason TEXT,
  PRIMARY KEY(tenant_id,assessment_id,component_order),
  FOREIGN KEY(assessment_id,tenant_id) REFERENCES symphony.land_eligibility_assessments(id,tenant_id),
  FOREIGN KEY(site_id,tenant_id) REFERENCES symphony.sites(id,tenant_id),
  FOREIGN KEY(site_area_id,tenant_id,boundary_version) REFERENCES symphony.site_area_boundary_versions(site_area_id,tenant_id,version),
  FOREIGN KEY(project_site_id,tenant_id) REFERENCES symphony.project_sites(id,tenant_id),
  FOREIGN KEY(authority_id,tenant_id) REFERENCES symphony.land_use_authorities(id,tenant_id)
);

ALTER TABLE symphony.land_eligibility_assessment_components ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.land_eligibility_assessment_components FORCE ROW LEVEL SECURITY;
CREATE POLICY land_eligibility_components_tenant_admission ON symphony.land_eligibility_assessment_components FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY land_eligibility_components_tenant_scope ON symphony.land_eligibility_assessment_components AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),'')) WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
GRANT SELECT ON symphony.land_threshold_policies TO symphony_app;
GRANT SELECT,INSERT ON symphony.land_eligibility_assessment_components TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE ON symphony.land_eligibility_assessment_components FROM symphony_app;

COMMIT;
