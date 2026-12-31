BEGIN;

CREATE UNIQUE INDEX users_id_tenant_id_uq ON symphony.users(id,tenant_id);
ALTER TABLE symphony.purchase_orders ADD CONSTRAINT purchase_orders_actor_tenant_fk
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id);
ALTER TABLE symphony.supplier_invoices ADD CONSTRAINT supplier_invoices_actor_tenant_fk
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id);
ALTER TABLE symphony.goods_receipts ADD CONSTRAINT goods_receipts_actor_tenant_fk
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id);
ALTER TABLE symphony.assets ADD CONSTRAINT assets_actor_tenant_fk
  FOREIGN KEY (registered_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id);
ALTER TABLE symphony.asset_lifecycle_events ADD CONSTRAINT asset_lifecycle_actor_tenant_fk
  FOREIGN KEY (recorded_by_user_id,tenant_id) REFERENCES symphony.users(id,tenant_id);
CREATE UNIQUE INDEX purchase_order_lines_item_unit_uq ON symphony.purchase_order_lines(tenant_id,purchase_order_id,item_reference,unit);

COMMIT;
