import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import pg from 'pg';
import { buildApiServer } from '../server.js';
import { PostgresSharedAllocationRepository } from '../shared-allocation-repository.js';
import { createSharedAllocationRoutes } from '../routes/shared-allocations.js';
import type { ApiRuntimeConfig } from '../runtime-config.js';

const adminUrl = process.env['PHASE1_TEST_ADMIN_DATABASE_URL'];
const appUrl = process.env['PHASE1_TEST_APP_DATABASE_URL'];

describe.skipIf(!adminUrl || !appUrl)('WP-V5-03 shared allocation persistence with PostgreSQL', () => {
  const tenantId = randomUUID();
  const organizationId = randomUUID();
  const actorUserId = randomUUID();
  const unauthorizedUserId = randomUUID();
  const otherTenantId = randomUUID();
  const actorPersonId = randomUUID();
  const enterpriseId = randomUUID();
  const projectIds = [randomUUID(), randomUUID()];
  const sourceEventId = randomUUID();
  const resourceId = randomUUID();
  const admin = new pg.Pool({ connectionString: adminUrl ?? '', max: 1 });
  const appPool = new pg.Pool({ connectionString: appUrl ?? '', max: 2 });
  const repository = new PostgresSharedAllocationRepository(appPool);
  const server = buildApiServer({
    config: { dataMode: 'test', runtimeProfile: 'test', host: '127.0.0.1', port: 0, publicOrigin: 'http://v5-test.local' } as ApiRuntimeConfig,
    routes: {
      authorize: async (request) => {
        const tenantHeader = request.headers['x-test-tenant'];
        const actorHeader = request.headers['x-test-actor'];
        request.authSession = { tenantId: typeof tenantHeader === 'string' ? tenantHeader : tenantId,
          userId: actorHeader === 'unauthorized' ? unauthorizedUserId : actorUserId,
          sessionId: 'wp-v5-03-allocation-test' } as never;
        return undefined;
      },
      verifyCsrf: async () => true,
      sharedAllocations: createSharedAllocationRoutes(repository),
    },
  });

  afterAll(async () => {
    await Promise.all([server.close(), admin.end(), appPool.end()]);
  });

  it('stores the source once, rejects duplicates, and preserves adjustment snapshots', async () => {
    await admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)', [tenantId, `synthetic-wp503-${tenantId}`]);
    await admin.query("SELECT set_config('app.tenant_id',$1,false)", [tenantId]);
    await admin.query("INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,'Synthetic allocation cooperative','active','cooperative')", [organizationId, tenantId]);
    await admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$2,$3,$3,'active')`,
      [actorUserId, tenantId, `${actorUserId}@example.invalid`]);
    await admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$2,$3,$3,'active')`,
      [unauthorizedUserId, tenantId, `${unauthorizedUserId}@example.invalid`]);
    await admin.query('INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3)', [actorPersonId, tenantId, `wp503-${actorPersonId}`]);
    await admin.query(`INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id)
      VALUES($1,$2,$3,'synthetic-wp503-fixture',$2)`, [tenantId, actorUserId, actorPersonId]);
    await admin.query(`INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref)
      VALUES($1,$2,$3,'active',clock_timestamp(),'synthetic-wp503-fixture')`, [tenantId, organizationId, actorPersonId]);
    await admin.query(`INSERT INTO symphony.appointments(organization_id,person_id,position_id,started_at,source_ref)
      VALUES($1,$2,'00000000-0000-4000-8000-000000000003',transaction_timestamp(),'synthetic-wp503-resolution')`, [organizationId, actorPersonId]);
    await admin.query(`INSERT INTO symphony.enterprise_profiles(id,tenant_id,legal_form,legal_person,competent_registrar,registration_evidence_ref)
      VALUES($1,$2,'cooperative',true,'competent_cooperative_registrar','SYN-WP503-OWNER')`, [enterpriseId, tenantId]);
    await admin.query(`INSERT INTO symphony.projects(id,tenant_id,organization_id,owner_profile_id,owner_kind,owner_enterprise_profile_id,created_by_actor_id)
      VALUES($1,$3,$4,$5,'cooperative',$5,$6),($2,$3,$4,$5,'cooperative',$5,$6)`,
      [projectIds[0], projectIds[1], tenantId, organizationId, enterpriseId, actorUserId]);
    await server.ready();

    const requestBody = {
      source: { sourceEventId, resourceId, occurredAt: '2026-01-15T10:00:00.000Z' },
      basis: { kind: 'quantity', unit: 'kg', total: '10.00' },
      allocations: [{ projectId: projectIds[0], amount: '4.00' }, { projectId: projectIds[1], amount: '6.00' }],
    };
    const denied = await server.inject({ method: 'POST', url: '/shared-allocations', headers: {
      origin: 'http://v5-test.local', 'x-test-actor': 'unauthorized',
    }, payload: requestBody });
    expect(denied.statusCode, denied.body).toBe(403);
    const created = await server.inject({ method: 'POST', url: '/shared-allocations', headers: { origin: 'http://v5-test.local' }, payload: requestBody });
    expect(created.statusCode, created.body).toBe(201);
    const allocationId = created.json<{ allocationId: string }>().allocationId;
    expect(created.json()).toMatchObject({ sourceEventId, version: 1, allocationsReconciled: true });

    const residual = await server.inject({ method:'POST',url:'/shared-allocations',headers:{origin:'http://v5-test.local'},payload:{
      source:{sourceEventId:randomUUID(),resourceId,occurredAt:'2026-01-15T10:00:00.000Z'},
      basis:{kind:'quantity',unit:'kg',total:'10.00'},
      allocations:[{projectId:projectIds[0],amount:'6.00'},{projectId:projectIds[1],amount:'3.50'}],
    }});
    expect(residual.statusCode,residual.body).toBe(422);
    expect(residual.json()).toEqual({code:'UNALLOCATED_RESIDUAL',reconciliation:{reconciled:false,source:'10.00',allocated:'9.50',residual:'0.50',unit:'kg',basis:'quantity'}});

    const duplicate = await server.inject({ method: 'POST', url: '/shared-allocations', headers: { origin: 'http://v5-test.local' }, payload: requestBody });
    expect(duplicate.statusCode, duplicate.body).toBe(409);
    const sourceCount = await admin.query<{ count: number }>(
      `SELECT count(*)::int AS count FROM symphony.shared_allocations a JOIN symphony.domain_events e
       ON e.id=a.source_event_id AND e.tenant_id=a.tenant_id WHERE a.tenant_id=$1 AND a.source_reference_id=$2`, [tenantId, sourceEventId]);
    expect(sourceCount.rows[0]?.count).toBe(1);

    const adjusted = await server.inject({ method: 'PATCH', url: `/shared-allocations/${allocationId}`, headers: { origin: 'http://v5-test.local' },
      payload: { expectedVersion: 1, reason: 'Corrected synthetic usage split', allocations: [
        { projectId: projectIds[0], amount: '5.00' }, { projectId: projectIds[1], amount: '5.00' },
      ] } });
    expect(adjusted.statusCode, adjusted.body).toBe(200);
    expect(adjusted.json()).toMatchObject({ allocationId, version: 2, allocationsReconciled: true });
    const history = await admin.query<{ version: number; project_id: string; amount: string; change_reason: string | null }>(
      `SELECT v.version,l.project_id,l.amount,v.change_reason FROM symphony.shared_allocation_versions v
       JOIN symphony.shared_allocation_lines l ON l.tenant_id=v.tenant_id AND l.allocation_version_id=v.id
       WHERE v.tenant_id=$1 AND v.allocation_id=$2 ORDER BY v.version,l.project_id`, [tenantId, allocationId]);
    expect(history.rows).toHaveLength(4);
    expect(history.rows.filter((row) => row.version === 1).map((row) => Number(row.amount)).sort((a, b) => a - b)).toEqual([4, 6]);
    expect(history.rows.filter((row) => row.version === 2).map((row) => Number(row.amount)).sort((a, b) => a - b)).toEqual([5, 5]);
    expect(history.rows.filter((row) => row.version === 2).every((row) => row.change_reason === 'Corrected synthetic usage split')).toBe(true);
    const isolation = await admin.query<{ relrowsecurity: boolean; relforcerowsecurity: boolean; can_update: boolean; can_delete: boolean }>(
      `SELECT c.relrowsecurity,c.relforcerowsecurity,
              has_table_privilege('symphony_app','symphony.shared_allocation_lines','UPDATE') AS can_update,
              has_table_privilege('symphony_app','symphony.shared_allocation_lines','DELETE') AS can_delete
         FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
        WHERE n.nspname='symphony' AND c.relname='shared_allocation_lines'`);
    expect(isolation.rows[0]).toMatchObject({ relrowsecurity: true, relforcerowsecurity: true, can_update: false, can_delete: false });
    const stale = await server.inject({ method: 'PATCH', url: `/shared-allocations/${allocationId}`, headers: { origin: 'http://v5-test.local' },
      payload: { expectedVersion: 1, reason: 'Stale second adjustment', allocations: [
        { projectId: projectIds[0], amount: '5.00' }, { projectId: projectIds[1], amount: '5.00' },
      ] } });
    expect(stale.statusCode, stale.body).toBe(409);
    const crossTenant = await server.inject({ method: 'PATCH', url: `/shared-allocations/${allocationId}`, headers: {
      origin: 'http://v5-test.local', 'x-test-tenant': otherTenantId,
    }, payload: { expectedVersion: 2, reason: 'Cross-tenant attempt', allocations: requestBody.allocations } });
    expect(crossTenant.statusCode, crossTenant.body).toBe(404);
  });
});
