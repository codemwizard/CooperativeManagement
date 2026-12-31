BEGIN;

CREATE TABLE symphony.requirement_catalogue_entries (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  requirement_key TEXT NOT NULL CHECK (length(trim(requirement_key)) BETWEEN 1 AND 120),
  version INTEGER NOT NULL CHECK (version>0),
  source_type TEXT NOT NULL CHECK (source_type IN ('statutory','lender','buyer','sponsor')),
  source_name TEXT NOT NULL CHECK (length(trim(source_name)) BETWEEN 1 AND 200),
  source_reference TEXT NOT NULL CHECK (length(trim(source_reference)) BETWEEN 1 AND 300),
  authority_name TEXT NOT NULL CHECK (length(trim(authority_name)) BETWEEN 1 AND 200),
  effective_from DATE NOT NULL,
  effective_until DATE,
  category TEXT NOT NULL CHECK (length(trim(category)) BETWEEN 1 AND 100),
  description TEXT NOT NULL CHECK (length(trim(description)) BETWEEN 1 AND 1000),
  record_status TEXT NOT NULL CHECK (record_status IN ('active','inactive')),
  legal_validation_status TEXT NOT NULL DEFAULT 'needs_legal_validation'
    CHECK (legal_validation_status IN ('needs_legal_validation','text_checked','validated')),
  published_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CHECK (effective_until IS NULL OR effective_until>=effective_from),
  FOREIGN KEY (published_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,requirement_key,version),
  UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.requirement_applicability_rules (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  requirement_entry_id UUID NOT NULL,
  legal_form TEXT NOT NULL CHECK (length(trim(legal_form)) BETWEEN 1 AND 100),
  applicability TEXT NOT NULL CHECK (applicability IN ('applicable','not_applicable','review_required')),
  rationale TEXT NOT NULL CHECK (length(trim(rationale)) BETWEEN 1 AND 1000),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (requirement_entry_id,tenant_id) REFERENCES symphony.requirement_catalogue_entries(id,tenant_id),
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (tenant_id,requirement_entry_id,legal_form),
  UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.requirement_applicability_evaluations (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  legal_form TEXT NOT NULL CHECK (length(trim(legal_form)) BETWEEN 1 AND 100),
  as_of_date DATE NOT NULL,
  evaluation_status TEXT NOT NULL CHECK (evaluation_status='evaluated'),
  context_snapshot JSONB NOT NULL CHECK (jsonb_typeof(context_snapshot)='object'),
  result_snapshot JSONB NOT NULL CHECK (jsonb_typeof(result_snapshot)='array'),
  evaluated_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (evaluated_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id),
  UNIQUE (id,tenant_id)
);

CREATE FUNCTION symphony.reject_requirement_catalogue_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'requirement catalogue and applicability records are append-only'; END $$;
CREATE TRIGGER requirement_catalogue_entries_append_only BEFORE UPDATE OR DELETE ON symphony.requirement_catalogue_entries FOR EACH ROW EXECUTE FUNCTION symphony.reject_requirement_catalogue_mutation();
CREATE TRIGGER requirement_applicability_rules_append_only BEFORE UPDATE OR DELETE ON symphony.requirement_applicability_rules FOR EACH ROW EXECUTE FUNCTION symphony.reject_requirement_catalogue_mutation();
CREATE TRIGGER requirement_applicability_evaluations_append_only BEFORE UPDATE OR DELETE ON symphony.requirement_applicability_evaluations FOR EACH ROW EXECUTE FUNCTION symphony.reject_requirement_catalogue_mutation();

DO $wp06_rls$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['requirement_catalogue_entries','requirement_applicability_rules','requirement_applicability_evaluations'] LOOP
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
