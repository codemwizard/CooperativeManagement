BEGIN;

DROP POLICY input_application_reversals_tenant_admission ON symphony.input_application_reversals;
CREATE POLICY input_application_reversals_tenant_admission
  ON symphony.input_application_reversals
  FOR ALL TO symphony_app, symphony
  USING (true)
  WITH CHECK (true);

COMMIT;
