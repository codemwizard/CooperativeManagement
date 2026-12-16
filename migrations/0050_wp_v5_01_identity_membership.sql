BEGIN;

-- WP-V5-01 adds a separate member operating profile and legal-enterprise identity.
-- Natural-person PII remains in the existing encrypted person PII vault.
CREATE TABLE symphony.member_operating_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  person_id UUID NOT NULL,
  organization_id UUID NOT NULL,
  registration_status TEXT NOT NULL DEFAULT 'unregistered'
    CHECK (registration_status IN ('unregistered', 'registered')),
  legal_enterprise_id UUID,
  formalisation_required BOOLEAN NOT NULL DEFAULT FALSE CHECK (formalisation_required = FALSE),
  identity_evidence_ref TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT member_profile_person_tenant_fk FOREIGN KEY (person_id, tenant_id)
    REFERENCES symphony.persons(id, tenant_id),
  CONSTRAINT member_profile_org_tenant_fk FOREIGN KEY (organization_id, tenant_id)
    REFERENCES symphony.organizations(id, tenant_id),
  CONSTRAINT member_profile_id_tenant_key UNIQUE (id, tenant_id),
  CONSTRAINT member_profile_person_org_key UNIQUE (tenant_id, person_id, organization_id),
  CONSTRAINT member_profile_evidence_ck CHECK (length(trim(identity_evidence_ref)) > 0)
);

CREATE TABLE symphony.member_enrollment_receipts (
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  idempotency_key TEXT NOT NULL,
  request_digest BYTEA NOT NULL CHECK (octet_length(request_digest) = 32),
  result JSONB NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  PRIMARY KEY (tenant_id, idempotency_key)
);

CREATE TABLE symphony.enterprise_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  legal_form TEXT NOT NULL CHECK (legal_form IN (
    'cooperative', 'business_name_sole_proprietor', 'limited_company',
    'ngo', 'non_profit', 'association', 'spv', 'other'
  )),
  legal_person BOOLEAN NOT NULL,
  competent_registrar TEXT NOT NULL,
  registration_evidence_ref TEXT NOT NULL,
  governance_profile JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT enterprise_profile_id_tenant_key UNIQUE (id, tenant_id),
  CONSTRAINT enterprise_form_legal_person_ck CHECK (
    (legal_form = 'business_name_sole_proprietor' AND legal_person = FALSE)
    OR (legal_form <> 'business_name_sole_proprietor' AND legal_person = TRUE)
  ),
  CONSTRAINT enterprise_profile_evidence_ck CHECK (length(trim(registration_evidence_ref)) > 0)
);

ALTER TABLE symphony.member_operating_profiles
  ADD CONSTRAINT member_profile_legal_enterprise_fk
  FOREIGN KEY (legal_enterprise_id, tenant_id)
  REFERENCES symphony.enterprise_profiles(id, tenant_id);

CREATE TABLE symphony.person_enterprise_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  person_id UUID NOT NULL,
  enterprise_id UUID NOT NULL,
  authority TEXT NOT NULL,
  authority_source TEXT NOT NULL,
  project_owner_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT person_enterprise_person_tenant_fk FOREIGN KEY (person_id, tenant_id)
    REFERENCES symphony.persons(id, tenant_id),
  CONSTRAINT person_enterprise_enterprise_tenant_fk FOREIGN KEY (enterprise_id, tenant_id)
    REFERENCES symphony.enterprise_profiles(id, tenant_id),
  CONSTRAINT person_enterprise_profile_tenant_fk FOREIGN KEY (project_owner_id, tenant_id)
    REFERENCES symphony.member_operating_profiles(id, tenant_id),
  CONSTRAINT person_enterprise_distinct_ck CHECK (person_id <> enterprise_id),
  CONSTRAINT person_enterprise_source_ck CHECK (length(trim(authority_source)) > 0)
);

CREATE TABLE symphony.member_profile_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  member_profile_id UUID NOT NULL,
  claim_kind TEXT NOT NULL,
  claim_version INTEGER NOT NULL CHECK (claim_version > 0),
  value_ciphertext BYTEA NOT NULL CHECK (octet_length(value_ciphertext) > 5),
  state TEXT NOT NULL CHECK (state IN ('asserted', 'pending_review', 'verified', 'disputed', 'rejected')),
  assurance TEXT NOT NULL CHECK (assurance IN ('self_attested', 'cooperative_internal_verified')),
  submitter_id UUID NOT NULL,
  source_channel TEXT NOT NULL,
  evidence_ref TEXT,
  verifier_id UUID,
  verification_method TEXT,
  dispute_reason TEXT,
  recorded_at TIMESTAMPTZ NOT NULL,
  supersedes UUID,
  supersedes_tenant_id UUID,
  CONSTRAINT member_claim_profile_tenant_fk FOREIGN KEY (member_profile_id, tenant_id)
    REFERENCES symphony.member_operating_profiles(id, tenant_id),
  CONSTRAINT member_claim_no_self_verify_ck CHECK (verifier_id IS NULL OR verifier_id <> submitter_id),
  CONSTRAINT member_claim_verification_ck CHECK (
    (assurance = 'self_attested' AND verifier_id IS NULL)
    OR (assurance = 'cooperative_internal_verified' AND verifier_id IS NOT NULL AND verification_method IS NOT NULL)
  ),
  CONSTRAINT member_claim_id_tenant_key UNIQUE (id, tenant_id),
  CONSTRAINT member_claim_supersedes_pair_ck CHECK ((supersedes IS NULL) = (supersedes_tenant_id IS NULL)),
  CONSTRAINT member_claim_supersedes_tenant_fk FOREIGN KEY (supersedes, supersedes_tenant_id)
    REFERENCES symphony.member_profile_claims(id, tenant_id)
);
CREATE UNIQUE INDEX member_profile_claim_version_uq
  ON symphony.member_profile_claims (tenant_id, member_profile_id, claim_kind, claim_version);

CREATE TABLE symphony.identity_delegations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  delegation_id UUID NOT NULL DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  delegator_person_id UUID NOT NULL,
  delegatee_person_id UUID NOT NULL,
  scope JSONB NOT NULL,
  effective_from TIMESTAMPTZ NOT NULL,
  effective_until TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  delegation_version INTEGER NOT NULL DEFAULT 1 CHECK (delegation_version > 0),
  authority_source TEXT NOT NULL,
  supersedes UUID,
  supersedes_tenant_id UUID,
  CONSTRAINT identity_delegation_delegator_fk FOREIGN KEY (delegator_person_id, tenant_id)
    REFERENCES symphony.persons(id, tenant_id),
  CONSTRAINT identity_delegation_delegatee_fk FOREIGN KEY (delegatee_person_id, tenant_id)
    REFERENCES symphony.persons(id, tenant_id),
  CONSTRAINT identity_delegation_distinct_ck CHECK (delegator_person_id <> delegatee_person_id),
  CONSTRAINT identity_delegation_interval_ck CHECK (effective_until > effective_from),
  CONSTRAINT identity_delegation_revocation_ck CHECK (revoked_at IS NULL OR revoked_at >= effective_from),
  CONSTRAINT identity_delegation_scope_ck CHECK (jsonb_typeof(scope) = 'object' AND scope <> '{}'::jsonb),
  CONSTRAINT identity_delegation_id_tenant_key UNIQUE (id, tenant_id),
  CONSTRAINT identity_delegation_supersedes_pair_ck CHECK ((supersedes IS NULL) = (supersedes_tenant_id IS NULL)),
  CONSTRAINT identity_delegation_supersedes_tenant_fk FOREIGN KEY (supersedes, supersedes_tenant_id)
    REFERENCES symphony.identity_delegations(id, tenant_id)
);
CREATE UNIQUE INDEX identity_delegation_version_uq
  ON symphony.identity_delegations (tenant_id, delegation_id, delegation_version);

CREATE TABLE symphony.identity_onboarding_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  legal_form TEXT NOT NULL CHECK (legal_form IN (
    'cooperative', 'business_name_sole_proprietor', 'limited_company',
    'ngo', 'non_profit', 'association', 'spv', 'other'
  )),
  competent_registrar TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'checks_pending', 'ready_to_provision', 'provisioned', 'rejected')),
  required_documents JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(required_documents) = 'array'),
  authorised_representatives JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(authorised_representatives) = 'array'),
  governance_profile JSONB NOT NULL DEFAULT '{}'::jsonb,
  registration_evidence_ref TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp()
);

CREATE TABLE symphony.company_governance_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  enterprise_id UUID NOT NULL,
  profile_version INTEGER NOT NULL CHECK (profile_version > 0),
  authority_vocabulary JSONB NOT NULL CHECK (jsonb_typeof(authority_vocabulary) = 'array'),
  governance_profile JSONB NOT NULL CHECK (jsonb_typeof(governance_profile) = 'object'),
  evidence_ref TEXT NOT NULL,
  supersedes UUID,
  supersedes_tenant_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT company_governance_enterprise_tenant_fk FOREIGN KEY (enterprise_id, tenant_id)
    REFERENCES symphony.enterprise_profiles(id, tenant_id),
  CONSTRAINT company_governance_evidence_ck CHECK (length(trim(evidence_ref)) > 0),
  CONSTRAINT company_governance_version_uq UNIQUE (tenant_id, enterprise_id, profile_version),
  CONSTRAINT company_governance_id_tenant_key UNIQUE (id, tenant_id),
  CONSTRAINT company_governance_supersedes_pair_ck CHECK ((supersedes IS NULL) = (supersedes_tenant_id IS NULL)),
  CONSTRAINT company_governance_supersedes_tenant_fk FOREIGN KEY (supersedes, supersedes_tenant_id)
    REFERENCES symphony.company_governance_profiles(id, tenant_id)
);

-- Identity-bound cooperative project participation. Project geography/lifecycle
-- remains owned by later project WPs; this creates only the identity/assignment
-- boundary needed to prevent membership from implying project authority.
CREATE TABLE symphony.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  organization_id UUID NOT NULL,
  owner_profile_id UUID NOT NULL,
  owner_kind TEXT NOT NULL CHECK (owner_kind IN ('cooperative', 'member', 'enterprise')),
  owner_member_profile_id UUID,
  owner_enterprise_profile_id UUID,
  created_by_actor_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT wp501_project_org_tenant_fk FOREIGN KEY (organization_id, tenant_id)
    REFERENCES symphony.organizations(id, tenant_id),
  CONSTRAINT wp501_project_owner_member_tenant_fk FOREIGN KEY (owner_member_profile_id, tenant_id)
    REFERENCES symphony.member_operating_profiles(id, tenant_id),
  CONSTRAINT wp501_project_owner_enterprise_tenant_fk FOREIGN KEY (owner_enterprise_profile_id, tenant_id)
    REFERENCES symphony.enterprise_profiles(id, tenant_id),
  CONSTRAINT wp501_project_owner_profile_kind_ck CHECK (
    (owner_kind = 'member' AND owner_member_profile_id = owner_profile_id AND owner_enterprise_profile_id IS NULL)
    OR (owner_kind IN ('cooperative', 'enterprise') AND owner_enterprise_profile_id = owner_profile_id AND owner_member_profile_id IS NULL)
  ),
  CONSTRAINT wp501_project_creator_fk FOREIGN KEY (created_by_actor_id) REFERENCES symphony.users(id),
  CONSTRAINT wp501_project_id_tenant_key UNIQUE (id, tenant_id)
);

CREATE TABLE symphony.project_assignment_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  person_id UUID NOT NULL,
  assignment_version INTEGER NOT NULL CHECK (assignment_version > 0),
  role_code TEXT NOT NULL CHECK (length(trim(role_code)) > 0),
  contribution_scope JSONB NOT NULL CHECK (jsonb_typeof(contribution_scope) = 'object' AND contribution_scope <> '{}'::jsonb),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  assigned_by_actor_id UUID NOT NULL,
  supersedes UUID,
  supersedes_tenant_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT wp501_project_assignment_project_tenant_fk FOREIGN KEY (project_id, tenant_id)
    REFERENCES symphony.projects(id, tenant_id),
  CONSTRAINT wp501_project_assignment_person_tenant_fk FOREIGN KEY (person_id, tenant_id)
    REFERENCES symphony.persons(id, tenant_id),
  CONSTRAINT wp501_project_assignment_actor_fk FOREIGN KEY (assigned_by_actor_id) REFERENCES symphony.users(id),
  CONSTRAINT wp501_project_assignment_id_tenant_key UNIQUE (id, tenant_id),
  CONSTRAINT wp501_project_assignment_version_uq UNIQUE (tenant_id, assignment_id, assignment_version),
  CONSTRAINT wp501_project_assignment_supersedes_pair_ck CHECK ((supersedes IS NULL) = (supersedes_tenant_id IS NULL)),
  CONSTRAINT wp501_project_assignment_supersedes_tenant_fk FOREIGN KEY (supersedes, supersedes_tenant_id)
    REFERENCES symphony.project_assignment_versions(id, tenant_id)
);
CREATE INDEX wp501_project_assignments_member_idx
  ON symphony.project_assignment_versions (tenant_id, person_id, project_id, active, assignment_version DESC);

CREATE INDEX member_profile_claim_history_idx
  ON symphony.member_profile_claims (tenant_id, member_profile_id, claim_kind, claim_version DESC);
CREATE INDEX identity_delegation_scope_idx
  ON symphony.identity_delegations (tenant_id, delegatee_person_id, effective_from, effective_until);

ALTER TABLE symphony.member_operating_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.member_operating_profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.enterprise_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.enterprise_profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.person_enterprise_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.person_enterprise_relationships FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.member_profile_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.member_profile_claims FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.identity_delegations ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.identity_delegations FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.identity_onboarding_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.identity_onboarding_cases FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.company_governance_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.company_governance_profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.projects FORCE ROW LEVEL SECURITY;
ALTER TABLE symphony.project_assignment_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.project_assignment_versions FORCE ROW LEVEL SECURITY;

DO $wp501_rls$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'member_operating_profiles', 'enterprise_profiles', 'person_enterprise_relationships',
    'member_profile_claims', 'identity_delegations', 'identity_onboarding_cases',
    'company_governance_profiles', 'projects', 'project_assignment_versions'
  ] LOOP
    EXECUTE format('CREATE POLICY %I_tenant_admission ON symphony.%I FOR ALL TO symphony_app, %I USING (true) WITH CHECK (true)', table_name, table_name, current_user);
    EXECUTE format('CREATE POLICY %I_tenant_scope ON symphony.%I AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) WITH CHECK (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))', table_name, table_name);
    EXECUTE format('GRANT SELECT, INSERT ON symphony.%I TO symphony_app', table_name);
    EXECUTE format('REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.%I FROM symphony_app, PUBLIC', table_name);
  END LOOP;
END
$wp501_rls$;

ALTER TABLE symphony.member_enrollment_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.member_enrollment_receipts FORCE ROW LEVEL SECURITY;
CREATE POLICY member_enrollment_receipts_tenant_admission
  ON symphony.member_enrollment_receipts FOR ALL TO symphony_app, CURRENT_USER
  USING (true) WITH CHECK (true);
CREATE POLICY member_enrollment_receipts_tenant_scope
  ON symphony.member_enrollment_receipts AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));
GRANT SELECT, INSERT ON symphony.member_enrollment_receipts TO symphony_app;
REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.member_enrollment_receipts FROM symphony_app, PUBLIC;

-- All writes are atomic and idempotent. The ordinary API role receives EXECUTE,
-- not direct INSERT privileges on the person or membership source tables.
CREATE FUNCTION symphony.enroll_cooperative_member(
  p_tenant_id UUID,
  p_organization_id UUID,
  p_actor_user_id UUID,
  p_person_id UUID,
  p_membership_id UUID,
  p_profile_id UUID,
  p_idempotency_key TEXT,
  p_request_digest BYTEA,
  p_evidence_ref TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, symphony
AS $function$
DECLARE
  existing symphony.member_enrollment_receipts%ROWTYPE;
  context_tenant TEXT;
  result_body JSONB;
BEGIN
  context_tenant := NULLIF(current_setting('app.tenant_id', true), '');
  IF context_tenant IS NULL OR context_tenant <> p_tenant_id::text
     OR p_organization_id IS NULL OR p_actor_user_id IS NULL OR p_person_id IS NULL
     OR p_membership_id IS NULL OR p_profile_id IS NULL
     OR p_idempotency_key IS NULL OR length(trim(p_idempotency_key)) < 8
     OR octet_length(p_request_digest) <> 32 OR p_evidence_ref IS NULL OR length(trim(p_evidence_ref)) = 0 THEN
    RAISE EXCEPTION 'invalid or untrusted membership enrollment context' USING ERRCODE = '22023';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_tenant_id::text || ':member-enrollment:' || p_idempotency_key, 0));
  SELECT * INTO existing FROM symphony.member_enrollment_receipts
   WHERE tenant_id=p_tenant_id AND idempotency_key=p_idempotency_key FOR UPDATE;
  IF FOUND THEN
    IF existing.request_digest <> p_request_digest THEN
      RAISE EXCEPTION 'idempotency key reused with a different request' USING ERRCODE = '22023';
    END IF;
    RETURN existing.result;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM symphony.enrolment_sessions es
    JOIN symphony.organizations o ON o.id=es.organization_id AND o.tenant_id=es.tenant_id
    WHERE es.tenant_id=p_tenant_id AND es.organization_id=p_organization_id
      AND es.enroller_user_id=p_actor_user_id AND es.started_at<=transaction_timestamp()
      AND es.closed_at IS NULL AND o.organization_kind='cooperative'
  ) THEN
    RAISE EXCEPTION 'active cooperative enrolment authority is required' USING ERRCODE = '42501';
  END IF;
  INSERT INTO symphony.persons (id, tenant_id, pseudonym_id)
    VALUES (p_person_id, p_tenant_id, 'person-' || p_person_id::text);
  INSERT INTO symphony.organization_memberships
    (id, tenant_id, organization_id, person_id, status, joined_at, source_ref)
    VALUES (p_membership_id, p_tenant_id, p_organization_id, p_person_id, 'active', transaction_timestamp(), 'wp-v5-01-member-enrollment');
  INSERT INTO symphony.member_operating_profiles
    (id, tenant_id, person_id, organization_id, registration_status, legal_enterprise_id,
     formalisation_required, identity_evidence_ref)
    VALUES (p_profile_id, p_tenant_id, p_person_id, p_organization_id, 'unregistered', NULL, FALSE, p_evidence_ref);
  INSERT INTO symphony.domain_events
    (tenant_id, aggregate_id, aggregate_type, event_type, payload, occurred_at, sequence)
  VALUES
    (p_tenant_id, p_person_id, 'person_identity', 'PersonEnrolled',
     jsonb_build_object('actorId',p_actor_user_id,'evidenceRef',p_evidence_ref), transaction_timestamp(), 1),
    (p_tenant_id, p_membership_id, 'organization_membership', 'MembershipCreated',
     jsonb_build_object('personId',p_person_id,'organizationId',p_organization_id,'actorId',p_actor_user_id), transaction_timestamp(), 1),
    (p_tenant_id, p_profile_id, 'member_operating_profile', 'MemberOperatingProfileCreated',
     jsonb_build_object('personId',p_person_id,'registrationStatus','unregistered','legalEnterpriseId',NULL), transaction_timestamp(), 1);
  result_body := jsonb_build_object(
    'personId', p_person_id, 'membershipId', p_membership_id,
    'memberProfileId', p_profile_id,
    'memberProfile', jsonb_build_object('registrationStatus','unregistered','legalEnterpriseId',NULL,'formalisationRequired',FALSE),
    'sideEffects', jsonb_build_object('projectIds','[]'::jsonb,'siteIds','[]'::jsonb,'areaIds','[]'::jsonb,'assignmentIds','[]'::jsonb),
    'onboarding', jsonb_build_object('requiredCompanyDocuments','[]'::jsonb)
  );
  INSERT INTO symphony.member_enrollment_receipts (tenant_id,idempotency_key,request_digest,result)
    VALUES (p_tenant_id,p_idempotency_key,p_request_digest,result_body);
  RETURN result_body;
END
$function$;
REVOKE ALL ON FUNCTION symphony.enroll_cooperative_member(UUID,UUID,UUID,UUID,UUID,UUID,TEXT,BYTEA,TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION symphony.enroll_cooperative_member(UUID,UUID,UUID,UUID,UUID,UUID,TEXT,BYTEA,TEXT) TO symphony_app;

COMMIT;
