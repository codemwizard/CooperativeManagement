BEGIN;

ALTER TABLE symphony.cashbook_entries ADD COLUMN project_id UUID;
ALTER TABLE symphony.cashbook_entries ADD CONSTRAINT cashbook_entry_project_tenant_fk
  FOREIGN KEY (project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id);
CREATE UNIQUE INDEX cashbook_entry_project_pair_uq ON symphony.cashbook_entries(id,tenant_id,project_id);
CREATE UNIQUE INDEX project_funding_arrangement_project_pair_uq ON symphony.project_funding_arrangements(id,tenant_id,project_id);

CREATE TABLE symphony.project_budgets (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  budget_period TEXT NOT NULL CHECK (length(trim(budget_period)) BETWEEN 1 AND 80),
  version INTEGER NOT NULL CHECK (version>0),
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  total_amount NUMERIC(18,2) NOT NULL CHECK (total_amount>0),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,project_id,budget_period,version),
  UNIQUE (id,tenant_id),
  UNIQUE (id,tenant_id,project_id)
);

CREATE TABLE symphony.project_budget_lines (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  budget_id UUID NOT NULL,
  category_code TEXT NOT NULL CHECK (length(trim(category_code)) BETWEEN 1 AND 100),
  description TEXT NOT NULL CHECK (length(trim(description)) BETWEEN 1 AND 300),
  amount NUMERIC(18,2) NOT NULL CHECK (amount>0),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (budget_id,tenant_id,project_id) REFERENCES symphony.project_budgets(id,tenant_id,project_id),
  UNIQUE (id,tenant_id),
  UNIQUE (id,tenant_id,project_id)
);

CREATE TABLE symphony.project_financial_obligations (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  funding_arrangement_id UUID,
  obligation_reference TEXT NOT NULL CHECK (length(trim(obligation_reference)) BETWEEN 1 AND 200),
  obligation_type TEXT NOT NULL CHECK (length(trim(obligation_type)) BETWEEN 1 AND 100),
  amount NUMERIC(18,2) NOT NULL CHECK (amount>0),
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  due_on DATE,
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id),
  FOREIGN KEY (funding_arrangement_id,tenant_id,project_id) REFERENCES symphony.project_funding_arrangements(id,tenant_id,project_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,obligation_reference),
  UNIQUE (id,tenant_id,project_id)
);

CREATE TABLE symphony.project_financial_actuals (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  budget_line_id UUID,
  cashbook_entry_id UUID NOT NULL,
  actual_reference TEXT NOT NULL CHECK (length(trim(actual_reference)) BETWEEN 1 AND 200),
  amount NUMERIC(18,2) NOT NULL CHECK (amount>0),
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id),
  FOREIGN KEY (budget_line_id,tenant_id,project_id) REFERENCES symphony.project_budget_lines(id,tenant_id,project_id),
  FOREIGN KEY (cashbook_entry_id,tenant_id,project_id) REFERENCES symphony.cashbook_entries(id,tenant_id,project_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,actual_reference),
  UNIQUE (cashbook_entry_id,tenant_id),
  UNIQUE (id,tenant_id,project_id)
);

CREATE FUNCTION symphony.reject_project_finance_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'project finance records are append-only'; END $$;
CREATE TRIGGER project_budgets_append_only BEFORE UPDATE OR DELETE ON symphony.project_budgets FOR EACH ROW EXECUTE FUNCTION symphony.reject_project_finance_mutation();
CREATE TRIGGER project_budget_lines_append_only BEFORE UPDATE OR DELETE ON symphony.project_budget_lines FOR EACH ROW EXECUTE FUNCTION symphony.reject_project_finance_mutation();
CREATE TRIGGER project_financial_obligations_append_only BEFORE UPDATE OR DELETE ON symphony.project_financial_obligations FOR EACH ROW EXECUTE FUNCTION symphony.reject_project_finance_mutation();
CREATE TRIGGER project_financial_actuals_append_only BEFORE UPDATE OR DELETE ON symphony.project_financial_actuals FOR EACH ROW EXECUTE FUNCTION symphony.reject_project_finance_mutation();

DO $wp06_rls$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['project_budgets','project_budget_lines','project_financial_obligations','project_financial_actuals'] LOOP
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
