BEGIN;

ALTER TABLE symphony.inventory_events DROP CONSTRAINT inventory_events_event_type_check;
ALTER TABLE symphony.inventory_events ADD CONSTRAINT inventory_events_event_type_check
  CHECK (event_type IN ('stock_receipt','member_input_issue','input_application','input_application_reversal','harvest','grading','drying','storage','delivery'));

CREATE TABLE symphony.input_application_reversals (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  project_id UUID NOT NULL,
  input_application_id UUID NOT NULL,
  inventory_event_id UUID NOT NULL,
  reason TEXT NOT NULL CHECK (length(trim(reason)) BETWEEN 1 AND 500),
  occurred_at TIMESTAMPTZ NOT NULL,
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (input_application_id,tenant_id) REFERENCES symphony.input_applications(id,tenant_id),
  FOREIGN KEY (inventory_event_id,tenant_id,project_id) REFERENCES symphony.inventory_events(id,tenant_id,project_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,input_application_id),
  UNIQUE (inventory_event_id,tenant_id)
);
CREATE TRIGGER input_application_reversals_append_only BEFORE UPDATE OR DELETE ON symphony.input_application_reversals
FOR EACH ROW EXECUTE FUNCTION symphony.reject_inventory_genealogy_mutation();
ALTER TABLE symphony.input_application_reversals ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.input_application_reversals FORCE ROW LEVEL SECURITY;
CREATE POLICY input_application_reversals_tenant_admission ON symphony.input_application_reversals FOR ALL TO PUBLIC USING (true) WITH CHECK (true);
CREATE POLICY input_application_reversals_tenant_scope ON symphony.input_application_reversals AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''))
  WITH CHECK (tenant_id::text=NULLIF(current_setting('app.tenant_id',true),''));
GRANT SELECT,INSERT ON symphony.input_application_reversals TO symphony_app;
REVOKE UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON symphony.input_application_reversals FROM symphony_app,PUBLIC;

COMMIT;
