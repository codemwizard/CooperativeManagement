BEGIN;

ALTER TABLE symphony.evidence_derivations
  DROP CONSTRAINT wp504_derivation_output_once_uq,
  ADD CONSTRAINT wp504_derivation_source_output_uq
    UNIQUE (tenant_id, source_version_id, output_version_id);

COMMIT;
