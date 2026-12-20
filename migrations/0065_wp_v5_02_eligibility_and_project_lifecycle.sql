BEGIN;
CREATE TABLE symphony.land_eligibility_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL, creator_profile_id UUID NOT NULL, threshold_policy_ref TEXT NOT NULL,
  threshold_hectares NUMERIC(14,6) NOT NULL CHECK (threshold_hectares>0),
  qualifying_hectares NUMERIC(14,6) NOT NULL CHECK (qualifying_hectares>=0),
  qualifies BOOLEAN NOT NULL, components JSONB NOT NULL CHECK (jsonb_typeof(components)='array'),
  assessed_by_actor_id UUID NOT NULL, assessed_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  UNIQUE(id,tenant_id),
  FOREIGN KEY(project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id),
  FOREIGN KEY(assessed_by_actor_id,tenant_id) REFERENCES symphony.users(id,tenant_id)
);

CREATE TABLE symphony.project_lifecycle_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL, version INTEGER NOT NULL CHECK(version>0), status TEXT NOT NULL
    CHECK(status IN ('planned','active','paused','completed','closed')),
  previous_status TEXT CHECK(previous_status IS NULL OR previous_status IN ('planned','active','paused','completed','closed')),
  eligibility_assessment_id UUID, reason TEXT NOT NULL CHECK(length(trim(reason)) BETWEEN 1 AND 500),
  access_policy_version INTEGER NOT NULL CHECK(access_policy_version>0),
  changed_by_actor_id UUID NOT NULL, changed_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  UNIQUE(tenant_id,project_id,version),
  FOREIGN KEY(project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id),
  FOREIGN KEY(eligibility_assessment_id,tenant_id) REFERENCES symphony.land_eligibility_assessments(id,tenant_id),
  FOREIGN KEY(changed_by_actor_id,tenant_id) REFERENCES symphony.users(id,tenant_id)
);

ALTER TABLE symphony.land_eligibility_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.land_eligibility_assessments FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.project_lifecycle_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.project_lifecycle_versions FORCE ROW LEVEL SECURITY;
CREATE POLICY land_eligibility_assessments_tenant_admission ON symphony.land_eligibility_assessments FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY land_eligibility_assessments_tenant_scope ON symphony.land_eligibility_assessments AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),'')) WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
CREATE POLICY project_lifecycle_versions_tenant_admission ON symphony.project_lifecycle_versions FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY project_lifecycle_versions_tenant_scope ON symphony.project_lifecycle_versions AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),'')) WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
GRANT SELECT,INSERT ON symphony.land_eligibility_assessments,symphony.project_lifecycle_versions TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE ON symphony.land_eligibility_assessments,symphony.project_lifecycle_versions FROM symphony_app;
COMMIT;
