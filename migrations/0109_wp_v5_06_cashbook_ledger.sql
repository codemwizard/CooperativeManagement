BEGIN;

CREATE TABLE symphony.cashbook_accounts (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  account_reference TEXT NOT NULL CHECK (length(trim(account_reference)) BETWEEN 1 AND 200),
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  created_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (created_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,account_reference),
  UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.cashbook_entries (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  account_id UUID NOT NULL,
  entry_type TEXT NOT NULL CHECK (entry_type IN ('opening','income','expense','transfer','reversal','adjustment')),
  direction TEXT NOT NULL CHECK (direction IN ('credit','debit')),
  amount NUMERIC(18,2) NOT NULL CHECK (amount > 0),
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  source_reference TEXT NOT NULL CHECK (length(trim(source_reference)) BETWEEN 1 AND 300),
  transfer_group_id UUID,
  reverses_entry_id UUID,
  occurred_at TIMESTAMPTZ NOT NULL,
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (account_id,tenant_id) REFERENCES symphony.cashbook_accounts(id,tenant_id),
  FOREIGN KEY (reverses_entry_id,tenant_id) REFERENCES symphony.cashbook_entries(id,tenant_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (id,tenant_id),
  CHECK ((entry_type='reversal') = (reverses_entry_id IS NOT NULL)),
  CHECK ((entry_type='transfer') = (transfer_group_id IS NOT NULL))
);
CREATE UNIQUE INDEX cashbook_entry_reversal_once_uq ON symphony.cashbook_entries(tenant_id,reverses_entry_id) WHERE entry_type='reversal';
CREATE UNIQUE INDEX cashbook_opening_once_uq ON symphony.cashbook_entries(tenant_id,account_id) WHERE entry_type='opening';
CREATE INDEX cashbook_entries_account_time_idx ON symphony.cashbook_entries(tenant_id,account_id,occurred_at,recorded_at,id);

CREATE TABLE symphony.cashbook_reconciliations (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  account_id UUID NOT NULL,
  statement_closing_balance NUMERIC(18,2) NOT NULL,
  calculated_closing_balance NUMERIC(18,2) NOT NULL,
  difference NUMERIC(18,2) NOT NULL,
  matched BOOLEAN NOT NULL,
  reconciled_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (account_id,tenant_id) REFERENCES symphony.cashbook_accounts(id,tenant_id),
  FOREIGN KEY (reconciled_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (id,tenant_id)
);

CREATE FUNCTION symphony.reject_cashbook_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'cashbook records are append-only'; END $$;
CREATE TRIGGER cashbook_accounts_append_only BEFORE UPDATE OR DELETE ON symphony.cashbook_accounts
FOR EACH ROW EXECUTE FUNCTION symphony.reject_cashbook_mutation();
CREATE TRIGGER cashbook_entries_append_only BEFORE UPDATE OR DELETE ON symphony.cashbook_entries
FOR EACH ROW EXECUTE FUNCTION symphony.reject_cashbook_mutation();
CREATE TRIGGER cashbook_reconciliations_append_only BEFORE UPDATE OR DELETE ON symphony.cashbook_reconciliations
FOR EACH ROW EXECUTE FUNCTION symphony.reject_cashbook_mutation();

DO $wp06_rls$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['cashbook_accounts','cashbook_entries','cashbook_reconciliations'] LOOP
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
