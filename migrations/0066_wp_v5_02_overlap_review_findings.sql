BEGIN;
CREATE TABLE symphony.land_overlap_review_findings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  left_project_id UUID NOT NULL, right_project_id UUID NOT NULL,
  left_site_id UUID NOT NULL, right_site_id UUID NOT NULL,
  finding TEXT NOT NULL CHECK(finding IN ('review_required','no_overlap')),
  authority_assessments JSONB NOT NULL CHECK(jsonb_typeof(authority_assessments)='array'),
  recorded_by_actor_id UUID NOT NULL, recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY(left_project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id),
  FOREIGN KEY(right_project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id),
  FOREIGN KEY(left_site_id,tenant_id) REFERENCES symphony.sites(id,tenant_id),
  FOREIGN KEY(right_site_id,tenant_id) REFERENCES symphony.sites(id,tenant_id),
  FOREIGN KEY(recorded_by_actor_id,tenant_id) REFERENCES symphony.users(id,tenant_id)
);
ALTER TABLE symphony.land_overlap_review_findings ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.land_overlap_review_findings FORCE ROW LEVEL SECURITY;
CREATE POLICY land_overlap_review_findings_tenant_admission ON symphony.land_overlap_review_findings FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY land_overlap_review_findings_tenant_scope ON symphony.land_overlap_review_findings AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''))
  WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
GRANT SELECT,INSERT ON symphony.land_overlap_review_findings TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE ON symphony.land_overlap_review_findings FROM symphony_app;
COMMIT;
