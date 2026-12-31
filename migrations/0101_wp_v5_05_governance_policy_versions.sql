BEGIN;

ALTER TABLE symphony.person_enterprise_authority_versions
  ADD CONSTRAINT person_enterprise_authority_id_tenant_key UNIQUE (id, tenant_id);

CREATE TABLE symphony.governance_decisions (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  enterprise_id UUID NOT NULL,
  policy_key TEXT NOT NULL CHECK (length(trim(policy_key)) BETWEEN 1 AND 160),
  source_meeting_ref TEXT NOT NULL CHECK (length(trim(source_meeting_ref)) BETWEEN 1 AND 500),
  decision_content JSONB NOT NULL CHECK (jsonb_typeof(decision_content) = 'object'),
  policy_scope JSONB NOT NULL CHECK (jsonb_typeof(policy_scope) = 'object'),
  effective_date DATE NOT NULL,
  precedence INTEGER NOT NULL CHECK (precedence >= 0),
  recorded_by_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT governance_decisions_enterprise_fk FOREIGN KEY (enterprise_id, tenant_id)
    REFERENCES symphony.enterprise_profiles(id, tenant_id),
  CONSTRAINT governance_decisions_actor_fk FOREIGN KEY (recorded_by_user_id, tenant_id)
    REFERENCES symphony.users(id, tenant_id),
  CONSTRAINT governance_decisions_id_tenant_key UNIQUE (id, tenant_id)
);
CREATE INDEX governance_decisions_policy_lookup_idx
  ON symphony.governance_decisions (tenant_id, enterprise_id, policy_key, recorded_at DESC);

CREATE TABLE symphony.governance_decision_events (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  decision_id UUID NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('candidate_recorded', 'approved', 'rejected')),
  actor_user_id UUID NOT NULL,
  authority_version_id UUID,
  rationale TEXT NOT NULL CHECK (length(trim(rationale)) BETWEEN 1 AND 2000),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT governance_decision_events_decision_fk FOREIGN KEY (decision_id, tenant_id)
    REFERENCES symphony.governance_decisions(id, tenant_id),
  CONSTRAINT governance_decision_events_actor_fk FOREIGN KEY (actor_user_id, tenant_id)
    REFERENCES symphony.users(id, tenant_id),
  CONSTRAINT governance_decision_events_authority_fk FOREIGN KEY (authority_version_id, tenant_id)
    REFERENCES symphony.person_enterprise_authority_versions(id, tenant_id),
  CONSTRAINT governance_decision_events_id_tenant_key UNIQUE (id, tenant_id)
);
CREATE INDEX governance_decision_events_history_idx
  ON symphony.governance_decision_events (tenant_id, decision_id, recorded_at, id);

CREATE TABLE symphony.governance_policy_versions (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  enterprise_id UUID NOT NULL,
  policy_key TEXT NOT NULL CHECK (length(trim(policy_key)) BETWEEN 1 AND 160),
  policy_version INTEGER NOT NULL CHECK (policy_version > 0),
  decision_id UUID NOT NULL,
  scope JSONB NOT NULL CHECK (jsonb_typeof(scope) = 'object'),
  policy_content JSONB NOT NULL CHECK (jsonb_typeof(policy_content) = 'object'),
  effective_date DATE NOT NULL,
  precedence INTEGER NOT NULL CHECK (precedence >= 0),
  activated_by_user_id UUID NOT NULL,
  authority_version_id UUID NOT NULL,
  activated_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT governance_policy_enterprise_fk FOREIGN KEY (enterprise_id, tenant_id)
    REFERENCES symphony.enterprise_profiles(id, tenant_id),
  CONSTRAINT governance_policy_decision_fk FOREIGN KEY (decision_id, tenant_id)
    REFERENCES symphony.governance_decisions(id, tenant_id),
  CONSTRAINT governance_policy_actor_fk FOREIGN KEY (activated_by_user_id, tenant_id)
    REFERENCES symphony.users(id, tenant_id),
  CONSTRAINT governance_policy_authority_fk FOREIGN KEY (authority_version_id, tenant_id)
    REFERENCES symphony.person_enterprise_authority_versions(id, tenant_id),
  CONSTRAINT governance_policy_version_uq UNIQUE (tenant_id, enterprise_id, policy_key, policy_version),
  CONSTRAINT governance_policy_decision_uq UNIQUE (tenant_id, decision_id),
  CONSTRAINT governance_policy_id_tenant_key UNIQUE (id, tenant_id)
);
CREATE INDEX governance_policy_active_lookup_idx
  ON symphony.governance_policy_versions (tenant_id, enterprise_id, policy_key, policy_version DESC);

DO $governance_rls$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'governance_decisions', 'governance_decision_events', 'governance_policy_versions'
  ] LOOP
    EXECUTE format('ALTER TABLE symphony.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('ALTER TABLE symphony.%I FORCE ROW LEVEL SECURITY', table_name);
    EXECUTE format('CREATE POLICY %I ON symphony.%I FOR ALL TO symphony_app, %I USING (true) WITH CHECK (true)', table_name || '_tenant_admission', table_name, current_user);
    EXECUTE format('CREATE POLICY %I ON symphony.%I AS RESTRICTIVE FOR ALL TO PUBLIC USING (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), '''')) WITH CHECK (tenant_id::text = NULLIF(current_setting(''app.tenant_id'', true), ''''))', table_name || '_tenant_scope', table_name);
    EXECUTE format('GRANT SELECT, INSERT ON symphony.%I TO symphony_app', table_name);
    EXECUTE format('REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.%I FROM symphony_app, PUBLIC', table_name);
  END LOOP;
END
$governance_rls$;

COMMIT;
