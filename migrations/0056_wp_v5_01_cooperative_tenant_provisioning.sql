BEGIN;
ALTER TABLE symphony.identity_onboarding_cases
  ADD COLUMN provisioned_tenant_id UUID REFERENCES symphony.tenants(id);
ALTER TABLE symphony.identity_onboarding_cases
  ADD CONSTRAINT onboarding_provisioned_status_ck CHECK ((status='provisioned')=(provisioned_tenant_id IS NOT NULL));

CREATE FUNCTION symphony.provision_cooperative_onboarding_tenant(p_source_tenant UUID, p_case_id UUID, p_actor_user UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = symphony, pg_temp
AS $function$
DECLARE
  v_case symphony.identity_onboarding_cases%ROWTYPE;
  v_tenant UUID;
  v_authorized BOOLEAN;
BEGIN
  IF NULLIF(current_setting('app.tenant_id',true),'')::uuid IS DISTINCT FROM p_source_tenant THEN
    RAISE EXCEPTION 'tenant context mismatch' USING ERRCODE='42501';
  END IF;
  SELECT * INTO v_case FROM symphony.identity_onboarding_cases
   WHERE id=p_case_id AND tenant_id=p_source_tenant AND legal_form='cooperative' FOR UPDATE;
  IF NOT FOUND OR v_case.registration_evidence_ref IS NULL
     OR jsonb_array_length(v_case.authorised_representatives)=0
     OR NULLIF(v_case.governance_profile->>'initialAuthority','') IS NULL THEN
    RAISE EXCEPTION 'cooperative onboarding checks incomplete' USING ERRCODE='23514';
  END IF;
  SELECT EXISTS (
    SELECT 1 FROM symphony.user_person_links l,
      LATERAL jsonb_array_elements(v_case.authorised_representatives) AS reps(rep)
    WHERE l.tenant_id=p_source_tenant AND l.user_id=p_actor_user AND l.unlinked_at IS NULL
      AND rep->>'personId'=l.person_id::text
      AND length(trim(COALESCE(rep->>'authoritySource','')))>0
  ) INTO v_authorized;
  IF NOT v_authorized THEN RAISE EXCEPTION 'applicant is not an evidenced representative' USING ERRCODE='42501'; END IF;
  IF v_case.provisioned_tenant_id IS NOT NULL THEN RETURN v_case.provisioned_tenant_id; END IF;
  INSERT INTO symphony.tenants(name) VALUES('cooperative-workspace:' || v_case.id::text) RETURNING id INTO v_tenant;
  UPDATE symphony.identity_onboarding_cases
     SET status='provisioned',provisioned_tenant_id=v_tenant
   WHERE id=v_case.id AND tenant_id=p_source_tenant;
  RETURN v_tenant;
END;
$function$;
REVOKE ALL ON FUNCTION symphony.provision_cooperative_onboarding_tenant(UUID,UUID,UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION symphony.provision_cooperative_onboarding_tenant(UUID,UUID,UUID) TO symphony_app;
COMMIT;
