BEGIN;

-- WP6.3: institutions have a separate, explicit cooperative read scope.
-- A role assignment alone never grants access to tenant-wide cooperative data.
ALTER TABLE symphony.organizations
  DROP CONSTRAINT IF EXISTS organizations_organization_kind_check;
ALTER TABLE symphony.organizations
  ADD CONSTRAINT organizations_organization_kind_check
  CHECK (organization_kind IN ('cooperative', 'union', 'federation', 'financial_institution'));

ALTER TABLE symphony.institutional_role_assignments
  DROP CONSTRAINT IF EXISTS institutional_role_assignments_role_code_check;
ALTER TABLE symphony.institutional_role_assignments
  ADD CONSTRAINT institutional_role_assignments_role_code_check
  CHECK (role_code IN ('union_ta', 'pfi_analyst'));
ALTER TABLE symphony.institutional_role_assignments
  ADD CONSTRAINT institutional_role_assignments_id_tenant_key UNIQUE (id, tenant_id);

CREATE TABLE symphony.institutional_cooperative_read_scopes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  institutional_role_assignment_id UUID NOT NULL,
  target_organization_id UUID NOT NULL,
  granted_at TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  source_ref TEXT NOT NULL CHECK (length(btrim(source_ref)) > 0),
  CONSTRAINT institutional_read_scope_role_tenant_fk
    FOREIGN KEY (institutional_role_assignment_id, tenant_id)
    REFERENCES symphony.institutional_role_assignments(id, tenant_id),
  CONSTRAINT institutional_read_scope_target_tenant_fk
    FOREIGN KEY (target_organization_id, tenant_id)
    REFERENCES symphony.organizations(id, tenant_id),
  CONSTRAINT institutional_read_scope_interval_ck
    CHECK (expires_at IS NULL OR expires_at > granted_at),
  CONSTRAINT institutional_read_scope_revocation_ck
    CHECK (revoked_at IS NULL OR revoked_at >= granted_at),
  CONSTRAINT institutional_read_scope_one_assignment_target UNIQUE (tenant_id, institutional_role_assignment_id, target_organization_id)
);

CREATE INDEX institutional_cooperative_read_scope_current
  ON symphony.institutional_cooperative_read_scopes
    (tenant_id, institutional_role_assignment_id, target_organization_id, granted_at, expires_at, revoked_at);

CREATE FUNCTION symphony.validate_institutional_cooperative_read_scope()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, symphony
AS $function$
BEGIN
  IF NOT EXISTS (
    SELECT 1
      FROM symphony.institutional_role_assignments role_assignment
      JOIN symphony.organizations institution
        ON institution.id = role_assignment.institution_organization_id
       AND institution.tenant_id = role_assignment.tenant_id
     WHERE role_assignment.id = NEW.institutional_role_assignment_id
       AND role_assignment.tenant_id = NEW.tenant_id
       AND role_assignment.role_code = 'pfi_analyst'
       AND institution.organization_kind = 'financial_institution'
  ) THEN
    RAISE EXCEPTION 'institutional read scope requires a PFI analyst assignment at a financial institution';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM symphony.organizations cooperative
     WHERE cooperative.id = NEW.target_organization_id
       AND cooperative.tenant_id = NEW.tenant_id
       AND cooperative.organization_kind = 'cooperative'
  ) THEN
    RAISE EXCEPTION 'institutional read scope target must be a cooperative in the same tenant';
  END IF;
  RETURN NEW;
END
$function$;

-- This trigger-only function runs through the trigger; neither PUBLIC nor the
-- application role should be able to invoke it directly.
REVOKE ALL ON FUNCTION symphony.validate_institutional_cooperative_read_scope() FROM PUBLIC, symphony_app;

CREATE TRIGGER institutional_cooperative_read_scope_validate
  BEFORE INSERT OR UPDATE ON symphony.institutional_cooperative_read_scopes
  FOR EACH ROW EXECUTE FUNCTION symphony.validate_institutional_cooperative_read_scope();

ALTER TABLE symphony.institutional_cooperative_read_scopes ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.institutional_cooperative_read_scopes FORCE ROW LEVEL SECURITY;
DO $wp6_3_scope_policy$
BEGIN
  EXECUTE format(
    'CREATE POLICY institutional_cooperative_read_scopes_tenant_admission ON symphony.institutional_cooperative_read_scopes FOR ALL TO symphony_app, %I USING (true) WITH CHECK (true)',
    current_user
  );
END
$wp6_3_scope_policy$;
CREATE POLICY institutional_cooperative_read_scopes_tenant_scope
  ON symphony.institutional_cooperative_read_scopes AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));
GRANT SELECT ON symphony.institutional_cooperative_read_scopes TO symphony_app;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
  ON symphony.institutional_cooperative_read_scopes FROM symphony_app, PUBLIC;

COMMENT ON TABLE symphony.institutional_cooperative_read_scopes IS
  'WP6.3: explicit same-tenant cooperative read grants bound to an active PFI analyst assignment; app role is read-only.';

COMMIT;
