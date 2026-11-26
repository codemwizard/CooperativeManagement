-- Preserve the mapped privacy conflict state when identity is shredded but
-- controller-retained transaction evidence remains available.
ALTER TABLE symphony.cooperative_transaction_evidence
  ADD COLUMN retention_conflict_review_required BOOLEAN NOT NULL DEFAULT FALSE;
UPDATE symphony.cooperative_transaction_evidence
   SET retention_conflict_review_required=TRUE
 WHERE disposition='shredded';
