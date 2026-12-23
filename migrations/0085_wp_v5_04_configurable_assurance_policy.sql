BEGIN;

-- Versioned project policy. A missing profile means record-only; mandatory
-- jurisdiction rules are resolved by the application and cannot be switched off.
CREATE TABLE symphony.project_assurance_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  profile_version INTEGER NOT NULL CHECK (profile_version > 0),
  jurisdiction TEXT NOT NULL CHECK (jurisdiction ~ '^[A-Z]{2}$'),
  jurisdiction_basis_ref TEXT NOT NULL CHECK (length(trim(jurisdiction_basis_ref)) > 0),
  activity_type TEXT NOT NULL CHECK (length(trim(activity_type)) > 0),
  activity_basis_ref TEXT NOT NULL CHECK (length(trim(activity_basis_ref)) > 0),
  project_category TEXT NOT NULL CHECK (length(trim(project_category)) > 0),
  instrument_type TEXT NOT NULL CHECK (length(trim(instrument_type)) > 0),
  assurance_frameworks JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(assurance_frameworks) = 'array'),
  same_verifier_reuse_mode TEXT NOT NULL DEFAULT 'record_only'
    CHECK (same_verifier_reuse_mode IN ('record_only', 'warn', 'block')),
  configured_rule_ref TEXT,
  configured_rule_version TEXT,
  effective_from TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  effective_until TIMESTAMPTZ,
  configured_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  FOREIGN KEY (project_id, tenant_id) REFERENCES symphony.projects(id, tenant_id),
  FOREIGN KEY (configured_by_user_id, tenant_id) REFERENCES symphony.users(id, tenant_id),
  UNIQUE (tenant_id, project_id, profile_version),
  UNIQUE (id, tenant_id, project_id),
  CHECK (effective_until IS NULL OR effective_until > effective_from),
  CHECK (configured_rule_ref IS NULL OR length(trim(configured_rule_ref)) > 0),
  CHECK (configured_rule_version IS NULL OR length(trim(configured_rule_version)) > 0)
);

CREATE TABLE symphony.project_verifier_engagements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  assurance_profile_id UUID,
  assurance_profile_version INTEGER,
  activity_ref TEXT NOT NULL CHECK (length(trim(activity_ref)) > 0),
  engagement_type TEXT NOT NULL CHECK (engagement_type IN ('validation', 'verification')),
  verifier_body_ref TEXT NOT NULL CHECK (length(trim(verifier_body_ref)) > 0),
  provider_tenant_ref TEXT,
  provider_assignment_ref TEXT,
  team_roles JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(team_roles) = 'array'),
  registration_accreditation JSONB NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(registration_accreditation) = 'object'),
  competence_scope JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(competence_scope) = 'array'),
  conflict_declaration JSONB NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(conflict_declaration) = 'object'),
  independent_review JSONB NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(independent_review) = 'object'),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  FOREIGN KEY (project_id, tenant_id) REFERENCES symphony.projects(id, tenant_id),
  FOREIGN KEY (assurance_profile_id, tenant_id, project_id)
    REFERENCES symphony.project_assurance_profiles(id, tenant_id, project_id),
  FOREIGN KEY (recorded_by_user_id, tenant_id) REFERENCES symphony.users(id, tenant_id),
  CHECK ((assurance_profile_id IS NULL AND assurance_profile_version IS NULL)
      OR (assurance_profile_id IS NOT NULL AND assurance_profile_version > 0)),
  CHECK ((provider_tenant_ref IS NULL AND provider_assignment_ref IS NULL)
      OR (length(trim(COALESCE(provider_tenant_ref, ''))) > 0 AND length(trim(COALESCE(provider_assignment_ref, ''))) > 0))
);

CREATE INDEX project_verifier_engagement_lookup_idx
  ON symphony.project_verifier_engagements(tenant_id, project_id, activity_ref, verifier_body_ref, engagement_type);

CREATE TABLE symphony.assurance_policy_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  assurance_profile_id UUID,
  assurance_profile_version INTEGER,
  activity_ref TEXT NOT NULL CHECK (length(trim(activity_ref)) > 0),
  proposed_engagement_type TEXT NOT NULL CHECK (proposed_engagement_type IN ('validation', 'verification')),
  verifier_body_ref TEXT NOT NULL CHECK (length(trim(verifier_body_ref)) > 0),
  decision TEXT NOT NULL CHECK (decision IN ('record_only', 'warn', 'block')),
  rule_ref TEXT NOT NULL CHECK (length(trim(rule_ref)) > 0),
  mandatory BOOLEAN NOT NULL,
  rationale TEXT NOT NULL CHECK (length(trim(rationale)) > 0),
  evaluated_by_user_id UUID NOT NULL,
  evaluated_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  FOREIGN KEY (project_id, tenant_id) REFERENCES symphony.projects(id, tenant_id),
  FOREIGN KEY (assurance_profile_id, tenant_id, project_id)
    REFERENCES symphony.project_assurance_profiles(id, tenant_id, project_id),
  FOREIGN KEY (evaluated_by_user_id, tenant_id) REFERENCES symphony.users(id, tenant_id),
  CHECK ((assurance_profile_id IS NULL AND assurance_profile_version IS NULL)
      OR (assurance_profile_id IS NOT NULL AND assurance_profile_version > 0))
);

CREATE FUNCTION symphony.reject_project_assurance_mutation()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, symphony AS $function$
BEGIN
  RAISE EXCEPTION 'project assurance history is append-only' USING ERRCODE = '55000';
END;
$function$;

CREATE TRIGGER project_assurance_profiles_append_only
  BEFORE UPDATE OR DELETE ON symphony.project_assurance_profiles
  FOR EACH ROW EXECUTE FUNCTION symphony.reject_project_assurance_mutation();
CREATE TRIGGER project_verifier_engagements_append_only
  BEFORE UPDATE OR DELETE ON symphony.project_verifier_engagements
  FOR EACH ROW EXECUTE FUNCTION symphony.reject_project_assurance_mutation();
CREATE TRIGGER assurance_policy_evaluations_append_only
  BEFORE UPDATE OR DELETE ON symphony.assurance_policy_evaluations
  FOR EACH ROW EXECUTE FUNCTION symphony.reject_project_assurance_mutation();

ALTER TABLE symphony.project_assurance_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.project_assurance_profiles FORCE ROW LEVEL SECURITY;
CREATE POLICY project_assurance_profiles_tenant_access ON symphony.project_assurance_profiles
  FOR ALL TO symphony_app
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));

ALTER TABLE symphony.project_verifier_engagements ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.project_verifier_engagements FORCE ROW LEVEL SECURITY;
CREATE POLICY project_verifier_engagements_tenant_access ON symphony.project_verifier_engagements
  FOR ALL TO symphony_app
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));

ALTER TABLE symphony.assurance_policy_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.assurance_policy_evaluations FORCE ROW LEVEL SECURITY;
CREATE POLICY assurance_policy_evaluations_tenant_access ON symphony.assurance_policy_evaluations
  FOR ALL TO symphony_app
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));

GRANT SELECT, INSERT ON symphony.project_assurance_profiles, symphony.project_verifier_engagements,
  symphony.assurance_policy_evaluations TO symphony_app;

COMMENT ON TABLE symphony.project_assurance_profiles IS
  'Append-only, versioned project assurance policy. No profile means record-only unless an applicable mandatory rule is resolved.';
COMMENT ON TABLE symphony.project_verifier_engagements IS
  'Append-only project/activity validation and verification history, with opaque provider tenant and assignment references.';
COMMENT ON TABLE symphony.assurance_policy_evaluations IS
  'Append-only record of configured and mandatory assurance-rule evaluations, including allowed, warned, and blocked attempts.';

REVOKE ALL ON FUNCTION symphony.reject_project_assurance_mutation() FROM PUBLIC, symphony_app;

COMMIT;
