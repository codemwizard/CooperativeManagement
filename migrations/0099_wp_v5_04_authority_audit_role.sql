BEGIN;
ALTER TABLE symphony.evidence_authority_evaluation_events
  ADD COLUMN assurance_role TEXT CHECK (assurance_role IS NULL OR assurance_role IN ('institution_independent','vvb_external'));
COMMIT;
