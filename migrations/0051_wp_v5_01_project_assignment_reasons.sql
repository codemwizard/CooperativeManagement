BEGIN;

ALTER TABLE symphony.project_assignment_versions
  ADD COLUMN change_reason TEXT,
  ADD CONSTRAINT wp501_project_assignment_reason_ck
    CHECK (change_reason IS NULL OR length(trim(change_reason)) > 0);

COMMIT;
