BEGIN;
CREATE FUNCTION symphony.provision_business_name_workspace(p_source_tenant UUID, p_enterprise_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = symphony, pg_temp
AS $function$
DECLARE
  v_workspace_tenant UUID;
BEGIN
  IF NULLIF(current_setting('app.tenant_id', true), '')::uuid IS DISTINCT FROM p_source_tenant THEN
    RAISE EXCEPTION 'tenant context mismatch' USING ERRCODE='42501';
  END IF;
  SELECT workspace_tenant_id INTO v_workspace_tenant
    FROM symphony.enterprise_profiles
   WHERE id=p_enterprise_id AND tenant_id=p_source_tenant AND legal_form='business_name_sole_proprietor';
  IF NOT FOUND THEN RAISE EXCEPTION 'eligible enterprise profile not found' USING ERRCODE='P0002'; END IF;
  IF v_workspace_tenant IS NULL THEN
    INSERT INTO symphony.tenants(name) VALUES('business-workspace:' || p_enterprise_id::text) RETURNING id INTO v_workspace_tenant;
    UPDATE symphony.enterprise_profiles SET workspace_tenant_id=v_workspace_tenant
     WHERE id=p_enterprise_id AND tenant_id=p_source_tenant AND workspace_tenant_id IS NULL;
    IF NOT FOUND THEN
      SELECT workspace_tenant_id INTO v_workspace_tenant FROM symphony.enterprise_profiles
       WHERE id=p_enterprise_id AND tenant_id=p_source_tenant;
    END IF;
  END IF;
  RETURN v_workspace_tenant;
END;
$function$;
REVOKE ALL ON FUNCTION symphony.provision_business_name_workspace(UUID,UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION symphony.provision_business_name_workspace(UUID,UUID) TO symphony_app;
COMMIT;
