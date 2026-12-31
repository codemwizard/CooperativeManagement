BEGIN;
CREATE UNIQUE INDEX asset_commission_once_uq ON symphony.asset_lifecycle_events(tenant_id,asset_id) WHERE event_type='commissioned';
COMMIT;
