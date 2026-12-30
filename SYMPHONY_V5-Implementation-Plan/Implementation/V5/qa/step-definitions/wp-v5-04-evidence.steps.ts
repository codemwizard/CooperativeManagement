import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { After, Before, defineStep, setWorldConstructor, World } from '@cucumber/cucumber';
import pg from 'pg';
import { buildApiServer } from '../../../../../apps/api/src/server.js';
import type { ApiRuntimeConfig } from '../../../../../apps/api/src/runtime-config.js';
import { PostgresEvidenceProvenanceRepository } from '../../../../../apps/api/src/evidence-provenance-repository.js';
import { S3EvidenceObjectStore } from '../../../../../apps/api/src/evidence-object-store.js';
import { createEvidenceRoutes } from '../../../../../apps/api/src/routes/evidence.js';
import { verifyPortableEvidencePackage } from '../../../../../apps/api/src/evidence-export-package.js';
import { PostgresAssurancePolicyRepository } from '../../../../../apps/api/src/assurance-policy-repository.js';
import { createAssurancePolicyRoutes } from '../../../../../apps/api/src/routes/assurance-policy.js';

interface EvidenceWorld extends World {
  app?: ReturnType<typeof buildApiServer>;
  admin?: pg.Pool;
  appPool?: pg.Pool;
  tenantId?: string;
  actorUserId?: string;
  internalVerifierUserId?: string;
  institutionIndependentUserId?: string;
  vvbUserId?: string;
  evidenceId?: string;
  sourceEvidenceItemId?: string;
  organizationId?: string;
  foreignTenantId?: string;
  foreignActorId?: string;
  foreignOrganizationId?: string;
  vvbOrganizationId?: string;
  foreignSourceEvidenceItemId?: string;
  foreignSourceVersionId?: string;
  foreignMandateId?: string;
  expiredMandateId?: string;
  revokedMandateId?: string;
  sourceVersionId?: string;
  verifierVersionId?: string;
  institutionIndependentVersionId?: string;
  vvbVersionId?: string;
  institutionMandateId?: string;
  vvbMandateId?: string;
  secondSourceEvidenceItemId?: string;
  secondSourceVersionId?: string;
  derivedVersionId?: string;
  correctedVersionId?: string;
  findingId?: string;
  assignmentId?: string;
  assuranceProjectId?: string;
  assuranceEnterpriseId?: string;
  assuranceProfileResponses?: Array<{ statusCode: number; body: string; json(): unknown }>;
  assuranceEngagementResponses?: Array<{ statusCode: number; body: string; json(): unknown }>;
  exportResponse?: { statusCode: number; body: string; json(): unknown };
  syntheticObjectBytes?: Map<string, Uint8Array>;
  integrityMismatch?: { statusCode: number; body: string; json(): unknown };
  attestationResponses?: Array<{ statusCode: number; body: string; json(): unknown }>;
  signerCapacityGrantId?: string;
  retentionControlIds?: [string, string];
  retentionEvaluationResponses?: Array<{ statusCode: number; body: string; json(): unknown }>;
  correctionResponse?: { statusCode: number; body: string; json(): unknown };
  disputeResponse?: { statusCode: number; body: string; json(): unknown };
  derivationResponse?: { statusCode: number; body: string; json(): unknown };
  provenanceResponse?: { statusCode: number; body: string; json(): unknown };
  acquisitionBytes?: Uint8Array;
  acquisitionDigest?: string;
  acquisitionResponse?: { statusCode: number; body: string; json(): unknown };
  acquisitionSessionId?: string;
  acquisitionFinalizationResponse?: { statusCode:number; body:string; json():unknown };
  acquiredObjectKeys?: string[];
  authorityEvaluationResponse?: { statusCode: number; body: string; json(): unknown };
}

class V5EvidenceWorld extends World implements EvidenceWorld {}
setWorldConstructor(V5EvidenceWorld);

Before({ tags: '(@AT-017 or @AT-018 or @AT-020 or @AT-024 or @AT-036 or @AT-037 or @AT-038 or @AT-039 or @AT-040 or @AT-086 or @AT-087)' }, async function (this: EvidenceWorld) {
  const adminUrl = process.env['PHASE1_TEST_ADMIN_DATABASE_URL'];
  const appUrl = process.env['PHASE1_TEST_APP_DATABASE_URL'];
  assert.ok(adminUrl && appUrl, 'WP-V5-04 API acceptance requires isolated PostgreSQL administrator and application URLs.');
  process.env['DATA_MODE'] = 'test';
  process.env['SYNTHETIC_ONLY'] = 'true';
  this.tenantId = randomUUID();
  this.actorUserId = randomUUID();
  this.internalVerifierUserId = randomUUID();
  this.institutionIndependentUserId = randomUUID();
  this.vvbUserId = randomUUID();
  this.evidenceId = randomUUID();
  this.sourceEvidenceItemId = randomUUID();
  this.organizationId = randomUUID();
  this.foreignTenantId = randomUUID();
  this.foreignActorId = randomUUID();
  this.foreignOrganizationId = randomUUID();
  this.vvbOrganizationId = randomUUID();
  this.foreignSourceEvidenceItemId = randomUUID();
  this.foreignSourceVersionId = randomUUID();
  this.foreignMandateId=randomUUID();
  this.sourceVersionId = randomUUID();
  this.verifierVersionId = randomUUID();
  this.institutionIndependentVersionId = randomUUID();
  this.vvbVersionId = randomUUID();
  this.institutionMandateId = randomUUID();
  this.vvbMandateId = randomUUID();
  this.secondSourceEvidenceItemId = randomUUID();
  this.secondSourceVersionId = randomUUID();
  this.derivedVersionId = randomUUID();
  this.correctedVersionId = randomUUID();
  this.findingId = randomUUID();
  this.assignmentId = randomUUID();
  this.assuranceProjectId = randomUUID();
  this.assuranceEnterpriseId = randomUUID();
  this.signerCapacityGrantId = randomUUID();
  this.acquiredObjectKeys=[];
  const admin = new pg.Pool({ connectionString: adminUrl, max: 1 });
  const appPool = new pg.Pool({ connectionString: appUrl, max: 2 });
  this.admin = admin;
  this.appPool = appPool;
  await admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)',
    [this.tenantId, `synthetic-wp504-at017-${this.tenantId}`]);
  await admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status)
    VALUES($1,$2,$3,$3,'active')`, [this.actorUserId, this.tenantId, `${this.actorUserId}@example.invalid`]);
  await admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status)
    VALUES($1,$2,$3,$3,'active')`, [this.internalVerifierUserId, this.tenantId, `${this.internalVerifierUserId}@example.invalid`]);
  await admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status)
    VALUES($1,$2,$3,$3,'active'),($4,$2,$5,$5,'active')`,
    [this.institutionIndependentUserId,this.tenantId,`${this.institutionIndependentUserId}@example.invalid`,this.vvbUserId,`${this.vvbUserId}@example.invalid`]);
  await admin.query(`INSERT INTO symphony.organizations(id,tenant_id,name,status)
    VALUES($1,$2,$3,'active')`, [this.organizationId, this.tenantId, `WP-V5-04 AT-017 ${this.tenantId}`]);
  await admin.query(`INSERT INTO symphony.organizations(id,tenant_id,name,status)
    VALUES($1,$2,$3,'active')`, [this.vvbOrganizationId, this.tenantId, `Synthetic external VVB ${this.tenantId}`]);
  await admin.query(`INSERT INTO symphony.enterprise_profiles(id,tenant_id,legal_form,legal_person,competent_registrar,registration_evidence_ref)
    VALUES($1,$2,'cooperative',true,'synthetic-registrar','synthetic-wp504-assurance-project')`,
    [this.assuranceEnterpriseId,this.tenantId]);
  await admin.query(`INSERT INTO symphony.projects(id,tenant_id,organization_id,owner_profile_id,owner_kind,
      owner_enterprise_profile_id,created_by_actor_id)
    VALUES($1,$2,$3,$4,'cooperative',$4,$5)`,
    [this.assuranceProjectId,this.tenantId,this.organizationId,this.assuranceEnterpriseId,this.actorUserId]);
  await admin.query(`INSERT INTO symphony.evidence_items(id,organization_id,track,evidence_type)
    VALUES($1,$3,'C','source_record'),($2,$3,'C','derived_report'),($4,$3,'C','source_record')`,
    [this.sourceEvidenceItemId, this.evidenceId, this.organizationId, this.secondSourceEvidenceItemId]);
  await admin.query(`INSERT INTO symphony.evidence_versions
    (id,evidence_item_id,version_number,supplier_user_id,origin,stage,payload)
    VALUES($1,$2,1,$3,'synthetic_fixture','submitted','{"kind":"source"}'::jsonb)`,
    [this.sourceVersionId, this.sourceEvidenceItemId, this.actorUserId]);
  await admin.query(`INSERT INTO symphony.evidence_versions
    (id,evidence_item_id,version_number,supplier_user_id,origin,stage,payload)
    VALUES($1,$2,2,$3,'synthetic_fixture','field_observation','{"kind":"field-observation","value":"different"}'::jsonb)`,
    [this.verifierVersionId, this.sourceEvidenceItemId, this.internalVerifierUserId]);
  await admin.query(`INSERT INTO symphony.evidence_versions
    (id,evidence_item_id,version_number,supplier_user_id,origin,stage,payload)
    VALUES($1,$2,3,$3,'synthetic_fixture','field_observation','{"kind":"institution-independent-observation"}'::jsonb),
          ($4,$2,4,$5,'synthetic_fixture','field_observation','{"kind":"external-vvb-observation"}'::jsonb)`,
    [this.institutionIndependentVersionId,this.sourceEvidenceItemId,this.institutionIndependentUserId,this.vvbVersionId,this.vvbUserId]);
  await admin.query(`INSERT INTO symphony.capacity_grants(user_id,organization_id,capacity_type,granted_by_user_id,active_from,source_ref)
    VALUES($1,$2,'internal_verifier',$3,clock_timestamp()-interval '1 minute','synthetic-wp504-at018-capacity')`,
    [this.internalVerifierUserId, this.organizationId, this.actorUserId]);
  await admin.query(`INSERT INTO symphony.evidence_verifier_mandates
    (id,tenant_id,verifier_user_id,verifier_organization_id,mandate_ref,scope,granted_at,independence_declared,conflict_declared,seat_kind)
    VALUES($1,$2,$3,$4,'synthetic-institution-independent',jsonb_build_object('evidenceItemId',$5::text,'evidenceVersionId',$9::text,'action','verify','purpose','claim_assurance'),clock_timestamp()-interval '1 minute',true,false,'institution_independent'),
          ($6,$2,$7,$8,'synthetic-vvb-seat',jsonb_build_object('evidenceItemId',$5::text),clock_timestamp()-interval '1 minute',true,false,'vvb_external')`,
    [this.institutionMandateId,this.tenantId,this.institutionIndependentUserId,this.organizationId,this.sourceEvidenceItemId,
      this.vvbMandateId,this.vvbUserId,this.vvbOrganizationId,this.sourceVersionId]);
  this.expiredMandateId=randomUUID(); this.revokedMandateId=randomUUID();
  for(const [mandateId,ref] of [[this.expiredMandateId,'synthetic-expired-mandate'],[this.revokedMandateId,'synthetic-revoked-mandate']]) {
    await admin.query(`INSERT INTO symphony.evidence_verifier_mandates
      (id,tenant_id,verifier_user_id,verifier_organization_id,mandate_ref,scope,granted_at,expires_at,independence_declared,conflict_declared,seat_kind)
      VALUES($1,$2,$3,$4,$5,jsonb_build_object('evidenceItemId',$6::text,'evidenceVersionId',$7::text,'action','verify','purpose','claim_assurance'),
        clock_timestamp()-interval '2 minutes',$8,true,false,'institution_independent')`,
      [mandateId,this.tenantId,this.institutionIndependentUserId,this.organizationId,ref,this.sourceEvidenceItemId,this.sourceVersionId,
        mandateId===this.expiredMandateId?new Date(Date.now()-60_000).toISOString():null]);
  }
  await admin.query(`INSERT INTO symphony.evidence_verifier_mandate_events(mandate_id,event_kind,reason,actor_user_id)
    VALUES($1::uuid,'revoked','synthetic-revocation-fixture',$2::uuid)`,[this.revokedMandateId,this.actorUserId]);
  await admin.query(`INSERT INTO symphony.verification_assignments(id,evidence_item_id,assigned_to_user_id,evidence_version_id)
    VALUES($1,$2,$3,$4)`, [this.assignmentId, this.sourceEvidenceItemId, this.actorUserId, this.sourceVersionId]);
  await admin.query(`INSERT INTO symphony.verification_findings(id,assignment_id,evidence_version_id,assurance_class,result,scope,outcome)
    VALUES($1,$2,$3,'cooperative_internal','pass','exact source version under review','supports_claim')`,
    [this.findingId, this.assignmentId, this.sourceVersionId]);
  await admin.query(`INSERT INTO symphony.evidence_versions
    (id,evidence_item_id,version_number,supplier_user_id,origin,stage,payload)
    VALUES($1,$2,1,$3,'synthetic_fixture','submitted','{"kind":"second-source"}'::jsonb)`,
    [this.secondSourceVersionId, this.secondSourceEvidenceItemId, this.actorUserId]);
  await admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)',
    [this.foreignTenantId, `synthetic-wp504-at017-foreign-${this.foreignTenantId}`]);
  await admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status)
    VALUES($1,$2,$3,$3,'active')`, [this.foreignActorId, this.foreignTenantId, `${this.foreignActorId}@example.invalid`]);
  await admin.query(`INSERT INTO symphony.organizations(id,tenant_id,name,status)
    VALUES($1,$2,$3,'active')`, [this.foreignOrganizationId, this.foreignTenantId, `WP-V5-04 AT-017 foreign ${this.foreignTenantId}`]);
  await admin.query(`INSERT INTO symphony.evidence_items(id,organization_id,track,evidence_type)
    VALUES($1,$2,'C','foreign_source_record')`, [this.foreignSourceEvidenceItemId, this.foreignOrganizationId]);
  await admin.query(`INSERT INTO symphony.evidence_versions
    (id,evidence_item_id,version_number,supplier_user_id,origin,stage,payload)
    VALUES($1,$2,1,$3,'synthetic_fixture','submitted','{"kind":"foreign-source"}'::jsonb)`,
    [this.foreignSourceVersionId, this.foreignSourceEvidenceItemId, this.foreignActorId]);
  await admin.query(`INSERT INTO symphony.evidence_verifier_mandates
    (id,tenant_id,verifier_user_id,verifier_organization_id,mandate_ref,scope,granted_at,independence_declared,conflict_declared,seat_kind)
    VALUES($1,$2,$3,$4,'synthetic-foreign-tenant-mandate',jsonb_build_object('evidenceItemId',$5::text,'evidenceVersionId',$6::text,'action','verify','purpose','claim_assurance'),clock_timestamp()-interval '1 minute',true,false,'institution_independent')`,
    [this.foreignMandateId,this.foreignTenantId,this.foreignActorId,this.foreignOrganizationId,this.foreignSourceEvidenceItemId,this.foreignSourceVersionId]);
  this.app = buildApiServer({
    config: { dataMode: 'test', runtimeProfile: 'test', host: '127.0.0.1', port: 0, publicOrigin: 'http://v5-test.local' } as ApiRuntimeConfig,
    routes: {
      authorize: async (request) => {
      if (request.headers['x-wp504-actor'] === 'unauthenticated') return undefined;
      const fixtureActor = request.headers['x-wp504-actor'] === 'internal-verifier' ? this.internalVerifierUserId
          : request.headers['x-wp504-actor'] === 'institution-independent' ? this.institutionIndependentUserId
            : request.headers['x-wp504-actor'] === 'vvb-external' ? this.vvbUserId : this.actorUserId;
        request.authSession = { tenantId: this.tenantId, userId: fixtureActor, sessionId: 'wp-v5-04-evidence-test' } as never;
        return undefined;
      },
      verifyCsrf: async () => true,
      evidence: createEvidenceRoutes(new PostgresEvidenceProvenanceRepository(appPool), {
        putObject: async (key,bytes) => { await new S3EvidenceObjectStore().putObject(key,bytes); this.acquiredObjectKeys?.push(key); },
        getObject: async (key) => {
          const bytes = this.syntheticObjectBytes?.get(key);
          return bytes ?? new S3EvidenceObjectStore().getObject(key);
        },
        deleteObject: async (key) => { this.syntheticObjectBytes?.delete(key); await new S3EvidenceObjectStore().deleteObject(key); },
      }),
      assurancePolicy: createAssurancePolicyRoutes(new PostgresAssurancePolicyRepository(appPool)),
    },
  });
  await this.app.ready();
});

After({ tags: '(@AT-017 or @AT-018 or @AT-020 or @AT-024 or @AT-036 or @AT-037 or @AT-038 or @AT-039 or @AT-040 or @AT-086 or @AT-087)' }, async function (this: EvidenceWorld) {
  await this.app?.close();
  if (this.admin && this.tenantId && this.foreignTenantId) {
    const tenants = [this.tenantId, this.foreignTenantId];
    await this.admin.query('ALTER TABLE symphony.assurance_policy_evaluations DISABLE TRIGGER assurance_policy_evaluations_append_only');
    await this.admin.query('ALTER TABLE symphony.project_verifier_engagements DISABLE TRIGGER project_verifier_engagements_append_only');
    await this.admin.query('ALTER TABLE symphony.project_assurance_profiles DISABLE TRIGGER project_assurance_profiles_append_only');
    await this.admin.query('DELETE FROM symphony.assurance_policy_evaluations WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('DELETE FROM symphony.project_verifier_engagements WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('DELETE FROM symphony.project_assurance_profiles WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('ALTER TABLE symphony.assurance_policy_evaluations ENABLE TRIGGER assurance_policy_evaluations_append_only');
    await this.admin.query('ALTER TABLE symphony.project_verifier_engagements ENABLE TRIGGER project_verifier_engagements_append_only');
    await this.admin.query('ALTER TABLE symphony.project_assurance_profiles ENABLE TRIGGER project_assurance_profiles_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_custody_events DISABLE TRIGGER evidence_custody_events_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_integrity_checks DISABLE TRIGGER evidence_integrity_checks_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_object_registry DISABLE TRIGGER evidence_object_registry_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_retention_disposition_events DISABLE TRIGGER evidence_retention_disposition_events_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_retention_evaluations DISABLE TRIGGER evidence_retention_evaluations_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_retention_controls DISABLE TRIGGER evidence_retention_controls_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_authority_evaluation_events DISABLE TRIGGER evidence_authority_evaluation_events_append_only');
    await this.admin.query('DELETE FROM symphony.evidence_authority_evaluation_events WHERE tenant_id=ANY($1::uuid[])',[tenants]);
    await this.admin.query('ALTER TABLE symphony.evidence_authority_evaluation_events ENABLE TRIGGER evidence_authority_evaluation_events_append_only');
    await this.admin.query('DELETE FROM symphony.evidence_acquisition_events WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('DELETE FROM symphony.evidence_acquisition_finalizations WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('DELETE FROM symphony.evidence_acquisition_chunks WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('DELETE FROM symphony.evidence_acquisition_sessions WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('DELETE FROM symphony.evidence_retention_disposition_events WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('DELETE FROM symphony.evidence_retention_evaluations WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('DELETE FROM symphony.evidence_retention_controls WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('ALTER TABLE symphony.evidence_retention_disposition_events ENABLE TRIGGER evidence_retention_disposition_events_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_retention_evaluations ENABLE TRIGGER evidence_retention_evaluations_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_retention_controls ENABLE TRIGGER evidence_retention_controls_append_only');
    await this.admin.query('DELETE FROM symphony.evidence_custody_events WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('DELETE FROM symphony.evidence_integrity_checks WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('DELETE FROM symphony.evidence_object_registry WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('ALTER TABLE symphony.evidence_custody_events ENABLE TRIGGER evidence_custody_events_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_integrity_checks ENABLE TRIGGER evidence_integrity_checks_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_object_registry ENABLE TRIGGER evidence_object_registry_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_attestations DISABLE TRIGGER evidence_attestations_append_only');
    await this.admin.query('DELETE FROM symphony.evidence_attestations WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('ALTER TABLE symphony.evidence_attestations ENABLE TRIGGER evidence_attestations_append_only');
    await this.admin.query('DELETE FROM symphony.projects WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('DELETE FROM symphony.enterprise_profiles WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query(`DELETE FROM symphony.capacity_grants WHERE user_id IN (SELECT id FROM symphony.users WHERE tenant_id=ANY($1::uuid[]))`, [tenants]);
    await this.admin.query('ALTER TABLE symphony.evidence_derivations DISABLE TRIGGER evidence_derivations_immutability');
    await this.admin.query('DELETE FROM symphony.evidence_derivations WHERE tenant_id = ANY($1::uuid[])', [tenants]);
    await this.admin.query('ALTER TABLE symphony.evidence_derivations ENABLE TRIGGER evidence_derivations_immutability');
    await this.admin.query(`DELETE FROM symphony.verification_findings finding USING symphony.verification_assignments assignment
      WHERE finding.assignment_id = assignment.id AND assignment.evidence_item_id IN
        (SELECT item.id FROM symphony.evidence_items item JOIN symphony.organizations organization ON organization.id=item.organization_id WHERE organization.tenant_id=ANY($1::uuid[]))`, [tenants]);
    await this.admin.query(`DELETE FROM symphony.verification_assignments assignment USING symphony.evidence_items item, symphony.organizations organization
      WHERE assignment.evidence_item_id=item.id AND item.organization_id=organization.id AND organization.tenant_id=ANY($1::uuid[])`, [tenants]);
    await this.admin.query(`DELETE FROM symphony.evidence_disputes dispute USING symphony.evidence_versions version, symphony.evidence_items item, symphony.organizations organization
      WHERE dispute.evidence_version_id=version.id AND version.evidence_item_id=item.id AND item.organization_id=organization.id AND organization.tenant_id=ANY($1::uuid[])`, [tenants]);
    await this.admin.query(`DELETE FROM symphony.evidence_relationships relation USING symphony.evidence_versions version, symphony.evidence_items item, symphony.organizations organization
      WHERE relation.source_version_id=version.id AND version.evidence_item_id=item.id AND item.organization_id=organization.id AND organization.tenant_id=ANY($1::uuid[])`, [tenants]);
    await this.admin.query('ALTER TABLE symphony.evidence_discrepancy_events DISABLE TRIGGER evidence_discrepancy_events_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_discrepancies DISABLE TRIGGER evidence_discrepancies_append_only');
    await this.admin.query('DELETE FROM symphony.evidence_discrepancy_events WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('DELETE FROM symphony.evidence_discrepancies WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('ALTER TABLE symphony.evidence_discrepancy_events ENABLE TRIGGER evidence_discrepancy_events_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_discrepancies ENABLE TRIGGER evidence_discrepancies_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_verifier_mandates DISABLE TRIGGER evidence_verifier_mandates_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_verifier_mandate_events DISABLE TRIGGER evidence_verifier_mandate_events_append_only');
    await this.admin.query(`DELETE FROM symphony.evidence_verifier_mandate_events event USING symphony.evidence_verifier_mandates mandate
      WHERE event.mandate_id=mandate.id AND mandate.tenant_id=ANY($1::uuid[])`,[tenants]);
    await this.admin.query('ALTER TABLE symphony.evidence_verifier_mandate_events ENABLE TRIGGER evidence_verifier_mandate_events_append_only');
    await this.admin.query('DELETE FROM symphony.evidence_verifier_mandates WHERE tenant_id=ANY($1::uuid[])', [tenants]);
    await this.admin.query('ALTER TABLE symphony.evidence_verifier_mandates ENABLE TRIGGER evidence_verifier_mandates_append_only');
    await this.admin.query('ALTER TABLE symphony.evidence_versions DISABLE TRIGGER evidence_versions_immutability');
    await this.admin.query(`DELETE FROM symphony.evidence_versions version
      USING symphony.evidence_items item, symphony.organizations organization
      WHERE version.evidence_item_id = item.id AND item.organization_id = organization.id
        AND organization.tenant_id = ANY($1::uuid[])`, [tenants]);
    await this.admin.query('ALTER TABLE symphony.evidence_versions ENABLE TRIGGER evidence_versions_immutability');
    await this.admin.query(`DELETE FROM symphony.evidence_items item USING symphony.organizations organization
      WHERE item.organization_id = organization.id AND organization.tenant_id = ANY($1::uuid[])`, [tenants]);
    await this.admin.query('DELETE FROM symphony.organizations WHERE tenant_id = ANY($1::uuid[])', [tenants]);
    await this.admin.query('DELETE FROM symphony.users WHERE tenant_id = ANY($1::uuid[])', [tenants]);
    await this.admin.query('DELETE FROM symphony.tenants WHERE id = ANY($1::uuid[])', [tenants]);
  }
  for(const key of this.acquiredObjectKeys??[]) await new S3EvidenceObjectStore().deleteObject(key).catch(()=>undefined);
  await Promise.all([this.admin?.end(), this.appPool?.end()]);
});

defineStep('an authorised tenant actor and a synthetic evidence object with a declared SHA-256 digest', function (this: EvidenceWorld) {
  assert.ok(this.app && this.tenantId && this.actorUserId && this.evidenceId, 'AT-086: isolated API/PostgreSQL fixture must be available.');
  this.acquisitionBytes = new TextEncoder().encode('synthetic resumable evidence acquisition fixture');
  this.acquisitionDigest = createHash('sha256').update(this.acquisitionBytes).digest('hex');
});

defineStep('the actor opens a resumable evidence acquisition session', async function (this: EvidenceWorld) {
  assert.ok(this.app && this.evidenceId && this.actorUserId && this.acquisitionBytes && this.acquisitionDigest);
  this.acquisitionResponse = await this.app.inject({
    method: 'POST',
    url: `/evidence/${this.evidenceId}/acquisitions`,
    headers: { origin: 'http://v5-test.local', 'idempotency-key': `at086-${this.evidenceId}-source-v1` },
    payload: {
      evidenceType: 'source_record',
      claimRef: `synthetic-claim-${this.evidenceId}`,
      sourceChannel: 'offline_capture',
      captureMethod: 'chunked_upload',
      purpose: 'claim_support',
      contentLength: this.acquisitionBytes.length,
      sha256: this.acquisitionDigest,
    },
  });
});

defineStep('the API creates a tenant-bound upload session with a stable idempotency key and staging reference', function (this: EvidenceWorld) {
  assert.equal(this.acquisitionResponse?.statusCode, 201,
    'AT-086: upload session must be created for authorised tenant evidence acquisition.');
  const body = this.acquisitionResponse?.json() as { uploadSession?: Record<string, unknown> };
  assert.ok(body.uploadSession?.['id'] && body.uploadSession?.['stagingReference'], 'AT-086: response must include stable upload and staging identifiers.');
  assert.equal(body.uploadSession?.['evidenceItemId'], this.evidenceId);
  assert.equal(body.uploadSession?.['tenantId'], this.tenantId);
  assert.equal(body.uploadSession?.['expectedSha256'], this.acquisitionDigest);
  this.acquisitionSessionId=String(body.uploadSession?.['id']);
});

defineStep('retrying the same idempotency key returns the same session',async function(this:EvidenceWorld){
  assert.ok(this.app&&this.evidenceId&&this.acquisitionBytes&&this.acquisitionDigest&&this.acquisitionSessionId);
  const retry=await this.app.inject({method:'POST',url:`/evidence/${this.evidenceId}/acquisitions`,headers:{origin:'http://v5-test.local','idempotency-key':`at086-${this.evidenceId}-source-v1`},
    payload:{evidenceType:'source_record',claimRef:`synthetic-claim-${this.evidenceId}`,sourceChannel:'offline_capture',captureMethod:'chunked_upload',purpose:'claim_support',contentLength:this.acquisitionBytes.length,sha256:this.acquisitionDigest}});
  assert.equal(retry.statusCode,201); assert.equal((retry.json() as {uploadSession:{id:string}}).uploadSession.id,this.acquisitionSessionId);
  const conflicting=await this.app.inject({method:'POST',url:`/evidence/${this.evidenceId}/acquisitions`,headers:{origin:'http://v5-test.local','idempotency-key':`at086-${this.evidenceId}-source-v1`},
    payload:{evidenceType:'source_record',claimRef:`synthetic-claim-${this.evidenceId}`,sourceChannel:'offline_capture',captureMethod:'chunked_upload',purpose:'different_purpose',contentLength:this.acquisitionBytes.length,sha256:this.acquisitionDigest}});
  assert.equal(conflicting.statusCode,409,'reusing an idempotency key with different content must be rejected');
});

defineStep('the actor uploads and finalizes the complete evidence object',async function(this:EvidenceWorld){
  assert.ok(this.app&&this.acquisitionSessionId&&this.acquisitionBytes);
  const bytes=Buffer.from(this.acquisitionBytes); const split=Math.floor(bytes.length/2); const first=bytes.subarray(0,split); const second=bytes.subarray(split);
  const chunk=await this.app.inject({method:'PUT',url:`/evidence/acquisitions/${this.acquisitionSessionId}/chunks`,headers:{origin:'http://v5-test.local'},payload:{chunkNumber:0,chunkBase64:first.toString('base64')}});
  assert.equal(chunk.statusCode,200); const retryChunk=await this.app.inject({method:'PUT',url:`/evidence/acquisitions/${this.acquisitionSessionId}/chunks`,headers:{origin:'http://v5-test.local'},payload:{chunkNumber:0,chunkBase64:first.toString('base64')}});
  assert.equal(retryChunk.statusCode,200); assert.equal((retryChunk.json() as {replayed:boolean}).replayed,true);
  const conflict=await this.app.inject({method:'PUT',url:`/evidence/acquisitions/${this.acquisitionSessionId}/chunks`,headers:{origin:'http://v5-test.local'},payload:{chunkNumber:0,chunkBase64:second.toString('base64')}});
  assert.equal(conflict.statusCode,409); const resumed=await this.app.inject({method:'PUT',url:`/evidence/acquisitions/${this.acquisitionSessionId}/chunks`,headers:{origin:'http://v5-test.local'},payload:{chunkNumber:1,chunkBase64:second.toString('base64')}});
  assert.equal(resumed.statusCode,200);
  this.acquisitionFinalizationResponse=await this.app.inject({method:'POST',url:`/evidence/acquisitions/${this.acquisitionSessionId}/finalizations`,headers:{origin:'http://v5-test.local'}});
});

defineStep('the API verifies its digest and records one immutable evidence version with custody evidence',async function(this:EvidenceWorld){
  assert.equal(this.acquisitionFinalizationResponse?.statusCode,201,'AT-086: complete verified upload must be finalized.');
  const result=this.acquisitionFinalizationResponse?.json() as {evidenceVersionId?:string;sha256?:string;byteLength?:number;objectKey?:string};
  assert.ok(result.evidenceVersionId); assert.equal(result.sha256,this.acquisitionDigest); assert.equal(result.byteLength,this.acquisitionBytes?.length);
  assert.ok(this.admin); const persisted=await this.admin.query(`SELECT registry.content_sha256,registry.byte_length,check_row.result,custody.result AS custody_result
    FROM symphony.evidence_object_registry registry JOIN symphony.evidence_integrity_checks check_row ON check_row.object_registry_id=registry.id
    JOIN symphony.evidence_custody_events custody ON custody.integrity_check_id=check_row.id WHERE registry.evidence_version_id=$1::uuid`,[result.evidenceVersionId]);
  assert.equal(persisted.rowCount,1); assert.equal(persisted.rows[0].content_sha256,this.acquisitionDigest); assert.equal(persisted.rows[0].result,'passed'); assert.equal(persisted.rows[0].custody_result,'passed');
  assert.ok(result.objectKey); const stored=await new S3EvidenceObjectStore().getObject(result.objectKey!); assert.equal(createHash('sha256').update(stored).digest('hex'),this.acquisitionDigest);
  await assert.rejects(this.admin.query(`UPDATE symphony.evidence_versions SET payload='{}'::jsonb WHERE id=$1::uuid`,[result.evidenceVersionId]),/append-only/);
  const repeated=await this.app!.inject({method:'POST',url:`/evidence/acquisitions/${this.acquisitionSessionId}/finalizations`,headers:{origin:'http://v5-test.local'}});
  assert.equal(repeated.statusCode,201); assert.equal((repeated.json() as {evidenceVersionId:string}).evidenceVersionId,result.evidenceVersionId);
  const before=await this.admin.query('SELECT count(*)::int AS count FROM symphony.evidence_versions WHERE evidence_item_id=$1::uuid',[this.evidenceId]);
  const wrongDigest='0'.repeat(64); const bad=await this.app!.inject({method:'POST',url:`/evidence/${this.evidenceId}/acquisitions`,headers:{origin:'http://v5-test.local','idempotency-key':`at086-${this.evidenceId}-bad-digest`},payload:{evidenceType:'source_record',claimRef:`synthetic-claim-${this.evidenceId}`,sourceChannel:'offline_capture',captureMethod:'chunked_upload',purpose:'claim_support',contentLength:this.acquisitionBytes!.length,sha256:wrongDigest}});
  const badSession=(bad.json() as {uploadSession:{id:string}}).uploadSession.id;
  await this.app!.inject({method:'PUT',url:`/evidence/acquisitions/${badSession}/chunks`,headers:{origin:'http://v5-test.local'},payload:{chunkNumber:0,chunkBase64:Buffer.from(this.acquisitionBytes!).toString('base64')}});
  const rejected=await this.app!.inject({method:'POST',url:`/evidence/acquisitions/${badSession}/finalizations`,headers:{origin:'http://v5-test.local'}});
  assert.equal(rejected.statusCode,422); const after=await this.admin.query('SELECT count(*)::int AS count FROM symphony.evidence_versions WHERE evidence_item_id=$1::uuid',[this.evidenceId]);
  assert.equal(after.rows[0].count,before.rows[0].count,'digest mismatch must not create a partial evidence version');
  const quarantine=await this.admin.query(`SELECT count(*)::int AS count FROM symphony.evidence_acquisition_events WHERE session_id=$1::uuid AND event_kind='quarantined'`,[badSession]);
  assert.equal(quarantine.rows[0].count,1,'digest mismatch must leave a durable quarantine event');
});

defineStep('an actor with a mandate scoped to one evidence item and version', function (this: EvidenceWorld) {
  assert.ok(this.app && this.evidenceId && this.sourceVersionId && this.institutionIndependentUserId && this.institutionMandateId);
});

defineStep('the actor evaluates a verification action for its declared assurance purpose', async function (this: EvidenceWorld) {
  assert.ok(this.app && this.evidenceId && this.sourceVersionId && this.institutionMandateId);
  this.authorityEvaluationResponse = await this.app.inject({
    method: 'POST',
    url: `/evidence/${this.sourceEvidenceItemId}/authority-evaluations`,
    headers: { origin: 'http://v5-test.local', 'x-wp504-actor': 'institution-independent' },
    payload: { evidenceVersionId: this.sourceVersionId, action: 'verify', purpose: 'claim_assurance', mandateId: this.institutionMandateId },
  });
});

defineStep('only an active mandate matching tenant, item, version, action, purpose and validity authorizes it', async function (this: EvidenceWorld) {
  assert.equal(this.authorityEvaluationResponse?.statusCode, 200, 'AT-087: an exact active mandate must authorize its scoped verification action.');
  const result = this.authorityEvaluationResponse?.json() as { authorized?: boolean; evaluatedScope?: Record<string, unknown> };
  assert.equal(result.authorized, true);
  assert.equal(result.evaluatedScope?.['evidenceItemId'], this.sourceEvidenceItemId);
  assert.equal(result.evaluatedScope?.['evidenceVersionId'], this.sourceVersionId);
  assert.equal(result.evaluatedScope?.['action'], 'verify');
  assert.equal(result.evaluatedScope?.['purpose'], 'claim_assurance');
  assert.equal(result.assuranceRole,'institution_independent');
  const audit=await this.admin!.query(`SELECT authorized,decision_reason,assurance_role FROM symphony.evidence_authority_evaluation_events WHERE tenant_id=$1::uuid AND evidence_item_id=$2::uuid ORDER BY evaluated_at,id`,[this.tenantId,this.sourceEvidenceItemId]);
  assert.equal(audit.rowCount,1); assert.equal(audit.rows[0].authorized,true); assert.equal(audit.rows[0].decision_reason,'matched_active_mandate'); assert.equal(audit.rows[0].assurance_role,'institution_independent');
});

defineStep('a changed version, action or purpose is denied',async function(this:EvidenceWorld){
  assert.ok(this.app&&this.sourceEvidenceItemId&&this.sourceVersionId&&this.institutionMandateId&&this.expiredMandateId&&this.revokedMandateId);
  const alteredScopes:Array<{evidenceVersionId:string|undefined;action:string;purpose:string;mandateId?:string}>=[{evidenceVersionId:this.institutionIndependentVersionId,action:'verify',purpose:'claim_assurance'},
    {evidenceVersionId:this.sourceVersionId,action:'delete',purpose:'claim_assurance'},
    {evidenceVersionId:this.sourceVersionId,action:'verify',purpose:'unrelated_purpose'},
    {evidenceVersionId:this.foreignSourceVersionId,action:'verify',purpose:'claim_assurance',mandateId:this.foreignMandateId},
    {evidenceVersionId:this.sourceVersionId,action:'verify',purpose:'claim_assurance',mandateId:this.expiredMandateId},
    {evidenceVersionId:this.sourceVersionId,action:'verify',purpose:'claim_assurance',mandateId:this.revokedMandateId}];
  for(const altered of alteredScopes) {
    assert.ok(altered.evidenceVersionId);
    const denied=await this.app.inject({method:'POST',url:`/evidence/${this.sourceEvidenceItemId}/authority-evaluations`,headers:{origin:'http://v5-test.local','x-wp504-actor':'institution-independent'},payload:{...altered,mandateId:altered.mandateId??this.institutionMandateId}});
    assert.equal(denied.statusCode,200); assert.equal((denied.json() as {authorized:boolean}).authorized,false);
  }
  const audit=await this.admin!.query(`SELECT count(*)::int AS total,count(*) FILTER(WHERE NOT authorized)::int AS denied FROM symphony.evidence_authority_evaluation_events WHERE tenant_id=$1::uuid AND evidence_item_id=$2::uuid`,[this.tenantId,this.sourceEvidenceItemId]);
  assert.equal(audit.rows[0].total,7); assert.equal(audit.rows[0].denied,6);
});

defineStep('an evidence item whose retention period expires and another item under legal hold', async function (this: EvidenceWorld) {
  assert.ok(this.admin && this.app && this.tenantId && this.actorUserId && this.organizationId && this.sourceEvidenceItemId && this.sourceVersionId
    && this.secondSourceEvidenceItemId && this.secondSourceVersionId);
  const retentionOfficerId = randomUUID();
  const expiredControlId = randomUUID();
  const heldControlId = randomUUID();
  const expiredKey = `synthetic/retention/${expiredControlId}`;
  const heldKey = `synthetic/retention/${heldControlId}`;
  const expiredBytes = Buffer.from('synthetic expired evidence object');
  const heldBytes = Buffer.from('synthetic held evidence object');
  this.retentionEvaluationResponses = [];
  this.syntheticObjectBytes = new Map([[expiredKey,expiredBytes],[heldKey,heldBytes]]);
  await this.admin.query(`INSERT INTO symphony.capacity_grants
    (id,user_id,organization_id,capacity_type,granted_by_user_id,active_from,source_ref)
    VALUES($1::uuid,$2::uuid,$3::uuid,'evidence_retention_officer',$2::uuid,clock_timestamp()-interval '1 minute','synthetic-retention-authority')`,
  [retentionOfficerId,this.actorUserId,this.organizationId]);
  await this.admin.query(`INSERT INTO symphony.evidence_object_registry
    (tenant_id,evidence_version_id,storage_provider,object_key,content_sha256,byte_length,registered_by)
    VALUES($1::uuid,$2::uuid,'synthetic-test-store',$3,$4,$5,$6::uuid),
          ($1::uuid,$7::uuid,'synthetic-test-store',$8,$9,$10,$6::uuid)`,
  [this.tenantId,this.sourceVersionId,expiredKey,createHash('sha256').update(expiredBytes).digest('hex'),expiredBytes.byteLength,
    this.actorUserId,this.secondSourceVersionId,heldKey,createHash('sha256').update(heldBytes).digest('hex'),heldBytes.byteLength]);
  const expiredControl = await this.app.inject({method:'POST',url:`/evidence/${this.sourceEvidenceItemId}/retention-controls`,
    headers:{origin:'http://v5-test.local'},payload:{policyRef:'synthetic-retention-policy',policyVersion:'test-v1',
      retentionUntil:new Date(Date.now()-86_400_000).toISOString(),disposition:'delete_object',legalHold:false,authorityRef:'synthetic-retention-authority'}});
  const heldControl = await this.app.inject({method:'POST',url:`/evidence/${this.secondSourceEvidenceItemId}/retention-controls`,
    headers:{origin:'http://v5-test.local'},payload:{policyRef:'synthetic-retention-policy',policyVersion:'test-v1',
      retentionUntil:new Date(Date.now()-86_400_000).toISOString(),disposition:'delete_object',legalHold:true,
      legalHoldRef:'synthetic-active-hold',authorityRef:'synthetic-retention-authority'}});
  assert.deepEqual([expiredControl.statusCode,heldControl.statusCode],[201,201]);
  this.retentionControlIds=[(expiredControl.json() as {controlId:string}).controlId,(heldControl.json() as {controlId:string}).controlId];
});

defineStep('the retention evaluator runs', async function (this: EvidenceWorld) {
  assert.ok(this.app && this.retentionControlIds);
  const denied = await this.app.inject({ method:'POST',url:`/evidence/retention-controls/${this.retentionControlIds[0]}/evaluations`,
    headers:{ origin:'http://v5-test.local','x-wp504-actor':'internal-verifier' } });
  assert.equal(denied.statusCode,403,'A user without current evidence_retention_officer capacity cannot apply a retention disposition.');
  for (const controlId of this.retentionControlIds) this.retentionEvaluationResponses!.push(await this.app.inject({
    method:'POST',url:`/evidence/retention-controls/${controlId}/evaluations`,headers:{origin:'http://v5-test.local'},
  }));
});

defineStep(/^the expired item follows its approved disposition and the held item is retained; both decisions are audited$/, async function (this: EvidenceWorld) {
  assert.ok(this.retentionEvaluationResponses && this.retentionControlIds && this.syntheticObjectBytes);
  assert.deepEqual(this.retentionEvaluationResponses.map((response)=>response.statusCode),[200,200]);
  const expired = this.retentionEvaluationResponses[0]!.json() as { outcome:string; dispositionResults:Array<{result:string}> };
  const held = this.retentionEvaluationResponses[1]!.json() as { outcome:string; legalHold:boolean; dispositionResults:unknown[] };
  assert.equal(expired.outcome,'disposition_pending');
  assert.deepEqual(expired.dispositionResults.map((result)=>result.result),['completed'], JSON.stringify(expired));
  assert.equal(held.outcome,'legal_hold');
  assert.equal(held.legalHold,true);
  assert.deepEqual(held.dispositionResults,[]);
  assert.equal(this.syntheticObjectBytes.size,1,'Only the expired object with an explicit delete_object policy is deleted.');
});

defineStep(/^assert no deletion occurs outside the approved retention policy\.$/, async function (this: EvidenceWorld) {
  assert.ok(this.admin && this.tenantId && this.retentionControlIds && this.sourceEvidenceItemId && this.secondSourceEvidenceItemId);
  const evaluations = await this.admin.query<{outcome:string}>(`SELECT outcome FROM symphony.evidence_retention_evaluations
    WHERE tenant_id=$1::uuid AND control_id=ANY($2::uuid[]) ORDER BY control_id`,[this.tenantId,this.retentionControlIds]);
  assert.deepEqual(evaluations.rows.map((row)=>row.outcome).sort(),['disposition_pending','legal_hold']);
  const dispositions = await this.admin.query<{evidence_item_id:string;result:string}>(`SELECT event.evidence_item_id,event.result
    FROM symphony.evidence_retention_disposition_events event WHERE event.tenant_id=$1::uuid`,[this.tenantId]);
  assert.deepEqual(dispositions.rows,[{evidence_item_id:this.sourceEvidenceItemId,result:'completed'}]);
});

defineStep(/^a person attempting to attest\/sign an evidence version$/, function (this: EvidenceWorld) {
  assert.ok(this.sourceEvidenceItemId && this.sourceVersionId && this.actorUserId && this.signerCapacityGrantId);
  this.attestationResponses = [];
});

defineStep(/^the person lacks the required identity, capacity or authority for that statement$/, async function (this: EvidenceWorld) {
  assert.ok(this.app && this.admin && this.sourceEvidenceItemId && this.sourceVersionId && this.actorUserId && this.organizationId && this.signerCapacityGrantId);
  const path = `/evidence/${this.sourceEvidenceItemId}/versions/${this.sourceVersionId}/attestations`;
  const payload = { signerCapacityGrantId: this.signerCapacityGrantId, statementKind: 'field_observation',
    statement: 'Synthetic field observation statement', authorityRef: 'synthetic-attester-authority',
    authorityProof: { source: 'synthetic-capacity-register', recordRef: 'synthetic-attester-authority' } };
  this.attestationResponses!.push(await this.app.inject({ method: 'POST', url: path,
    headers: { origin: 'http://v5-test.local', 'x-wp504-actor': 'unauthenticated' }, payload }));
  this.attestationResponses!.push(await this.app.inject({ method: 'POST', url: path,
    headers: { origin: 'http://v5-test.local' }, payload }));
  await this.admin.query(`INSERT INTO symphony.capacity_grants
    (id,user_id,organization_id,capacity_type,granted_by_user_id,active_from,source_ref)
    VALUES($1::uuid,$2::uuid,$3::uuid,'evidence_attester',$2::uuid,clock_timestamp()-interval '1 minute','synthetic-attester-authority')`,
  [this.signerCapacityGrantId,this.actorUserId,this.organizationId]);
  this.attestationResponses!.push(await this.app.inject({ method: 'POST', url: path,
    headers: { origin: 'http://v5-test.local' }, payload: { ...payload, authorityRef: 'wrong-authority-ref' } }));
  this.attestationResponses!.push(await this.app.inject({ method: 'POST', url: path,
    headers: { origin: 'http://v5-test.local' }, payload }));
});

defineStep('the attestation is rejected', function (this: EvidenceWorld) {
  assert.deepEqual(this.attestationResponses?.slice(0, 3).map((response) => response.statusCode), [401, 403, 403]);
});

defineStep(/^assert authorised signer can attest to the exact version and the proof\/authority is retained\.$/, function (this: EvidenceWorld) {
  const response = this.attestationResponses?.[3];
  assert.equal(response?.statusCode, 201);
  const result = response?.json() as Record<string, unknown>;
  assert.equal(result['evidenceVersionId'], this.sourceVersionId);
  assert.equal(result['signerUserId'], this.actorUserId);
  assert.equal(result['signerCapacityGrantId'], this.signerCapacityGrantId);
  assert.equal(result['authorityRef'], 'synthetic-attester-authority');
  assert.deepEqual(result['authorityProof'], { source: 'synthetic-capacity-register', recordRef: 'synthetic-attester-authority' });
  assert.equal(typeof result['attestationId'], 'string');
});

defineStep('an evidence object with a recorded digest and custody history', async function (this: EvidenceWorld) {
  assert.ok(this.app && this.admin && this.tenantId && this.sourceVersionId && this.sourceEvidenceItemId && this.actorUserId);
  const key = `synthetic/wp504/${this.sourceVersionId}`;
  const original = Buffer.from('synthetic evidence bytes for AT-037');
  this.syntheticObjectBytes = new Map([[key, original]]);
  await this.admin.query(`INSERT INTO symphony.evidence_object_registry
    (tenant_id,evidence_version_id,storage_provider,object_key,content_sha256,byte_length,registered_by)
    VALUES($1::uuid,$2::uuid,'synthetic-test-store',$3,$4,$5,$6::uuid)`,
  [this.tenantId,this.sourceVersionId,key,createHash('sha256').update(original).digest('hex'),original.byteLength,this.actorUserId]);
  const initial = await this.app.inject({ method: 'POST', url: `/evidence/${this.sourceEvidenceItemId}/versions/${this.sourceVersionId}/integrity-checks`,
    headers: { origin: 'http://v5-test.local' } });
  assert.equal(initial.statusCode, 200);
  assert.equal((initial.json() as { result: string }).result, 'passed');
});

defineStep('the stored object is altered', async function (this: EvidenceWorld) {
  assert.ok(this.syntheticObjectBytes && this.app && this.sourceVersionId && this.sourceEvidenceItemId);
  const key = `synthetic/wp504/${this.sourceVersionId}`;
  this.syntheticObjectBytes.set(key, Buffer.from('tampered synthetic evidence bytes'));
  this.integrityMismatch = await this.app.inject({ method: 'POST', url: `/evidence/${this.sourceEvidenceItemId}/versions/${this.sourceVersionId}/integrity-checks`,
    headers: { origin: 'http://v5-test.local' } });
});

defineStep(/^integrity verification fails and records the failed check without rewriting prior custody events$/, async function (this: EvidenceWorld) {
  assert.equal(this.integrityMismatch?.statusCode, 200);
  const result = this.integrityMismatch?.json() as { result: string; expectedSha256: string; observedSha256: string };
  assert.equal(result.result, 'failed');
  assert.notEqual(result.expectedSha256, result.observedSha256);
  assert.ok(this.admin && this.tenantId && this.sourceVersionId);
  const history = await this.admin.query<{ result: string }>(`SELECT result FROM symphony.evidence_custody_events
    WHERE tenant_id=$1::uuid AND evidence_version_id=$2::uuid ORDER BY recorded_at`, [this.tenantId,this.sourceVersionId]);
  assert.deepEqual(history.rows.map((row) => row.result), ['passed','failed']);
});

defineStep(/^assert custody history cannot be updated\/deleted by ordinary application roles\.$/, async function (this: EvidenceWorld) {
  assert.ok(this.appPool && this.tenantId && this.sourceVersionId);
  await assert.rejects(this.appPool.query(`UPDATE symphony.evidence_custody_events SET result='failed'
    WHERE tenant_id=$1::uuid AND evidence_version_id=$2::uuid`, [this.tenantId,this.sourceVersionId]));
  await assert.rejects(this.appPool.query(`DELETE FROM symphony.evidence_custody_events
    WHERE tenant_id=$1::uuid AND evidence_version_id=$2::uuid`, [this.tenantId,this.sourceVersionId]));
});

defineStep('an authorised evidence export request', function (this: EvidenceWorld) {
  assert.ok(this.sourceVersionId && this.secondSourceVersionId, 'AT-020 requires two tenant-owned evidence versions.');
});

defineStep('the export is generated', async function (this: EvidenceWorld) {
  assert.ok(this.app && this.sourceVersionId && this.secondSourceVersionId);
  this.exportResponse = await this.app.inject({ method: 'POST', url: '/evidence/exports',
    headers: { origin: 'http://v5-test.local' }, payload: {
      versionIds: [this.sourceVersionId, this.secondSourceVersionId], recipient: 'synthetic-review-recipient-020',
    } });
});

defineStep(/^it includes the selected evidence, provenance, integrity digests, versions, scope, recipient and generation metadata$/, async function (this: EvidenceWorld) {
  assert.equal(this.exportResponse?.statusCode, 200);
  const body = this.exportResponse?.json() as Record<string, unknown>;
  assert.equal(body['schemaVersion'], 'symphony-evidence-export-v1');
  assert.equal(typeof body['exportId'], 'string');
  assert.equal(body['recipient'], 'synthetic-review-recipient-020');
  assert.equal(typeof body['generatedAt'], 'string');
  const selection = body['selection'] as { requestedVersionIds: string[]; recordCount: number };
  assert.deepEqual(selection.requestedVersionIds, [this.sourceVersionId, this.secondSourceVersionId].sort());
  assert.equal(selection.recordCount, 2);
  const records = body['records'] as Array<{ evidenceVersionId: string; payload: unknown; payloadSha256: string }>;
  assert.deepEqual(records.map((record) => record.evidenceVersionId).sort(), [this.sourceVersionId, this.secondSourceVersionId].sort());
  for (const record of records) assert.equal(record.payloadSha256, createHash('sha256').update(JSON.stringify(record.payload)).digest('hex'));
  assert.ok(Array.isArray(body['provenance']));
  const foreign = await this.app!.inject({ method: 'POST', url: '/evidence/exports', headers: { origin: 'http://v5-test.local' },
    payload: { versionIds: [this.foreignSourceVersionId], recipient: 'synthetic-review-recipient-020' } });
  assert.equal(foreign.statusCode, 404, 'Cross-tenant version selection is denied without a partial package.');
});

defineStep(/^recompute digests and reconcile included record counts\.$/, function (this: EvidenceWorld) {
  const body = this.exportResponse?.json() as Record<string, unknown>;
  const integrity = body['integrity'] as { algorithm: string; manifestSha256: string; digestKind: string };
  const unsigned = { ...body };
  delete unsigned['integrity'];
  assert.equal(integrity.algorithm, 'SHA-256');
  assert.equal(integrity.digestKind, 'serialized_payload_and_manifest_integrity');
  assert.equal(integrity.manifestSha256, createHash('sha256').update(JSON.stringify(unsigned)).digest('hex'));
  assert.equal((body['records'] as unknown[]).length, (body['selection'] as { recordCount: number }).recordCount);
});

defineStep('an authorised verifier requests an evidence package', async function (this: EvidenceWorld) {
  assert.ok(this.admin && this.app && this.tenantId && this.actorUserId && this.sourceVersionId);
  const bytes = Buffer.from('portable synthetic evidence object for AT-040');
  const key = `synthetic/at040/${this.sourceVersionId}`;
  this.syntheticObjectBytes = new Map([[key, bytes]]);
  const registry = await this.admin.query<{ id: string }>(`INSERT INTO symphony.evidence_object_registry
    (tenant_id,evidence_version_id,storage_provider,object_key,content_sha256,byte_length,registered_by)
    VALUES($1::uuid,$2::uuid,'synthetic-test-store',$3,$4,$5,$6::uuid) RETURNING id`,
  [this.tenantId,this.sourceVersionId,key,createHash('sha256').update(bytes).digest('hex'),bytes.byteLength,this.actorUserId]);
  const check = await this.admin.query<{ id: string }>(`INSERT INTO symphony.evidence_integrity_checks
    (tenant_id,evidence_version_id,object_registry_id,checked_by,result,expected_sha256,observed_sha256,expected_byte_length,observed_byte_length)
    VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,'passed',$5,$5,$6,$6) RETURNING id`,
  [this.tenantId,this.sourceVersionId,registry.rows[0]!.id,this.actorUserId,createHash('sha256').update(bytes).digest('hex'),bytes.byteLength]);
  await this.admin.query(`INSERT INTO symphony.evidence_custody_events
    (tenant_id,evidence_version_id,integrity_check_id,event_kind,result,actor_user_id)
    VALUES($1::uuid,$2::uuid,$3::uuid,'integrity_checked','passed',$4::uuid)`,
  [this.tenantId,this.sourceVersionId,check.rows[0]!.id,this.actorUserId]);
});

defineStep('it is exported', async function (this: EvidenceWorld) {
  assert.ok(this.app && this.sourceVersionId);
  this.exportResponse = await this.app.inject({method:'POST',url:'/evidence/exports',headers:{origin:'http://v5-test.local'},
    payload:{versionIds:[this.sourceVersionId],recipient:'synthetic-independent-verifier-at040'}});
  assert.equal(this.exportResponse.statusCode,200,this.exportResponse.body);
});

defineStep('the package contains the selected evidence versions, provenance, custody, integrity metadata, scope and limitations', function (this: EvidenceWorld) {
  assert.ok(this.exportResponse && this.sourceVersionId);
  const bundle=this.exportResponse.json() as Record<string,unknown>;
  assert.equal((bundle['records'] as Array<{evidenceVersionId:string}>)[0]?.evidenceVersionId,this.sourceVersionId);
  assert.ok(Array.isArray(bundle['provenance']));
  assert.equal((bundle['custody'] as unknown[]).length,1);
  assert.equal((bundle['integrityChecks'] as unknown[]).length,1);
  assert.equal((bundle['storageObjects'] as unknown[]).length,1);
  assert.ok((bundle['scope'] as {limitations:string[]}).limitations.length>0);
});

defineStep(/^import\/verify outside the source application and reconcile the manifest\.$/, function (this: EvidenceWorld) {
  assert.ok(this.exportResponse);
  const bundle=this.exportResponse.json() as Record<string,unknown>;
  assert.deepEqual(verifyPortableEvidencePackage(bundle),{valid:true,errors:[]});
  const tampered=structuredClone(bundle) as {storageObjects:Array<{contentBase64:string}>};
  tampered.storageObjects[0]!.contentBase64=Buffer.from('tampered external bytes').toString('base64');
  assert.equal(verifyPortableEvidencePackage(tampered).valid,false,'Independent verification must detect tampered object bytes.');
});

defineStep(/^a project has verifier validation history for an activity, with no assurance profile initially$/, async function (this: EvidenceWorld) {
  assert.ok(this.app && this.assuranceProjectId);
  this.assuranceProfileResponses = [];
  this.assuranceEngagementResponses = [];
  this.assuranceEngagementResponses.push(await this.app.inject({
    method: 'POST', url: `/projects/${this.assuranceProjectId}/verifier-engagements`,
    headers: { origin: 'http://v5-test.local' },
    payload: {
      activityRef: 'synthetic-activity-024', engagementType: 'validation', verifierBodyRef: 'synthetic-vvb-024',
      teamRoles: [{ personRef: 'synthetic-assessor-024', roleCode: 'team_lead' }],
      registrationAccreditation: { status: 'recorded', scope: ['synthetic-enterprise'] },
      competenceScope: ['synthetic-enterprise'], conflictDeclaration: { declared: false },
      independentReview: { reviewerRef: 'synthetic-reviewer-024', separateFromTeam: true },
    },
  }));
  assert.equal(this.assuranceEngagementResponses[0]?.statusCode, 201,
    'Validation history is recorded even without a project restriction profile.');
});

defineStep(/^a verification assignment is evaluated for the same project activity and verifier body$/, async function (this: EvidenceWorld) {
  assert.ok(this.app && this.assuranceProjectId);
  const evaluate = async (payload: Record<string, unknown>) => this.app!.inject({
    method: 'POST', url: `/projects/${this.assuranceProjectId}/verifier-engagements`,
    headers: { origin: 'http://v5-test.local' },
    payload: {
      activityRef: 'synthetic-activity-024', engagementType: 'verification', verifierBodyRef: 'synthetic-vvb-024',
      teamRoles: [{ personRef: 'synthetic-assessor-024', roleCode: 'verifier' }],
      registrationAccreditation: { status: 'recorded', scope: ['synthetic-enterprise'] },
      competenceScope: ['synthetic-enterprise'], conflictDeclaration: { declared: false },
      independentReview: { reviewerRef: 'synthetic-reviewer-024', separateFromTeam: true },
      ...payload,
    },
  });
  const responses = this.assuranceEngagementResponses ?? (this.assuranceEngagementResponses = []);
  responses.push(await evaluate({})); // No profile: record history without blocking reuse.
  responses.push(await this.app.inject({ method: 'POST', url: `/projects/${this.assuranceProjectId}/assurance-profiles`,
    headers: { origin: 'http://v5-test.local' }, payload: {
      jurisdiction: 'US', jurisdictionBasisRef: 'synthetic-jurisdiction-classification-024',
      activityType: 'small_scale_enterprise', activityBasisRef: 'synthetic-activity-classification-024',
      projectCategory: 'small_ticket_enterprise', instrumentType: 'cooperative_finance', assuranceFrameworks: [],
      sameVerifierReuseMode: 'record_only', configuredRuleRef: 'SYNTHETIC-REUSE-POLICY', configuredRuleVersion: '1.0',
    } }));
  this.assuranceProfileResponses!.push(responses.pop()!);
  responses.push(await evaluate({}));
  responses.push(await this.app.inject({ method: 'POST', url: `/projects/${this.assuranceProjectId}/assurance-profiles`,
    headers: { origin: 'http://v5-test.local' }, payload: {
      jurisdiction: 'US', jurisdictionBasisRef: 'synthetic-jurisdiction-classification-024',
      activityType: 'small_scale_enterprise', activityBasisRef: 'synthetic-activity-classification-024',
      projectCategory: 'small_ticket_enterprise', instrumentType: 'cooperative_finance', assuranceFrameworks: [],
      sameVerifierReuseMode: 'warn', configuredRuleRef: 'SYNTHETIC-REUSE-POLICY', configuredRuleVersion: '1.1',
    } }));
  this.assuranceProfileResponses!.push(responses.pop()!);
  responses.push(await evaluate({}));
  responses.push(await this.app.inject({ method: 'POST', url: `/projects/${this.assuranceProjectId}/assurance-profiles`,
    headers: { origin: 'http://v5-test.local' }, payload: {
      jurisdiction: 'US', jurisdictionBasisRef: 'synthetic-jurisdiction-classification-024',
      activityType: 'small_scale_enterprise', activityBasisRef: 'synthetic-activity-classification-024',
      projectCategory: 'small_ticket_enterprise', instrumentType: 'cooperative_finance', assuranceFrameworks: [],
      sameVerifierReuseMode: 'block', configuredRuleRef: 'SYNTHETIC-REUSE-POLICY', configuredRuleVersion: '1.2',
    } }));
  this.assuranceProfileResponses!.push(responses.pop()!);
  responses.push(await evaluate({}));
  responses.push(await this.app.inject({ method: 'POST', url: `/projects/${this.assuranceProjectId}/assurance-profiles`,
    headers: { origin: 'http://v5-test.local' }, payload: {
      jurisdiction: 'ZM', jurisdictionBasisRef: 'synthetic-zambia-jurisdiction-024',
      activityType: 'carbon_credit_generation', activityBasisRef: 'synthetic-carbon-credit-classification-024',
      projectCategory: 'carbon_credit_project', instrumentType: 'carbon_credits', assuranceFrameworks: ['ZAMBIA-CARBON-MARKET'],
      sameVerifierReuseMode: 'record_only', configuredRuleRef: 'ZM-SI-5-2026-REG-26', configuredRuleVersion: '2026-01-09',
    } }));
  this.assuranceProfileResponses!.push(responses.pop()!);
  responses.push(await evaluate({}));
});

defineStep(/^no profile, record_only, warn, block and applicable mandatory-rule outcomes are returned and retained with the profile version and rule rationale\.$/, async function (this: EvidenceWorld) {
  assert.ok(this.app && this.assuranceProjectId && this.assuranceProfileResponses && this.assuranceEngagementResponses);
  assert.deepEqual(this.assuranceProfileResponses.map((response) => response.statusCode), [201,201,201,201]);
  const results = this.assuranceEngagementResponses.slice(1).map((response) => response.json() as Record<string, unknown>);
  assert.deepEqual(results.map((result) => result['decision']), ['record_only','record_only','warn','block','block']);
  assert.deepEqual(results.map((result) => result['accepted']), [true,true,true,false,false]);
  assert.equal(results[3]?.['mandatory'], false, 'A configured block is non-mandatory policy.');
  assert.equal(results[4]?.['mandatory'], true, 'Applicable Zambia regulation overrides record_only.');
  assert.equal(results[4]?.['ruleRef'], 'ZM-SI-5-2026-REG-26');
  assert.equal(typeof results[4]?.['profileVersion'], 'number');
  const current = await this.app.inject({ method: 'GET', url: `/projects/${this.assuranceProjectId}/assurance-profiles/current`,
    headers: { origin: 'http://v5-test.local' } });
  assert.equal(current.statusCode, 200);
  const currentBody = current.json() as { profile?: { version: number; jurisdiction: string; effectiveSameVerifierReuse: { mode: string; mandatory: boolean } } };
  assert.equal(currentBody.profile?.version, 4);
  assert.equal(currentBody.profile?.jurisdiction, 'ZM');
  assert.deepEqual(currentBody.profile?.effectiveSameVerifierReuse, {
    mode: 'block', mandatory: true,
    ruleRef: 'ZM-SI-5-2026-REG-26',
    rationale: 'Zambia SI No. 5 of 2026 regulation 26 bars a verifier involved in validation from verification of the same carbon credit generation activity.',
  });
  const history = await this.app.inject({ method: 'GET', url: `/projects/${this.assuranceProjectId}/verifier-engagements`,
    headers: { origin: 'http://v5-test.local' } });
  assert.equal(history.statusCode, 200);
  const historyBody = history.json() as { engagements: unknown[]; policyEvaluations: unknown[] };
  assert.equal(historyBody.engagements.length, 4, 'Blocked attempts are evaluated but not recorded as engagements.');
  assert.equal(historyBody.policyEvaluations.length, 6, 'Validation plus allow, warn and block decisions remain recorded.');
});

defineStep('an accepted evidence version that requires correction or is disputed', function (this: EvidenceWorld) {
  assert.ok(this.sourceEvidenceItemId && this.sourceVersionId && this.correctedVersionId && this.findingId,
    'AT-018 requires a source version and an existing exact-version finding.');
});

defineStep(/^a correction\/dispute is recorded$/, async function (this: EvidenceWorld) {
  assert.ok(this.app && this.sourceEvidenceItemId && this.sourceVersionId && this.correctedVersionId && this.actorUserId);
  this.correctionResponse = await this.app.inject({ method: 'POST', url: `/evidence/${this.sourceEvidenceItemId}/corrections`, headers: { origin: 'http://v5-test.local' },
    payload: { priorVersionId: this.sourceVersionId, newVersionId: this.correctedVersionId, reason: 'Synthetic correction after source review',
      payload: { statement: 'corrected source assertion' } } });
  this.disputeResponse = await this.app.inject({ method: 'POST', url: `/evidence/${this.sourceEvidenceItemId}/disputes`, headers: { origin: 'http://v5-test.local' },
    payload: { evidenceVersionId: this.sourceVersionId, reason: 'Synthetic unresolved challenge to the original source' } });
});

defineStep(/^the original version remains immutable and a linked new version\/state records actor, reason and time$/, async function (this: EvidenceWorld) {
  assert.equal(this.correctionResponse?.statusCode, 201, 'AT-018: correction must append a new version.');
  assert.equal(this.disputeResponse?.statusCode, 201, 'AT-018: dispute must be recorded separately.');
  const correction = this.correctionResponse?.json() as Record<string, unknown>;
  const dispute = this.disputeResponse?.json() as Record<string, unknown>;
  assert.equal(correction['priorVersionId'], this.sourceVersionId);
  assert.equal(correction['newVersionId'], this.correctedVersionId);
  assert.equal(correction['relationship'], 'corrects');
  assert.equal(correction['actorUserId'], this.actorUserId);
  assert.equal(typeof correction['versionNumber'], 'number');
  assert.equal(dispute['evidenceVersionId'], this.sourceVersionId);
  assert.equal(dispute['status'], 'open');
  assert.equal(dispute['actorUserId'], this.actorUserId);
  assert.equal(typeof dispute['raisedAt'], 'string');
});

defineStep(/^assert historical findings continue to point to the exact evidence version reviewed\.$/, async function (this: EvidenceWorld) {
  assert.ok(this.admin && this.sourceEvidenceItemId && this.sourceVersionId && this.correctedVersionId && this.findingId);
  const result = await this.admin.query(`SELECT finding.evidence_version_id, original.id AS original_id, corrected.id AS corrected_id,
      original.payload AS original_payload, relation.relationship_type, dispute.status AS dispute_status
    FROM symphony.verification_findings finding
    JOIN symphony.evidence_versions original ON original.id=finding.evidence_version_id
    JOIN symphony.evidence_versions corrected ON corrected.id=$2::uuid
    JOIN symphony.evidence_relationships relation ON relation.source_version_id=corrected.id AND relation.target_version_id=original.id
    JOIN symphony.evidence_disputes dispute ON dispute.evidence_version_id=original.id
    WHERE finding.id=$1::uuid`, [this.findingId, this.correctedVersionId]);
  assert.equal(result.rowCount, 1, 'AT-018: prior finding, correction link and open dispute must coexist.');
  assert.equal(result.rows[0].evidence_version_id, this.sourceVersionId);
  assert.equal(result.rows[0].original_id, this.sourceVersionId);
  assert.equal(result.rows[0].corrected_id, this.correctedVersionId);
  assert.equal(result.rows[0].relationship_type, 'corrects');
  assert.equal(result.rows[0].dispute_status, 'open', 'AT-018: correction must not resolve the dispute.');
  assert.deepEqual(result.rows[0].original_payload, { kind: 'source' }, 'AT-018: original immutable version payload must be preserved.');
});

defineStep('the discrepancy is reviewed by an authorised cooperative field verifier', async function (this: EvidenceWorld) {
  assert.ok(this.app && this.sourceEvidenceItemId && this.sourceVersionId && this.verifierVersionId && this.internalVerifierUserId);
  const opened = await this.app.inject({ method: 'POST', url: `/evidence/${this.sourceEvidenceItemId}/discrepancies`,
    headers: { origin: 'http://v5-test.local', 'x-wp504-actor': 'internal-verifier' },
    payload: { memberVersionId: this.sourceVersionId, verifierVersionId: this.verifierVersionId,
      verifierKind: 'cooperative_internal', scope: 'synthetic farm visit: livestock count',
      summary: 'Member-reported count differs from the field observation.' } });
  assert.equal(opened.statusCode, 201, 'AT-018: active cooperative internal-verifier capacity can flag a discrepancy.');
  const discrepancy = opened.json() as { discrepancyId: string };
  const memberInvestigation = await this.app.inject({ method: 'POST',
    url: `/evidence/${this.sourceEvidenceItemId}/discrepancies/${discrepancy.discrepancyId}/events`,
    headers: { origin: 'http://v5-test.local' },
    payload: { actorKind: 'member', status: 'investigating', rationale: 'Member response retained for review.' } });
  assert.equal(memberInvestigation.statusCode, 201, memberInvestigation.body);
  const memberResolutionAttempt = await this.app.inject({ method: 'POST',
    url: `/evidence/${this.sourceEvidenceItemId}/discrepancies/${discrepancy.discrepancyId}/events`,
    headers: { origin: 'http://v5-test.local' },
    payload: { actorKind: 'member', status: 'resolved', outcome: 'member_supported',
      rationale: 'Member cannot resolve their own discrepancy.', resolutionAuthorityRef: 'synthetic-none', evidenceVersionIds: [this.sourceVersionId] } });
  assert.equal(memberResolutionAttempt.statusCode, 422, 'A member can respond but cannot resolve their own discrepancy.');
  const internalAttemptToClaimIndependent = await this.app.inject({ method: 'POST',
    url: `/evidence/${this.sourceEvidenceItemId}/discrepancies/${discrepancy.discrepancyId}/events`,
    headers: { origin: 'http://v5-test.local', 'x-wp504-actor': 'internal-verifier' },
    payload: { actorKind: 'institution_independent', status: 'resolved', outcome: 'verifier_supported',
      rationale: 'An internal verifier cannot claim an independent seat without its mandate.',
      resolutionAuthorityRef: 'synthetic-none', evidenceVersionIds: [this.verifierVersionId] } });
  assert.equal(internalAttemptToClaimIndependent.statusCode, 400,
    'Cooperative internal capacity cannot be relabeled as an institutional independent-verifier engagement.');
  const resolution = await this.app.inject({ method: 'POST',
    url: `/evidence/${this.sourceEvidenceItemId}/discrepancies/${discrepancy.discrepancyId}/events`,
    headers: { origin: 'http://v5-test.local', 'x-wp504-actor': 'internal-verifier' },
    payload: { actorKind: 'cooperative_internal', status: 'partially_resolved', outcome: 'partially_supported',
      rationale: 'The field count is supported for the visited pen; the unvisited herd remains unverified.',
      resolutionAuthorityRef: 'synthetic-cooperative-review-01', evidenceVersionIds: [this.sourceVersionId, this.verifierVersionId] } });
  assert.equal(resolution.statusCode, 201, 'An authorised cooperative verifier can record a partial internal resolution.');
  const readback = await this.app.inject({ method: 'GET',
    url: `/evidence/${this.sourceEvidenceItemId}/discrepancies/${discrepancy.discrepancyId}`, headers: { origin: 'http://v5-test.local' } });
  assert.equal(readback.statusCode, 200);
  const body = readback.json() as { member_version_id: string; verifier_version_id: string; verifier_kind: string;
    events: Array<{ status: string; outcome: string | null; actor_kind: string; evidence_version_ids: string[] }> };
  assert.equal(body.member_version_id, this.sourceVersionId);
  assert.equal(body.verifier_version_id, this.verifierVersionId);
  assert.equal(body.verifier_kind, 'cooperative_internal');
  assert.deepEqual(body.events.map((event) => event.status), ['open', 'investigating', 'partially_resolved']);
  assert.equal(body.events[2]?.actor_kind, 'cooperative_internal');
  assert.equal(body.events[2]?.outcome, 'partially_supported');
  assert.deepEqual(body.events[2]?.evidence_version_ids.sort(), [this.sourceVersionId, this.verifierVersionId].sort());

  const institutionalIndependent = await this.app.inject({ method: 'POST', url: `/evidence/${this.sourceEvidenceItemId}/discrepancies`,
    headers: { origin: 'http://v5-test.local', 'x-wp504-actor': 'institution-independent' },
    payload: { memberVersionId: this.sourceVersionId, verifierVersionId: this.institutionIndependentVersionId,
      verifierKind: 'institution_independent', verifierMandateId: this.institutionMandateId,
      scope: 'synthetic farm visit: livestock count', summary: 'In-house independent seat with engagement mandate.' } });
  assert.equal(institutionalIndependent.statusCode, 201, 'An institutional employee may act through a separately mandated independent-verifier seat.');
  const externalVvb = await this.app.inject({ method: 'POST', url: `/evidence/${this.sourceEvidenceItemId}/discrepancies`,
    headers: { origin: 'http://v5-test.local', 'x-wp504-actor': 'vvb-external' },
    payload: { memberVersionId: this.sourceVersionId, verifierVersionId: this.vvbVersionId,
      verifierKind: 'vvb_external', verifierMandateId: this.vvbMandateId,
      scope: 'synthetic farm visit: livestock count', summary: 'External VVB seat with engagement mandate.' } });
  assert.equal(externalVvb.statusCode, 201, 'An external VVB seat is separately attributed and mandate checked.');
  const institutionCase = institutionalIndependent.json() as { verifierKind: string; verifierMandateId: string };
  const vvbCase = externalVvb.json() as { verifierKind: string; verifierMandateId: string };
  assert.equal(institutionCase.verifierKind, 'institution_independent');
  assert.equal(institutionCase.verifierMandateId, this.institutionMandateId);
  assert.equal(vvbCase.verifierKind, 'vvb_external');
  assert.equal(vvbCase.verifierMandateId, this.vvbMandateId);
});

defineStep(/^an original evidence object and a derived report\/transcript$/, function (this: EvidenceWorld) {
  assert.ok(this.tenantId && this.actorUserId && this.evidenceId && this.sourceEvidenceItemId && this.sourceVersionId && this.derivedVersionId,
    'AT-017 synthetic PostgreSQL tenant and evidence identifiers must be prepared.');
});

defineStep('the derivation is recorded', async function (this: EvidenceWorld) {
  assert.ok(this.app && this.evidenceId && this.sourceVersionId && this.derivedVersionId);
  this.derivationResponse = await this.app.inject({
    method: 'POST',
    url: `/evidence/${this.evidenceId}/derivations`,
    headers: { origin: 'http://v5-test.local' },
    payload: {
      sourceVersionId: this.sourceVersionId,
      outputVersionId: this.derivedVersionId,
      activity: 'synthetic-report-generation',
      responsibleActorId: this.actorUserId,
      tool: 'synthetic-deriver',
      toolVersion: '1.0.0',
      occurredAt: '2026-12-01T12:00:00.000Z',
    },
  });
});

defineStep(/^the derivation API returns a response$/, function (this: EvidenceWorld) {
  assert.ok(this.derivationResponse, 'AT-017: authenticated derivation request must reach the API and receive an HTTP response.');
});

defineStep(/^assert provenance identifies source entity, processing activity, responsible agent, tool\/version and output, and can be exported and reconstructed\.$/, async function (this: EvidenceWorld) {
  assert.equal(this.derivationResponse?.statusCode, 201,
    'AT-017: evidence provenance API behavior assertion failed');
  const body = this.derivationResponse?.json() as { derivation?: Record<string, unknown> };
  const derivation = body.derivation;
  assert.ok(derivation, 'AT-017: derivation response must include the persisted provenance record.');
  assert.equal(derivation['sourceVersionId'], this.sourceVersionId);
  assert.equal(derivation['outputVersionId'], this.derivedVersionId);
  assert.equal(derivation['activity'], 'synthetic-report-generation');
  assert.equal(derivation['responsibleActorId'], this.actorUserId);
  assert.equal(derivation['tool'], 'synthetic-deriver');
  assert.equal(derivation['toolVersion'], '1.0.0');
  assert.equal(derivation['occurredAt'], '2026-12-01T12:00:00.000Z');
  assert.ok(this.app && this.evidenceId);
  this.provenanceResponse = await this.app.inject({
    method: 'GET',
    url: `/evidence/${this.evidenceId}/provenance`,
    headers: { origin: 'http://v5-test.local' },
  });
  assert.equal(this.provenanceResponse.statusCode, 200, 'AT-017: provenance graph must be independently readable/exportable.');
  const exported = this.provenanceResponse.json() as { derivations?: Array<Record<string, unknown>> };
  const record = exported.derivations?.find((item) => item['sourceVersionId'] === this.sourceVersionId
    && item['outputVersionId'] === this.derivedVersionId);
  assert.ok(record, 'AT-017: exported graph must reconstruct the exact source-to-output derivation.');
  assert.equal(record['responsibleActorId'], this.actorUserId);
  assert.equal(record['toolVersion'], '1.0.0');
});

defineStep('cross-tenant source references and incomplete provenance are rejected without partial writes.', async function (this: EvidenceWorld) {
  assert.ok(this.app && this.appPool && this.evidenceId && this.sourceVersionId && this.foreignSourceVersionId && this.actorUserId);
  const baseline = await this.admin!.query<{ versions: number; derivations: number }>(
    `SELECT (SELECT count(*)::int FROM symphony.evidence_versions WHERE evidence_item_id=$1::uuid) AS versions,
            (SELECT count(*)::int FROM symphony.evidence_derivations WHERE output_evidence_item_id=$1::uuid) AS derivations`,
    [this.evidenceId]);
  const crossTenantOutputVersionId = randomUUID();
  const crossTenant = await this.app.inject({
    method: 'POST', url: `/evidence/${this.evidenceId}/derivations`, headers: { origin: 'http://v5-test.local' },
    payload: { sourceVersionId: this.foreignSourceVersionId, outputVersionId: crossTenantOutputVersionId,
      activity: 'synthetic-cross-tenant-attempt', responsibleActorId: this.actorUserId,
      tool: 'synthetic-deriver', toolVersion: '1.0.0', occurredAt: '2026-12-01T12:00:00.000Z' },
  });
  assert.equal(crossTenant.statusCode, 404);
  const incomplete = await this.app.inject({
    method: 'POST', url: `/evidence/${this.evidenceId}/derivations`, headers: { origin: 'http://v5-test.local' },
    payload: { sourceVersionId: this.sourceVersionId, outputVersionId: randomUUID(),
      responsibleActorId: this.actorUserId, tool: 'synthetic-deriver', toolVersion: '1.0.0', occurredAt: '2026-12-01T12:00:00.000Z' },
  });
  assert.equal(incomplete.statusCode, 400);
  const after = await this.admin!.query<{ versions: number; derivations: number }>(
    `SELECT (SELECT count(*)::int FROM symphony.evidence_versions WHERE evidence_item_id=$1::uuid) AS versions,
            (SELECT count(*)::int FROM symphony.evidence_derivations WHERE output_evidence_item_id=$1::uuid) AS derivations`,
    [this.evidenceId]);
  assert.deepEqual(after.rows[0], baseline.rows[0], 'Denied and invalid requests must not leave partial versions or derivation records.');
});

defineStep('an evidence item derived from multiple source records', function (this: EvidenceWorld) {
  assert.ok(this.evidenceId && this.sourceVersionId && this.secondSourceVersionId && this.derivedVersionId,
    'AT-036 requires two same-tenant source versions and one derived output fixture.');
});

defineStep('its provenance is inspected', async function (this: EvidenceWorld) {
  assert.ok(this.app && this.evidenceId && this.sourceVersionId && this.secondSourceVersionId && this.derivedVersionId && this.actorUserId);
  this.derivationResponse = await this.app.inject({
    method: 'POST', url: `/evidence/${this.evidenceId}/derivations`, headers: { origin: 'http://v5-test.local' },
    payload: { sourceVersionIds: [this.sourceVersionId, this.secondSourceVersionId], outputVersionId: this.derivedVersionId,
      activity: 'synthetic-multi-source-report', responsibleActorId: this.actorUserId,
      tool: 'synthetic-deriver', toolVersion: '2.1.0', occurredAt: '2026-12-02T12:30:00.000Z' },
  });
});

defineStep(/^every source, derivation activity, actor, tool\/version and timestamp is identifiable$/, async function (this: EvidenceWorld) {
  assert.equal(this.derivationResponse?.statusCode, 201, 'AT-036: multi-source derivation must be accepted.');
  const created = this.derivationResponse?.json() as { derivations?: Array<Record<string, unknown>> };
  assert.deepEqual(created.derivations?.map((item) => item['sourceVersionId']).sort(), [this.sourceVersionId, this.secondSourceVersionId].sort());
  for (const record of created.derivations ?? []) {
    assert.equal(record['outputVersionId'], this.derivedVersionId);
    assert.equal(record['activity'], 'synthetic-multi-source-report');
    assert.equal(record['responsibleActorId'], this.actorUserId);
    assert.equal(record['tool'], 'synthetic-deriver');
    assert.equal(record['toolVersion'], '2.1.0');
    assert.equal(record['occurredAt'], '2026-12-02T12:30:00.000Z');
    assert.equal(typeof record['recordedAt'], 'string');
  }
  assert.ok(this.app && this.evidenceId);
  this.provenanceResponse = await this.app.inject({ method: 'GET', url: `/evidence/${this.evidenceId}/provenance`, headers: { origin: 'http://v5-test.local' } });
  assert.equal(this.provenanceResponse.statusCode, 200);
  const exported = this.provenanceResponse.json() as { derivations?: Array<Record<string, unknown>> };
  const sources = exported.derivations?.filter((item) => item['outputVersionId'] === this.derivedVersionId).map((item) => item['sourceVersionId']).sort();
  assert.deepEqual(sources, [this.sourceVersionId, this.secondSourceVersionId].sort(), 'AT-036: provenance readback must retain every source link.');
});

defineStep(/^assert missing provenance prevents final acceptance where required\.$/, async function (this: EvidenceWorld) {
  assert.ok(this.app && this.evidenceId && this.actorUserId);
  const response = await this.app.inject({ method: 'POST', url: `/evidence/${this.evidenceId}/derivations`, headers: { origin: 'http://v5-test.local' },
    payload: { outputVersionId: randomUUID(), activity: 'synthetic-incomplete', responsibleActorId: this.actorUserId,
      tool: 'synthetic-deriver', toolVersion: '2.1.0', occurredAt: '2026-12-02T12:30:00.000Z' } });
  assert.equal(response.statusCode, 400, 'AT-036: incomplete provenance must be rejected before creating output.');
});
