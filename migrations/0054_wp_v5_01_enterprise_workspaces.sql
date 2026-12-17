BEGIN;
ALTER TABLE symphony.enterprise_profiles
  ADD COLUMN workspace_tenant_id UUID REFERENCES symphony.tenants(id);
ALTER TABLE symphony.enterprise_profiles
  ADD CONSTRAINT enterprise_workspace_separate_ck CHECK (workspace_tenant_id IS NULL OR workspace_tenant_id <> tenant_id);

COMMIT;
