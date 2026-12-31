BEGIN;

CREATE TABLE symphony.production_cycles (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  project_site_id UUID NOT NULL,
  site_area_id UUID NOT NULL,
  cycle_reference TEXT NOT NULL CHECK (length(trim(cycle_reference)) BETWEEN 1 AND 200),
  crop_reference TEXT NOT NULL CHECK (length(trim(crop_reference)) BETWEEN 1 AND 160),
  started_at TIMESTAMPTZ NOT NULL,
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id),
  FOREIGN KEY (project_site_id,tenant_id) REFERENCES symphony.project_sites(id,tenant_id),
  FOREIGN KEY (tenant_id,project_site_id,site_area_id) REFERENCES symphony.project_site_areas(tenant_id,project_site_id,site_area_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,cycle_reference),
  UNIQUE (id,tenant_id),
  UNIQUE (id,tenant_id,project_id,project_site_id,site_area_id)
);

CREATE TABLE symphony.inventory_items (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  item_reference TEXT NOT NULL CHECK (length(trim(item_reference)) BETWEEN 1 AND 200),
  item_type TEXT NOT NULL CHECK (item_type IN ('input','produce')),
  item_name TEXT NOT NULL CHECK (length(trim(item_name)) BETWEEN 1 AND 200),
  unit TEXT NOT NULL CHECK (length(trim(unit)) BETWEEN 1 AND 50),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,item_reference),
  UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.inventory_lots (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  item_id UUID NOT NULL,
  lot_reference TEXT NOT NULL CHECK (length(trim(lot_reference)) BETWEEN 1 AND 200),
  lot_type TEXT NOT NULL CHECK (lot_type IN ('input','harvest','graded','dried')),
  parent_lot_id UUID,
  production_cycle_id UUID,
  project_site_id UUID,
  site_area_id UUID,
  source_reference TEXT NOT NULL CHECK (length(trim(source_reference)) BETWEEN 1 AND 300),
  occurred_at TIMESTAMPTZ NOT NULL,
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CHECK ((lot_type='input' AND production_cycle_id IS NULL AND project_site_id IS NULL AND site_area_id IS NULL AND parent_lot_id IS NULL)
      OR (lot_type='harvest' AND production_cycle_id IS NOT NULL AND project_site_id IS NOT NULL AND site_area_id IS NOT NULL AND parent_lot_id IS NULL)
      OR (lot_type IN ('graded','dried') AND production_cycle_id IS NOT NULL AND project_site_id IS NOT NULL AND site_area_id IS NOT NULL AND parent_lot_id IS NOT NULL)),
  FOREIGN KEY (project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id),
  FOREIGN KEY (item_id,tenant_id) REFERENCES symphony.inventory_items(id,tenant_id),
  FOREIGN KEY (parent_lot_id,tenant_id,project_id) REFERENCES symphony.inventory_lots(id,tenant_id,project_id),
  FOREIGN KEY (production_cycle_id,tenant_id,project_id,project_site_id,site_area_id) REFERENCES symphony.production_cycles(id,tenant_id,project_id,project_site_id,site_area_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,lot_reference),
  UNIQUE (id,tenant_id),
  UNIQUE (id,tenant_id,project_id)
);

CREATE TABLE symphony.inventory_events (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  event_reference TEXT NOT NULL CHECK (length(trim(event_reference)) BETWEEN 1 AND 200),
  event_type TEXT NOT NULL CHECK (event_type IN ('stock_receipt','member_input_issue','input_application','harvest','grading','drying','storage','delivery')),
  occurred_at TIMESTAMPTZ NOT NULL,
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (project_id,tenant_id) REFERENCES symphony.projects(id,tenant_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,event_reference),
  UNIQUE (id,tenant_id,project_id)
);

CREATE TABLE symphony.inventory_ledger_entries (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  inventory_event_id UUID NOT NULL,
  source_lot_id UUID,
  destination_lot_id UUID,
  source_location_kind TEXT,
  source_location_reference TEXT,
  destination_location_kind TEXT,
  destination_location_reference TEXT,
  quantity NUMERIC(18,3) NOT NULL CHECK (quantity>0),
  unit TEXT NOT NULL CHECK (length(trim(unit)) BETWEEN 1 AND 50),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CHECK ((source_location_kind IS NULL AND source_location_reference IS NULL) OR (source_location_kind IS NOT NULL AND source_location_reference IS NOT NULL)),
  CHECK ((destination_location_kind IS NULL AND destination_location_reference IS NULL) OR (destination_location_kind IS NOT NULL AND destination_location_reference IS NOT NULL)),
  CHECK (source_lot_id IS NOT NULL OR destination_lot_id IS NOT NULL),
  FOREIGN KEY (inventory_event_id,tenant_id,project_id) REFERENCES symphony.inventory_events(id,tenant_id,project_id),
  FOREIGN KEY (source_lot_id,tenant_id,project_id) REFERENCES symphony.inventory_lots(id,tenant_id,project_id),
  FOREIGN KEY (destination_lot_id,tenant_id,project_id) REFERENCES symphony.inventory_lots(id,tenant_id,project_id),
  UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.member_input_issues (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  inventory_lot_id UUID NOT NULL,
  production_cycle_id UUID NOT NULL,
  project_site_id UUID NOT NULL,
  site_area_id UUID NOT NULL,
  member_person_id UUID NOT NULL,
  issue_reference TEXT NOT NULL CHECK (length(trim(issue_reference)) BETWEEN 1 AND 200),
  quantity NUMERIC(18,3) NOT NULL CHECK (quantity>0),
  unit TEXT NOT NULL CHECK (length(trim(unit)) BETWEEN 1 AND 50),
  inventory_event_id UUID NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL,
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (inventory_lot_id,tenant_id,project_id) REFERENCES symphony.inventory_lots(id,tenant_id,project_id),
  FOREIGN KEY (production_cycle_id,tenant_id,project_id,project_site_id,site_area_id) REFERENCES symphony.production_cycles(id,tenant_id,project_id,project_site_id,site_area_id),
  FOREIGN KEY (member_person_id,tenant_id) REFERENCES symphony.persons(id,tenant_id),
  FOREIGN KEY (inventory_event_id,tenant_id,project_id) REFERENCES symphony.inventory_events(id,tenant_id,project_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,issue_reference),
  UNIQUE (id,tenant_id),
  UNIQUE (id,tenant_id,project_id,inventory_lot_id,production_cycle_id,project_site_id,site_area_id,member_person_id)
);

CREATE TABLE symphony.input_applications (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  inventory_lot_id UUID NOT NULL,
  member_input_issue_id UUID NOT NULL,
  production_cycle_id UUID NOT NULL,
  project_site_id UUID NOT NULL,
  site_area_id UUID NOT NULL,
  member_person_id UUID NOT NULL,
  field_activity_id UUID NOT NULL,
  application_reference TEXT NOT NULL CHECK (length(trim(application_reference)) BETWEEN 1 AND 200),
  quantity NUMERIC(18,3) NOT NULL CHECK (quantity>0),
  unit TEXT NOT NULL CHECK (length(trim(unit)) BETWEEN 1 AND 50),
  evidence_reference TEXT NOT NULL CHECK (length(trim(evidence_reference)) BETWEEN 1 AND 300),
  inventory_event_id UUID NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL,
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (inventory_lot_id,tenant_id,project_id) REFERENCES symphony.inventory_lots(id,tenant_id,project_id),
  FOREIGN KEY (member_input_issue_id,tenant_id,project_id,inventory_lot_id,production_cycle_id,project_site_id,site_area_id,member_person_id)
    REFERENCES symphony.member_input_issues(id,tenant_id,project_id,inventory_lot_id,production_cycle_id,project_site_id,site_area_id,member_person_id),
  FOREIGN KEY (production_cycle_id,tenant_id,project_id,project_site_id,site_area_id) REFERENCES symphony.production_cycles(id,tenant_id,project_id,project_site_id,site_area_id),
  FOREIGN KEY (field_activity_id,tenant_id) REFERENCES symphony.activities(id,tenant_id),
  FOREIGN KEY (inventory_event_id,tenant_id,project_id) REFERENCES symphony.inventory_events(id,tenant_id,project_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,application_reference),
  UNIQUE (id,tenant_id),
  UNIQUE (id,tenant_id,project_id,production_cycle_id,project_site_id,site_area_id)
);

CREATE TABLE symphony.inventory_lot_input_applications (
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  inventory_lot_id UUID NOT NULL,
  input_application_id UUID NOT NULL,
  project_id UUID NOT NULL,
  production_cycle_id UUID NOT NULL,
  project_site_id UUID NOT NULL,
  site_area_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  PRIMARY KEY (tenant_id,inventory_lot_id,input_application_id),
  FOREIGN KEY (inventory_lot_id,tenant_id,project_id) REFERENCES symphony.inventory_lots(id,tenant_id,project_id),
  FOREIGN KEY (input_application_id,tenant_id,project_id,production_cycle_id,project_site_id,site_area_id)
    REFERENCES symphony.input_applications(id,tenant_id,project_id,production_cycle_id,project_site_id,site_area_id)
);

CREATE TABLE symphony.inventory_process_events (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  inventory_event_id UUID NOT NULL,
  source_lot_id UUID NOT NULL,
  output_lot_id UUID NOT NULL,
  process_type TEXT NOT NULL CHECK (process_type IN ('grading','drying','storage','delivery')),
  input_quantity NUMERIC(18,3) NOT NULL CHECK (input_quantity>0),
  output_quantity NUMERIC(18,3) NOT NULL CHECK (output_quantity>0),
  loss_quantity NUMERIC(18,3) NOT NULL CHECK (loss_quantity>=0),
  unit TEXT NOT NULL CHECK (length(trim(unit)) BETWEEN 1 AND 50),
  occurred_at TIMESTAMPTZ NOT NULL,
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CHECK (input_quantity=output_quantity+loss_quantity),
  FOREIGN KEY (source_lot_id,tenant_id,project_id) REFERENCES symphony.inventory_lots(id,tenant_id,project_id),
  FOREIGN KEY (output_lot_id,tenant_id,project_id) REFERENCES symphony.inventory_lots(id,tenant_id,project_id),
  FOREIGN KEY (inventory_event_id,tenant_id,project_id) REFERENCES symphony.inventory_events(id,tenant_id,project_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (id,tenant_id),
  UNIQUE (inventory_event_id,tenant_id)
);

CREATE FUNCTION symphony.reject_inventory_genealogy_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'inventory, input application and genealogy records are append-only'; END $$;
CREATE TRIGGER production_cycles_append_only BEFORE UPDATE OR DELETE ON symphony.production_cycles FOR EACH ROW EXECUTE FUNCTION symphony.reject_inventory_genealogy_mutation();
CREATE TRIGGER inventory_items_append_only BEFORE UPDATE OR DELETE ON symphony.inventory_items FOR EACH ROW EXECUTE FUNCTION symphony.reject_inventory_genealogy_mutation();
CREATE TRIGGER inventory_lots_append_only BEFORE UPDATE OR DELETE ON symphony.inventory_lots FOR EACH ROW EXECUTE FUNCTION symphony.reject_inventory_genealogy_mutation();
CREATE TRIGGER inventory_events_append_only BEFORE UPDATE OR DELETE ON symphony.inventory_events FOR EACH ROW EXECUTE FUNCTION symphony.reject_inventory_genealogy_mutation();
CREATE TRIGGER inventory_ledger_entries_append_only BEFORE UPDATE OR DELETE ON symphony.inventory_ledger_entries FOR EACH ROW EXECUTE FUNCTION symphony.reject_inventory_genealogy_mutation();
CREATE TRIGGER member_input_issues_append_only BEFORE UPDATE OR DELETE ON symphony.member_input_issues FOR EACH ROW EXECUTE FUNCTION symphony.reject_inventory_genealogy_mutation();
CREATE TRIGGER input_applications_append_only BEFORE UPDATE OR DELETE ON symphony.input_applications FOR EACH ROW EXECUTE FUNCTION symphony.reject_inventory_genealogy_mutation();
CREATE TRIGGER inventory_lot_input_applications_append_only BEFORE UPDATE OR DELETE ON symphony.inventory_lot_input_applications FOR EACH ROW EXECUTE FUNCTION symphony.reject_inventory_genealogy_mutation();
CREATE TRIGGER inventory_process_events_append_only BEFORE UPDATE OR DELETE ON symphony.inventory_process_events FOR EACH ROW EXECUTE FUNCTION symphony.reject_inventory_genealogy_mutation();

DO $wp06_rls$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['production_cycles','inventory_items','inventory_lots','inventory_events','inventory_ledger_entries','member_input_issues','input_applications','inventory_lot_input_applications','inventory_process_events'] LOOP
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
