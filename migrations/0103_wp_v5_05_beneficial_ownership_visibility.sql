BEGIN;

CREATE TABLE symphony.company_beneficial_owner_versions (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  enterprise_id UUID NOT NULL,
  owner_person_id UUID NOT NULL,
  ownership_percentage NUMERIC(7,4) NOT NULL CHECK (ownership_percentage > 0 AND ownership_percentage <= 100),
  source_evidence_version_id UUID NOT NULL REFERENCES symphony.evidence_versions(id),
  owner_profile JSONB NOT NULL CHECK (jsonb_typeof(owner_profile) = 'object'),
  record_version INTEGER NOT NULL CHECK (record_version > 0),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT company_beneficial_owner_enterprise_fk FOREIGN KEY (enterprise_id,tenant_id)
    REFERENCES symphony.enterprise_profiles(id,tenant_id),
  CONSTRAINT company_beneficial_owner_person_fk FOREIGN KEY (owner_person_id,tenant_id)
    REFERENCES symphony.persons(id,tenant_id),
  CONSTRAINT company_beneficial_owner_recorder_fk FOREIGN KEY (recorded_by_user_id,tenant_id)
    REFERENCES symphony.users(id,tenant_id),
  CONSTRAINT company_beneficial_owner_version_uq UNIQUE (tenant_id,enterprise_id,owner_person_id,record_version),
  CONSTRAINT company_beneficial_owner_id_tenant_key UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.company_beneficial_owner_visibility_grants (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  enterprise_id UUID NOT NULL,
  viewer_user_id UUID NOT NULL,
  purpose TEXT NOT NULL CHECK (length(trim(purpose)) BETWEEN 1 AND 120),
  allowed_fields JSONB NOT NULL CHECK (jsonb_typeof(allowed_fields) = 'array'),
  source_ref TEXT NOT NULL CHECK (length(trim(source_ref)) BETWEEN 1 AND 500),
  granted_by_user_id UUID NOT NULL,
  active_from TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT beneficial_owner_grant_enterprise_fk FOREIGN KEY (enterprise_id,tenant_id)
    REFERENCES symphony.enterprise_profiles(id,tenant_id),
  CONSTRAINT beneficial_owner_grant_viewer_fk FOREIGN KEY (viewer_user_id,tenant_id)
    REFERENCES symphony.users(id,tenant_id),
  CONSTRAINT beneficial_owner_grant_grantor_fk FOREIGN KEY (granted_by_user_id,tenant_id)
    REFERENCES symphony.users(id,tenant_id),
  CONSTRAINT beneficial_owner_grant_period_ck CHECK (expires_at IS NULL OR expires_at > active_from),
  CONSTRAINT beneficial_owner_grant_id_tenant_key UNIQUE (id,tenant_id)
);

CREATE TABLE symphony.company_beneficial_owner_access_events (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  enterprise_id UUID NOT NULL,
  viewer_user_id UUID NOT NULL,
  purpose TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('allowed','denied')),
  allowed_fields JSONB NOT NULL CHECK (jsonb_typeof(allowed_fields) = 'array'),
  rationale TEXT NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT beneficial_owner_access_enterprise_fk FOREIGN KEY (enterprise_id,tenant_id)
    REFERENCES symphony.enterprise_profiles(id,tenant_id),
  CONSTRAINT beneficial_owner_access_viewer_fk FOREIGN KEY (viewer_user_id,tenant_id)
    REFERENCES symphony.users(id,tenant_id)
);

DO $beneficial_owner_rls$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['company_beneficial_owner_versions','company_beneficial_owner_visibility_grants','company_beneficial_owner_access_events'] LOOP
    EXECUTE format('ALTER TABLE symphony.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('ALTER TABLE symphony.%I FORCE ROW LEVEL SECURITY', table_name);
    EXECUTE format('CREATE POLICY %I ON symphony.%I FOR ALL TO symphony_app, %I USING (true) WITH CHECK (true)', table_name || '_tenant_admission', table_name, current_user);
    EXECUTE format('CREATE POLICY %I ON symphony.%I AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) WITH CHECK (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))', table_name || '_tenant_scope', table_name);
    EXECUTE format('GRANT SELECT, INSERT ON symphony.%I TO symphony_app', table_name);
    EXECUTE format('REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.%I FROM symphony_app, PUBLIC', table_name);
  END LOOP;
END
$beneficial_owner_rls$;

COMMIT;
