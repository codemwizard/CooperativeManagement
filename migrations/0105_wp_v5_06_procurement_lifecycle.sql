BEGIN;

CREATE TABLE symphony.purchase_orders (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  supplier_reference TEXT NOT NULL CHECK (length(trim(supplier_reference)) BETWEEN 1 AND 200),
  order_reference TEXT NOT NULL CHECK (length(trim(order_reference)) BETWEEN 1 AND 200),
  project_reference TEXT NOT NULL CHECK (length(trim(project_reference)) BETWEEN 1 AND 200),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  UNIQUE (tenant_id, order_reference),
  UNIQUE (id, tenant_id)
);

CREATE TABLE symphony.purchase_order_lines (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  purchase_order_id UUID NOT NULL,
  item_reference TEXT NOT NULL CHECK (length(trim(item_reference)) BETWEEN 1 AND 200),
  ordered_quantity NUMERIC(18,3) NOT NULL CHECK (ordered_quantity > 0),
  unit TEXT NOT NULL CHECK (length(trim(unit)) BETWEEN 1 AND 50),
  unit_price NUMERIC(18,2) NOT NULL CHECK (unit_price >= 0),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (purchase_order_id, tenant_id) REFERENCES symphony.purchase_orders(id, tenant_id),
  UNIQUE (id, tenant_id)
);

CREATE TABLE symphony.goods_receipts (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  purchase_order_id UUID NOT NULL,
  received_reference TEXT NOT NULL CHECK (length(trim(received_reference)) BETWEEN 1 AND 200),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (purchase_order_id, tenant_id) REFERENCES symphony.purchase_orders(id, tenant_id),
  UNIQUE (tenant_id, received_reference),
  UNIQUE (id, tenant_id)
);

CREATE TABLE symphony.goods_receipt_lines (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  goods_receipt_id UUID NOT NULL,
  purchase_order_line_id UUID NOT NULL,
  received_quantity NUMERIC(18,3) NOT NULL CHECK (received_quantity >= 0),
  discrepancy_code TEXT CHECK (discrepancy_code IS NULL OR length(trim(discrepancy_code)) BETWEEN 1 AND 80),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (goods_receipt_id, tenant_id) REFERENCES symphony.goods_receipts(id, tenant_id),
  FOREIGN KEY (purchase_order_line_id, tenant_id) REFERENCES symphony.purchase_order_lines(id, tenant_id),
  UNIQUE (id, tenant_id)
);

CREATE TABLE symphony.supplier_invoices (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  purchase_order_id UUID NOT NULL,
  invoice_reference TEXT NOT NULL CHECK (length(trim(invoice_reference)) BETWEEN 1 AND 200),
  amount NUMERIC(18,2) NOT NULL CHECK (amount >= 0),
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (purchase_order_id, tenant_id) REFERENCES symphony.purchase_orders(id, tenant_id),
  UNIQUE (tenant_id, invoice_reference),
  UNIQUE (id, tenant_id)
);

DO $wp06_rls$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['purchase_orders','purchase_order_lines','goods_receipts','goods_receipt_lines','supplier_invoices'] LOOP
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
