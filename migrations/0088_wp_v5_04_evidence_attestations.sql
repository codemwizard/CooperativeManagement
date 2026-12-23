BEGIN;

CREATE TABLE symphony.evidence_attestations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  evidence_item_id UUID NOT NULL REFERENCES symphony.evidence_items(id),
  evidence_version_id UUID NOT NULL REFERENCES symphony.evidence_versions(id),
  attested_by_user_id UUID NOT NULL REFERENCES symphony.users(id),
  signer_capacity_grant_id UUID NOT NULL REFERENCES symphony.capacity_grants(id),
  statement_kind TEXT NOT NULL CHECK (length(trim(statement_kind)) BETWEEN 1 AND 120),
  statement TEXT NOT NULL CHECK (length(trim(statement)) BETWEEN 1 AND 4000),
  authority_ref TEXT NOT NULL CHECK (length(trim(authority_ref)) BETWEEN 1 AND 500),
  authority_proof JSONB NOT NULL CHECK (jsonb_typeof(authority_proof) = 'object'),
  attested_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  FOREIGN KEY (evidence_version_id, evidence_item_id) REFERENCES symphony.evidence_versions(id, evidence_item_id),
  UNIQUE (id, tenant_id)
);

CREATE FUNCTION symphony.reject_evidence_attestation_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'evidence_attestations are append-only'; END $$;
CREATE TRIGGER evidence_attestations_append_only BEFORE UPDATE OR DELETE ON symphony.evidence_attestations
  FOR EACH ROW EXECUTE FUNCTION symphony.reject_evidence_attestation_mutation();

CREATE FUNCTION symphony.guard_evidence_attestation_authority() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, symphony AS $$
DECLARE subject_organization_id UUID;
DECLARE grant_row symphony.capacity_grants%ROWTYPE;
BEGIN
  SELECT item.organization_id INTO subject_organization_id
    FROM symphony.evidence_items item JOIN symphony.organizations organization ON organization.id=item.organization_id
   WHERE item.id=NEW.evidence_item_id AND organization.tenant_id=NEW.tenant_id;
  IF NOT FOUND OR NOT EXISTS (SELECT 1 FROM symphony.evidence_versions WHERE id=NEW.evidence_version_id AND evidence_item_id=NEW.evidence_item_id)
    OR NOT EXISTS (SELECT 1 FROM symphony.users WHERE id=NEW.attested_by_user_id AND tenant_id=NEW.tenant_id AND status='active') THEN
    RAISE EXCEPTION 'evidence attestation identity or version is outside tenant scope' USING ERRCODE='42501';
  END IF;
  SELECT * INTO grant_row FROM symphony.capacity_grants capacity WHERE capacity.id=NEW.signer_capacity_grant_id
    AND capacity.user_id=NEW.attested_by_user_id AND capacity.organization_id=subject_organization_id
    AND capacity.capacity_type='evidence_attester' AND capacity.revoked_at IS NULL
    AND capacity.active_from <= NEW.attested_at AND (capacity.expires_at IS NULL OR capacity.expires_at > NEW.attested_at);
  IF NOT FOUND OR NULLIF(btrim(grant_row.source_ref),'') IS NULL OR grant_row.source_ref <> NEW.authority_ref THEN
    RAISE EXCEPTION 'attestation signer lacks matching active evidence_attester authority' USING ERRCODE='42501';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER evidence_attestations_authority_guard BEFORE INSERT ON symphony.evidence_attestations
  FOR EACH ROW EXECUTE FUNCTION symphony.guard_evidence_attestation_authority();

ALTER TABLE symphony.evidence_attestations ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.evidence_attestations FORCE ROW LEVEL SECURITY;
CREATE POLICY evidence_attestations_tenant_scope ON symphony.evidence_attestations AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));
CREATE POLICY evidence_attestations_app_admission ON symphony.evidence_attestations FOR ALL TO symphony_app USING (true) WITH CHECK (true);
GRANT SELECT, INSERT ON symphony.evidence_attestations TO symphony_app;
REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.evidence_attestations FROM symphony_app, PUBLIC;

REVOKE ALL ON FUNCTION symphony.reject_evidence_attestation_mutation() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.guard_evidence_attestation_authority() FROM PUBLIC, symphony_app;
COMMIT;
