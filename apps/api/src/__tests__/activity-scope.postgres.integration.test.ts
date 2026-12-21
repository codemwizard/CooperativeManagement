import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import pg from 'pg';
import { buildApiServer } from '../server.js';
import { PostgresProjectAssignmentRepository } from '../project-assignment-repository.js';
import { createProjectAssignmentRoutes } from '../routes/project-assignments.js';
import { createActivityRoutes } from '../routes/activities.js';
import { PostgresActivityRecordRepository } from '../activity-repository.js';
import { PostgresSiteRepository } from '../site-repository.js';
import type { ApiRuntimeConfig } from '../runtime-config.js';

const adminUrl = process.env['PHASE1_TEST_ADMIN_DATABASE_URL'];
const appUrl = process.env['PHASE1_TEST_APP_DATABASE_URL'];

describe.skipIf(!adminUrl || !appUrl)('WP-V5-03 activity contribution-scope enforcement', () => {
  const tenantId = randomUUID();
  const organizationId = randomUUID();
  const officerUserId = randomUUID();
  const outsiderUserId = randomUUID();
  const officerPersonId = randomUUID();
  const memberUserId = randomUUID();
  const memberPersonId = randomUUID();
  const enterpriseId = randomUUID();
  const projectId = randomUUID();
  const areaId = randomUUID();
  const admin = new pg.Pool({ connectionString: adminUrl ?? '', max: 1 });
  const appPool = new pg.Pool({ connectionString: appUrl ?? '', max: 2 });
  const assignmentRepository = new PostgresProjectAssignmentRepository(appPool);
  const siteRepository = new PostgresSiteRepository(appPool);
  let currentActor = memberUserId;
  const server = buildApiServer({
    config: { dataMode: 'test', runtimeProfile: 'test', host: '127.0.0.1', port: 0, publicOrigin: 'http://v5-test.local' } as ApiRuntimeConfig,
    routes: {
      authorize: async (request) => {
        currentActor = request.headers['x-test-actor'] === 'officer' ? officerUserId
          : request.headers['x-test-actor'] === 'outsider' ? outsiderUserId : memberUserId;
        request.authSession = { tenantId:request.headers['x-test-tenant']==='foreign'?randomUUID():tenantId,
          userId: currentActor, sessionId: 'wp-v5-03-at-026' } as never;
        return undefined;
      },
      verifyCsrf: async () => true,
      projectAssignments: createProjectAssignmentRoutes(assignmentRepository),
      activities: createActivityRoutes(new PostgresActivityRecordRepository(appPool)),
    },
  });

  afterAll(async () => { await Promise.all([server.close(), admin.end(), appPool.end()]); });

  it('covers AT-012 project geography and AT-026 scope-version enforcement', async () => {
    await admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)', [tenantId, `synthetic-wp503-at026-${tenantId}`]);
    await admin.query("SELECT set_config('app.tenant_id',$1,false)", [tenantId]);
    await admin.query("INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,'Synthetic scope cooperative','active','cooperative')", [organizationId, tenantId]);
    await admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$2,$3,$3,'active'),($4,$2,$5,$5,'active')`,
      [officerUserId, tenantId, `${officerUserId}@example.invalid`, memberUserId, `${memberUserId}@example.invalid`]);
    await admin.query('INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3),($4,$2,$5)',
      [officerPersonId, tenantId, `officer-${officerPersonId}`, memberPersonId, `member-${memberPersonId}`]);
    await admin.query(`INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id)
      VALUES($1,$2,$3,'synthetic-at026-officer',$2),($1,$4,$5,'synthetic-at026-member',$2)`,
      [tenantId, officerUserId, officerPersonId, memberUserId, memberPersonId]);
    await admin.query(`INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref)
      VALUES($1,$2,$3,'active',clock_timestamp(),'synthetic-at026-fixture'),($1,$2,$4,'active',clock_timestamp(),'synthetic-at026-fixture')`,
      [tenantId, organizationId, officerPersonId, memberPersonId]);
    const chair = await admin.query<{ id: string }>("SELECT id FROM symphony.position_catalog WHERE code='chairperson' AND active LIMIT 1");
    await admin.query(`INSERT INTO symphony.appointments(organization_id,person_id,position_id,started_at,source_ref)
      VALUES($1,$2,$3,transaction_timestamp(),'synthetic-at026-resolution')`, [organizationId, officerPersonId, chair.rows[0]!.id]);
    await admin.query(`INSERT INTO symphony.enterprise_profiles(id,tenant_id,legal_form,legal_person,competent_registrar,registration_evidence_ref)
      VALUES($1,$2,'cooperative',true,'competent_cooperative_registrar','SYN-AT026-OWNER')`, [enterpriseId, tenantId]);
    await admin.query(`INSERT INTO symphony.projects(id,tenant_id,organization_id,owner_profile_id,owner_kind,owner_enterprise_profile_id,created_by_actor_id)
      VALUES($1,$2,$3,$4,'cooperative',$4,$5)`, [projectId, tenantId, organizationId, enterpriseId, officerUserId]);
    const geometry = { type: 'Polygon', coordinates: [[[28, -15], [28.002, -15], [28.002, -15.002], [28, -15.002], [28, -15]]] };
    const site = await siteRepository.create({ tenantId, actorUserId: officerUserId, creatorProfileId: officerPersonId,
      description: 'Synthetic AT-026 activity site', geometry, areaHectares: 0.1, use: 'agriculture',
      source: 'synthetic_coordinate_fixture', effectiveFrom: '2026-01-01',
      areas: [{ areaId, name: 'Synthetic activity area', areaHectares: 0.1, use: 'crop_production' }],
      authorities: [{ holderId: officerPersonId, grantor: 'Synthetic holder', coveredArea: areaId, evidenceType: 'synthetic_test',
        evidenceRef: `SYN-${areaId}`, validationStatus: 'pending_review' }],
    });
    const authorityId = String((site.authorities as Array<Record<string, unknown>>)[0]!.authorityId);
    await siteRepository.attestAuthority({ tenantId, actorUserId: officerUserId, authorityId,
      decision: 'holder_confirmed', reason: 'Synthetic AT-026 fixture confirmation' });

    const scope = { projectId, activityClasses: ['planting'], recordTypes: ['field_activity'], operations: ['create','read','update','administer_project'],
      locationIds: [areaId], agreementBases: ['cooperative-agreement'], effectiveFrom: '2026-01-01T00:00:00.000Z',
      effectiveUntil: null, restrictions: [] };
    const assigned = await server.inject({ method: 'POST', url: `/projects/${projectId}/assignments`,
      headers: { origin: 'http://v5-test.local', 'x-test-actor': 'officer' },
      payload: { personId: memberPersonId, role: 'field_contributor', scope } });
    expect(assigned.statusCode, assigned.body).toBe(201);
    await server.ready();
    const occurredAt = new Date(Date.now() + 60_000).toISOString();
    const activityBody = { projectId, activityClass: 'planting', recordType: 'field_activity',
      agreementBasis: 'cooperative-agreement', locationId: areaId, occurredAt,
      quantity: '10.000', unit: 'kg', evidenceRef: 'SYN-AT012-AT026-ACTIVITY' };
    const unlinkedLocation = await server.inject({ method: 'POST', url: '/activities', headers: { origin: 'http://v5-test.local' }, payload: activityBody });
    expect(unlinkedLocation.statusCode, unlinkedLocation.body).toBe(403);
    const deniedWrites = await admin.query<{ activities: number; activityEvents: number }>(
      `SELECT (SELECT count(*)::int FROM symphony.activities WHERE tenant_id=$1 AND project_id=$2) AS activities,
        (SELECT count(*)::int FROM symphony.domain_events WHERE tenant_id=$1 AND aggregate_type='project_activity') AS "activityEvents"`,
      [tenantId, projectId]);
    expect(deniedWrites.rows[0]).toEqual({ activities: 0, activityEvents: 0 });

    await siteRepository.linkProjectSite({ tenantId, actorUserId: officerUserId, projectId,
      siteId: String(site.siteId), authorityId, siteUseRole: 'activity_hub' });
    const activity = await server.inject({ method: 'POST', url: '/activities', headers: { origin: 'http://v5-test.local' },
      payload: activityBody });
    expect(activity.statusCode, activity.body).toBe(201);
    expect(activity.json()).toMatchObject({ projectId, scopeVersion: 1, activityClass: 'planting', locationIds: [areaId] });
    const activityId=(activity.json() as {activityId:string}).activityId;
    const read=await server.inject({method:'GET',url:`/activities/${activityId}`});
    expect(read.statusCode,read.body).toBe(200);
    expect(read.json()).toMatchObject({activityId,revision:1,locations:[areaId]});
    const unauthorizedRead=await server.inject({method:'GET',url:`/activities/${activityId}`,headers:{'x-test-actor':'outsider'}});
    expect(unauthorizedRead.statusCode).toBe(403);
    const revision=await server.inject({method:'PATCH',url:`/activities/${activityId}`,headers:{origin:'http://v5-test.local'},
      payload:{expectedRevision:1,quantity:'9.000',evidenceRef:'SYN-AT026-REVISION',reason:'Corrected synthetic quantity'}});
    expect(revision.statusCode,revision.body).toBe(200);
    expect(revision.json()).toMatchObject({activityId,revision:2,quantity:'9.000'});
    const latestRead=await server.inject({method:'GET',url:`/activities/${activityId}`});
    expect(latestRead.json()).toMatchObject({activityId,revision:2,quantity:'9.000',evidenceRef:'SYN-AT026-REVISION'});
    const staleRevision=await server.inject({method:'PATCH',url:`/activities/${activityId}`,headers:{origin:'http://v5-test.local'},
      payload:{expectedRevision:1,quantity:'8.000',evidenceRef:'SYN-AT026-STALE',reason:'Stale correction'}});
    expect(staleRevision.statusCode).toBe(409);
    const wrongRecordType=await server.inject({method:'POST',url:'/activities',headers:{origin:'http://v5-test.local'},payload:{...activityBody,recordType:'financial_record',evidenceRef:'SYN-AT026-DENIED'}});
    expect(wrongRecordType.statusCode).toBe(403);
    const wrongAgreement=await server.inject({method:'POST',url:'/activities',headers:{origin:'http://v5-test.local'},payload:{...activityBody,agreementBasis:'unapproved-agreement',evidenceRef:'SYN-AT026-DENIED'}});
    expect(wrongAgreement.statusCode).toBe(403);
    const unauthorizedUpdate=await server.inject({method:'PATCH',url:`/activities/${activityId}`,headers:{origin:'http://v5-test.local','x-test-actor':'outsider'},
      payload:{expectedRevision:2,quantity:'8.000',evidenceRef:'SYN-AT026-DENIED',reason:'Unauthorized correction'}});
    expect(unauthorizedUpdate.statusCode).toBe(403);
    const adminAttempt=await server.inject({method:'POST',url:`/projects/${projectId}/assignments`,headers:{origin:'http://v5-test.local'},
      payload:{personId:memberPersonId,role:'unauthorized-admin',scope}});
    expect(adminAttempt.statusCode).toBe(403);

    const outsideScope = await server.inject({ method: 'POST', url: '/activities', headers: { origin: 'http://v5-test.local' },
      payload: { projectId, activityClass: 'harvest', recordType: 'field_activity',
        agreementBasis: 'cooperative-agreement', locationId: areaId, occurredAt,
        quantity: '1.000', unit: 'kg', evidenceRef: 'SYN-AT026-DENIED' } });
    expect(outsideScope.statusCode).toBe(403);
    const outsideLocation = await server.inject({ method: 'POST', url: '/activities', headers: { origin: 'http://v5-test.local' },
      payload: { projectId, activityClass: 'planting', recordType: 'field_activity',
        agreementBasis: 'cooperative-agreement', locationId: randomUUID(), occurredAt,
        quantity: '1.000', unit: 'kg', evidenceRef: 'SYN-AT026-DENIED' } });
    expect(outsideLocation.statusCode).toBe(403);
    const persisted = await admin.query<{ activities: number; scope_version: number }>(
      `SELECT count(*)::int AS activities,max(scope_version)::int AS scope_version FROM symphony.activities
        WHERE tenant_id=$1 AND project_id=$2`, [tenantId, projectId]);
    expect(persisted.rows[0]).toEqual({ activities: 1, scope_version: 1 });

    const commandId=randomUUID();
    const offlinePayload={projectId,activityClass:'planting',recordType:'field_activity',agreementBasis:'cooperative-agreement',
      locationId:areaId,occurredAt:new Date(Date.now()-86_400_000).toISOString(),quantity:'2.000',unit:'kg',evidenceRef:'SYN-AT035-ACCEPTED'};
    const synced=await server.inject({method:'POST',url:'/activities/offline-sync',headers:{origin:'http://v5-test.local'},
      payload:{commandId,activity:offlinePayload}});
    expect(synced.statusCode,synced.body).toBe(200);
    expect(synced.json()).toMatchObject({commandId,outcome:'accepted'});
    const retried=await server.inject({method:'POST',url:'/activities/offline-sync',headers:{origin:'http://v5-test.local'},
      payload:{commandId,activity:offlinePayload}});
    expect(retried.statusCode,retried.body).toBe(200);
    expect(retried.json()).toEqual(synced.json());
    const conflictingRetry=await server.inject({method:'POST',url:'/activities/offline-sync',headers:{origin:'http://v5-test.local'},
      payload:{commandId,activity:{...offlinePayload,quantity:'3.000'}}});
    expect(conflictingRetry.statusCode,conflictingRetry.body).toBe(409);
    const acceptedCount=await admin.query<{activities:number;receipts:number}>(
      `SELECT (SELECT count(*)::int FROM symphony.activities WHERE tenant_id=$1 AND offline_command_id=$2) activities,
        (SELECT count(*)::int FROM symphony.offline_activity_commands WHERE tenant_id=$1 AND command_id=$2) receipts`,[tenantId,commandId]);
    expect(acceptedCount.rows[0]).toEqual({activities:1,receipts:1});
    const foreignSync=await server.inject({method:'POST',url:'/activities/offline-sync',headers:{origin:'http://v5-test.local','x-test-tenant':'foreign'},
      payload:{commandId:randomUUID(),activity:offlinePayload}});
    expect(foreignSync.statusCode,foreignSync.body).toBe(404);
    const receiptSecurity=await admin.query<{rls:boolean;forced:boolean;can_update:boolean;can_delete:boolean}>(
      `SELECT c.relrowsecurity rls,c.relforcerowsecurity forced,
        has_table_privilege('symphony_app','symphony.offline_activity_commands','UPDATE') can_update,
        has_table_privilege('symphony_app','symphony.offline_activity_commands','DELETE') can_delete
       FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='symphony' AND c.relname='offline_activity_commands'`);
    expect(receiptSecurity.rows[0]).toEqual({rls:true,forced:true,can_update:false,can_delete:false});
  });
});
