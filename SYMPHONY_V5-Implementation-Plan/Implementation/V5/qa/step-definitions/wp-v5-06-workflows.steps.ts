import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { After, Before, Given, setDefaultTimeout, setWorldConstructor, Then, When, World } from '@cucumber/cucumber';
import pg from 'pg';
import { buildApiServer } from '../../../../../apps/api/src/server.js';
import { createProcurementRoutes } from '../../../../../apps/api/src/routes/procurement.js';
import { PostgresProcurementRepository } from '../../../../../apps/api/src/procurement-repository.js';
import { createAssetRoutes } from '../../../../../apps/api/src/routes/assets.js';
import { PostgresAssetRepository } from '../../../../../apps/api/src/asset-repository.js';
import { createCashbookRoutes } from '../../../../../apps/api/src/routes/cashbook.js';
import { PostgresCashbookRepository } from '../../../../../apps/api/src/cashbook-repository.js';
import { createProjectFinanceRoutes } from '../../../../../apps/api/src/routes/project-finance.js';
import { PostgresProjectFinanceRepository } from '../../../../../apps/api/src/project-finance-repository.js';
import { createSiteRoutes } from '../../../../../apps/api/src/routes/sites.js';
import { PostgresSiteRepository } from '../../../../../apps/api/src/site-repository.js';
import { createRequirementCatalogueRoutes } from '../../../../../apps/api/src/routes/requirement-catalogue.js';
import { PostgresRequirementCatalogueRepository } from '../../../../../apps/api/src/requirement-catalogue-repository.js';
import { createBuyerSalesRoutes } from '../../../../../apps/api/src/routes/buyer-sales.js';
import { PostgresBuyerSalesRepository } from '../../../../../apps/api/src/buyer-sales-repository.js';
import { createEquipmentLifecycleRoutes } from '../../../../../apps/api/src/routes/equipment-lifecycle.js';
import { PostgresEquipmentLifecycleRepository } from '../../../../../apps/api/src/equipment-lifecycle-repository.js';
import { createBusinessPlanRoutes } from '../../../../../apps/api/src/routes/business-plans.js';
import { PostgresBusinessPlanRepository } from '../../../../../apps/api/src/business-plan-repository.js';
import { createInventoryGenealogyRoutes } from '../../../../../apps/api/src/routes/inventory-genealogy.js';
import { PostgresInventoryGenealogyRepository } from '../../../../../apps/api/src/inventory-genealogy-repository.js';
import { createActivityRoutes } from '../../../../../apps/api/src/routes/activities.js';
import { PostgresActivityRecordRepository } from '../../../../../apps/api/src/activity-repository.js';
import { createProjectAssignmentRoutes } from '../../../../../apps/api/src/routes/project-assignments.js';
import { PostgresProjectAssignmentRepository } from '../../../../../apps/api/src/project-assignment-repository.js';

setDefaultTimeout(30_000);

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
  organizationId?:string;
  personId?:string;
  enterpriseId?:string;
  projectIds?:string[];
  fundingResponses?:Array<{statusCode:number;body:string}>;
  budgetResponses?:Array<{statusCode:number;body:string}>;
  obligationResponses?:Array<{statusCode:number;body:string}>;
  actualResponses?:Array<{statusCode:number;body:string}>;
  sharedSiteId?:string;
  requirementEntries?:Array<Record<string,unknown>>;
  cooperativeEvaluation?:{statusCode:number;body:string};
  companyEvaluation?:{statusCode:number;body:string};
  certificationProbe?:{statusCode:number;body:string};
  buyerProfileId?:string;
  buyerSpecificationId?:string;
  buyerProjectId?:string;
  buyerResponses?:Array<{statusCode:number;body:string}>;
  buyerRecordIds?:string[];
  equipmentResponses?:Array<{statusCode:number;body:string}>;
  equipmentIds?:string[];
  planProjectId?:string;
  planVersionIds?:string[];
  planScenarioResponses?:Array<{statusCode:number;body:string}>;
  planVarianceResponse?:{statusCode:number;body:string};
  planActualId?:string;
  inventoryProjectId?:string;
  inventoryMemberPersonId?:string;
  inventoryMemberUserId?:string;
  inventoryOutsiderUserId?:string;
  inventorySiteId?:string;
  inventoryAuthorityId?:string;
  inventoryAreaId?:string;
  inventoryCycleId?:string;
  inventoryInputItemId?:string;
  inventoryProduceItemId?:string;
  inventoryInputLotId?:string;
  inventoryIssueId?:string;
  inventoryApplicationId?:string;
  inventoryPriorApplicationId?:string;
  inventoryReversalId?:string;
  inventoryHarvestLotId?:string;
  inventoryGradedLotId?:string;
  inventoryDriedLotId?:string;
  inventoryDeliveryResult?:Record<string,unknown>;
  inventoryEvidenceVersionId?:string;
  inventoryNegativeIssueStatus?:number;
  inventoryUnauthorizedReadStatus?:number;
  inventoryDuplicateAppStatus?:number;
  inventoryGenealogy?:Record<string,unknown>;
}

class V5Wp06World extends World implements Wp06World {}
setWorldConstructor(V5Wp06World);

Before({ tags: '@AT-013 or @AT-048 or @AT-051 or @AT-052 or @AT-053 or @AT-072 or @AT-073 or @AT-076 or @AT-077' }, async function (this: Wp06World) {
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
      projectFinance: createProjectFinanceRoutes(new PostgresProjectFinanceRepository(appPool)),
      requirementCatalogue: createRequirementCatalogueRoutes(new PostgresRequirementCatalogueRepository(appPool)),
      buyerSales: createBuyerSalesRoutes(new PostgresBuyerSalesRepository(appPool)),
      equipmentLifecycle: createEquipmentLifecycleRoutes(new PostgresEquipmentLifecycleRepository(appPool)),
      businessPlans: createBusinessPlanRoutes(new PostgresBusinessPlanRepository(appPool)),
      sites: createSiteRoutes(new PostgresSiteRepository(appPool)),
      projectAssignments: createProjectAssignmentRoutes(new PostgresProjectAssignmentRepository(appPool)),
      activities: createActivityRoutes(new PostgresActivityRecordRepository(appPool)),
      inventoryGenealogy: createInventoryGenealogyRoutes(new PostgresInventoryGenealogyRepository(appPool)),
      authorize: async (request) => {
        request.authSession = { tenantId: request.headers['x-wp506-tenant'], userId: request.headers['x-wp506-user'] ?? request.headers['x-wp506-actor'], sessionId: 'synthetic-wp-v5-06' } as never;
        return undefined;
      },
    },
  });
  await this.api.ready();
});

After({ tags: '@AT-013 or @AT-048 or @AT-051 or @AT-052 or @AT-053 or @AT-072 or @AT-073 or @AT-076 or @AT-077' }, async function (this: Wp06World) {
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

Given('one cooperative and two separately funded projects using some of the same sites', async function (this: Wp06World) {
  assert.ok(this.admin&&this.tenantId&&this.actorId&&this.app);
  const organizationId=randomUUID(),personId=randomUUID(),enterpriseId=randomUUID();this.organizationId=organizationId;this.personId=personId;this.enterpriseId=enterpriseId;
  await this.admin.query("INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,'Synthetic WP06 Cooperative','active','cooperative')",[organizationId,this.tenantId]);
  await this.admin.query('INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3)',[personId,this.tenantId,`wp506-${personId}`]);
  await this.admin.query("INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id) VALUES($1,$2,$3,'synthetic-wp506-finance-officer',$2)",[this.tenantId,this.actorId,personId]);
  await this.admin.query("INSERT INTO symphony.enterprise_profiles(id,tenant_id,legal_form,legal_person,competent_registrar,registration_evidence_ref) VALUES($1,$2,'cooperative',true,'Synthetic Registrar',$3)",[enterpriseId,this.tenantId,`SYN-COOP-${enterpriseId}`]);
  const chair=await this.admin.query<{id:string}>("SELECT id FROM symphony.position_catalog WHERE code='chairperson' AND active LIMIT 1");
  assert.ok(chair.rows[0]?.id,'AT-013 finance fixture requires the canonical active chairperson role.');
  await this.admin.query("INSERT INTO symphony.appointments(organization_id,person_id,position_id,started_at,source_ref) VALUES($1,$2,$3,now(),'SYN-WP06-FINANCE-CHAIR')",[organizationId,personId,chair.rows[0].id]);
  const projectIds=[randomUUID(),randomUUID()];this.projectIds=projectIds;
  for(const id of projectIds)await this.admin.query(`INSERT INTO symphony.projects(id,tenant_id,organization_id,owner_profile_id,owner_kind,owner_enterprise_profile_id,created_by_actor_id)
    VALUES($1,$2,$3,$4,'cooperative',$4,$5)`,[id,this.tenantId,organizationId,enterpriseId,this.actorId]);
  await this.app.query("SELECT set_config('app.tenant_id',$1,false)",[this.tenantId]);
  const areaId=randomUUID();const geometry={type:'Polygon',coordinates:[[[28,-15],[28.004,-15],[28.004,-15.004],[28,-15.004],[28,-15]]]};
  const siteRepo=new PostgresSiteRepository(this.app);
  const site=await siteRepo.create({tenantId:this.tenantId,actorUserId:this.actorId,creatorProfileId:personId,description:'Synthetic shared finance site',geometry,areaHectares:1,use:'agriculture',source:'synthetic_boundary_survey',effectiveFrom:'2026-01-01',
    areas:[{areaId,name:'Synthetic shared field',areaHectares:1,use:'crop_production',source:'synthetic_boundary_survey',effectiveFrom:'2026-01-01'}],
    authorities:[{holderId:personId,grantor:'Synthetic grantor',coveredArea:areaId,evidenceType:'synthetic_lease',evidenceRef:`SYN-AT013-${areaId}`,validationStatus:'pending_review',effectiveFrom:'2026-01-01',permittedUse:'crop_production',conditions:[]}]});
  this.sharedSiteId=String(site.siteId);const authorityId=String((site.authorities as Array<Record<string,unknown>>)[0]!.authorityId);
  for(const projectId of projectIds)await siteRepo.linkProjectSite({tenantId:this.tenantId,actorUserId:this.actorId,projectId,siteId:this.sharedSiteId,authorityId,siteUseRole:'core'});
});
When('budgets, facilities and costs are recorded', async function (this: Wp06World) {
  assert.ok(this.api&&this.tenantId&&this.actorId&&this.projectIds);
  const headers={origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId};const now=new Date().toISOString();
  const funding=[] as Array<{statusCode:number;body:string}>;const budgets=[] as Array<{statusCode:number;body:string}>;const obligations=[] as Array<{statusCode:number;body:string}>;const actuals=[] as Array<{statusCode:number;body:string}>;
  for(const [index,projectId] of this.projectIds.entries()){
    const source=index===0?'synthetic-project-a-grant':'synthetic-project-b-facility';
    const fund=await this.api.inject({method:'POST',url:`/projects/${projectId}/funding`,headers,payload:{fundingSource:source,amount:index===0?1000:2000,currency:'ZMW'}});funding.push({statusCode:fund.statusCode,body:fund.body});
    const fundingArrangement=JSON.parse(fund.body) as {fundingArrangementId?:string};
    const budget=await this.api.inject({method:'POST',url:`/projects/${projectId}/budgets`,headers,payload:{budgetPeriod:'2026-pilot',currency:'ZMW',lines:[{categoryCode:'field-inputs',description:'Synthetic seasonal field inputs',amount:index===0?'800.00':'1600.00'},{categoryCode:'logistics',description:'Synthetic local logistics',amount:index===0?'200.00':'400.00'}]}});budgets.push({statusCode:budget.statusCode,body:budget.body});
    const budgetBody=JSON.parse(budget.body) as {lines?:Array<{id:string}>};
    const obligation=await this.api.inject({method:'POST',url:`/projects/${projectId}/obligations`,headers,payload:{fundingArrangementId:fundingArrangement.fundingArrangementId,obligationReference:`synthetic-obligation-${index}-${this.tenantId}`,obligationType:'facility-repayment',amount:index===0?'500.00':'1000.00',currency:'ZMW',dueOn:'2026-12-31'}});obligations.push({statusCode:obligation.statusCode,body:obligation.body});
    const account=await this.api.inject({method:'POST',url:'/finance/cashbook/accounts',headers,payload:{accountReference:`synthetic-project-${index}-${this.tenantId}`,currency:'ZMW'}});
    const accountBody=JSON.parse(account.body) as {id?:string};
    const actual=await this.api.inject({method:'POST',url:`/projects/${projectId}/actuals`,headers,payload:{budgetLineId:budgetBody.lines?.[0]?.id,cashbookAccountId:accountBody.id,actualReference:`synthetic-project-actual-${index}-${this.tenantId}`,amount:index===0?'125.00':'375.00',currency:'ZMW',occurredAt:now}});actuals.push({statusCode:actual.statusCode,body:actual.body});
  }
  this.fundingResponses=funding;this.budgetResponses=budgets;this.obligationResponses=obligations;this.actualResponses=actuals;
});
Then('each project retains its own funding, obligations and actuals', async function (this: Wp06World) {
  assert.ok(this.admin&&this.tenantId&&this.projectIds&&this.enterpriseId);
  for(const rows of [this.fundingResponses,this.budgetResponses,this.obligationResponses,this.actualResponses])assert.ok(rows?.every((row)=>row.statusCode===201),'AT-013: both projects must accept their own funding, budget, obligation and cost actual records.');
  const funding=await this.admin.query<{project_id:string;funding_source:string}>('SELECT project_id,funding_source FROM symphony.project_funding_arrangements WHERE tenant_id=$1::uuid AND project_id=ANY($2::uuid[]) ORDER BY project_id',[this.tenantId,this.projectIds]);
  assert.equal(funding.rowCount,2);assert.equal(new Set(funding.rows.map((row)=>row.funding_source)).size,2);
  const obligations=await this.admin.query<{project_id:string;obligation_reference:string}>('SELECT project_id,obligation_reference FROM symphony.project_financial_obligations WHERE tenant_id=$1::uuid AND project_id=ANY($2::uuid[]) ORDER BY project_id',[this.tenantId,this.projectIds]);
  assert.equal(obligations.rowCount,2);assert.deepEqual(new Set(obligations.rows.map((row)=>row.project_id)),new Set(this.projectIds));
  const actuals=await this.admin.query<{project_id:string;amount:string;cashbook_project_id:string}>('SELECT a.project_id,a.amount::text,e.project_id AS cashbook_project_id FROM symphony.project_financial_actuals a JOIN symphony.cashbook_entries e ON e.id=a.cashbook_entry_id AND e.tenant_id=a.tenant_id WHERE a.tenant_id=$1::uuid AND a.project_id=ANY($2::uuid[]) ORDER BY a.project_id',[this.tenantId,this.projectIds]);
  assert.equal(actuals.rowCount,2);assert.ok(actuals.rows.every((row)=>row.project_id===row.cashbook_project_id));assert.deepEqual(new Set(actuals.rows.map((row)=>row.amount)),new Set(['125.00','375.00']));
  const budgets=await this.admin.query<{project_id:string;version:number;total_amount:string;line_count:number}>('SELECT b.project_id,b.version,b.total_amount::text,count(l.id)::int AS line_count FROM symphony.project_budgets b JOIN symphony.project_budget_lines l ON l.budget_id=b.id AND l.tenant_id=b.tenant_id WHERE b.tenant_id=$1::uuid AND b.project_id=ANY($2::uuid[]) GROUP BY b.project_id,b.version,b.total_amount ORDER BY b.project_id',[this.tenantId,this.projectIds]);
  assert.equal(budgets.rowCount,2);assert.ok(budgets.rows.every((row)=>row.version===1&&row.line_count===2));assert.deepEqual(new Set(budgets.rows.map((row)=>row.total_amount)),new Set(['1000.00','2000.00']));
  const sites=await this.admin.query<{project_id:string}>('SELECT project_id FROM symphony.project_sites WHERE tenant_id=$1::uuid AND project_id=ANY($2::uuid[]) AND site_id=$3::uuid',[this.tenantId,this.projectIds,this.sharedSiteId]);
  assert.equal(sites.rowCount,2,'AT-013: both projects must retain the same shared site association.');
});
Given('requirements from statutory, lender, buyer and sponsor sources', async function (this: Wp06World) {
  assert.ok(this.api&&this.tenantId&&this.actorId);const headers={origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId};
  const sources=[
    {sourceType:'statutory',sourceName:'Synthetic statutory source',sourceReference:`SYN-STAT-048-${this.tenantId}`,authorityName:'Synthetic statutory authority',category:'registration',applicabilityCooperative:'applicable',applicabilityCompany:'review_required'},
    {sourceType:'lender',sourceName:'Synthetic finance partner',sourceReference:`SYN-LENDER-048-${this.tenantId}`,authorityName:'Synthetic finance partner',category:'financing',applicabilityCooperative:'applicable',applicabilityCompany:'applicable'},
    {sourceType:'buyer',sourceName:'Synthetic buyer specification',sourceReference:`SYN-BUYER-048-${this.tenantId}`,authorityName:'Synthetic buyer',category:'product_quality',applicabilityCooperative:'review_required',applicabilityCompany:'not_applicable'},
    {sourceType:'sponsor',sourceName:'Synthetic sponsor terms',sourceReference:`SYN-SPONSOR-048-${this.tenantId}`,authorityName:'Synthetic sponsor',category:'programme',applicabilityCooperative:'not_applicable',applicabilityCompany:'applicable'},
  ] as const;
  this.requirementEntries=[];
  for(const [index,source] of sources.entries()){
    const response=await this.api.inject({method:'POST',url:'/requirement-catalogue/entries',headers,payload:{requirementKey:`synthetic-at048-${index}-${this.tenantId}`,sourceType:source.sourceType,sourceName:source.sourceName,sourceReference:source.sourceReference,authorityName:source.authorityName,effectiveFrom:'2026-01-01',effectiveUntil:'2026-12-31',category:source.category,description:`Synthetic pilot catalogue entry ${index+1}; not a statement of law or external policy.`,recordStatus:'active',rules:[
      {legalForm:'cooperative',applicability:source.applicabilityCooperative,rationale:'Synthetic pilot rule for the AT-048 acceptance fixture.'},
      {legalForm:'limited_company',applicability:source.applicabilityCompany,rationale:'Synthetic pilot rule for the AT-048 acceptance fixture.'},
    ]}});
    assert.equal(response.statusCode,201);this.requirementEntries.push(response.json<Record<string,unknown>>());
  }
});
When('applicability is evaluated for different legal forms', async function (this: Wp06World) {
  assert.ok(this.api&&this.tenantId&&this.actorId);const headers={origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId};
  const cooperative=await this.api.inject({method:'POST',url:'/compliance/applicability/evaluations',headers,payload:{legalForm:'cooperative',asOfDate:'2026-06-01'}});
  const company=await this.api.inject({method:'POST',url:'/compliance/applicability/evaluations',headers,payload:{legalForm:'limited_company',asOfDate:'2026-06-01'}});
  this.cooperativeEvaluation={statusCode:cooperative.statusCode,body:cooperative.body};this.companyEvaluation={statusCode:company.statusCode,body:company.body};
  const certification=await this.api.inject({method:'POST',url:'/compliance/certify',headers,payload:{legalForm:'cooperative'}});
  this.certificationProbe={statusCode:certification.statusCode,body:certification.body};
});
Then('source, authority, effective date, category and status remain distinct', function (this: Wp06World) {
  assert.equal(this.cooperativeEvaluation?.statusCode,201);assert.equal(this.companyEvaluation?.statusCode,201);assert.equal(this.certificationProbe?.statusCode,404);
  const cooperative=JSON.parse(this.cooperativeEvaluation?.body??'{}') as {evaluationStatus?:string;results?:Array<Record<string,unknown>>;legalComplianceStatus?:string};
  const company=JSON.parse(this.companyEvaluation?.body??'{}') as {evaluationStatus?:string;results?:Array<Record<string,unknown>>;legalComplianceStatus?:string};
  assert.equal(cooperative.evaluationStatus,'evaluated');assert.equal(company.evaluationStatus,'evaluated');assert.equal(cooperative.legalComplianceStatus,undefined);assert.equal(company.legalComplianceStatus,undefined);
  assert.equal(cooperative.results?.length,4);assert.equal(company.results?.length,4);
  assert.deepEqual(new Set(cooperative.results?.map((item)=>item.sourceType)),new Set(['statutory','lender','buyer','sponsor']));
  assert.ok(cooperative.results?.every((item)=>item.legalValidationStatus==='needs_legal_validation'&&item.recordStatus==='active'&&String(item.effectiveFrom).slice(0,10)==='2026-01-01'&&String(item.effectiveUntil).slice(0,10)==='2026-12-31'),JSON.stringify(cooperative.results));
  assert.equal(new Set(cooperative.results?.map((item)=>item.authorityName)).size,4);assert.equal(new Set(cooperative.results?.map((item)=>item.category)).size,4);
  assert.notDeepEqual(cooperative.results?.map((item)=>item.applicability),company.results?.map((item)=>item.applicability));
  const output=JSON.stringify([cooperative,company]);assert.doesNotMatch(output,/"(?:compliant|legallyCompliant)"\s*:\s*true/i,'AT-048: applicability evaluation must not certify legal compliance.');
});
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
Given('a buyer profile and a versioned product specification', async function (this: Wp06World) {
  assert.ok(this.api&&this.admin&&this.tenantId&&this.actorId);
  const headers={origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId};
  const buyer=await this.api.inject({method:'POST',url:'/buyers',headers,payload:{buyerReference:`synthetic-buyer-${this.tenantId}`,buyerName:'Synthetic Buyer Cooperative'}});assert.equal(buyer.statusCode,201);this.buyerProfileId=buyer.json<{id:string}>().id;
  const specification=await this.api.inject({method:'POST',url:`/buyers/${this.buyerProfileId}/product-specifications`,headers,payload:{specificationKey:'synthetic-maize-grade-a',commodity:'maize',variety:'synthetic-yellow',specificationText:'Synthetic pilot specification; quality thresholds require buyer confirmation and are not evaluated by this slice.',effectiveFrom:'2026-01-01'}});assert.equal(specification.statusCode,201);this.buyerSpecificationId=specification.json<{id:string;version:number}>().id;assert.equal(specification.json<{version:number}>().version,1);
  const organizationId=randomUUID(),enterpriseId=randomUUID(),projectId=randomUUID();this.buyerProjectId=projectId;
  await this.admin.query("INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,'Synthetic buyer lifecycle cooperative','active','cooperative')",[organizationId,this.tenantId]);
  await this.admin.query("INSERT INTO symphony.enterprise_profiles(id,tenant_id,legal_form,legal_person,competent_registrar,registration_evidence_ref) VALUES($1,$2,'cooperative',true,'Synthetic Registrar',$3)",[enterpriseId,this.tenantId,`SYN-BUYER-${enterpriseId}`]);
  await this.admin.query(`INSERT INTO symphony.projects(id,tenant_id,organization_id,owner_profile_id,owner_kind,owner_enterprise_profile_id,created_by_actor_id) VALUES($1,$2,$3,$4,'cooperative',$4,$5)`,[projectId,this.tenantId,organizationId,enterpriseId,this.actorId]);
});
When(/^an order\/contract, delivery, partial acceptance\/rejection, invoice and payment references are recorded$/, async function (this: Wp06World) {
  assert.ok(this.api&&this.tenantId&&this.actorId&&this.buyerProfileId&&this.buyerSpecificationId&&this.buyerProjectId);const headers={origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId};
  const indicative=await this.api.inject({method:'POST',url:'/sales-orders',headers,payload:{orderReference:`synthetic-indicative-${this.tenantId}`,buyerProfileId:this.buyerProfileId,productSpecificationId:this.buyerSpecificationId,projectId:this.buyerProjectId,lotReference:`synthetic-lot-${this.tenantId}`,commercialStatus:'indicative',orderedQuantity:'10.000',unit:'kg',unitPrice:'2.00',currency:'ZMW'}});
  const binding=await this.api.inject({method:'POST',url:'/sales-orders',headers,payload:{orderReference:`synthetic-contract-${this.tenantId}`,buyerProfileId:this.buyerProfileId,productSpecificationId:this.buyerSpecificationId,projectId:this.buyerProjectId,lotReference:`synthetic-lot-${this.tenantId}`,commercialStatus:'binding',orderedQuantity:'10.000',unit:'kg',unitPrice:'2.00',currency:'ZMW'}});assert.equal(indicative.statusCode,201);assert.equal(binding.statusCode,201);
  const bindingOrder= binding.json<{id:string}>();const delivery=await this.api.inject({method:'POST',url:'/delivery-acceptances',headers,payload:{salesOrderId:bindingOrder.id,deliveryReference:`synthetic-delivery-${this.tenantId}`,deliveredQuantity:'10.000',acceptedQuantity:'7.500',rejectedQuantity:'2.500',unit:'kg',rejectionReason:'Synthetic pilot rejection record.'}});
  const excess=await this.api.inject({method:'POST',url:'/delivery-acceptances',headers,payload:{salesOrderId:bindingOrder.id,deliveryReference:`synthetic-excess-${this.tenantId}`,deliveredQuantity:'0.001',acceptedQuantity:'0.001',rejectedQuantity:'0.000',unit:'kg'}});
  const invoice=await this.api.inject({method:'POST',url:'/invoices',headers,payload:{salesOrderId:bindingOrder.id,invoiceReference:`synthetic-buyer-invoice-${this.tenantId}`,amount:'17.50',currency:'ZMW'}});assert.equal(delivery.statusCode,201);assert.equal(excess.statusCode,409);assert.equal(invoice.statusCode,201);
  const payment=await this.api.inject({method:'POST',url:'/payment-evidence',headers,payload:{salesInvoiceId:invoice.json<{id:string}>().id,paymentReference:`synthetic-payment-${this.tenantId}`,amount:'10.00',currency:'ZMW'}});assert.equal(payment.statusCode,201);
  this.buyerResponses=[indicative,binding,delivery,invoice,payment].map((response)=>({statusCode:response.statusCode,body:response.body}));this.buyerRecordIds=[indicative.json<{id:string}>().id,bindingOrder.id,delivery.json<{id:string}>().id,invoice.json<{id:string}>().id,payment.json<{id:string}>().id];
});
Then('each remains a distinct event linked to the relevant project and lot', async function (this: Wp06World) {
  assert.ok(this.admin&&this.tenantId&&this.buyerRecordIds&&this.buyerProjectId);assert.ok(this.buyerResponses?.every((item)=>item.statusCode===201));assert.equal(new Set(this.buyerRecordIds).size,5);
  const [indicative,binding,delivery,invoice,payment]=this.buyerResponses!.map((item)=>JSON.parse(item.body) as Record<string,unknown>);
  assert.equal(indicative?.commercialStatus,'indicative');assert.equal(binding?.commercialStatus,'binding');assert.equal(delivery?.acceptedQuantity,'7.500');assert.equal(delivery?.rejectedQuantity,'2.500');assert.equal(invoice?.amount,'17.50');assert.equal(payment?.amount,'10.00');assert.equal(payment?.paymentStatus,'reported');
  const linked=await this.admin.query<{project_id:string;lot_reference:string;commercial_status:string}>('SELECT project_id,lot_reference,commercial_status FROM symphony.sales_orders WHERE tenant_id=$1::uuid AND id=ANY($2::uuid[]) ORDER BY commercial_status',[this.tenantId,this.buyerRecordIds.slice(0,2)]);assert.equal(linked.rowCount,2);assert.ok(linked.rows.every((row)=>row.project_id===this.buyerProjectId&&row.lot_reference.startsWith('synthetic-lot-')));
  const totals=await this.admin.query<{delivered:string;accepted:string;rejected:string}>('SELECT sum(delivered_quantity)::text AS delivered,sum(accepted_quantity)::text AS accepted,sum(rejected_quantity)::text AS rejected FROM symphony.delivery_acceptances WHERE tenant_id=$1::uuid AND id=$2::uuid',[this.tenantId,this.buyerRecordIds[2]]);assert.deepEqual(totals.rows[0],{delivered:'10.000',accepted:'7.500',rejected:'2.500'});
  const events=await this.admin.query<{aggregate_id:string;event_type:string}>('SELECT aggregate_id,event_type FROM symphony.domain_events WHERE tenant_id=$1::uuid AND aggregate_id=ANY($2::uuid[]) ORDER BY event_type',[this.tenantId,[this.buyerProfileId,this.buyerSpecificationId,...this.buyerRecordIds]]);assert.deepEqual(events.rows.map((row)=>row.event_type).sort(),['BuyerProfile.Recorded','DeliveryAcceptance.Recorded','PaymentEvidence.Reported','ProductSpecification.VersionCreated','SalesInvoice.Recorded','SalesOrder.IndicativeTermsRecorded','SalesOrder.Recorded'].sort());
  const outbox=await this.admin.query<{count:string}>('SELECT count(*)::text AS count FROM symphony.event_outbox eo JOIN symphony.domain_events de ON de.id=eo.event_id WHERE de.tenant_id=$1::uuid AND de.aggregate_id=ANY($2::uuid[]) AND eo.status=\'pending\'',[this.tenantId,[this.buyerProfileId,this.buyerSpecificationId,...this.buyerRecordIds]]);assert.equal(outbox.rows[0]?.count,'7');
});
Given('an equipment supplier and a separate named financier where applicable', async function (this: Wp06World) {
  assert.ok(this.api&&this.tenantId&&this.actorId);const headers={origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId};
  const supplier=await this.api.inject({method:'POST',url:'/equipment/suppliers',headers,payload:{supplierReference:`synthetic-equipment-supplier-${this.tenantId}`,supplierName:'Synthetic Solar Pump Supplier'}});const financier=await this.api.inject({method:'POST',url:'/equipment/financiers',headers,payload:{financierReference:`synthetic-equipment-financier-${this.tenantId}`,financierName:'Synthetic Rural Equipment Financier'}});
  assert.equal(supplier.statusCode,201);assert.equal(financier.statusCode,201);this.equipmentIds=[supplier.json<{id:string}>().id,financier.json<{id:string}>().id];this.equipmentResponses=[supplier,financier].map((response)=>({statusCode:response.statusCode,body:response.body}));
});
When('assessment, quotation, purchase, delivery, installation, commissioning and service events are recorded', async function (this: Wp06World) {
  assert.ok(this.api&&this.tenantId&&this.actorId&&this.equipmentIds);const headers={origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId};const supplierId=this.equipmentIds[0]!,financierId=this.equipmentIds[1]!;
  const assessment=await this.api.inject({method:'POST',url:'/equipment/assessments',headers,payload:{supplierId,assessmentReference:`synthetic-equipment-assessment-${this.tenantId}`,equipmentDescription:'Synthetic solar irrigation pump',assessmentStatus:'recorded',assessmentNotes:'Pilot assessment record; not supplier certification or lender approval.'}});
  const quote=await this.api.inject({method:'POST',url:'/equipment/quotations',headers,payload:{supplierId,assessmentId:assessment.json<{id:string}>().id,quotationReference:`synthetic-equipment-quote-${this.tenantId}`,equipmentDescription:'Synthetic solar irrigation pump',quotedAmount:'1200.00',currency:'ZMW',supplierTermsReference:`SYN-SUPPLIER-TERMS-${this.tenantId}`,validUntil:'2026-12-31'}});
  const purchase=await this.api.inject({method:'POST',url:'/equipment/purchases',headers,payload:{supplierId,quotationId:quote.json<{id:string}>().id,financierId,equipmentReference:`synthetic-pump-${this.tenantId}`,assetReference:`synthetic-asset-${this.tenantId}`,purchaseReference:`synthetic-equipment-purchase-${this.tenantId}`,purchasedAmount:'1150.00',currency:'ZMW',supplierTermsReference:`SYN-SUPPLIER-ACCEPTED-TERMS-${this.tenantId}`,financierTermsReference:`SYN-FINANCIER-LOAN-TERMS-${this.tenantId}`}});
  const purchaseId=purchase.json<{id:string}>().id;const events=[] as Array<{statusCode:number;body:string}>;
  for(const event of [{eventType:'delivered',eventReference:`synthetic-equip-delivery-${this.tenantId}`,details:'Equipment delivered to synthetic project site.'},{eventType:'installed',eventReference:`synthetic-equip-install-${this.tenantId}`,details:'Equipment installation recorded for pilot.'},{eventType:'commissioned',eventReference:`synthetic-equip-commission-${this.tenantId}`,details:'Equipment commissioning recorded with supporting reference.',evidenceReference:`synthetic-equipment-commission-evidence-${this.tenantId}`},{eventType:'service',eventReference:`synthetic-equip-service-${this.tenantId}`,details:'Initial synthetic service visit recorded.'}] as const){const response=await this.api.inject({method:'POST',url:`/equipment/purchases/${purchaseId}/events`,headers,payload:event});events.push({statusCode:response.statusCode,body:response.body});}
  assert.ok([assessment,quote,purchase].every((response)=>response.statusCode===201));assert.ok(events.every((response)=>response.statusCode===201));this.equipmentIds.push(assessment.json<{id:string}>().id,quote.json<{id:string}>().id,purchaseId,...events.map((response)=>(JSON.parse(response.body) as {id:string}).id));this.equipmentResponses?.push(...[assessment,quote,purchase].map((response)=>({statusCode:response.statusCode,body:response.body})),...events);
});
Then(/^supplier and financier identities\/terms remain distinct$/, async function (this: Wp06World) {
  assert.ok(this.admin&&this.tenantId&&this.equipmentIds);assert.equal(this.equipmentResponses?.length,9);assert.ok(this.equipmentResponses?.every((response)=>response.statusCode===201));assert.equal(new Set(this.equipmentIds).size,9);
  const [supplier,financier]=this.equipmentResponses!.slice(0,2).map((response)=>JSON.parse(response.body) as {id:string;reference:string;name:string});assert.notEqual(supplier?.id,financier?.id);assert.notEqual(supplier?.reference,financier?.reference);assert.notEqual(supplier?.name,financier?.name);
  const purchase=this.equipmentResponses![4]!.body;const purchased=JSON.parse(purchase) as {supplierId:string;financierId:string; supplierTermsReference:string;financierTermsReference:string};assert.equal(purchased.supplierId,this.equipmentIds[0]);assert.equal(purchased.financierId,this.equipmentIds[1]);assert.notEqual(purchased.supplierTermsReference,purchased.financierTermsReference);
  const refs=await this.admin.query<{count:string}>('SELECT count(*)::text AS count FROM symphony.buyer_profiles WHERE tenant_id=$1::uuid AND buyer_reference=$2',[this.tenantId,supplier?.reference]);assert.equal(refs.rows[0]?.count,'0','AT-073: supplier registration does not create buyer/off-taker authority.');
  const events=await this.admin.query<{event_type:string}>('SELECT event_type FROM symphony.domain_events WHERE tenant_id=$1::uuid AND aggregate_id=ANY($2::uuid[])',[this.tenantId,this.equipmentIds]);assert.equal(events.rowCount,9);assert.deepEqual(new Set(events.rows.map((row)=>row.event_type)),new Set(['SupplierProfile.Recorded','FinancierProfile.Recorded','SupplierAssessment.Recorded','SupplierQuotation.Recorded','EquipmentPurchase.Recorded','Equipment.DeliveredRecorded','Equipment.InstalledRecorded','Equipment.CommissionedRecorded','Equipment.ServiceRecorded']));
});
Given('a baseline business plan linked to project actuals and versioned assumptions', async function (this: Wp06World) {
  assert.ok(this.api&&this.admin&&this.tenantId&&this.actorId);const headers={origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId};
  const organizationId=randomUUID(),enterpriseId=randomUUID(),projectId=randomUUID();this.planProjectId=projectId;
  await this.admin.query("INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,'Synthetic business-plan cooperative','active','cooperative')",[organizationId,this.tenantId]);
  await this.admin.query("INSERT INTO symphony.enterprise_profiles(id,tenant_id,legal_form,legal_person,competent_registrar,registration_evidence_ref) VALUES($1,$2,'cooperative',true,'Synthetic Registrar',$3)",[enterpriseId,this.tenantId,`SYN-PLAN-${enterpriseId}`]);
  await this.admin.query(`INSERT INTO symphony.projects(id,tenant_id,organization_id,owner_profile_id,owner_kind,owner_enterprise_profile_id,created_by_actor_id) VALUES($1,$2,$3,$4,'cooperative',$4,$5)`,[projectId,this.tenantId,organizationId,enterpriseId,this.actorId]);
  const account=await this.api.inject({method:'POST',url:'/finance/cashbook/accounts',headers,payload:{accountReference:`synthetic-plan-account-${this.tenantId}`,currency:'ZMW'}});assert.equal(account.statusCode,201);
  const actual=await this.api.inject({method:'POST',url:`/projects/${projectId}/actuals`,headers,payload:{cashbookAccountId:account.json<{id:string}>().id,actualReference:`synthetic-plan-actual-${this.tenantId}`,amount:'400.00',currency:'ZMW',occurredAt:new Date().toISOString()}});assert.equal(actual.statusCode,201);this.planActualId=actual.json<{id:string}>().id;
  const assumptions=[{assumptionKey:'yield',numericValue:'1000.000',unit:'kg',sourceReference:'SYN-PLAN-YIELD-BASE'},{assumptionKey:'price',numericValue:'2.00',unit:'ZMW/kg',sourceReference:'SYN-PLAN-PRICE-BASE'},{assumptionKey:'cost',numericValue:'300.00',unit:'ZMW',sourceReference:'SYN-PLAN-COST-BASE'},{assumptionKey:'timing',numericValue:'120',unit:'days',sourceReference:'SYN-PLAN-TIMING-BASE'},{assumptionKey:'loss',numericValue:'10.00',unit:'percent',sourceReference:'SYN-PLAN-LOSS-BASE'}];
  const plan=await this.api.inject({method:'POST',url:'/business-plans/versions',headers,payload:{projectId,planKey:'synthetic-maize-2026',planPeriod:'2026-season',currency:'ZMW',assumptions}});assert.equal(plan.statusCode,201);this.planVersionIds=[plan.json<{id:string}>().id];
});
When('yield, price, cost, timing or loss assumptions change', async function (this: Wp06World) {
  assert.ok(this.api&&this.tenantId&&this.actorId&&this.planProjectId&&this.planVersionIds);const headers={origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId};const previous=this.planVersionIds[0]!;
  const assumptions=[{assumptionKey:'yield',numericValue:'1200.000',unit:'kg',sourceReference:'SYN-PLAN-YIELD-REV1'},{assumptionKey:'price',numericValue:'2.25',unit:'ZMW/kg',sourceReference:'SYN-PLAN-PRICE-REV1'},{assumptionKey:'cost',numericValue:'350.00',unit:'ZMW',sourceReference:'SYN-PLAN-COST-REV1'},{assumptionKey:'timing',numericValue:'105',unit:'days',sourceReference:'SYN-PLAN-TIMING-REV1'},{assumptionKey:'loss',numericValue:'8.00',unit:'percent',sourceReference:'SYN-PLAN-LOSS-REV1'}];
  const next=await this.api.inject({method:'POST',url:'/business-plans/versions',headers,payload:{projectId:this.planProjectId,planKey:'synthetic-maize-2026',planPeriod:'2026-season',currency:'ZMW',basedOnVersionId:previous,assumptions}});assert.equal(next.statusCode,201);const nextVersion=next.json<{id:string;version:number}>();assert.equal(nextVersion.version,2);this.planVersionIds.push(nextVersion.id);
  const overrides=[{assumptionKey:'yield',numericValue:'1300.000'},{assumptionKey:'price',numericValue:'2.50'},{assumptionKey:'cost',numericValue:'400.00'},{assumptionKey:'timing',numericValue:'110'},{assumptionKey:'loss',numericValue:'5.00'}];
  const first=await this.api.inject({method:'POST',url:'/scenarios/sensitivity-runs',headers,payload:{businessPlanVersionId:nextVersion.id,scenarioReference:`synthetic-sensitivity-a-${this.tenantId}`,overrides}});const second=await this.api.inject({method:'POST',url:'/scenarios/sensitivity-runs',headers,payload:{businessPlanVersionId:nextVersion.id,scenarioReference:`synthetic-sensitivity-b-${this.tenantId}`,overrides}});this.planScenarioResponses=[first,second].map((response)=>({statusCode:response.statusCode,body:response.body}));
  const variance=await this.api.inject({method:'POST',url:'/plan-variances',headers,payload:{businessPlanVersionId:nextVersion.id}});this.planVarianceResponse={statusCode:variance.statusCode,body:variance.body};
});
Then('a new plan version and reproducible sensitivity scenario are created and actual-versus-plan variance is traceable', async function (this: Wp06World) {
  assert.ok(this.admin&&this.tenantId&&this.planVersionIds&&this.planProjectId&&this.planActualId);assert.ok(this.planScenarioResponses?.every((response)=>response.statusCode===201));assert.equal(this.planVarianceResponse?.statusCode,201);
  const first=JSON.parse(this.planScenarioResponses![0]!.body) as {result?:Record<string,unknown>;effectiveAssumptions?:Record<string,{numericValue?:string}>};const second=JSON.parse(this.planScenarioResponses![1]!.body) as {result?:Record<string,unknown>};assert.deepEqual(first.result,second.result,'AT-076: identical versioned assumptions and overrides must reproduce the same result.');assert.equal(first.result?.grossRevenue,'3087.50');assert.equal(first.result?.netRevenue,'2687.50');assert.equal(first.effectiveAssumptions?.timing?.numericValue,'110');
  const variance=JSON.parse(this.planVarianceResponse?.body??'{}') as {businessPlanVersionId?:string;projectId?:string;plannedCost?:string;actualCost?:string;varianceAmount?:string;sourceActualIds?:string[]};assert.equal(variance.businessPlanVersionId,this.planVersionIds[1]);assert.equal(variance.projectId,this.planProjectId);assert.equal(variance.plannedCost,'350.00');assert.equal(variance.actualCost,'400.00');assert.equal(variance.varianceAmount,'50.00');assert.deepEqual(variance.sourceActualIds,[this.planActualId]);
  const history=await this.admin.query<{version:number;assumption_key:string;numeric_value:string}>('SELECT v.version,a.assumption_key,a.numeric_value::text FROM symphony.business_plan_versions v JOIN symphony.business_plan_assumptions a ON a.business_plan_version_id=v.id AND a.tenant_id=v.tenant_id WHERE v.tenant_id=$1::uuid AND v.id=ANY($2::uuid[]) ORDER BY v.version,a.assumption_key',[this.tenantId,this.planVersionIds]);assert.equal(history.rowCount,10);assert.ok(history.rows.some((row)=>row.version===1&&row.assumption_key==='yield'&&row.numeric_value==='1000.0000'));assert.ok(history.rows.some((row)=>row.version===2&&row.assumption_key==='yield'&&row.numeric_value==='1200.0000'));
  const sources=await this.admin.query<{project_financial_actual_id:string}>('SELECT project_financial_actual_id FROM symphony.plan_variance_sources pvs JOIN symphony.plan_variances pv ON pv.id=pvs.plan_variance_id AND pv.tenant_id=pvs.tenant_id WHERE pv.tenant_id=$1::uuid AND pv.business_plan_version_id=$2::uuid',[this.tenantId,this.planVersionIds[1]]);assert.deepEqual(sources.rows.map((row)=>row.project_financial_actual_id),[this.planActualId]);
});
Given('stock receipts, member input issues and field activities across project sites', async function (this: Wp06World) {
  assert.ok(this.api && this.admin && this.tenantId && this.actorId);
  const headers={origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId};
  const projectId=randomUUID(),organizationId=randomUUID(),enterpriseId=randomUUID(),officerPersonId=randomUUID(),memberPersonId=randomUUID(),memberUserId=randomUUID(),outsiderUserId=randomUUID(),siteAreaId=randomUUID();
  this.inventoryProjectId=projectId;this.inventoryMemberPersonId=memberPersonId;this.inventoryMemberUserId=memberUserId;this.inventoryAreaId=siteAreaId;
  this.inventoryOutsiderUserId=outsiderUserId;
  await this.admin.query("INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,'Synthetic AT-077 Cooperative','active','cooperative')",[organizationId,this.tenantId]);
  await this.admin.query("INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$2,$3,$3,'active'),($4,$2,$5,$5,'active')",[memberUserId,this.tenantId,`${memberUserId}@example.invalid`,outsiderUserId,`${outsiderUserId}@example.invalid`]);
  await this.admin.query('INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3),($4,$2,$5)',[officerPersonId,this.tenantId,`officer-${officerPersonId}`,memberPersonId,`member-${memberPersonId}`]);
  await this.admin.query(`INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id) VALUES($1,$2,$3,'synthetic-at077-officer',$2),($1,$4,$5,'synthetic-at077-member',$2)`,[this.tenantId,this.actorId,officerPersonId,memberUserId,memberPersonId]);
  await this.admin.query(`INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref) VALUES($1,$2,$3,'active',clock_timestamp(),'synthetic-at077'),($1,$2,$4,'active',clock_timestamp(),'synthetic-at077')`,[this.tenantId,organizationId,officerPersonId,memberPersonId]);
  const chair=await this.admin.query<{id:string}>("SELECT id FROM symphony.position_catalog WHERE code='chairperson' AND active LIMIT 1");
  await this.admin.query("INSERT INTO symphony.appointments(organization_id,person_id,position_id,started_at,source_ref) VALUES($1,$2,$3,transaction_timestamp(),'synthetic-at077')",[organizationId,officerPersonId,chair.rows[0]!.id]);
  await this.admin.query("INSERT INTO symphony.enterprise_profiles(id,tenant_id,legal_form,legal_person,competent_registrar,registration_evidence_ref) VALUES($1,$2,'cooperative',true,'competent_cooperative_registrar','SYN-AT077')",[enterpriseId,this.tenantId]);
  this.inventoryEvidenceVersionId=randomUUID();const evidenceItemId=randomUUID();
  await this.admin.query("INSERT INTO symphony.evidence_items(id,organization_id,track,evidence_type) VALUES($1,$2,'R','field_activity')",[evidenceItemId,organizationId]);
  await this.admin.query("INSERT INTO symphony.evidence_versions(id,evidence_item_id,version_number,supplier_user_id,origin,stage,payload) VALUES($1,$2,1,$3,'member_recorded','submitted',$4::jsonb)",[this.inventoryEvidenceVersionId,evidenceItemId,this.actorId,JSON.stringify({synthetic:true,scenario:'AT-077'})]);
  await this.admin.query("INSERT INTO symphony.projects(id,tenant_id,organization_id,owner_profile_id,owner_kind,owner_enterprise_profile_id,created_by_actor_id) VALUES($1,$2,$3,$4,'cooperative',$4,$5)",[projectId,this.tenantId,organizationId,enterpriseId,this.actorId]);
  const siteRepo=new PostgresSiteRepository(this.app!);
  const site=await siteRepo.create({tenantId:this.tenantId,actorUserId:this.actorId,creatorProfileId:officerPersonId,description:'Synthetic AT-077 production site',geometry:{type:'Polygon',coordinates:[[[28,-15],[28.002,-15],[28.002,-15.002],[28,-15.002],[28,-15]]]},areaHectares:0.1,use:'agriculture',source:'synthetic_at077',effectiveFrom:'2026-01-01',areas:[{areaId:siteAreaId,name:'AT-077 plot',areaHectares:0.1,use:'crop_production'}],authorities:[{holderId:officerPersonId,grantor:'Synthetic holder',coveredArea:siteAreaId,evidenceType:'synthetic_test',evidenceRef:'SYN-AT077-AUTH',validationStatus:'pending_review'}]});
  this.inventorySiteId=String(site.siteId);this.inventoryAuthorityId=String((site.authorities as Array<Record<string,unknown>>)[0]!.authorityId);
  await siteRepo.attestAuthority({tenantId:this.tenantId,actorUserId:this.actorId,authorityId:this.inventoryAuthorityId,decision:'holder_confirmed',reason:'Synthetic AT-077 setup'});
  const siteId=this.inventorySiteId;
  const projectSite=await siteRepo.linkProjectSite({tenantId:this.tenantId,actorUserId:this.actorId,projectId,siteId,authorityId:this.inventoryAuthorityId,siteUseRole:'activity_hub'});
  this.inventorySiteId=String(projectSite.associationId);
  const assigned=await this.api.inject({method:'POST',url:`/projects/${projectId}/assignments`,headers,payload:{personId:memberPersonId,role:'field_contributor',scope:{projectId,activityClasses:['input_application'],recordTypes:['field_activity'],operations:['create','read'],locationIds:[siteAreaId],agreementBases:['cooperative-agreement'],effectiveFrom:'2026-01-01T00:00:00.000Z',effectiveUntil:null,restrictions:[]}}});
  assert.equal(assigned.statusCode,201,assigned.body);
  const officerAssigned=await this.api.inject({method:'POST',url:`/projects/${projectId}/assignments`,headers,payload:{personId:officerPersonId,role:'project_operations_officer',scope:{projectId,activityClasses:['input_application'],recordTypes:['field_activity'],operations:['create','read','administer_project'],locationIds:[siteAreaId],agreementBases:['cooperative-agreement'],effectiveFrom:'2026-01-01T00:00:00.000Z',effectiveUntil:null,restrictions:[]}}});
  assert.equal(officerAssigned.statusCode,201,officerAssigned.body);
  const cycle=await this.api.inject({method:'POST',url:'/production-cycles',headers,payload:{projectId,projectSiteId:this.inventorySiteId,siteAreaId,cycleReference:`AT077-CYCLE-${randomUUID()}`,cropReference:'synthetic-maize',startedAt:'2026-01-01T00:00:00.000Z'}});
  assert.equal(cycle.statusCode,201,cycle.body);this.inventoryCycleId=String(cycle.json().id);
  const inputItem=await this.api.inject({method:'POST',url:'/inventory/items',headers,payload:{itemReference:`AT077-INPUT-${randomUUID()}`,itemType:'input',itemName:'Synthetic seed input',unit:'kg'}});
  const produceItem=await this.api.inject({method:'POST',url:'/inventory/items',headers,payload:{itemReference:`AT077-PRODUCE-${randomUUID()}`,itemType:'produce',itemName:'Synthetic maize',unit:'kg'}});
  assert.equal(inputItem.statusCode,201,inputItem.body);assert.equal(produceItem.statusCode,201,produceItem.body);this.inventoryInputItemId=String(inputItem.json().id);this.inventoryProduceItemId=String(produceItem.json().id);
  const receipt=await this.api.inject({method:'POST',url:'/inventory/receipts',headers,payload:{projectId,itemId:this.inventoryInputItemId,lotReference:`AT077-LOT-${randomUUID()}`,sourceReference:`SYN-RECEIPT-${randomUUID()}`,quantity:'100.000',unit:'kg',occurredAt:'2026-01-03T10:00:00.000Z'}});
  assert.equal(receipt.statusCode,201,receipt.body);this.inventoryInputLotId=String(receipt.json().id);
  const issue=await this.api.inject({method:'POST',url:'/inventory/member-issues',headers,payload:{projectId,inventoryLotId:this.inventoryInputLotId,productionCycleId:this.inventoryCycleId,projectSiteId:this.inventorySiteId,siteAreaId,memberPersonId,issueReference:`AT077-ISSUE-${randomUUID()}`,quantity:'20.000',unit:'kg',occurredAt:'2026-01-04T10:00:00.000Z'}});
  assert.equal(issue.statusCode,201,issue.body);this.inventoryIssueId=String(issue.json().id);
});
When('harvest, grading, drying, storage and delivery lots are recorded', async function (this: Wp06World) {
  assert.ok(this.api&&this.inventoryProjectId&&this.inventorySiteId&&this.inventoryAreaId&&this.inventoryCycleId&&this.inventoryMemberUserId&&this.inventoryMemberPersonId&&this.inventoryIssueId&&this.inventoryProduceItemId&&this.inventoryInputLotId&&this.inventoryEvidenceVersionId);
  const lateOccurredAt='2026-01-05T08:00:00.000Z';
  const headers={origin:'http://localhost','x-wp506-tenant':this.tenantId,'x-wp506-actor':this.actorId,'x-wp506-user':this.inventoryMemberUserId};
  const activity=await this.api.inject({method:'POST',url:'/activities',headers,payload:{projectId:this.inventoryProjectId,activityClass:'input_application',recordType:'field_activity',agreementBasis:'cooperative-agreement',locationId:this.inventoryAreaId,occurredAt:lateOccurredAt,quantity:'10.000',unit:'kg',evidenceRef:'SYN-AT077-FIELD-NOTE'}});
  assert.equal(activity.statusCode,201,activity.body);
  const application=await this.api.inject({method:'POST',url:'/inventory/input-applications',headers,payload:{inputIssueId:this.inventoryIssueId,fieldActivityId:activity.json().activityId,fieldActivityRevision:1,applicationReference:`AT077-APP-${randomUUID()}`,quantity:'10.000',unit:'kg',evidenceReference:'SYN-AT077-FIELD-NOTE',evidenceVersionId:this.inventoryEvidenceVersionId,treatedArea:'0.050',treatedAreaUnit:'hectares',occurredAt:lateOccurredAt}});
  assert.equal(application.statusCode,201,application.body);this.inventoryApplicationId=String(application.json().id);
  const duplicate=await this.api.inject({method:'POST',url:'/inventory/input-applications',headers,payload:{inputIssueId:this.inventoryIssueId,fieldActivityId:activity.json().activityId,fieldActivityRevision:1,applicationReference:application.json().applicationReference,quantity:'10.000',unit:'kg',evidenceReference:'SYN-AT077-FIELD-NOTE',evidenceVersionId:this.inventoryEvidenceVersionId,treatedArea:'0.050',treatedAreaUnit:'hectares',occurredAt:'2026-01-06T08:00:00.000Z'}});this.inventoryDuplicateAppStatus=duplicate.statusCode;
  this.inventoryPriorApplicationId=this.inventoryApplicationId;
  const reversal=await this.api.inject({method:'POST',url:`/inventory/input-applications/${this.inventoryApplicationId}/reversals`,headers,payload:{reason:'Synthetic late-event correction; preserve original application',occurredAt:'2026-01-06T07:00:00.000Z'}});
  assert.equal(reversal.statusCode,201,reversal.body);this.inventoryReversalId=String(reversal.json().id);
  const corrected=await this.api.inject({method:'POST',url:'/inventory/input-applications',headers,payload:{inputIssueId:this.inventoryIssueId,fieldActivityId:activity.json().activityId,fieldActivityRevision:1,applicationReference:`AT077-APP-CORRECTED-${randomUUID()}`,quantity:'10.000',unit:'kg',evidenceReference:'SYN-AT077-FIELD-NOTE',evidenceVersionId:this.inventoryEvidenceVersionId,treatedArea:'0.050',treatedAreaUnit:'hectares',occurredAt:'2026-01-06T08:00:00.000Z'}});
  assert.equal(corrected.statusCode,201,corrected.body);this.inventoryApplicationId=String(corrected.json().id);
  const harvest=await this.api.inject({method:'POST',url:'/inventory/harvest-lots',headers,payload:{productionCycleId:this.inventoryCycleId,produceItemId:this.inventoryProduceItemId,lotReference:`AT077-HARVEST-${randomUUID()}`,sourceReference:'SYN-AT077-HARVEST-RECORD',quantity:'50.000',unit:'kg',occurredAt:'2026-02-01T08:00:00.000Z',inputApplicationIds:[this.inventoryApplicationId]}});
  assert.equal(harvest.statusCode,201,harvest.body);this.inventoryHarvestLotId=String(harvest.json().id);
  const grade=await this.api.inject({method:'POST',url:'/inventory/processes',headers,payload:{sourceLotId:this.inventoryHarvestLotId,processType:'grading',eventReference:`AT077-GRADE-${randomUUID()}`,outputLotReference:`AT077-GRADED-${randomUUID()}`,inputQuantity:'50.000',outputQuantity:'45.000',lossQuantity:'5.000',occurredAt:'2026-02-02T08:00:00.000Z'}});
  assert.equal(grade.statusCode,201,grade.body);this.inventoryGradedLotId=String(grade.json().outputLotId);
  const dry=await this.api.inject({method:'POST',url:'/inventory/processes',headers,payload:{sourceLotId:this.inventoryGradedLotId,processType:'drying',eventReference:`AT077-DRY-${randomUUID()}`,outputLotReference:`AT077-DRIED-${randomUUID()}`,inputQuantity:'45.000',outputQuantity:'40.000',lossQuantity:'5.000',occurredAt:'2026-02-03T08:00:00.000Z'}});
  assert.equal(dry.statusCode,201,dry.body);this.inventoryDriedLotId=String(dry.json().outputLotId);
  const storage=await this.api.inject({method:'POST',url:'/inventory/processes',headers,payload:{sourceLotId:this.inventoryDriedLotId,processType:'storage',eventReference:`AT077-STORE-${randomUUID()}`,inputQuantity:'40.000',outputQuantity:'40.000',lossQuantity:'0.000',occurredAt:'2026-02-04T08:00:00.000Z'}});assert.equal(storage.statusCode,201,storage.body);
  const delivery=await this.api.inject({method:'POST',url:'/inventory/processes',headers,payload:{sourceLotId:this.inventoryDriedLotId,processType:'delivery',eventReference:`AT077-DELIVERY-${randomUUID()}`,inputQuantity:'40.000',outputQuantity:'40.000',lossQuantity:'0.000',occurredAt:'2026-02-05T08:00:00.000Z'}});assert.equal(delivery.statusCode,201,delivery.body);this.inventoryDeliveryResult=delivery.json() as Record<string,unknown>;
  const negative=await this.api.inject({method:'POST',url:'/inventory/member-issues',headers,payload:{projectId:this.inventoryProjectId,inventoryLotId:this.inventoryInputLotId,productionCycleId:this.inventoryCycleId,projectSiteId:this.inventorySiteId,siteAreaId:this.inventoryAreaId,memberPersonId:this.inventoryMemberPersonId,issueReference:`AT077-NEGATIVE-${randomUUID()}`,quantity:'200.000',unit:'kg',occurredAt:'2026-01-04T11:00:00.000Z'}});this.inventoryNegativeIssueStatus=negative.statusCode;
  const genealogy=await this.api.inject({method:'GET',url:`/inventory/lots/${this.inventoryDriedLotId}/genealogy`,headers});assert.equal(genealogy.statusCode,200,genealogy.body);this.inventoryGenealogy=genealogy.json() as Record<string,unknown>;
  assert.ok(this.inventoryOutsiderUserId);
  const unauthorized=await this.api.inject({method:'GET',url:`/inventory/lots/${this.inventoryDriedLotId}/genealogy`,headers:{...headers,'x-wp506-user':this.inventoryOutsiderUserId}});this.inventoryUnauthorizedReadStatus=unauthorized.statusCode;
});
Then(/^ledger movements, occurred\/recorded timestamps and source-area genealogy reconcile$/, function (this: Wp06World) {
  assert.ok(this.inventoryGenealogy&&this.inventoryAreaId&&this.inventoryApplicationId&&this.inventoryDeliveryResult);
  const lot=this.inventoryGenealogy['lot'] as Record<string,unknown>;const ancestors=this.inventoryGenealogy['ancestors'] as Array<Record<string,unknown>>;const applications=this.inventoryGenealogy['inputApplications'] as Array<Record<string,unknown>>;const ledger=this.inventoryGenealogy['ledger'] as Array<Record<string,unknown>>;
  assert.equal(lot['site_area_id'],this.inventoryAreaId);assert.equal(lot['lot_type'],'dried');assert.ok(ancestors.some((entry)=>entry['lot_type']==='harvest'));
  assert.equal(applications.length,1);assert.equal(applications[0]?.['id'],this.inventoryApplicationId);assert.equal(applications[0]?.['field_activity_id']!==undefined,true);
  assert.equal(applications[0]?.['evidence_version_id'],this.inventoryEvidenceVersionId);assert.equal(applications[0]?.['field_activity_revision'],1);assert.equal(applications[0]?.['treated_area'],'0.050000');
  assert.equal(ledger.length,3);assert.ok(ledger.every((entry)=>entry['recorded_at']));
  const balances=this.inventoryGenealogy['balances'] as Array<Record<string,unknown>>;assert.equal(balances.length,1);assert.equal(balances[0]?.['location_kind'],'delivered');assert.equal(balances[0]?.['quantity'],'40.000');
  assert.ok(new Date(String(applications[0]?.['recorded_at'])).getTime()>new Date(String(applications[0]?.['occurred_at'])).getTime());
  assert.equal(this.inventoryDeliveryResult['outputLotId'],lot['id']);
});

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
Then('assert a complete checklist is not labelled legally compliant without the required authority.', function (this: Wp06World) {
  assert.equal(this.certificationProbe?.statusCode,404,'AT-048: legal certification requires a separately authorized service and authority.');
  const responses=[this.cooperativeEvaluation?.body??'{}',this.companyEvaluation?.body??'{}',this.certificationProbe?.body??'{}'];
  assert.doesNotMatch(responses.join('\n'),/"(?:compliant|legallyCompliant|legalComplianceStatus)"\s*:\s*true/i,'AT-048: no evaluation or certification response may assert legal compliance.');
});
Then('assert funding source does not change project owner.', async function (this: Wp06World) {
  assert.ok(this.admin&&this.tenantId&&this.projectIds&&this.enterpriseId);
  const owners=await this.admin.query<{id:string;owner_profile_id:string;owner_kind:string;owner_enterprise_profile_id:string|null}>('SELECT id,owner_profile_id,owner_kind,owner_enterprise_profile_id FROM symphony.projects WHERE tenant_id=$1::uuid AND id=ANY($2::uuid[]) ORDER BY id',[this.tenantId,this.projectIds]);
  assert.equal(owners.rowCount,2);assert.ok(owners.rows.every((row)=>row.owner_kind==='cooperative'&&row.owner_profile_id===this.enterpriseId&&row.owner_enterprise_profile_id===this.enterpriseId));
});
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
Then('assert a buyer discussion or indicative price is not treated as a binding contract; accepted and rejected quantities reconcile.', function (this: Wp06World) {
  const indicative=this.buyerResponses?.[0];assert.ok(indicative);assert.equal((JSON.parse(indicative.body) as {commercialStatus?:string}).commercialStatus,'indicative','AT-072: indicative terms remain distinct from a binding order.');
  assert.equal((JSON.parse(this.buyerResponses?.[2]?.body??'{}') as {deliveredQuantity?:string}).deliveredQuantity,'10.000','AT-072: an over-delivery beyond the binding order is rejected.');assert.equal(this.buyerResponses?.[2]?.statusCode,201);
});
Then(/^assert supplier status does not imply buyer\/off-taker or lender authority\.$/, function (this: Wp06World) {
  assert.ok(this.equipmentResponses?.length===9);const supplier=JSON.parse(this.equipmentResponses[0]!.body) as Record<string,unknown>;assert.equal(supplier.buyerAuthority,undefined);assert.equal(supplier.lenderAuthority,undefined);assert.equal(supplier.financierId,undefined);
  const financier=JSON.parse(this.equipmentResponses[1]!.body) as Record<string,unknown>;assert.equal(financier.buyerAuthority,undefined);assert.equal(financier.supplierId,undefined);
});
Then('assert prior plan versions and assumptions remain reproducible; no lender decision is inferred.', function (this: Wp06World) {
  const output=JSON.stringify([...(this.planScenarioResponses??[]).map((response)=>JSON.parse(response.body)),JSON.parse(this.planVarianceResponse?.body??'{}')]);assert.doesNotMatch(output,/"(?:lenderDecision|creditScore|approvalPrediction)"\s*:/i,'AT-076: business-plan scenarios do not infer lending outcomes.');assert.doesNotMatch(output,/"(?:approved|rejected)"\s*:/i,'AT-076: forecast outputs do not become lender decisions.');
});
Then('assert stock cannot go negative unless an authorised adjustment policy permits it; no silent overwrite of late events.', async function (this: Wp06World) {
  assert.equal(this.inventoryNegativeIssueStatus,409,'unconfigured stock adjustment policy must reject a negative stock issue');
  assert.equal(this.inventoryUnauthorizedReadStatus,403,'tenant membership without a current project assignment cannot read project genealogy');
  assert.equal(this.inventoryDuplicateAppStatus,409,'a late duplicate must be rejected without replacing the original application');
  assert.equal((this.inventoryGenealogy?.['inputApplications'] as Array<Record<string,unknown>>).length,1);
  assert.ok(this.admin&&this.tenantId&&this.inventoryPriorApplicationId&&this.inventoryReversalId);
  const correction=await this.admin.query<{originals:number;reversals:number}>('SELECT (SELECT count(*)::int FROM symphony.input_applications WHERE tenant_id=$1::uuid AND id=$2::uuid) AS originals,(SELECT count(*)::int FROM symphony.input_application_reversals WHERE tenant_id=$1::uuid AND id=$3::uuid AND input_application_id=$2::uuid) AS reversals',[this.tenantId,this.inventoryPriorApplicationId,this.inventoryReversalId]);
  assert.deepEqual(correction.rows[0],{originals:1,reversals:1});
});
