BEGIN;

CREATE TABLE symphony.company_signing_mandate_versions (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  enterprise_id UUID NOT NULL,
  mandate_key TEXT NOT NULL CHECK (length(trim(mandate_key)) BETWEEN 1 AND 160),
  mandate_version INTEGER NOT NULL CHECK (mandate_version > 0),
  signer_user_id UUID NOT NULL,
  subject_scope JSONB NOT NULL CHECK (jsonb_typeof(subject_scope) = 'object'),
  amount_limit NUMERIC(18,2),
  currency_code TEXT,
  effective_from TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  source_evidence_version_id UUID NOT NULL REFERENCES symphony.evidence_versions(id),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT company_signing_mandate_enterprise_fk FOREIGN KEY (enterprise_id,tenant_id)
    REFERENCES symphony.enterprise_profiles(id,tenant_id),
  CONSTRAINT company_signing_mandate_signer_fk FOREIGN KEY (signer_user_id,tenant_id)
    REFERENCES symphony.users(id,tenant_id),
  CONSTRAINT company_signing_mandate_recorder_fk FOREIGN KEY (recorded_by_user_id,tenant_id)
    REFERENCES symphony.users(id,tenant_id),
  CONSTRAINT company_signing_mandate_amount_ck CHECK (amount_limit IS NULL OR amount_limit >= 0),
  CONSTRAINT company_signing_mandate_currency_ck CHECK ((amount_limit IS NULL) = (currency_code IS NULL)),
  CONSTRAINT company_signing_mandate_period_ck CHECK (expires_at > effective_from),
  CONSTRAINT company_signing_mandate_version_uq UNIQUE (tenant_id,enterprise_id,mandate_key,mandate_version),
  CONSTRAINT company_signing_mandate_id_tenant_key UNIQUE (id,tenant_id)
);
CREATE INDEX company_signing_mandate_resolution_idx
  ON symphony.company_signing_mandate_versions (tenant_id,enterprise_id,mandate_key,mandate_version DESC);

CREATE TABLE symphony.company_signing_mandate_events (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  mandate_version_id UUID NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('mandate_recorded','signature_authorized','signature_denied')),
  actor_user_id UUID NOT NULL,
  subject JSONB NOT NULL CHECK (jsonb_typeof(subject) = 'object'),
  amount NUMERIC(18,2),
  rationale TEXT NOT NULL CHECK (length(trim(rationale)) BETWEEN 1 AND 2000),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT company_signing_mandate_event_version_fk FOREIGN KEY (mandate_version_id,tenant_id)
    REFERENCES symphony.company_signing_mandate_versions(id,tenant_id),
  CONSTRAINT company_signing_mandate_event_actor_fk FOREIGN KEY (actor_user_id,tenant_id)
    REFERENCES symphony.users(id,tenant_id),
  CONSTRAINT company_signing_mandate_event_id_tenant_key UNIQUE (id,tenant_id)
);

DO $mandate_rls$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['company_signing_mandate_versions','company_signing_mandate_events'] LOOP
    EXECUTE format('ALTER TABLE symphony.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('ALTER TABLE symphony.%I FORCE ROW LEVEL SECURITY', table_name);
    EXECUTE format('CREATE POLICY %I ON symphony.%I FOR ALL TO symphony_app, %I USING (true) WITH CHECK (true)', table_name || '_tenant_admission', table_name, current_user);
    EXECUTE format('CREATE POLICY %I ON symphony.%I AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) WITH CHECK (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))', table_name || '_tenant_scope', table_name);
    EXECUTE format('GRANT SELECT, INSERT ON symphony.%I TO symphony_app', table_name);
    EXECUTE format('REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.%I FROM symphony_app, PUBLIC', table_name);
  END LOOP;
END
$mandate_rls$;

COMMIT;
