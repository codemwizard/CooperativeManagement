import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { After, Before, Given, setWorldConstructor, Then, When, World } from '@cucumber/cucumber';
import pg from 'pg';
import { buildApiServer } from '../../../../../apps/api/src/server.js';
import { PostgresGovernanceRepository } from '../../../../../apps/api/src/governance-repository.js';
import { createGovernanceRoutes } from '../../../../../apps/api/src/routes/governance.js';
import { PostgresIdentityWorkflowRepository } from '../../../../../apps/api/src/identity-workflow-repository.js';
import { createIdentityWorkflowRoutes } from '../../../../../apps/api/src/routes/identity-workflows.js';
import { PostgresAudioWorkflowRepository } from '../../../../../apps/api/src/audio-workflow-repository.js';
import { createAudioWorkflowRoutes } from '../../../../../apps/api/src/routes/audio-workflows.js';
import { S3EvidenceObjectStore } from '../../../../../apps/api/src/evidence-object-store.js';

interface GovernanceWorld extends World {
  admin?: pg.Pool;
  appPool?: pg.Pool;
  api?: ReturnType<typeof buildApiServer>;
  tenantId?: string;
  actorId?: string;
  enterpriseId?: string;
  organizationId?: string;
  personId?: string;
  decisionId?: string;
  evidenceVersionId?: string;
  mandateVersionId?: string;
  inScopeDecision?: Record<string, unknown>;
  outOfScopeDecision?: Record<string, unknown>;
  cooperativeMemberId?: string;
  companyGovernanceResponses?: Array<{ statusCode:number; body:string }>;
  cooperativeEnterpriseId?: string;
  crossFormResponses?: number[];
  externalViewerId?: string;
  ownershipResponses?: Array<{statusCode:number;body:string}>;
  audioUpload?: {statusCode:number;body:string;json():unknown};
  audioProcessed?: Record<string,unknown>;
  audioReview?: {statusCode:number;body:string};
  audioCandidate?: {statusCode:number;body:string};
  audioOriginalBytes?: Uint8Array;
  response?: { statusCode: number; body: string };
}

class V5GovernanceWorld extends World implements GovernanceWorld {}
setWorldConstructor(V5GovernanceWorld);

Before({ tags: '(@AT-080 or @AT-045 or @AT-069 or @AT-046 or @AT-044 or @AT-067 or @AT-068)' }, async function (this: GovernanceWorld) {
  const adminUrl = process.env['PHASE1_TEST_ADMIN_DATABASE_URL'];
  const appUrl = process.env['PHASE1_TEST_APP_DATABASE_URL'];
  assert.ok(adminUrl && appUrl, 'AT-080 requires isolated PostgreSQL administrator and application URLs.');
  assert.ok(new URL(adminUrl).pathname.endsWith('_test'), 'AT-080 administrator database must end in _test.');
  assert.ok(new URL(appUrl).pathname.endsWith('_test'), 'AT-080 application database must end in _test.');
  this.tenantId = randomUUID();
  this.actorId = randomUUID();
  this.enterpriseId = randomUUID();
  this.cooperativeEnterpriseId = randomUUID();
  this.organizationId = randomUUID();
  this.personId = randomUUID();
  this.cooperativeMemberId=randomUUID();
  this.externalViewerId=randomUUID();
  this.admin = new pg.Pool({ connectionString: adminUrl, max: 1 });
  this.appPool = new pg.Pool({ connectionString: appUrl, max: 1 });
  const adminDb = await this.admin.query<{ name: string }>('SELECT current_database() AS name');
  const appDb = await this.appPool.query<{ name: string }>('SELECT current_database() AS name');
  assert.equal(adminDb.rows[0]?.name, appDb.rows[0]?.name, 'AT-080 admin and app roles must target the same isolated test database.');
  assert.ok(adminDb.rows[0]?.name.endsWith('_test'), 'AT-080 database must be isolated and suffixed _test.');
  await this.admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)', [this.tenantId, `synthetic-wp505-at080-${this.tenantId}`]);
  await this.admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status)
    VALUES($1,$2,$3,$3,'active')`, [this.actorId, this.tenantId, `${this.actorId}@example.invalid`]);
  await this.admin.query("INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,'Synthetic WP05 company authority evidence tenant','active','cooperative')",
    [this.organizationId,this.tenantId]);
  await this.admin.query('INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3)',
    [this.personId,this.tenantId,`synthetic-person-${this.personId}`]);
  await this.admin.query(`INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id)
    VALUES($1,$2,$3,'synthetic-wp505-at080-authority',$2)`,[this.tenantId,this.actorId,this.personId]);
  await this.admin.query(`INSERT INTO symphony.enterprise_profiles(id,tenant_id,legal_form,legal_person,competent_registrar,registration_evidence_ref)
    VALUES($1,$2,'limited_company',true,'synthetic-registrar','synthetic-wp505-company-registration')`,[this.enterpriseId,this.tenantId]);
  await this.admin.query(`INSERT INTO symphony.enterprise_profiles(id,tenant_id,legal_form,legal_person,competent_registrar,registration_evidence_ref)
    VALUES($1,$2,'cooperative',true,'synthetic-registrar','synthetic-wp505-cooperative-registration')`,[this.cooperativeEnterpriseId,this.tenantId]);
  const relationshipId = randomUUID();
  await this.admin.query(`INSERT INTO symphony.person_enterprise_relationships(id,tenant_id,person_id,enterprise_id,authority,authority_source)
    VALUES($1,$2,$3,$4,'director','synthetic-company-board-resolution')`,[relationshipId,this.tenantId,this.personId,this.enterpriseId]);
  const memberPersonId=randomUUID();
  await this.admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status)
    VALUES($1,$2,$3,$3,'active')`,[this.cooperativeMemberId,this.tenantId,`${this.cooperativeMemberId}@example.invalid`]);
  await this.admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status)
    VALUES($1,$2,$3,$3,'active')`,[this.externalViewerId,this.tenantId,`${this.externalViewerId}@example.invalid`]);
  await this.admin.query('INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3)',[memberPersonId,this.tenantId,`synthetic-member-${memberPersonId}`]);
  await this.admin.query(`INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id)
    VALUES($1,$2,$3,'synthetic-cooperative-membership',$4)`,[this.tenantId,this.cooperativeMemberId,memberPersonId,this.actorId]);
  await this.admin.query(`INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref)
    VALUES($1,$2,$3,'active',transaction_timestamp(),'synthetic-cooperative-membership')`,[this.tenantId,this.organizationId,memberPersonId]);
  const evidenceItemId = randomUUID();
  const evidenceVersionId = randomUUID();
  this.evidenceVersionId = evidenceVersionId;
  await this.admin.query(`INSERT INTO symphony.evidence_items(id,organization_id,track,evidence_type)
    VALUES($1,$2,'C','company_authority_record')`,[evidenceItemId,this.organizationId]);
  await this.admin.query(`INSERT INTO symphony.evidence_versions(id,evidence_item_id,version_number,supplier_user_id,origin,stage,payload)
    VALUES($1,$2,1,$3,'synthetic_source','accepted','{"kind":"company-authority"}'::jsonb)`,[evidenceVersionId,evidenceItemId,this.actorId]);
  await this.admin.query(`INSERT INTO symphony.evidence_admissions(evidence_version_id,admitted_by_user_id,admission_kind)
    VALUES($1,$2,'claim_admission')`,[evidenceVersionId,this.actorId]);
  await this.admin.query(`INSERT INTO symphony.person_enterprise_authority_versions
    (tenant_id,relationship_id,authority_version,authority,effective_from,version_state,evidence_version_id,authority_source,recorded_by_user_id)
    VALUES($1,$2,1,'director',clock_timestamp()-interval '1 minute','active',$3,'synthetic-company-board-resolution',$4)`,
    [this.tenantId,relationshipId,evidenceVersionId,this.actorId]);
  await this.admin.query(`INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref)
    VALUES($1,$2,$3,'active',transaction_timestamp(),'synthetic-cooperative-office-holder')`,[this.tenantId,this.organizationId,this.personId]);
  await this.admin.query(`INSERT INTO symphony.appointments(organization_id,person_id,position_id,started_at,source_ref,enforce_exclusive)
    VALUES($1,$2,'00000000-0000-4000-8000-000000000001',transaction_timestamp()-interval '1 day','synthetic-cooperative-chair-appointment',true)`,[this.organizationId,this.personId]);
  await this.appPool.query("SELECT set_config('app.tenant_id',$1,false)", [this.tenantId]);

  assert.ok(this.appPool);
  this.api = buildApiServer({
    config: { runtimeProfile: 'test', appEnv: 'test', dataMode: 'test', publicOrigin: 'http://localhost', host: '127.0.0.1', port: 3000 },
    routes: {
      verifyCsrf: async () => true,
      authorize: async (request) => {
        request.authSession = { tenantId: request.headers['x-wp505-tenant'], userId: request.headers['x-wp505-actor'], sessionId: 'synthetic-wp-v5-05' } as never;
        return undefined;
      },
      governance: createGovernanceRoutes(new PostgresGovernanceRepository(this.appPool)),
      identityWorkflows: createIdentityWorkflowRoutes(new PostgresIdentityWorkflowRepository(this.appPool,{
        async encrypt(bytes){return Buffer.concat([Buffer.from('synthetic:'),bytes]);},
        async decrypt(bytes){return bytes.subarray('synthetic:'.length);},
      } as never)),
      audioWorkflows:createAudioWorkflowRoutes(new PostgresAudioWorkflowRepository(this.appPool,new S3EvidenceObjectStore(),{
        providerKey:'synthetic-review-fixture',model:'deterministic-no-accuracy-claim',version:'fixture-v1',configurationState:'synthetic_test_adapter',
        async process(input){return {transcript:`Synthetic server-produced transcript fixture (${input.sourceLanguage}).`,translation:'Synthetic human-review translation fixture.'};},
      })),
    },
  });
  await this.api.ready();
});

After({ tags: '(@AT-080 or @AT-045 or @AT-069 or @AT-046 or @AT-044 or @AT-067 or @AT-068)' }, async function (this: GovernanceWorld) {
  await this.api?.close();
  // Tenant, user, decision and domain-event rows are retained as synthetic audit history;
  // the shared isolated test database is disposable and append-only event FKs are deliberate.
  await Promise.all([this.admin?.end(), this.appPool?.end()]);
});

Given('a candidate decision extracted from approved meeting material', function (this: GovernanceWorld) {
  assert.ok(this.tenantId && this.actorId && this.api, 'AT-080 PostgreSQL and API fixture must be ready.');
});

When('an authorised governance body approves a versioned policy with scope, effective date and precedence', async function (this: GovernanceWorld) {
  assert.ok(this.api && this.tenantId && this.actorId && this.enterpriseId);
  const candidate = await this.api.inject({
    method: 'POST',
    url: '/governance/decisions',
    headers: { origin: 'http://localhost', 'x-wp505-tenant': this.tenantId, 'x-wp505-actor': this.actorId },
    payload: {
      enterpriseId: this.enterpriseId,
      policyKey: 'governance-authority',
      sourceMeetingRef: `synthetic-meeting-${this.tenantId}`,
      decisionContent: { authority: 'board-approved', policy: 'versioned governance policy' },
      scope: { enterpriseId: this.enterpriseId },
      effectiveDate: '2026-12-30',
      precedence: 1,
    },
  });
  assert.equal(candidate.statusCode, 201, `AT-080 decision candidate capture failed: ${candidate.statusCode}`);
  this.decisionId = (candidate.json() as { decisionId: string }).decisionId;
  const approval = await this.api.inject({
    method: 'POST',
    url: `/governance/decisions/${this.decisionId}/approve`,
    headers: { origin: 'http://localhost', 'x-wp505-tenant': this.tenantId, 'x-wp505-actor': this.actorId },
    payload: { rationale: 'Synthetic authorized board approval for the AT-080 fixture.' },
  });
  assert.equal(approval.statusCode, 200, `AT-080 authorized decision approval failed: ${approval.statusCode}`);
  const response = await this.api.inject({
    method: 'POST',
    url: `/policies/governance-authority/activate`,
    headers: { origin: 'http://localhost', 'x-wp505-tenant': this.tenantId, 'x-wp505-actor': this.actorId },
    payload: { decisionId: this.decisionId },
  });
  this.response = { statusCode: response.statusCode, body: response.body };
});

Then('the policy becomes active and prior versions remain auditable', function (this: GovernanceWorld) {
  assert.equal(this.response?.statusCode, 201, 'AT-080: versioned policy activation behavior is not implemented');
  assert.ok(this.api && this.tenantId && this.actorId);
  const history = this.api.inject({ method: 'GET', url: '/policies/governance-authority/versions',
    headers: { 'x-wp505-tenant': this.tenantId, 'x-wp505-actor': this.actorId } });
  return history.then((result) => {
    assert.equal(result.statusCode, 200);
    const versions = (result.json() as { versions: Array<{ policy_version: number }> }).versions;
    assert.equal(versions.length, 1);
    assert.equal(versions[0]?.policy_version, 1);
  });
});

Then('assert candidate or unapproved AI-extracted text cannot activate policy or change permissions.', async function (this: GovernanceWorld) {
  assert.ok(this.api && this.tenantId && this.actorId && this.enterpriseId);
  const candidate = await this.api.inject({ method: 'POST', url: '/governance/decisions',
    headers: { origin: 'http://localhost', 'x-wp505-tenant': this.tenantId, 'x-wp505-actor': this.actorId },
    payload: { enterpriseId: this.enterpriseId, policyKey: 'governance-authority', sourceMeetingRef: 'synthetic-unapproved-source',
      decisionContent: { authority: 'unapproved-ai-extraction' }, scope: { enterpriseId: this.enterpriseId }, effectiveDate: '2026-12-30', precedence: 1 } });
  assert.equal(candidate.statusCode, 201);
  const response = await this.api.inject({
    method: 'POST',
    url: '/policies/governance-authority/activate',
    headers: { origin: 'http://localhost', 'x-wp505-tenant': this.tenantId, 'x-wp505-actor': this.actorId },
    payload: { decisionId: (candidate.json() as { decisionId: string }).decisionId },
  });
  assert.equal(response.statusCode, 403, 'AT-080 unapproved candidate must not activate a policy.');
});

Given('a company signing mandate with amount and subject limits and an expiry', function (this: GovernanceWorld) {
  assert.ok(this.api && this.tenantId && this.actorId && this.enterpriseId && this.evidenceVersionId,
    'AT-045 requires an admitted, evidence-backed company authority fixture.');
});

When('the named signer submits one in-scope request and one request above the mandate amount', async function (this: GovernanceWorld) {
  assert.ok(this.api && this.tenantId && this.actorId && this.enterpriseId && this.evidenceVersionId);
  const mandate = await this.api.inject({method:'POST',url:'/company-authority/signing-mandates',
    headers:{origin:'http://localhost','x-wp505-tenant':this.tenantId,'x-wp505-actor':this.actorId},
    payload:{enterpriseId:this.enterpriseId,mandateKey:`synthetic-signing-${randomUUID()}`,signerUserId:this.actorId,
      subjectScope:{action:'sign_contract',counterparty:'synthetic-buyer'},amountLimit:100,currencyCode:'USD',
      effectiveFrom:new Date(Date.now()-60_000).toISOString(),expiresAt:new Date(Date.now()+3_600_000).toISOString(),
      sourceEvidenceVersionId:this.evidenceVersionId}});
  assert.equal(mandate.statusCode,201,`AT-045 mandate record failed: ${mandate.statusCode}`);
  this.mandateVersionId=(mandate.json() as {mandateVersionId:string}).mandateVersionId;
  const headers={origin:'http://localhost','x-wp505-tenant':this.tenantId,'x-wp505-actor':this.actorId};
  const within=await this.api.inject({method:'POST',url:`/company-authority/signing-mandates/${this.mandateVersionId}/authorize`,headers,
    payload:{subject:{action:'sign_contract',counterparty:'synthetic-buyer'},amount:75,currencyCode:'USD'}});
  const above=await this.api.inject({method:'POST',url:`/company-authority/signing-mandates/${this.mandateVersionId}/authorize`,headers,
    payload:{subject:{action:'sign_contract',counterparty:'synthetic-buyer'},amount:125,currencyCode:'USD'}});
  this.inScopeDecision=within.json() as Record<string,unknown>;
  this.outOfScopeDecision=above.json() as Record<string,unknown>;
});

Then('the in-scope request is accepted and the over-limit request is denied', function (this:GovernanceWorld) {
  assert.equal(this.inScopeDecision?.['authorized'],true);
  assert.equal(this.outOfScopeDecision?.['authorized'],false);
});

Then('each decision cites the exact mandate version.', function (this:GovernanceWorld) {
  assert.ok(this.mandateVersionId);
  assert.equal(this.inScopeDecision?.['mandateVersionId'],this.mandateVersionId);
  assert.equal(this.outOfScopeDecision?.['mandateVersionId'],this.mandateVersionId);
});

Given('a company director and a cooperative member without a company appointment', function(this:GovernanceWorld){
  assert.ok(this.tenantId&&this.actorId&&this.enterpriseId&&this.cooperativeMemberId);
});

When('each attempts to record a company governance profile', async function(this:GovernanceWorld){
  assert.ok(this.api&&this.tenantId&&this.actorId&&this.enterpriseId&&this.cooperativeMemberId);
  const profile=(actorId:string)=>this.api!.inject({method:'POST',url:`/enterprise-profiles/${this.enterpriseId}/governance`,
    headers:{origin:'http://localhost','x-wp505-tenant':this.tenantId,'x-wp505-actor':actorId},
    payload:{authorityVocabulary:['director','company_secretary','board_resolution'],
      governanceProfile:{boardDecisionRule:'recorded_company_resolution'},evidenceRef:'synthetic-company-board-resolution'}});
  const [director,member]=await Promise.all([profile(this.actorId),profile(this.cooperativeMemberId)]);
  this.companyGovernanceResponses=[{statusCode:director.statusCode,body:director.body},{statusCode:member.statusCode,body:member.body}];
});

Then('the company director is accepted and the cooperative-only member is denied',function(this:GovernanceWorld){
  assert.deepEqual(this.companyGovernanceResponses?.map((item)=>item.statusCode),[201,403]);
});

Then('the accepted profile uses company-specific authority and remains versioned.',function(this:GovernanceWorld){
  const body=JSON.parse(this.companyGovernanceResponses?.[0]?.body??'{}') as {legalForm?:string;profileVersion?:number;authorityVocabulary?:string[]};
  assert.equal(body.legalForm,'limited_company');
  assert.equal(body.profileVersion,1);
  assert.ok(body.authorityVocabulary?.includes('director'));
});

Given('a person with a cooperative chair appointment and a company director authority record',function(this:GovernanceWorld){
  assert.ok(this.tenantId&&this.actorId&&this.enterpriseId&&this.cooperativeEnterpriseId);
});

When('the person records company governance and attempts company policy authority for a cooperative',async function(this:GovernanceWorld){
  assert.ok(this.api&&this.tenantId&&this.actorId&&this.enterpriseId&&this.cooperativeEnterpriseId);
  const company=await this.api.inject({method:'POST',url:`/enterprise-profiles/${this.enterpriseId}/governance`,
    headers:{origin:'http://localhost','x-wp505-tenant':this.tenantId,'x-wp505-actor':this.actorId},
    payload:{authorityVocabulary:['director','board_resolution'],governanceProfile:{boardDecisionRule:'company_board'},evidenceRef:'synthetic-company-board-resolution'}});
  const cooperative=await this.api.inject({method:'POST',url:'/governance/decisions',
    headers:{origin:'http://localhost','x-wp505-tenant':this.tenantId,'x-wp505-actor':this.actorId},
    payload:{enterpriseId:this.cooperativeEnterpriseId,policyKey:'cross-form-policy',sourceMeetingRef:'synthetic-cooperative-meeting',
      decisionContent:{policy:'company authority must not govern cooperative'},scope:{enterpriseId:this.cooperativeEnterpriseId},effectiveDate:'2026-12-30',precedence:1}});
  this.crossFormResponses=[company.statusCode,cooperative.statusCode];
});

Then('company governance succeeds and the cross-legal-form policy action is rejected',function(this:GovernanceWorld){
  assert.deepEqual(this.crossFormResponses,[201,404]);
});

Then('cooperative office and company authority remain separate.',function(this:GovernanceWorld){
  assert.ok(this.cooperativeEnterpriseId&&this.enterpriseId&&this.crossFormResponses?.[0]===201&&this.crossFormResponses?.[1]===404);
});

Given('a company beneficial-owner record and a purpose-scoped visibility grant',async function(this:GovernanceWorld){
  assert.ok(this.api&&this.tenantId&&this.actorId&&this.enterpriseId&&this.personId&&this.externalViewerId&&this.evidenceVersionId);
  const owner=await this.api.inject({method:'POST',url:'/company-authority/beneficial-owners',
    headers:{origin:'http://localhost','x-wp505-tenant':this.tenantId,'x-wp505-actor':this.actorId},
    payload:{enterpriseId:this.enterpriseId,ownerPersonId:this.personId,ownershipPercentage:60,
      sourceEvidenceVersionId:this.evidenceVersionId,ownerProfile:{displayName:'Synthetic Owner',registrationRef:'SYN-OWNER-044'}}});
  assert.equal(owner.statusCode,201);
  const grant=await this.api.inject({method:'POST',url:'/company-authority/beneficial-owner-visibility-grants',
    headers:{origin:'http://localhost','x-wp505-tenant':this.tenantId,'x-wp505-actor':this.actorId},
    payload:{enterpriseId:this.enterpriseId,viewerUserId:this.externalViewerId,purpose:'synthetic diligence review',
      allowedFields:['ownershipPercentage'],sourceRef:'synthetic-approved-purpose-044',activeFrom:new Date(Date.now()-60_000).toISOString()}});
  assert.equal(grant.statusCode,201);
});

When('a granted viewer and an ungranted director view the ownership profile for that purpose',async function(this:GovernanceWorld){
  assert.ok(this.api&&this.tenantId&&this.actorId&&this.externalViewerId&&this.enterpriseId);
  const view=(actorId:string)=>this.api!.inject({method:'POST',url:`/enterprise-profiles/${this.enterpriseId}/beneficial-owners/view`,
    headers:{origin:'http://localhost','x-wp505-tenant':this.tenantId,'x-wp505-actor':actorId},payload:{purpose:'synthetic diligence review'}});
  const [granted,ungranted]=await Promise.all([view(this.externalViewerId),view(this.actorId)]);
  this.ownershipResponses=[{statusCode:granted.statusCode,body:granted.body},{statusCode:ungranted.statusCode,body:ungranted.body}];
});

Then('the granted viewer sees only the fields allowed by the grant and the ungranted director is denied',function(this:GovernanceWorld){
  assert.ok(this.ownershipResponses);
  assert.equal(this.ownershipResponses[0]?.statusCode,200);
  const body=JSON.parse(this.ownershipResponses[0]?.body??'{}') as {owners?:Array<Record<string,unknown>>};
  assert.equal(body.owners?.length,1);
  assert.equal(body.owners?.[0]?.['ownershipPercentage'],60);
  assert.equal('ownerPersonId' in (body.owners?.[0]??{}),false);
  assert.equal('ownerProfile' in (body.owners?.[0]??{}),false);
  assert.equal(this.ownershipResponses[1]?.statusCode,403);
});

Then('each access decision is recorded with its purpose and allowed-field set.',async function(this:GovernanceWorld){
  assert.ok(this.admin&&this.tenantId&&this.externalViewerId&&this.actorId&&this.enterpriseId);
  const result=await this.admin.query<{viewer_user_id:string;decision:string;purpose:string;allowed_fields:string[]}>(
    `SELECT viewer_user_id,decision,purpose,allowed_fields FROM symphony.company_beneficial_owner_access_events
      WHERE tenant_id=$1 AND enterprise_id=$2 AND purpose='synthetic diligence review' AND viewer_user_id=ANY($3::uuid[])`,
    [this.tenantId,this.enterpriseId,[this.externalViewerId,this.actorId]]);
  assert.ok(result.rows.length>=2);
  assert.ok(result.rows.some((row)=>row.viewer_user_id===this.externalViewerId&&row.decision==='allowed'&&row.allowed_fields.includes('ownershipPercentage')));
  assert.ok(result.rows.some((row)=>row.viewer_user_id===this.actorId&&row.decision==='denied'));
});

Given('an original meeting audio file captured offline',function(this:GovernanceWorld){
  assert.ok(this.api&&this.tenantId&&this.actorId&&this.enterpriseId);
  this.audioOriginalBytes=Buffer.from('synthetic-original-audio-fixture-v5','utf8');
});

When('the client uploads only the original bytes to the server',async function(this:GovernanceWorld){
  assert.ok(this.api&&this.tenantId&&this.actorId&&this.enterpriseId&&this.audioOriginalBytes);
  const headers={origin:'http://localhost','x-wp505-tenant':this.tenantId,'x-wp505-actor':this.actorId};
  const clientTranscript=await this.api.inject({method:'POST',url:'/audio-jobs',headers,payload:{enterpriseId:this.enterpriseId,meetingRef:'synthetic-offline-meeting',sourceLanguage:'en',mediaType:'audio/wav',capturedOffline:true,originalBase64:Buffer.from(this.audioOriginalBytes).toString('base64'),transcript:'untrusted client transcript'}});
  assert.equal(clientTranscript.statusCode,400);
  this.audioUpload=await this.api.inject({method:'POST',url:'/audio-jobs',headers,payload:{enterpriseId:this.enterpriseId,meetingRef:'synthetic-offline-meeting',sourceLanguage:'en',mediaType:'audio/wav',capturedOffline:true,originalBase64:Buffer.from(this.audioOriginalBytes).toString('base64')}});
});

Then('the server preserves the original and creates a queued processing job with provider configuration state',async function(this:GovernanceWorld){
  assert.equal(this.audioUpload?.statusCode,202);
  const body=this.audioUpload?.json() as {audioId:string;jobId:string;objectKey:string;originalSha256:string;status:string;configurationState:string};
  assert.equal(body.status,'queued');assert.equal(body.configurationState,'synthetic_test_adapter');
  assert.ok(body.audioId&&body.jobId&&body.originalSha256);
  const stored=await new S3EvidenceObjectStore().getObject(body.objectKey);
  assert.deepEqual(Buffer.from(stored),Buffer.from(this.audioOriginalBytes??[]));
});

Then('assert client-supplied transcript text cannot be accepted as a processed output.',function(this:GovernanceWorld){
  assert.equal(this.audioUpload?.statusCode,202);
});

Given('a synthetic server-side audio job and deterministic processing fixture',async function(this:GovernanceWorld){
  assert.ok(this.api&&this.tenantId&&this.actorId&&this.enterpriseId);
  this.audioOriginalBytes=Buffer.from('synthetic-original-audio-for-human-review','utf8');
  this.audioUpload=await this.api.inject({method:'POST',url:'/audio-jobs',headers:{origin:'http://localhost','x-wp505-tenant':this.tenantId,'x-wp505-actor':this.actorId},
    payload:{enterpriseId:this.enterpriseId,meetingRef:'synthetic-audio-review-meeting',sourceLanguage:'en',mediaType:'audio/wav',capturedOffline:true,originalBase64:Buffer.from(this.audioOriginalBytes).toString('base64')}});
  assert.equal(this.audioUpload.statusCode,202);
});

When('a server processor appends transcript and translation versions and a human reviews one exact version',async function(this:GovernanceWorld){
  assert.ok(this.api&&this.tenantId&&this.actorId&&this.audioUpload);
  const upload=this.audioUpload.json() as {audioId:string;jobId:string;objectKey:string};
  const processed=await this.api.inject({method:'POST',url:`/audio-jobs/${upload.jobId}/process`,headers:{origin:'http://localhost','x-wp505-tenant':this.tenantId,'x-wp505-actor':this.actorId}});
  assert.equal(processed.statusCode,200,processed.body);
  this.audioProcessed=processed.json() as Record<string,unknown>;
  const transcriptVersionId=String(this.audioProcessed['transcriptVersionId']);
  this.audioReview=await this.api.inject({method:'POST',url:`/governance/transcripts/${transcriptVersionId}/review`,headers:{origin:'http://localhost','x-wp505-tenant':this.tenantId,'x-wp505-actor':this.actorId},payload:{decision:'approved',rationale:'Synthetic human reviewer checked this exact transcript version.'}});
  assert.equal(this.audioReview.statusCode,201);
  this.audioCandidate=await this.api.inject({method:'POST',url:`/governance/audio/${upload.audioId}/candidate-decisions`,headers:{origin:'http://localhost','x-wp505-tenant':this.tenantId,'x-wp505-actor':this.actorId},payload:{transcriptVersionId,decisionContent:{proposal:'synthetic candidate only'}}});
});

Then('original bytes and prior versions remain preserved and review binds to the selected version',async function(this:GovernanceWorld){
  assert.ok(this.audioUpload&&this.audioProcessed&&this.audioReview);
  const upload=this.audioUpload.json() as {objectKey:string;originalSha256:string};
  const original=await new S3EvidenceObjectStore().getObject(upload.objectKey);
  assert.deepEqual(Buffer.from(original),Buffer.from(this.audioOriginalBytes??[]));
  assert.equal(this.audioProcessed['status'],'completed');
  assert.equal(typeof this.audioProcessed['transcriptVersionId'],'string');
  assert.equal(typeof this.audioProcessed['translationVersionId'],'string');
  assert.equal(this.audioReview.statusCode,201);
});

Then('assert unreviewed candidate decisions cannot change permissions, obligations or resolutions.',function(this:GovernanceWorld){
  assert.equal(this.audioCandidate?.statusCode,201);
  const candidate=JSON.parse(this.audioCandidate?.body??'{}') as {proposalState?:string;policyActivated?:boolean};
  assert.equal(candidate.proposalState,'candidate');assert.equal(candidate.policyActivated,false);
});
