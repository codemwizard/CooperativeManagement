BEGIN;
CREATE TABLE symphony.project_funding_arrangements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  funding_source TEXT NOT NULL CHECK (length(trim(funding_source)) BETWEEN 1 AND 200),
  amount NUMERIC(18,2) NOT NULL CHECK (amount>0),
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  recorded_by_actor_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  UNIQUE (id,tenant_id),
  FOREIGN KEY (project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id),
  FOREIGN KEY (recorded_by_actor_id,tenant_id) REFERENCES symphony.users(id,tenant_id)
);
ALTER TABLE symphony.project_funding_arrangements ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.project_funding_arrangements FORCE ROW LEVEL SECURITY;
CREATE POLICY project_funding_arrangements_tenant_admission ON symphony.project_funding_arrangements FOR ALL TO symphony_app USING (true) WITH CHECK (true);
CREATE POLICY project_funding_arrangements_tenant_scope ON symphony.project_funding_arrangements AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''))
  WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
GRANT SELECT,INSERT ON symphony.project_funding_arrangements TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE ON symphony.project_funding_arrangements FROM symphony_app;
COMMIT;
