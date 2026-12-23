BEGIN;

CREATE TABLE symphony.evidence_derivations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES symphony.tenants(id),
  source_evidence_item_id UUID NOT NULL,
  source_version_id UUID NOT NULL,
  output_evidence_item_id UUID NOT NULL,
  output_version_id UUID NOT NULL,
  processing_activity TEXT NOT NULL CHECK (length(trim(processing_activity)) BETWEEN 1 AND 200),
  responsible_actor_id UUID NOT NULL REFERENCES symphony.users(id),
  tool_name TEXT NOT NULL CHECK (length(trim(tool_name)) BETWEEN 1 AND 200),
  tool_version TEXT NOT NULL CHECK (length(trim(tool_version)) BETWEEN 1 AND 100),
  occurred_at TIMESTAMPTZ NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT wp504_derivation_source_version_fk
    FOREIGN KEY (source_version_id, source_evidence_item_id)
    REFERENCES symphony.evidence_versions(id, evidence_item_id),
  CONSTRAINT wp504_derivation_output_version_fk
    FOREIGN KEY (output_version_id, output_evidence_item_id)
    REFERENCES symphony.evidence_versions(id, evidence_item_id),
  CONSTRAINT wp504_derivation_output_once_uq UNIQUE (tenant_id, output_version_id),
  CONSTRAINT wp504_derivation_no_self_link_ck CHECK (source_version_id <> output_version_id)
);

CREATE INDEX wp504_derivations_output_idx
  ON symphony.evidence_derivations (tenant_id, output_evidence_item_id, recorded_at, id);
CREATE INDEX wp504_derivations_source_idx
  ON symphony.evidence_derivations (tenant_id, source_version_id, recorded_at, id);

CREATE OR REPLACE FUNCTION symphony.enforce_evidence_derivation_immutability()
  RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'evidence_derivations is append-only: % on row % is forbidden', TG_OP, OLD.id;
  RETURN NULL;
END;
$$;
CREATE TRIGGER evidence_derivations_immutability
  BEFORE UPDATE OR DELETE ON symphony.evidence_derivations
  FOR EACH ROW EXECUTE FUNCTION symphony.enforce_evidence_derivation_immutability();

CREATE OR REPLACE FUNCTION symphony.enforce_evidence_derivation_tenant()
  RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  source_tenant UUID;
  output_tenant UUID;
  actor_tenant UUID;
BEGIN
  SELECT organization.tenant_id INTO source_tenant
    FROM symphony.evidence_items item
    JOIN symphony.organizations organization ON organization.id = item.organization_id
   WHERE item.id = NEW.source_evidence_item_id;
  SELECT organization.tenant_id INTO output_tenant
    FROM symphony.evidence_items item
    JOIN symphony.organizations organization ON organization.id = item.organization_id
   WHERE item.id = NEW.output_evidence_item_id;
  SELECT tenant_id INTO actor_tenant FROM symphony.users WHERE id = NEW.responsible_actor_id;
  IF source_tenant IS DISTINCT FROM NEW.tenant_id
     OR output_tenant IS DISTINCT FROM NEW.tenant_id
     OR actor_tenant IS DISTINCT FROM NEW.tenant_id THEN
    RAISE EXCEPTION 'Evidence derivation tenant boundary failed.' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER evidence_derivations_tenant_boundary
  BEFORE INSERT ON symphony.evidence_derivations
  FOR EACH ROW EXECUTE FUNCTION symphony.enforce_evidence_derivation_tenant();

ALTER TABLE symphony.evidence_derivations ENABLE ROW LEVEL SECURITY;
ALTER TABLE symphony.evidence_derivations FORCE ROW LEVEL SECURITY;
CREATE POLICY wp504_evidence_derivations_tenant_scope
  ON symphony.evidence_derivations AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''));
CREATE POLICY wp504_evidence_derivations_app_admission
  ON symphony.evidence_derivations FOR ALL TO symphony_app USING (true) WITH CHECK (true);
GRANT SELECT, INSERT ON symphony.evidence_derivations TO symphony_app;
REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON symphony.evidence_derivations FROM symphony_app, PUBLIC;
REVOKE ALL ON FUNCTION symphony.enforce_evidence_derivation_immutability() FROM PUBLIC, symphony_app;
REVOKE ALL ON FUNCTION symphony.enforce_evidence_derivation_tenant() FROM PUBLIC, symphony_app;

COMMIT;
