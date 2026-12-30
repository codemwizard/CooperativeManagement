BEGIN;

DO $policies$
DECLARE
  table_name TEXT;
  table_names TEXT[] := ARRAY[
    'evidence_acquisition_sessions',
    'evidence_acquisition_chunks',
    'evidence_acquisition_finalizations',
    'evidence_acquisition_events',
    'evidence_authority_evaluation_events'
  ];
BEGIN
  FOREACH table_name IN ARRAY table_names LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON symphony.%I', table_name || '_app_admission', table_name);
    EXECUTE format('DROP POLICY IF EXISTS %I ON symphony.%I', table_name || '_tenant_admission', table_name);
    EXECUTE format(
      'CREATE POLICY %I ON symphony.%I FOR ALL TO symphony_app, %I USING (true) WITH CHECK (true)',
      table_name || '_tenant_admission', table_name, current_user
    );
  END LOOP;
END
$policies$;

COMMIT;
