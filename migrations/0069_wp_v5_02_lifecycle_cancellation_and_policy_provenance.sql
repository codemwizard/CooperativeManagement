BEGIN;

ALTER TABLE symphony.project_lifecycle_versions
  DROP CONSTRAINT project_lifecycle_versions_status_check,
  DROP CONSTRAINT project_lifecycle_versions_previous_status_check;
ALTER TABLE symphony.project_lifecycle_versions
  ADD CONSTRAINT project_lifecycle_versions_status_check
    CHECK(status IN ('planned','active','paused','completed','closed','cancelled')),
  ADD CONSTRAINT project_lifecycle_versions_previous_status_check
    CHECK(previous_status IS NULL OR previous_status IN ('planned','active','paused','completed','closed','cancelled'));

ALTER TABLE symphony.land_threshold_policies
  ADD COLUMN source_reference TEXT,
  ADD COLUMN effective_from DATE,
  ADD COLUMN approving_authority TEXT;
UPDATE symphony.land_threshold_policies
   SET source_reference='WP-V5-02 development baseline before PB-02 reconciliation',
       effective_from=DATE '2026-12-20',
       approving_authority='Development policy record; superseded by version 2'
 WHERE id='wp-v5-02-default' AND version=1;
INSERT INTO symphony.land_threshold_policies
  (id,version,threshold_hectares,status,synthetic_only,geometry_method,source_reference,effective_from,approving_authority)
VALUES ('wp-v5-02-default',2,5,'approved',FALSE,'postgis-geography-union-v1',
        'BRD v2.0 §6.1; PRS v2.0 §4.2 and PB-02 (CLOSED)',DATE '2026-12-14',
        'Product Owner decision recorded in the v2.0 business requirements baseline');
ALTER TABLE symphony.land_threshold_policies
  ALTER COLUMN source_reference SET NOT NULL,
  ALTER COLUMN effective_from SET NOT NULL,
  ALTER COLUMN approving_authority SET NOT NULL;

COMMIT;
