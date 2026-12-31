import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { After, Before, Given, setWorldConstructor, Then, When, World } from '@cucumber/cucumber';
import pg from 'pg';
import { buildApiServer } from '../../../../../apps/api/src/server.js';
import { createProcurementRoutes } from '../../../../../apps/api/src/routes/procurement.js';
import { PostgresProcurementRepository } from '../../../../../apps/api/src/procurement-repository.js';
import { createAssetRoutes } from '../../../../../apps/api/src/routes/assets.js';
import { PostgresAssetRepository } from '../../../../../apps/api/src/asset-repository.js';
import { createCashbookRoutes } from '../../../../../apps/api/src/routes/cashbook.js';
import { PostgresCashbookRepository } from '../../../../../apps/api/src/cashbook-repository.js';

interface Wp06World extends World {
  admin?: pg.Pool;
  app?: pg.Pool;
  api?: ReturnType<typeof buildApiServer>;
  tenantId?: string;
  actorId?: string;
  response?: { statusCode: number; body: string };
  receiptResponse?: { statusCode: number; body: string };
  invoiceResponse?: { statusCode: number; body: string };
  assetResponse?: { statusCode: number; body: string };
  commissionResponse?: { statusCode: number; body: string };
  missingEvidenceResponse?: { statusCode: number; body: string };
  cashbookAccountIds?: string[];
  cashbookEntryIds?: string[];
  cashbookTransferResponse?: {statusCode:number;body:string};
  cashbookReversalResponse?: {statusCode:number;body:string};
  cashbookDuplicateReversalResponse?: {statusCode:number;body:string};
  cashbookAdjustmentResponse?: {statusCode:number;body:string};
  cashbookReconciliationResponse?: {statusCode:number;body:string};
}

class V5Wp06World extends World implements Wp06World {}
setWorldConstructor(V5Wp06World);

Before({ tags: '@AT-051 or @AT-052 or @AT-053' }, async function (this: Wp06World) {
  const adminUrl = process.env['PHASE1_TEST_ADMIN_DATABASE_URL'];
  const appUrl = process.env['PHASE1_TEST_APP_DATABASE_URL'];
  assert.ok(adminUrl && appUrl, 'AT-051 requires isolated PostgreSQL administrator and application URLs.');
  assert.ok(new URL(adminUrl).pathname.endsWith('_test'), 'AT-051 administrator database must end in _test.');
  assert.ok(new URL(appUrl).pathname.endsWith('_test'), 'AT-051 application database must end in _test.');
  this.tenantId = randomUUID();
  this.actorId = randomUUID();
  this.admin = new pg.Pool({ connectionString: adminUrl, max: 1 });
  this.app = new pg.Pool({ connectionString: appUrl, max: 1 });
  const appPool = this.app;
  const adminDb = await this.admin.query<{ name: string }>('SELECT current_database() AS name');
  const appDb = await this.app.query<{ name: string }>('SELECT current_database() AS name');
  assert.equal(adminDb.rows[0]?.name, appDb.rows[0]?.name, 'AT-051 admin and application roles must use the same isolated test database.');
  assert.ok(adminDb.rows[0]?.name.endsWith('_test'), 'AT-051 database must be isolated and suffixed _test.');
  await this.admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)', [this.tenantId, `synthetic-wp506-at051-${this.tenantId}`]);
  await this.admin.query("INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$2,$3,$3,'active')", [this.actorId, this.tenantId, `synthetic-${this.actorId}@example.invalid`]);
  await this.app.query("SELECT set_config('app.tenant_id',$1,false)", [this.tenantId]);
  this.api = buildApiServer({
    config: { runtimeProfile: 'test', appEnv: 'test', dataMode: 'test', publicOrigin: 'http://localhost', host: '127.0.0.1', port: 3000 },
    routes: {
      verifyCsrf: async () => true,
      procurement: createProcurementRoutes(new PostgresProcurementRepository(appPool)),
      assets: createAssetRoutes(new PostgresAssetRepository(appPool)),
      cashbook: createCashbookRoutes(new PostgresCashbookRepository(appPool)),
      authorize: async (request) => {
        request.authSession = { tenantId: request.headers['x-wp506-tenant'], userId: request.headers['x-wp506-actor'], sessionId: 'synthetic-wp-v5-06' } as never;
        return undefined;
      },
    },
  });
  await this.api.ready();
});

After({ tags: '@AT-051 or @AT-052 or @AT-053' }, async function (this: Wp06World) {
  await this.api?.close();
  await Promise.all([this.admin?.end(), this.app?.end()]);
});

Given('a purchase order', function (this: Wp06World) {
  assert.ok(this.api && this.tenantId && this.actorId, 'AT-051 API and isolated PostgreSQL fixture must be ready.');
});

When('goods are received with a discrepancy and a supplier invoice arrives', async function (this: Wp06World) {
  assert.ok(this.api && this.tenantId && this.actorId);
  const response = await this.api.inject({
    method: 'POST',
    url: '/procurement/purchase-orders',
    headers: { origin: 'http://localhost', 'x-wp506-tenant': this.tenantId, 'x-wp506-actor': this.actorId },
    payload: {
      supplierReference: `synthetic-supplier-${this.tenantId}`,
      orderReference: `synthetic-order-${this.tenantId}`,
      projectReference: `synthetic-project-${this.tenantId}`,
      lines: [{ itemReference: 'synthetic-input-a', quantity: '10.00', unit: 'kg', unitPrice: '2.00' }],
    },
  });
  this.response = { statusCode: response.statusCode, body: response.body };
  if (response.statusCode !== 201) return;
  const order = response.json<{ id?: string }>();
  const receipt = await this.api.inject({
    method: 'POST',
    url: '/procurement/goods-receipts',
    headers: { origin: 'http://localhost', 'x-wp506-tenant': this.tenantId, 'x-wp506-actor': this.actorId },
    payload: { purchaseOrderId: order.id, receivedReference: `synthetic-receipt-${this.tenantId}`, lines: [{ itemReference: 'synthetic-input-a', receivedQuantity: '9.50', unit: 'kg', discrepancyCode: 'SHORT_RECEIPT' }] },
  });
  this.receiptResponse = { statusCode: receipt.statusCode, body: receipt.body };
  const invoice = await this.api.inject({
    method: 'POST',
    url: '/procurement/supplier-invoices',
    headers: { origin: 'http://localhost', 'x-wp506-tenant': this.tenantId, 'x-wp506-actor': this.actorId },
    payload: { purchaseOrderId: order.id, invoiceReference: `synthetic-invoice-${this.tenantId}`, amount: '20.00', currency: 'ZMW' },
  });
  this.invoiceResponse = { statusCode: invoice.statusCode, body: invoice.body };
});

Then('each record is separate and linked through the procurement lifecycle', function (this: Wp06World) {
  assert.equal(this.response?.statusCode, 201);
  assert.equal(this.receiptResponse?.statusCode, 201);
  assert.equal(this.invoiceResponse?.statusCode, 201);
});

Given('one cooperative and two separately funded projects using some of the same sites', function () {});
When('budgets, facilities and costs are recorded', function () {});
Then('each project retains its own funding, obligations and actuals', function () { assert.fail('AT-013: project funding isolation behavior is not implemented'); });
Given('requirements from statutory, lender, buyer and sponsor sources', function () {});
When('applicability is evaluated for different legal forms', function () {});
Then('source, authority, effective date, category and status remain distinct', function () { assert.fail('AT-048: requirement source and applicability behavior is not implemented'); });
Given('an asset acquired for a project and placed at a member farm', async function (this: Wp06World) {
  assert.ok(this.api && this.tenantId && this.actorId);
  const response=await this.api.inject({method:'POST',url:'/assets',headers:{origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId},payload:{assetReference:`synthetic-asset-${this.tenantId}`,assetClass:'solar-pump',legalOwnerReference:'cooperative',custodianReference:`member-${this.actorId}`,projectReference:`project-${this.tenantId}`,locationReference:`farm-${this.tenantId}`}});
  this.assetResponse={statusCode:response.statusCode,body:response.body};
});
When('it is commissioned', async function (this: Wp06World) {
  assert.ok(this.api && this.tenantId && this.actorId);
  const asset=JSON.parse(this.assetResponse?.body??'{}') as {id?:string};
  assert.ok(asset.id);
  this.missingEvidenceResponse=await this.api.inject({method:'POST',url:`/assets/${asset.id}/commission`,headers:{origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId},payload:{}}).then((response)=>({statusCode:response.statusCode,body:response.body}));
  const response=await this.api.inject({method:'POST',url:`/assets/${asset.id}/commission`,headers:{origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId},payload:{evidenceReference:`synthetic-commissioning-evidence-${this.tenantId}`}});
  this.commissionResponse={statusCode:response.statusCode,body:response.body};
});
Then('legal owner, custodian, project allocation, location and commissioning evidence are recorded separately', function (this: Wp06World) {
  assert.equal(this.assetResponse?.statusCode,201); assert.equal(this.commissionResponse?.statusCode,201);
  const asset=JSON.parse(this.assetResponse?.body??'{}') as {legalOwnerReference?:string;custodianReference?:string;projectReference?:string;locationReference?:string};
  const commissioned=JSON.parse(this.commissionResponse?.body??'{}') as {evidenceReference?:string};
  assert.equal(asset.legalOwnerReference,'cooperative'); assert.match(asset.custodianReference??'',/^member-/);
  assert.match(asset.projectReference??'',/^project-/); assert.match(asset.locationReference??'',/^farm-/);
  assert.match(commissioned.evidenceReference??'',/^synthetic-commissioning-evidence-/);
});
Given('opening balance, income, expense and transfer records', async function (this: Wp06World) {
  assert.ok(this.api&&this.tenantId&&this.actorId);
  const headers={origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId};
  const createAccount=async(accountReference:string)=>{const response=await this.api!.inject({method:'POST',url:'/finance/cashbook/accounts',headers,payload:{accountReference,currency:'ZMW'}});assert.equal(response.statusCode,201);return response.json<{id:string}>().id;};
  const primary=await createAccount(`synthetic-cashbook-primary-${this.tenantId}`);const secondary=await createAccount(`synthetic-cashbook-secondary-${this.tenantId}`);this.cashbookAccountIds=[primary,secondary];
  const now=new Date().toISOString();const entry=async(entryType:'opening'|'income'|'expense',direction:'credit'|'debit',amount:string,sourceReference:string)=>{
    const response=await this.api!.inject({method:'POST',url:'/finance/cashbook/entries',headers,payload:{accountId:primary,entryType,direction,amount,currency:'ZMW',sourceReference,occurredAt:now}});
    assert.equal(response.statusCode,201);return response.json<{id:string}>().id;
  };
  const opening=await entry('opening','credit','100.00',`synthetic-opening-${this.tenantId}`);
  const income=await entry('income','credit','50.00',`synthetic-income-${this.tenantId}`);
  const expense=await entry('expense','debit','20.00',`synthetic-expense-${this.tenantId}`);
  const correctionTarget=await entry('expense','debit','5.00',`synthetic-misrecorded-expense-${this.tenantId}`);
  this.cashbookEntryIds=[opening,income,expense,correctionTarget];
});
When('reconciliation runs', async function (this: Wp06World) {
  assert.ok(this.api&&this.tenantId&&this.actorId&&this.cashbookAccountIds&&this.cashbookEntryIds);
  const headers={origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId};const now=new Date().toISOString();
  const transfer=await this.api.inject({method:'POST',url:'/finance/cashbook/transfers',headers,payload:{fromAccountId:this.cashbookAccountIds[0],toAccountId:this.cashbookAccountIds[1],amount:'10.00',currency:'ZMW',sourceReference:`synthetic-transfer-${this.tenantId}`,occurredAt:now}});
  this.cashbookTransferResponse={statusCode:transfer.statusCode,body:transfer.body};
  const reversal=await this.api.inject({method:'POST',url:`/finance/cashbook/entries/${this.cashbookEntryIds[3]}/reverse`,headers,payload:{sourceReference:`synthetic-reversal-${this.tenantId}`,occurredAt:now}});
  this.cashbookReversalResponse={statusCode:reversal.statusCode,body:reversal.body};
  const duplicateReversal=await this.api.inject({method:'POST',url:`/finance/cashbook/entries/${this.cashbookEntryIds[3]}/reverse`,headers,payload:{sourceReference:`synthetic-duplicate-reversal-${this.tenantId}`,occurredAt:now}});
  this.cashbookDuplicateReversalResponse={statusCode:duplicateReversal.statusCode,body:duplicateReversal.body};
  const adjustment=await this.api.inject({method:'POST',url:'/finance/cashbook/entries',headers,payload:{accountId:this.cashbookAccountIds[0],entryType:'adjustment',direction:'debit',amount:'4.00',currency:'ZMW',sourceReference:`synthetic-adjustment-${this.tenantId}`,occurredAt:now}});
  this.cashbookAdjustmentResponse={statusCode:adjustment.statusCode,body:adjustment.body};
  const reconciliation=await this.api.inject({method:'POST',url:'/finance/reconciliation',headers,payload:{accountId:this.cashbookAccountIds[0],statementClosingBalance:'116.00'}});
  this.cashbookReconciliationResponse={statusCode:reconciliation.statusCode,body:reconciliation.body};
});
Then(/^the balance matches source transactions; corrections are recorded as reversals\/adjustments$/, async function (this: Wp06World) {
  assert.equal(this.cashbookTransferResponse?.statusCode,201);assert.equal(this.cashbookReversalResponse?.statusCode,201);
  assert.equal(this.cashbookDuplicateReversalResponse?.statusCode,409,'AT-053: a source entry can only be reversed once.');
  assert.equal(this.cashbookAdjustmentResponse?.statusCode,201);assert.equal(this.cashbookReconciliationResponse?.statusCode,201);
  const reconciliation=JSON.parse(this.cashbookReconciliationResponse?.body??'{}') as {matched?:boolean;calculatedClosingBalance?:string;difference?:string};
  assert.equal(reconciliation.matched,true);assert.equal(reconciliation.calculatedClosingBalance,'116.00');assert.equal(reconciliation.difference,'0.00');
  const reversal=JSON.parse(this.cashbookReversalResponse?.body??'{}') as {reversesEntryId?:string;amount?:string;direction?:string};
  assert.equal(reversal.reversesEntryId,this.cashbookEntryIds?.[3]);assert.equal(reversal.amount,'5.00');assert.equal(reversal.direction,'credit');
  const rows=await this.admin?.query<{entry_type:string;amount:string;direction:string;reverses_entry_id:string|null}>(
    `SELECT entry_type,amount::text,direction,reverses_entry_id FROM symphony.cashbook_entries WHERE tenant_id=$1::uuid AND id=ANY($2::uuid[]) ORDER BY entry_type`,
    [this.tenantId,[...(this.cashbookEntryIds??[]),JSON.parse(this.cashbookReversalResponse?.body??'{}').id]],
  );
  assert.equal(rows?.rows.filter((row)=>row.entry_type==='expense'&&row.amount==='5.00').length,1,'AT-053: the original transaction must remain present exactly once.');
  assert.equal(rows?.rows.filter((row)=>row.entry_type==='reversal'&&row.reverses_entry_id===this.cashbookEntryIds?.[3]).length,1);
});
Given('a buyer profile and a versioned product specification', function () {});
When(/^an order\/contract, delivery, partial acceptance\/rejection, invoice and payment references are recorded$/, function () {});
Then('each remains a distinct event linked to the relevant project and lot', function () { assert.fail('AT-072: buyer order and settlement behavior is not implemented'); });
Given('an equipment supplier and a separate named financier where applicable', function () {});
When('assessment, quotation, purchase, delivery, installation, commissioning and service events are recorded', function () {});
Then(/^supplier and financier identities\/terms remain distinct$/, function () { assert.fail('AT-073: supplier and equipment lifecycle behavior is not implemented'); });
Given('a baseline business plan linked to project actuals and versioned assumptions', function () {});
When('yield, price, cost, timing or loss assumptions change', function () {});
Then('a new plan version and reproducible sensitivity scenario are created and actual-versus-plan variance is traceable', function () { assert.fail('AT-076: business plan versioning and sensitivity behavior is not implemented'); });
Given('stock receipts, member input issues and field activities across project sites', function () {});
When('harvest, grading, drying, storage and delivery lots are recorded', function () {});
Then(/^ledger movements, occurred\/recorded timestamps and source-area genealogy reconcile$/, function () { assert.fail('AT-077: input-to-harvest genealogy behavior is not implemented'); });

Then('assert order quantity, received quantity and invoice amount do not silently collapse.', async function (this: Wp06World) {
  assert.equal(this.response?.statusCode, 201, 'AT-051: purchase order and goods receipt lifecycle behavior is not implemented');
  assert.equal(this.receiptResponse?.statusCode, 201, 'AT-051: discrepant goods receipt must be separately recorded.');
  assert.equal(this.invoiceResponse?.statusCode, 201, 'AT-051: supplier invoice must be separately recorded.');
  const order = JSON.parse(this.response?.body ?? '{}') as { id?: string; lines?: Array<{ orderedQuantity?: string }> };
  const receipt = JSON.parse(this.receiptResponse?.body ?? '{}') as { id?: string; purchaseOrderId?: string; lines?: Array<{ receivedQuantity?: string }> };
  const invoice = JSON.parse(this.invoiceResponse?.body ?? '{}') as { id?: string; purchaseOrderId?: string; amount?: string };
  assert.ok(order.id && receipt.id && invoice.id && new Set([order.id, receipt.id, invoice.id]).size === 3, 'AT-051: order, receipt and invoice require distinct record identities.');
  assert.equal(receipt.purchaseOrderId, order.id, 'AT-051: receipt must link to its purchase order.');
  assert.equal(invoice.purchaseOrderId, order.id, 'AT-051: invoice must link to its purchase order.');
  assert.notEqual(receipt.lines?.[0]?.receivedQuantity, order.lines?.[0]?.orderedQuantity, 'AT-051: discrepant received quantity must remain distinct from ordered quantity.');
  assert.equal(invoice.amount, '20.00', 'AT-051: invoice amount must remain separately recorded.');
  const eventRows = await this.admin?.query<{ event_type: string }>(
    `SELECT event_type FROM symphony.domain_events WHERE tenant_id=$1::uuid AND aggregate_id=ANY($2::uuid[]) ORDER BY event_type`,
    [this.tenantId,[order.id,receipt.id,invoice.id]],
  );
  assert.deepEqual(eventRows?.rows.map((row) => row.event_type), ['GoodsReceipt.Recorded','PurchaseOrder.Recorded','SupplierInvoice.Recorded']);
  const outboxRows = await this.admin?.query<{ count: string }>(
    `SELECT count(*)::text AS count FROM symphony.event_outbox eo JOIN symphony.domain_events de ON de.id=eo.event_id
     WHERE de.tenant_id=$1::uuid AND de.aggregate_id=ANY($2::uuid[]) AND eo.status='pending'`,
    [this.tenantId,[order.id,receipt.id,invoice.id]],
  );
  assert.equal(outboxRows?.rows[0]?.count, '3', 'AT-051: each lifecycle event must be queued in the same transaction.');
});
Then('assert commissioning cannot be completed without required evidence.', function (this: Wp06World) { assert.equal(this.missingEvidenceResponse?.statusCode,400); });
Then('assert a complete checklist is not labelled legally compliant without the required authority.', function () { assert.fail('AT-048: compliance must not be inferred without required authority'); });
Then('assert funding source does not change project owner.', function () { assert.fail('AT-013: funding source must not change project owner'); });
Then('assert no prior transaction is silently overwritten.', async function (this: Wp06World) {
  assert.ok(this.admin&&this.tenantId&&this.cashbookEntryIds);
  const rows=await this.admin.query<{id:string;entry_type:string;amount:string;direction:string}>(
    `SELECT id,entry_type,amount::text,direction FROM symphony.cashbook_entries WHERE tenant_id=$1::uuid AND id=ANY($2::uuid[]) ORDER BY id`,
    [this.tenantId,this.cashbookEntryIds],
  );
  assert.equal(rows.rowCount,4,'AT-053: every original source transaction must remain present after correction.');
  assert.equal(rows.rows.filter((row)=>row.entry_type==='expense'&&row.amount==='5.00'&&row.direction==='debit').length,1,
    'AT-053: the misrecorded source entry remains intact and is corrected by a separate reversal.');
});
Then('assert a buyer discussion or indicative price is not treated as a binding contract; accepted and rejected quantities reconcile.', function () { assert.fail('AT-072: indicative buyer terms must not be treated as a binding contract'); });
Then(/^assert supplier status does not imply buyer\/off-taker or lender authority\.$/, function () { assert.fail('AT-073: supplier status must not imply buyer or lender authority'); });
Then('assert prior plan versions and assumptions remain reproducible; no lender decision is inferred.', function () { assert.fail('AT-076: prior plan versions must remain reproducible without lender-decision inference'); });
Then('assert stock cannot go negative unless an authorised adjustment policy permits it; no silent overwrite of late events.', function () { assert.fail('AT-077: stock and late-event corrections must follow controlled policy'); });
