BEGIN;

CREATE TABLE symphony.equipment_suppliers (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  supplier_reference TEXT NOT NULL CHECK (length(trim(supplier_reference)) BETWEEN 1 AND 200),
  supplier_name TEXT NOT NULL CHECK (length(trim(supplier_name)) BETWEEN 1 AND 200),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,supplier_reference),
  UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.equipment_financiers (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  financier_reference TEXT NOT NULL CHECK (length(trim(financier_reference)) BETWEEN 1 AND 200),
  financier_name TEXT NOT NULL CHECK (length(trim(financier_name)) BETWEEN 1 AND 200),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,financier_reference),
  UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.equipment_assessments (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  supplier_id UUID NOT NULL,
  assessment_reference TEXT NOT NULL CHECK (length(trim(assessment_reference)) BETWEEN 1 AND 200),
  equipment_description TEXT NOT NULL CHECK (length(trim(equipment_description)) BETWEEN 1 AND 500),
  assessment_status TEXT NOT NULL CHECK (assessment_status IN ('recorded','requires_follow_up')),
  assessment_notes TEXT NOT NULL CHECK (length(trim(assessment_notes)) BETWEEN 1 AND 1000),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (supplier_id,tenant_id) REFERENCES symphony.equipment_suppliers(id,tenant_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,assessment_reference),
  UNIQUE (id,tenant_id,supplier_id)
);

CREATE TABLE symphony.equipment_quotations (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  supplier_id UUID NOT NULL,
  assessment_id UUID NOT NULL,
  quotation_reference TEXT NOT NULL CHECK (length(trim(quotation_reference)) BETWEEN 1 AND 200),
  equipment_description TEXT NOT NULL CHECK (length(trim(equipment_description)) BETWEEN 1 AND 500),
  quoted_amount NUMERIC(18,2) NOT NULL CHECK (quoted_amount>0),
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  supplier_terms_reference TEXT NOT NULL CHECK (length(trim(supplier_terms_reference)) BETWEEN 1 AND 300),
  valid_until DATE,
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (supplier_id,tenant_id) REFERENCES symphony.equipment_suppliers(id,tenant_id),
  FOREIGN KEY (assessment_id,tenant_id,supplier_id) REFERENCES symphony.equipment_assessments(id,tenant_id,supplier_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,quotation_reference),
  UNIQUE (id,tenant_id,supplier_id)
);

CREATE TABLE symphony.equipment_purchases (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  supplier_id UUID NOT NULL,
  quotation_id UUID NOT NULL,
  financier_id UUID,
  equipment_reference TEXT NOT NULL CHECK (length(trim(equipment_reference)) BETWEEN 1 AND 200),
  asset_reference TEXT NOT NULL CHECK (length(trim(asset_reference)) BETWEEN 1 AND 200),
  purchase_reference TEXT NOT NULL CHECK (length(trim(purchase_reference)) BETWEEN 1 AND 200),
  purchased_amount NUMERIC(18,2) NOT NULL CHECK (purchased_amount>0),
  currency CHAR(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  supplier_terms_reference TEXT NOT NULL CHECK (length(trim(supplier_terms_reference)) BETWEEN 1 AND 300),
  financier_terms_reference TEXT,
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CHECK ((financier_id IS NULL AND financier_terms_reference IS NULL) OR (financier_id IS NOT NULL AND financier_terms_reference IS NOT NULL AND length(trim(financier_terms_reference)) BETWEEN 1 AND 300)),
  FOREIGN KEY (supplier_id,tenant_id) REFERENCES symphony.equipment_suppliers(id,tenant_id),
  FOREIGN KEY (quotation_id,tenant_id,supplier_id) REFERENCES symphony.equipment_quotations(id,tenant_id,supplier_id),
  FOREIGN KEY (financier_id,tenant_id) REFERENCES symphony.equipment_financiers(id,tenant_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,purchase_reference),
  UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.equipment_lifecycle_events (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  purchase_id UUID NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('purchased','delivered','installed','commissioned','service')),
  event_reference TEXT NOT NULL CHECK (length(trim(event_reference)) BETWEEN 1 AND 200),
  details TEXT NOT NULL CHECK (length(trim(details)) BETWEEN 1 AND 1000),
  evidence_reference TEXT,
  recorded_by_user_id UUID NOT NULL,
  sequence INTEGER NOT NULL CHECK (sequence>0),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CHECK ((event_type='commissioned' AND evidence_reference IS NOT NULL AND length(trim(evidence_reference)) BETWEEN 1 AND 500) OR (event_type<>'commissioned' AND evidence_reference IS NULL)),
  FOREIGN KEY (purchase_id,tenant_id) REFERENCES symphony.equipment_purchases(id,tenant_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,event_reference),
  UNIQUE (purchase_id,sequence),
  UNIQUE (id,tenant_id)
);
CREATE UNIQUE INDEX equipment_lifecycle_single_transition_uq ON symphony.equipment_lifecycle_events(purchase_id,event_type) WHERE event_type IN ('purchased','delivered','installed','commissioned');

CREATE FUNCTION symphony.reject_equipment_lifecycle_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'supplier and equipment lifecycle records are append-only'; END $$;
CREATE TRIGGER equipment_suppliers_append_only BEFORE UPDATE OR DELETE ON symphony.equipment_suppliers FOR EACH ROW EXECUTE FUNCTION symphony.reject_equipment_lifecycle_mutation();
CREATE TRIGGER equipment_financiers_append_only BEFORE UPDATE OR DELETE ON symphony.equipment_financiers FOR EACH ROW EXECUTE FUNCTION symphony.reject_equipment_lifecycle_mutation();
CREATE TRIGGER equipment_assessments_append_only BEFORE UPDATE OR DELETE ON symphony.equipment_assessments FOR EACH ROW EXECUTE FUNCTION symphony.reject_equipment_lifecycle_mutation();
CREATE TRIGGER equipment_quotations_append_only BEFORE UPDATE OR DELETE ON symphony.equipment_quotations FOR EACH ROW EXECUTE FUNCTION symphony.reject_equipment_lifecycle_mutation();
CREATE TRIGGER equipment_purchases_append_only BEFORE UPDATE OR DELETE ON symphony.equipment_purchases FOR EACH ROW EXECUTE FUNCTION symphony.reject_equipment_lifecycle_mutation();
CREATE TRIGGER equipment_lifecycle_events_append_only BEFORE UPDATE OR DELETE ON symphony.equipment_lifecycle_events FOR EACH ROW EXECUTE FUNCTION symphony.reject_equipment_lifecycle_mutation();

DO $wp06_rls$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['equipment_suppliers','equipment_financiers','equipment_assessments','equipment_quotations','equipment_purchases','equipment_lifecycle_events'] LOOP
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
