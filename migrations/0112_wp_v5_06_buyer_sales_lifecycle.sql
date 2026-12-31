BEGIN;

CREATE TABLE symphony.buyer_profiles (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  buyer_reference TEXT NOT NULL CHECK (length(trim(buyer_reference)) BETWEEN 1 AND 200),
  buyer_name TEXT NOT NULL CHECK (length(trim(buyer_name)) BETWEEN 1 AND 200),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,buyer_reference),
  UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.product_specifications (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  buyer_profile_id UUID NOT NULL,
  specification_key TEXT NOT NULL CHECK (length(trim(specification_key)) BETWEEN 1 AND 160),
  version INTEGER NOT NULL CHECK (version>0),
  commodity TEXT NOT NULL CHECK (length(trim(commodity)) BETWEEN 1 AND 120),
  variety TEXT NOT NULL CHECK (length(trim(variety)) BETWEEN 1 AND 120),
  specification_text TEXT NOT NULL CHECK (length(trim(specification_text)) BETWEEN 1 AND 2000),
  effective_from DATE NOT NULL,
  effective_until DATE,
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CHECK (effective_until IS NULL OR effective_until>=effective_from),
  FOREIGN KEY (buyer_profile_id,tenant_id) REFERENCES symphony.buyer_profiles(id,tenant_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,buyer_profile_id,specification_key,version),
  UNIQUE (id,tenant_id),
  UNIQUE (id,tenant_id,buyer_profile_id)
);

CREATE TABLE symphony.sales_orders (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  order_reference TEXT NOT NULL CHECK (length(trim(order_reference)) BETWEEN 1 AND 200),
  buyer_profile_id UUID NOT NULL,
  product_specification_id UUID NOT NULL,
  project_id UUID NOT NULL,
  lot_reference TEXT NOT NULL CHECK (length(trim(lot_reference)) BETWEEN 1 AND 200),
  commercial_status TEXT NOT NULL CHECK (commercial_status IN ('indicative','binding')),
  ordered_quantity NUMERIC(18,3) NOT NULL CHECK (ordered_quantity>0),
  unit TEXT NOT NULL CHECK (length(trim(unit)) BETWEEN 1 AND 50),
  unit_price NUMERIC(18,2) NOT NULL CHECK (unit_price>=0),
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (buyer_profile_id,tenant_id) REFERENCES symphony.buyer_profiles(id,tenant_id),
  FOREIGN KEY (product_specification_id,tenant_id,buyer_profile_id) REFERENCES symphony.product_specifications(id,tenant_id,buyer_profile_id),
  FOREIGN KEY (project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,order_reference),
  UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.delivery_acceptances (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  sales_order_id UUID NOT NULL,
  delivery_reference TEXT NOT NULL CHECK (length(trim(delivery_reference)) BETWEEN 1 AND 200),
  delivered_quantity NUMERIC(18,3) NOT NULL CHECK (delivered_quantity>0),
  accepted_quantity NUMERIC(18,3) NOT NULL CHECK (accepted_quantity>=0),
  rejected_quantity NUMERIC(18,3) NOT NULL CHECK (rejected_quantity>=0),
  unit TEXT NOT NULL CHECK (length(trim(unit)) BETWEEN 1 AND 50),
  rejection_reason TEXT,
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CHECK (accepted_quantity+rejected_quantity=delivered_quantity),
  CHECK ((rejected_quantity=0 AND rejection_reason IS NULL) OR (rejected_quantity>0 AND length(trim(rejection_reason)) BETWEEN 1 AND 500)),
  FOREIGN KEY (sales_order_id,tenant_id) REFERENCES symphony.sales_orders(id,tenant_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,delivery_reference),
  UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.sales_invoices (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  sales_order_id UUID NOT NULL,
  invoice_reference TEXT NOT NULL CHECK (length(trim(invoice_reference)) BETWEEN 1 AND 200),
  amount NUMERIC(18,2) NOT NULL CHECK (amount>0),
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (sales_order_id,tenant_id) REFERENCES symphony.sales_orders(id,tenant_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,invoice_reference),
  UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.payment_evidence (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  sales_invoice_id UUID NOT NULL,
  payment_reference TEXT NOT NULL CHECK (length(trim(payment_reference)) BETWEEN 1 AND 200),
  amount NUMERIC(18,2) NOT NULL CHECK (amount>0),
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  payment_status TEXT NOT NULL CHECK (payment_status IN ('reported','confirmed')),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (sales_invoice_id,tenant_id) REFERENCES symphony.sales_invoices(id,tenant_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,payment_reference),
  UNIQUE (id,tenant_id)
);

CREATE FUNCTION symphony.reject_buyer_sales_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'buyer and sales lifecycle records are append-only'; END $$;
CREATE TRIGGER buyer_profiles_append_only BEFORE UPDATE OR DELETE ON symphony.buyer_profiles FOR EACH ROW EXECUTE FUNCTION symphony.reject_buyer_sales_mutation();
CREATE TRIGGER product_specifications_append_only BEFORE UPDATE OR DELETE ON symphony.product_specifications FOR EACH ROW EXECUTE FUNCTION symphony.reject_buyer_sales_mutation();
CREATE TRIGGER sales_orders_append_only BEFORE UPDATE OR DELETE ON symphony.sales_orders FOR EACH ROW EXECUTE FUNCTION symphony.reject_buyer_sales_mutation();
CREATE TRIGGER delivery_acceptances_append_only BEFORE UPDATE OR DELETE ON symphony.delivery_acceptances FOR EACH ROW EXECUTE FUNCTION symphony.reject_buyer_sales_mutation();
CREATE TRIGGER sales_invoices_append_only BEFORE UPDATE OR DELETE ON symphony.sales_invoices FOR EACH ROW EXECUTE FUNCTION symphony.reject_buyer_sales_mutation();
CREATE TRIGGER payment_evidence_append_only BEFORE UPDATE OR DELETE ON symphony.payment_evidence FOR EACH ROW EXECUTE FUNCTION symphony.reject_buyer_sales_mutation();

DO $wp06_rls$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['buyer_profiles','product_specifications','sales_orders','delivery_acceptances','sales_invoices','payment_evidence'] LOOP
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
