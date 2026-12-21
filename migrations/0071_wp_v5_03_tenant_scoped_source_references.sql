BEGIN;

ALTER TABLE symphony.shared_allocations
  ADD COLUMN source_reference_id UUID;

ALTER TABLE symphony.shared_allocations
  DROP CONSTRAINT wp503_shared_allocation_source_once_uq,
  ADD CONSTRAINT wp503_shared_allocation_source_reference_once_uq UNIQUE (tenant_id, source_reference_id);

COMMENT ON COLUMN symphony.shared_allocations.source_event_id IS
  'Server-generated immutable domain event identifier for the accepted source record.';
COMMENT ON COLUMN symphony.shared_allocations.source_reference_id IS
  'Tenant-scoped source reference supplied by the authenticated caller; unique within that tenant.';

COMMIT;
