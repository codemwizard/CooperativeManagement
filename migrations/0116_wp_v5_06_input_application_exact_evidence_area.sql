BEGIN;

ALTER TABLE symphony.input_applications
  ADD COLUMN evidence_version_id UUID,
  ADD COLUMN field_activity_revision INTEGER NOT NULL DEFAULT 1 CHECK (field_activity_revision > 0),
  ADD COLUMN treated_area NUMERIC(14,6),
  ADD COLUMN treated_area_unit TEXT;

ALTER TABLE symphony.input_applications
  ADD CONSTRAINT input_applications_evidence_version_fk
    FOREIGN KEY (evidence_version_id) REFERENCES symphony.evidence_versions(id),
  ADD CONSTRAINT input_applications_required_exact_capture_ck
    CHECK (evidence_version_id IS NOT NULL AND treated_area > 0 AND treated_area_unit IS NOT NULL AND length(trim(treated_area_unit)) BETWEEN 1 AND 40) NOT VALID;

COMMENT ON COLUMN symphony.input_applications.field_activity_revision IS
  'Exact immutable activity revision used to reconcile the input application.';
COMMENT ON COLUMN symphony.input_applications.evidence_version_id IS
  'Exact append-only evidence version supporting this input application.';

COMMIT;
