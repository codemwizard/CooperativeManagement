BEGIN;
CREATE POLICY wp501_tenant_provisioner_select
  ON symphony.tenants FOR SELECT TO CURRENT_USER USING (true);
COMMIT;
