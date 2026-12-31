BEGIN;

CREATE TABLE symphony.business_plan_versions (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  plan_key TEXT NOT NULL CHECK (length(trim(plan_key)) BETWEEN 1 AND 160),
  version INTEGER NOT NULL CHECK (version>0),
  based_on_version_id UUID,
  plan_period TEXT NOT NULL CHECK (length(trim(plan_period)) BETWEEN 1 AND 120),
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id),
  FOREIGN KEY (based_on_version_id,tenant_id) REFERENCES symphony.business_plan_versions(id,tenant_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,project_id,plan_key,version),
  UNIQUE (id,tenant_id),
  UNIQUE (id,tenant_id,project_id)
);

CREATE TABLE symphony.business_plan_assumptions (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  business_plan_version_id UUID NOT NULL,
  assumption_key TEXT NOT NULL CHECK (assumption_key IN ('yield','price','cost','timing','loss')),
  numeric_value NUMERIC(18,4) NOT NULL CHECK (numeric_value>=0),
  unit TEXT NOT NULL CHECK (length(trim(unit)) BETWEEN 1 AND 40),
  source_reference TEXT NOT NULL CHECK (length(trim(source_reference)) BETWEEN 1 AND 300),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (business_plan_version_id,tenant_id) REFERENCES symphony.business_plan_versions(id,tenant_id),
  UNIQUE (tenant_id,business_plan_version_id,assumption_key),
  UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.sensitivity_scenario_runs (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  business_plan_version_id UUID NOT NULL,
  scenario_reference TEXT NOT NULL CHECK (length(trim(scenario_reference)) BETWEEN 1 AND 200),
  calculation_version TEXT NOT NULL CHECK (length(trim(calculation_version)) BETWEEN 1 AND 40),
  input_overrides JSONB NOT NULL CHECK (jsonb_typeof(input_overrides)='object'),
  effective_assumptions JSONB NOT NULL CHECK (jsonb_typeof(effective_assumptions)='object'),
  result_snapshot JSONB NOT NULL CHECK (jsonb_typeof(result_snapshot)='object'),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (business_plan_version_id,tenant_id) REFERENCES symphony.business_plan_versions(id,tenant_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,scenario_reference),
  UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.plan_variances (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  business_plan_version_id UUID NOT NULL,
  project_id UUID NOT NULL,
  planned_cost NUMERIC(18,2) NOT NULL CHECK (planned_cost>=0),
  actual_cost NUMERIC(18,2) NOT NULL CHECK (actual_cost>=0),
  variance_amount NUMERIC(18,2) NOT NULL,
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  source_actual_count INTEGER NOT NULL CHECK (source_actual_count>0),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (business_plan_version_id,tenant_id,project_id) REFERENCES symphony.business_plan_versions(id,tenant_id,project_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,business_plan_version_id),
  UNIQUE (id,tenant_id),
  UNIQUE (id,tenant_id,project_id)
);

CREATE TABLE symphony.plan_variance_sources (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  plan_variance_id UUID NOT NULL,
  project_financial_actual_id UUID NOT NULL,
  project_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (plan_variance_id,tenant_id,project_id) REFERENCES symphony.plan_variances(id,tenant_id,project_id),
  FOREIGN KEY (project_financial_actual_id,tenant_id,project_id) REFERENCES symphony.project_financial_actuals(id,tenant_id,project_id),
  UNIQUE (tenant_id,plan_variance_id,project_financial_actual_id)
);

CREATE FUNCTION symphony.reject_business_plan_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'business plans, assumptions, scenarios and variances are append-only'; END $$;
CREATE TRIGGER business_plan_versions_append_only BEFORE UPDATE OR DELETE ON symphony.business_plan_versions FOR EACH ROW EXECUTE FUNCTION symphony.reject_business_plan_mutation();
CREATE TRIGGER business_plan_assumptions_append_only BEFORE UPDATE OR DELETE ON symphony.business_plan_assumptions FOR EACH ROW EXECUTE FUNCTION symphony.reject_business_plan_mutation();
CREATE TRIGGER sensitivity_scenario_runs_append_only BEFORE UPDATE OR DELETE ON symphony.sensitivity_scenario_runs FOR EACH ROW EXECUTE FUNCTION symphony.reject_business_plan_mutation();
CREATE TRIGGER plan_variances_append_only BEFORE UPDATE OR DELETE ON symphony.plan_variances FOR EACH ROW EXECUTE FUNCTION symphony.reject_business_plan_mutation();
CREATE TRIGGER plan_variance_sources_append_only BEFORE UPDATE OR DELETE ON symphony.plan_variance_sources FOR EACH ROW EXECUTE FUNCTION symphony.reject_business_plan_mutation();

DO $wp06_rls$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['business_plan_versions','business_plan_assumptions','sensitivity_scenario_runs','plan_variances','plan_variance_sources'] LOOP
    EXECUTE format('ALTER TABLE symphony.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('ALTER TABLE symphony.%I FORCE ROW LEVEL SECURITY', table_name);
    EXECUTE format('CREATE POLICY %I ON symphony.%I FOR ALL TO symphony_app, %I USING (true) WITH CHECK (true)', table_name || '_tenant_admission', table_name, current_user);
    EXECUTE format('CREATE POLICY %I ON symphony.%I AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) WITH CHECK (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))', table_name || '_tenant_scope', table_name);
    EXECUTE format('GRANT SELECT, INSERT ON symphony.%I TO symphony_app', table_name);
    EXECUTE format('REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.%I FROM symphony_app, PUBLIC', table_name);
  END LOOP;
END
$wp06_rls$;

COMMIT;
