BEGIN;
-- The SECURITY DEFINER provisioners are owned by the migration/service role.
-- Permit that narrowly controlled execution role to insert a workspace tenant;
-- the application role receives EXECUTE only on the constrained functions.
CREATE POLICY wp501_tenant_provisioner_insert
  ON symphony.tenants FOR INSERT TO CURRENT_USER WITH CHECK (true);
COMMIT;
