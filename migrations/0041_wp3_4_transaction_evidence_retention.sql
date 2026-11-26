-- Bounded WP3.4 evidentiary copy and per-record privacy disposition.
CREATE TABLE symphony.cooperative_transaction_evidence (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  organization_id UUID NOT NULL,
  subject_ref UUID NOT NULL,
  transaction_type TEXT NOT NULL CHECK (length(btrim(transaction_type)) BETWEEN 1 AND 80),
  occurred_at TIMESTAMPTZ NOT NULL,
  amount NUMERIC(20,2),
  currency CHAR(3),
  source_reference TEXT NOT NULL CHECK (length(btrim(source_reference)) BETWEEN 1 AND 200),
  evidence_version TEXT NOT NULL CHECK (length(btrim(evidence_version)) BETWEEN 1 AND 80),
  evidence_hash BYTEA NOT NULL CHECK (octet_length(evidence_hash) = 32),
  encrypted_identity_link BYTEA,
  identity_key_ref UUID NOT NULL,
  retention_basis TEXT NOT NULL CHECK (length(btrim(retention_basis)) BETWEEN 1 AND 200),
  retention_start_at TIMESTAMPTZ NOT NULL,
  retention_until TIMESTAMPTZ NOT NULL,
  legal_hold BOOLEAN NOT NULL DEFAULT FALSE,
  disposition TEXT NOT NULL DEFAULT 'retained'
    CHECK (disposition IN ('retained','eligible','shredded')),
  shredded_at TIMESTAMPTZ,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (organization_id, tenant_id) REFERENCES symphony.organizations(id, tenant_id),
  FOREIGN KEY (created_by) REFERENCES symphony.users(id),
  UNIQUE (id, tenant_id),
  CHECK (retention_until >= retention_start_at),
  CHECK ((disposition = 'shredded') = (shredded_at IS NOT NULL)),
  CHECK (disposition <> 'shredded' OR encrypted_identity_link IS NULL)
);
CREATE INDEX cooperative_transaction_evidence_subject
  ON symphony.cooperative_transaction_evidence (tenant_id, subject_ref, occurred_at);
CREATE INDEX cooperative_transaction_evidence_retention
  ON symphony.cooperative_transaction_evidence (tenant_id, disposition, retention_until)
  WHERE disposition <> 'shredded';

CREATE TABLE symphony.transaction_evidence_lifecycle_audit (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  tenant_fk UUID REFERENCES symphony.tenants(id) ON DELETE SET NULL,
  evidence_id UUID NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('created','hold_set','hold_released','eligible','shred_succeeded')),
  outcome TEXT NOT NULL CHECK (outcome IN ('succeeded','refused')),
  actor_user_id UUID,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  detail_code TEXT NOT NULL
  -- Audit survives business-data purge; tenant_fk is nulled while tenant_id remains
  -- a non-identifying scope reference, consistent with the WP3.2 rotation ledger.
);
CREATE INDEX transaction_evidence_lifecycle_audit_record
  ON symphony.transaction_evidence_lifecycle_audit (tenant_id, evidence_id, occurred_at);

ALTER TABLE symphony.cooperative_transaction_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.cooperative_transaction_evidence FORCE ROW LEVEL SECURITY;
DO $policy$
BEGIN
  EXECUTE format('CREATE POLICY transaction_evidence_tenant_admission ON symphony.cooperative_transaction_evidence FOR ALL TO symphony_app, %I USING (true) WITH CHECK (true)', current_user);
END
$policy$;
CREATE POLICY transaction_evidence_tenant_scope
  ON symphony.cooperative_transaction_evidence AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));

ALTER TABLE symphony.transaction_evidence_lifecycle_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.transaction_evidence_lifecycle_audit FORCE ROW LEVEL SECURITY;
DO $policy$
BEGIN
  EXECUTE format('CREATE POLICY transaction_evidence_lifecycle_audit_tenant_admission ON symphony.transaction_evidence_lifecycle_audit FOR ALL TO symphony_app, %I USING (true) WITH CHECK (true)', current_user);
END
$policy$;
CREATE POLICY transaction_evidence_audit_tenant_scope
  ON symphony.transaction_evidence_lifecycle_audit AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));
CREATE FUNCTION symphony.reject_transaction_evidence_audit_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'transaction evidence lifecycle audit is append-only' USING ERRCODE='42501'; END
$$;
CREATE TRIGGER transaction_evidence_audit_append_only
  BEFORE UPDATE OR DELETE ON symphony.transaction_evidence_lifecycle_audit
  FOR EACH ROW EXECUTE FUNCTION symphony.reject_transaction_evidence_audit_mutation();

GRANT SELECT, INSERT, UPDATE ON symphony.cooperative_transaction_evidence TO symphony_app;
GRANT SELECT, INSERT ON symphony.transaction_evidence_lifecycle_audit TO symphony_app;
REVOKE UPDATE, DELETE, TRUNCATE ON symphony.transaction_evidence_lifecycle_audit FROM symphony_app;
REVOKE ALL ON FUNCTION symphony.reject_transaction_evidence_audit_mutation() FROM PUBLIC, symphony_app, symphony_outbox_writer;
