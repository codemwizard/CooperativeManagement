BEGIN;
DROP FUNCTION symphony.record_project_observation(UUID,UUID,UUID,JSONB);
REVOKE INSERT ON symphony.project_observation_authorizations FROM symphony_app;

CREATE FUNCTION symphony.record_project_observation(
  p_source_tenant UUID,p_source_project UUID,p_actor_user UUID,p_evidence_ref TEXT,
  p_recipient_tenant UUID,p_recipient_org UUID,p_selected_fields JSONB,p_projection JSONB
)
RETURNS TABLE(projection_id UUID,authorization_id UUID)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=symphony,pg_temp
AS $function$
DECLARE v_owner UUID; v_owner_kind TEXT; v_projection UUID; v_authorization UUID;
BEGIN
  IF NULLIF(current_setting('app.tenant_id',true),'')::uuid IS DISTINCT FROM p_source_tenant THEN
    RAISE EXCEPTION 'source tenant context mismatch' USING ERRCODE='42501';
  END IF;
  IF NULLIF(btrim(p_evidence_ref),'') IS NULL OR p_selected_fields <> '["ownershipClass"]'::jsonb
     OR p_projection <> '{"ownershipClass":"independent_enterprise_project"}'::jsonb THEN
    RAISE EXCEPTION 'projection does not match approved allow-list or authorization evidence is absent' USING ERRCODE='23514';
  END IF;
  SELECT owner_profile_id,owner_kind INTO v_owner,v_owner_kind FROM symphony.projects
   WHERE id=p_source_project AND tenant_id=p_source_tenant;
  IF NOT FOUND OR v_owner_kind<>'enterprise' THEN RAISE EXCEPTION 'source project unavailable' USING ERRCODE='P0002'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM symphony.user_person_links l
    JOIN symphony.person_enterprise_relationships r ON r.person_id=l.person_id AND r.tenant_id=l.tenant_id
    WHERE l.tenant_id=p_source_tenant AND l.user_id=p_actor_user AND l.unlinked_at IS NULL
      AND r.enterprise_id=v_owner AND r.authority IN ('owner','authorised_representative')
  ) THEN RAISE EXCEPTION 'source owner authorization is absent' USING ERRCODE='42501'; END IF;
  INSERT INTO symphony.project_observation_authorizations
    (tenant_id,project_id,actor_user_id,recipient_tenant_id,recipient_organization_id,source_authorization_evidence_ref,selected_fields)
    VALUES(p_source_tenant,p_source_project,p_actor_user,p_recipient_tenant,p_recipient_org,p_evidence_ref,p_selected_fields)
    RETURNING id INTO v_authorization;
  PERFORM set_config('app.tenant_id',p_recipient_tenant::text,true);
  IF NOT EXISTS (SELECT 1 FROM symphony.organizations WHERE id=p_recipient_org AND tenant_id=p_recipient_tenant AND organization_kind='cooperative' AND status='active') THEN
    RAISE EXCEPTION 'recipient organization unavailable' USING ERRCODE='P0002';
  END IF;
  INSERT INTO symphony.project_observations(tenant_id,recipient_organization_id,profile_version,projection)
    VALUES(p_recipient_tenant,p_recipient_org,'wp-v5-01-independent-project-observation-v1',p_projection)
    RETURNING id INTO v_projection;
  projection_id:=v_projection; authorization_id:=v_authorization; RETURN NEXT;
END;
$function$;
REVOKE ALL ON FUNCTION symphony.record_project_observation(UUID,UUID,UUID,TEXT,UUID,UUID,JSONB,JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION symphony.record_project_observation(UUID,UUID,UUID,TEXT,UUID,UUID,JSONB,JSONB) TO symphony_app;
COMMIT;
