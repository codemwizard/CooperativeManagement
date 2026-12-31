import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import type { PoolClient } from 'pg';

export interface PurchaseOrderLineInput { itemReference: string; quantity: string; unit: string; unitPrice: string }
export interface PurchaseOrderInput { tenantId: string; actorUserId: string; supplierReference: string; orderReference: string; projectReference: string; lines: readonly PurchaseOrderLineInput[] }
export interface GoodsReceiptLineInput { itemReference: string; receivedQuantity: string; unit: string; discrepancyCode?: string | undefined }
export class ProcurementConflict extends Error { constructor() { super('CONFLICT'); this.name = 'ProcurementConflict'; } }
export class ProcurementNotFound extends Error { constructor() { super('NOT_FOUND'); this.name = 'ProcurementNotFound'; } }

async function appendEvent(client: PoolClient, tenantId: string, aggregateId: string, eventType: string, payload: Record<string, unknown>): Promise<void> {
  const eventId = randomUUID();
  await client.query(
    `INSERT INTO symphony.domain_events(id,tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
     VALUES($1::uuid,$2::uuid,$3::uuid,'procurement',$4,$5::jsonb,transaction_timestamp(),1)`,
    [eventId,tenantId,aggregateId,eventType,JSON.stringify(payload)],
  );
  await client.query('SELECT symphony.enqueue_command_outbox_message($1::uuid,$2::uuid)', [randomUUID(),eventId]);
}

export class PostgresProcurementRepository {
  constructor(private readonly pool: Pool) {}

  async createPurchaseOrder(input: PurchaseOrderInput): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    const id = randomUUID();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [input.tenantId]);
      await client.query(
        `INSERT INTO symphony.purchase_orders(id,tenant_id,supplier_reference,order_reference,project_reference,recorded_by_user_id)
         VALUES($1::uuid,$2::uuid,$3,$4,$5,$6::uuid)`,
        [id,input.tenantId,input.supplierReference,input.orderReference,input.projectReference,input.actorUserId],
      );
      const lines = [];
      for (const line of input.lines) {
        const lineId = randomUUID();
        await client.query(
          `INSERT INTO symphony.purchase_order_lines(id,tenant_id,purchase_order_id,item_reference,ordered_quantity,unit,unit_price)
           VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5::numeric,$6,$7::numeric)`,
          [lineId,input.tenantId,id,line.itemReference,line.quantity,line.unit,line.unitPrice],
        );
        lines.push({ id: lineId, itemReference: line.itemReference, orderedQuantity: line.quantity, unit: line.unit, unitPrice: line.unitPrice });
      }
      await appendEvent(client,input.tenantId,id,'PurchaseOrder.Recorded',{ supplierReference: input.supplierReference, orderReference: input.orderReference, projectReference: input.projectReference, lines });
      await client.query('COMMIT');
      return { id, supplierReference: input.supplierReference, orderReference: input.orderReference, projectReference: input.projectReference, lines };
    } catch (error) {
      await client.query('ROLLBACK');
      if (isUniqueViolation(error)) throw new ProcurementConflict();
      throw error;
    } finally { client.release(); }
  }

  async createGoodsReceipt(input: { tenantId: string; actorUserId: string; purchaseOrderId: string; receivedReference: string; lines: readonly GoodsReceiptLineInput[] }): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    const id = randomUUID();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [input.tenantId]);
      const order = await client.query<{ id: string; item_reference: string; unit: string }>(
        `SELECT po.id,pol.item_reference,pol.unit FROM symphony.purchase_orders po
         JOIN symphony.purchase_order_lines pol ON pol.tenant_id=po.tenant_id AND pol.purchase_order_id=po.id
         WHERE po.tenant_id=$1::uuid AND po.id=$2::uuid`, [input.tenantId,input.purchaseOrderId]);
      if (!order.rowCount) throw new ProcurementNotFound();
      for (const line of input.lines) {
        if (!order.rows.some((item) => item.item_reference === line.itemReference && item.unit === line.unit)) throw new ProcurementNotFound();
      }
      await client.query(
        `INSERT INTO symphony.goods_receipts(id,tenant_id,purchase_order_id,received_reference,recorded_by_user_id)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5::uuid)`, [id,input.tenantId,input.purchaseOrderId,input.receivedReference,input.actorUserId]);
      const lines = [];
      for (const line of input.lines) {
        const orderLine = order.rows.find((item) => item.item_reference === line.itemReference && item.unit === line.unit)!;
        const lineId = randomUUID();
        await client.query(
          `INSERT INTO symphony.goods_receipt_lines(id,tenant_id,goods_receipt_id,purchase_order_line_id,received_quantity,discrepancy_code)
           SELECT $1::uuid,$2::uuid,$3::uuid,pol.id,$4::numeric,$5 FROM symphony.purchase_order_lines pol
           WHERE pol.tenant_id=$2::uuid AND pol.purchase_order_id=$6::uuid AND pol.item_reference=$7 AND pol.unit=$8 LIMIT 1`,
          [lineId,input.tenantId,id,line.receivedQuantity,line.discrepancyCode ?? null,input.purchaseOrderId,orderLine.item_reference,orderLine.unit]);
        lines.push({ id: lineId, itemReference: line.itemReference, receivedQuantity: line.receivedQuantity, unit: line.unit, ...(line.discrepancyCode ? { discrepancyCode: line.discrepancyCode } : {}) });
      }
      await appendEvent(client,input.tenantId,id,'GoodsReceipt.Recorded',{ purchaseOrderId: input.purchaseOrderId, receivedReference: input.receivedReference, lines });
      await client.query('COMMIT');
      return { id, purchaseOrderId: input.purchaseOrderId, receivedReference: input.receivedReference, lines };
    } catch (error) {
      await client.query('ROLLBACK');
      if (isUniqueViolation(error)) throw new ProcurementConflict();
      throw error;
    } finally { client.release(); }
  }

  async createSupplierInvoice(input: { tenantId: string; actorUserId: string; purchaseOrderId: string; invoiceReference: string; amount: string; currency: string }): Promise<Record<string, unknown>> {
    const id = randomUUID();
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [input.tenantId]);
      const result = await client.query(
        `INSERT INTO symphony.supplier_invoices(id,tenant_id,purchase_order_id,invoice_reference,amount,currency,recorded_by_user_id)
         SELECT $1::uuid,$2::uuid,po.id,$4,$5::numeric,$6,$7::uuid FROM symphony.purchase_orders po
         WHERE po.tenant_id=$2::uuid AND po.id=$3::uuid RETURNING id,purchase_order_id,invoice_reference,amount::text,currency`,
        [id,input.tenantId,input.purchaseOrderId,input.invoiceReference,input.amount,input.currency,input.actorUserId]);
      if (!result.rowCount) throw new ProcurementNotFound();
      const row = result.rows[0]!;
      await appendEvent(client,input.tenantId,id,'SupplierInvoice.Recorded',{ purchaseOrderId: row.purchase_order_id, invoiceReference: row.invoice_reference, amount: row.amount, currency: row.currency.trim() });
      await client.query('COMMIT');
      return { id: row.id, purchaseOrderId: row.purchase_order_id, invoiceReference: row.invoice_reference, amount: row.amount, currency: row.currency.trim() };
    } catch (error) {
      await client.query('ROLLBACK');
      if (isUniqueViolation(error)) throw new ProcurementConflict();
      throw error;
    } finally { client.release(); }
  }
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && (error as { code?: string }).code === '23505';
}
