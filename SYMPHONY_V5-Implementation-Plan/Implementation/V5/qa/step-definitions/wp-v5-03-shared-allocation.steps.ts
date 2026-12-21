import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { After, Before, defineStep, setWorldConstructor, World } from '@cucumber/cucumber';
import pg from 'pg';
import { buildApiServer } from '../../../../../apps/api/src/server.js';
import type { ApiRuntimeConfig } from '../../../../../apps/api/src/runtime-config.js';
import { PostgresSharedAllocationRepository } from '../../../../../apps/api/src/shared-allocation-repository.js';
import { createSharedAllocationRoutes } from '../../../../../apps/api/src/routes/shared-allocations.js';

interface SharedAllocationWorld extends World {
  app?: ReturnType<typeof buildApiServer>;
  admin?: pg.Pool;
  appPool?: pg.Pool;
  tenantId?: string;
  organizationId?: string;
  actorUserId?: string;
  actorPersonId?: string;
  projectIds?: readonly string[];
  sourceEventId?: string;
  resourceId?: string;
  allocationId?: string;
  createResponse?: { statusCode: number; body: string; json(): unknown };
  duplicateResponse?: { statusCode: number; body: string; json(): unknown };
  adjustmentResponse?: { statusCode: number; body: string; json(): unknown };
  history?: readonly { version: number; project_id: string; amount: string; change_reason: string | null }[];
  sourceEventCount?: number;
}

class V5SharedAllocationWorld extends World implements SharedAllocationWorld {}
setWorldConstructor(V5SharedAllocationWorld);

Before({ tags: '@AT-010' }, async function (this: SharedAllocationWorld) {
  const adminUrl = process.env['PHASE1_TEST_ADMIN_DATABASE_URL'];
  const appUrl = process.env['PHASE1_TEST_APP_DATABASE_URL'];
  assert.ok(adminUrl && appUrl, 'AT-010 requires isolated PostgreSQL administrator and application URLs.');
  process.env['DATA_MODE'] = 'test';
  process.env['SYNTHETIC_ONLY'] = 'true';
  this.tenantId = randomUUID();
  this.organizationId = randomUUID();
  this.actorUserId = randomUUID();
  this.actorPersonId = randomUUID();
  const enterpriseId = randomUUID();
  this.projectIds = [randomUUID(), randomUUID()];
  this.sourceEventId = randomUUID();
  this.resourceId = randomUUID();
  this.admin = new pg.Pool({ connectionString: adminUrl, max: 1 });
  this.appPool = new pg.Pool({ connectionString: appUrl, max: 2 });
  const admin = this.admin;
  await admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)', [this.tenantId, `synthetic-wp503-at010-${this.tenantId}`]);
  await admin.query("SELECT set_config('app.tenant_id',$1,false)", [this.tenantId]);
  await admin.query("INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,'Synthetic AT-010 cooperative','active','cooperative')", [this.organizationId, this.tenantId]);
  await admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$2,$3,$3,'active')`,
    [this.actorUserId, this.tenantId, `${this.actorUserId}@example.invalid`]);
  await admin.query('INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3)', [this.actorPersonId, this.tenantId, `at010-${this.actorPersonId}`]);
  await admin.query(`INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id)
    VALUES($1,$2,$3,'synthetic-at010-fixture',$2)`, [this.tenantId, this.actorUserId, this.actorPersonId]);
  await admin.query(`INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref)
    VALUES($1,$2,$3,'active',clock_timestamp(),'synthetic-at010-fixture')`, [this.tenantId, this.organizationId, this.actorPersonId]);
  await admin.query(`INSERT INTO symphony.appointments(organization_id,person_id,position_id,started_at,source_ref)
    VALUES($1,$2,'00000000-0000-4000-8000-000000000003',transaction_timestamp(),'synthetic-at010-resolution')`, [this.organizationId, this.actorPersonId]);
  await admin.query(`INSERT INTO symphony.enterprise_profiles(id,tenant_id,legal_form,legal_person,competent_registrar,registration_evidence_ref)
    VALUES($1,$2,'cooperative',true,'competent_cooperative_registrar','SYN-AT010-OWNER')`, [enterpriseId, this.tenantId]);
  await admin.query(`INSERT INTO symphony.projects(id,tenant_id,organization_id,owner_profile_id,owner_kind,owner_enterprise_profile_id,created_by_actor_id)
    VALUES($1,$3,$4,$5,'cooperative',$5,$6),($2,$3,$4,$5,'cooperative',$5,$6)`,
    [this.projectIds[0], this.projectIds[1], this.tenantId, this.organizationId, enterpriseId, this.actorUserId]);
  this.app = buildApiServer({
    config: { dataMode: 'test', runtimeProfile: 'test', host: '127.0.0.1', port: 0, publicOrigin: 'http://v5-test.local' } as ApiRuntimeConfig,
    routes: {
      authorize: async (request) => {
        request.authSession = { tenantId: this.tenantId, userId: this.actorUserId, sessionId: 'wp-v5-03-at-010' } as never;
        return undefined;
      },
      verifyCsrf: async () => true,
      sharedAllocations: createSharedAllocationRoutes(new PostgresSharedAllocationRepository(this.appPool)),
    },
  });
  await this.app.ready();
});

After({ tags: '@AT-010' }, async function (this: SharedAllocationWorld) {
  await Promise.all([this.app?.close(), this.admin?.end(), this.appPool?.end()]);
});

defineStep(/^one source activity\/resource supports two projects$/, function (this: SharedAllocationWorld) {
  assert.ok(this.app && this.projectIds?.length === 2, 'AT-010 synthetic projects and API boundary must be prepared.');
});

defineStep('an authorised actor records a shared-allocation record with project allocation lines and basis', async function (this: SharedAllocationWorld) {
  assert.ok(this.app && this.sourceEventId && this.resourceId && this.projectIds);
  const headers = { origin: 'http://v5-test.local' };
  const body = {
    source: { sourceEventId: this.sourceEventId, resourceId: this.resourceId, occurredAt: '2026-01-15T10:00:00.000Z' },
    basis: { kind: 'quantity', unit: 'kg', total: '10.00' },
    allocations: [{ projectId: this.projectIds[0]!, amount: '4.00' }, { projectId: this.projectIds[1]!, amount: '6.00' }],
  };
  this.createResponse = await this.app.inject({ method: 'POST', url: '/shared-allocations', headers, payload: body });
  if (this.createResponse.statusCode === 201) {
    this.allocationId = (this.createResponse.json() as { allocationId: string }).allocationId;
    this.duplicateResponse = await this.app.inject({ method: 'POST', url: '/shared-allocations', headers, payload: body });
    this.adjustmentResponse = await this.app.inject({ method: 'PATCH', url: `/shared-allocations/${this.allocationId}`, headers,
      payload: { expectedVersion: 1, reason: 'Corrected synthetic usage split', allocations: [
        { projectId: this.projectIds[0]!, amount: '5.00' }, { projectId: this.projectIds[1]!, amount: '5.00' },
      ] } });
  }
});

defineStep(/^the source event is stored once, allocated shares reconcile, duplicate source events are rejected, and allocation changes are versioned\.$/, async function (this: SharedAllocationWorld) {
  assert.equal(this.createResponse?.statusCode, 201, 'AT-010: shared-allocation API should create a persisted allocation.');
  const created = this.createResponse?.json() as Record<string, unknown>;
  assert.equal(created['sourceEventId'], this.sourceEventId);
  assert.equal(created['allocationsReconciled'], true);
  assert.equal(this.duplicateResponse?.statusCode, 409, 'AT-010: a duplicate tenant-scoped source reference must be rejected.');
  assert.equal(this.adjustmentResponse?.statusCode, 200, 'AT-010: an authorised allocation adjustment must succeed.');
  assert.equal((this.adjustmentResponse?.json() as Record<string, unknown>)['version'], 2);
  assert.ok(this.admin && this.tenantId && this.sourceEventId && this.allocationId);
  const source = await this.admin.query<{ count: number }>(
    `SELECT count(*)::int AS count FROM symphony.shared_allocations a
      JOIN symphony.domain_events e ON e.id=a.source_event_id AND e.tenant_id=a.tenant_id
     WHERE a.tenant_id=$1 AND a.source_reference_id=$2`, [this.tenantId, this.sourceEventId]);
  this.sourceEventCount = source.rows[0]?.count;
  const history = await this.admin.query<{ version: number; project_id: string; amount: string; change_reason: string | null }>(
    `SELECT v.version,l.project_id,l.amount,v.change_reason FROM symphony.shared_allocation_versions v
      JOIN symphony.shared_allocation_lines l ON l.tenant_id=v.tenant_id AND l.allocation_version_id=v.id
     WHERE v.tenant_id=$1 AND v.allocation_id=$2 ORDER BY v.version,l.project_id`, [this.tenantId, this.allocationId]);
  this.history = history.rows;
  assert.equal(this.sourceEventCount, 1, 'AT-010: one persisted source event must serve both projects.');
  assert.equal(this.history.length, 4, 'AT-010: two allocation versions must preserve both project lines.');
  assert.deepEqual(this.history.filter((row) => row.version === 1).map((row) => Number(row.amount)).sort((a, b) => a - b), [4, 6]);
  assert.deepEqual(this.history.filter((row) => row.version === 2).map((row) => Number(row.amount)).sort((a, b) => a - b), [5, 5]);
  assert.ok(this.history.filter((row) => row.version === 2).every((row) => row.change_reason === 'Corrected synthetic usage split'));
});
