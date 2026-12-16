BEGIN;
CREATE TABLE symphony.project_observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  recipient_organization_id UUID NOT NULL,
  profile_version TEXT NOT NULL CHECK (profile_version='wp-v5-01-independent-project-observation-v1'),
  projection JSONB NOT NULL CHECK (projection='{"ownershipClass":"independent_enterprise_project"}'::jsonb),
  received_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT project_observation_recipient_tenant_fk FOREIGN KEY (recipient_organization_id,tenant_id)
    REFERENCES symphony.organizations(id,tenant_id)
);
CREATE INDEX project_observations_workspace_idx ON symphony.project_observations(tenant_id,recipient_organization_id,received_at);
ALTER TABLE symphony.project_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.project_observations FORCE ROW LEVEL SECURITY;
CREATE POLICY project_observations_tenant_access ON symphony.project_observations
  FOR ALL TO symphony_app,CURRENT_USER USING (true) WITH CHECK (true);
CREATE POLICY project_observations_tenant_scope ON symphony.project_observations AS RESTRICTIVE
  FOR ALL TO PUBLIC USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''))
  WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
GRANT SELECT,INSERT ON symphony.project_observations TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON symphony.project_observations FROM symphony_app,PUBLIC;

CREATE FUNCTION symphony.record_project_observation(p_recipient_tenant UUID,p_recipient_org UUID,p_source_tenant UUID,p_projection JSONB)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path=symphony,pg_temp
AS $function$
DECLARE v_id UUID;
BEGIN
  IF NULLIF(current_setting('app.tenant_id',true),'')::uuid IS DISTINCT FROM p_source_tenant THEN
    RAISE EXCEPTION 'source tenant context mismatch' USING ERRCODE='42501';
  END IF;
  IF p_projection <> '{"ownershipClass":"independent_enterprise_project"}'::jsonb THEN
    RAISE EXCEPTION 'projection does not match approved allow-list' USING ERRCODE='23514';
  END IF;
  PERFORM set_config('app.tenant_id',p_recipient_tenant::text,true);
  IF NOT EXISTS (SELECT 1 FROM symphony.organizations WHERE id=p_recipient_org AND tenant_id=p_recipient_tenant AND organization_kind='cooperative' AND status='active') THEN
    RAISE EXCEPTION 'recipient organization unavailable' USING ERRCODE='P0002';
  END IF;
  INSERT INTO symphony.project_observations(tenant_id,recipient_organization_id,profile_version,projection)
    VALUES(p_recipient_tenant,p_recipient_org,'wp-v5-01-independent-project-observation-v1',p_projection) RETURNING id INTO v_id;
  RETURN v_id;
END;
$function$;
REVOKE ALL ON FUNCTION symphony.record_project_observation(UUID,UUID,UUID,JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION symphony.record_project_observation(UUID,UUID,UUID,JSONB) TO symphony_app;
COMMIT;
