import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { After, defineStep, setWorldConstructor, World } from '@cucumber/cucumber';
import pg from 'pg';
import { buildApiServer } from '../../../../../apps/api/src/server.js';
import type { ApiRuntimeConfig } from '../../../../../apps/api/src/runtime-config.js';
import { PostgresProjectAssignmentRepository } from '../../../../../apps/api/src/project-assignment-repository.js';
import { PostgresActivityRecordRepository } from '../../../../../apps/api/src/activity-repository.js';
import { PostgresSiteRepository } from '../../../../../apps/api/src/site-repository.js';
import { createProjectAssignmentRoutes } from '../../../../../apps/api/src/routes/project-assignments.js';
import { createActivityRoutes } from '../../../../../apps/api/src/routes/activities.js';

interface ActivityGeographyWorld extends World {
  app?: ReturnType<typeof buildApiServer>;
  admin?: pg.Pool;
  appPool?: pg.Pool;
  tenantId?: string;
  projectId?: string;
  siteId?: string;
  areaId?: string;
  authorityId?: string;
  officerUserId?: string;
  officerPersonId?: string;
  memberUserId?: string;
  memberPersonId?: string;
  body?: Record<string, unknown>;
  denied?: { statusCode: number; body: string };
  accepted?: { statusCode: number; body: string; json(): unknown };
}
class V5ActivityGeographyWorld extends World implements ActivityGeographyWorld {}
setWorldConstructor(V5ActivityGeographyWorld);

After({ tags: '@AT-012' }, async function (this: ActivityGeographyWorld) {
  await Promise.all([this.app?.close(), this.admin?.end(), this.appPool?.end()]);
});

defineStep(/^a project with a defined set of sites\/areas$/, async function (this: ActivityGeographyWorld) {
  const adminUrl = process.env['PHASE1_TEST_ADMIN_DATABASE_URL'];
  const appUrl = process.env['PHASE1_TEST_APP_DATABASE_URL'];
  assert.ok(adminUrl && appUrl, 'AT-012 requires isolated synthetic PostgreSQL administrator and application URLs.');
  process.env['DATA_MODE'] = 'test'; process.env['SYNTHETIC_ONLY'] = 'true';
  this.tenantId = randomUUID(); this.projectId = randomUUID(); this.siteId = randomUUID(); this.areaId = randomUUID();
  this.officerUserId = randomUUID(); this.officerPersonId = randomUUID(); this.memberUserId = randomUUID(); this.memberPersonId = randomUUID();
  const organizationId = randomUUID(); const enterpriseId = randomUUID();
  this.admin = new pg.Pool({ connectionString: adminUrl, max: 1 }); this.appPool = new pg.Pool({ connectionString: appUrl, max: 2 });
  await this.admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)', [this.tenantId, `synthetic-wp503-at012-${this.tenantId}`]);
  await this.admin.query("SELECT set_config('app.tenant_id',$1,false)", [this.tenantId]);
  await this.admin.query("INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,'Synthetic AT-012 cooperative','active','cooperative')", [organizationId,this.tenantId]);
  await this.admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$3,$4,$4,'active'),($2,$3,$5,$5,'active')`,
    [this.officerUserId,this.memberUserId,this.tenantId,`${this.officerUserId}@example.invalid`,`${this.memberUserId}@example.invalid`]);
  await this.admin.query('INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$3,$4),($2,$3,$5)',
    [this.officerPersonId,this.memberPersonId,this.tenantId,`officer-${this.officerPersonId}`,`member-${this.memberPersonId}`]);
  await this.admin.query(`INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id)
    VALUES($1,$2,$3,'synthetic-at012-officer',$2),($1,$4,$5,'synthetic-at012-member',$2)`,
    [this.tenantId,this.officerUserId,this.officerPersonId,this.memberUserId,this.memberPersonId]);
  await this.admin.query(`INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref)
    VALUES($1,$2,$3,'active',clock_timestamp(),'synthetic-at012-fixture'),($1,$2,$4,'active',clock_timestamp(),'synthetic-at012-fixture')`,
    [this.tenantId,organizationId,this.officerPersonId,this.memberPersonId]);
  const chair = await this.admin.query<{ id: string }>("SELECT id FROM symphony.position_catalog WHERE code='chairperson' AND active LIMIT 1");
  await this.admin.query(`INSERT INTO symphony.appointments(organization_id,person_id,position_id,started_at,source_ref)
    VALUES($1,$2,$3,transaction_timestamp(),'synthetic-at012-authority')`, [organizationId,this.officerPersonId,chair.rows[0]!.id]);
  await this.admin.query(`INSERT INTO symphony.enterprise_profiles(id,tenant_id,legal_form,legal_person,competent_registrar,registration_evidence_ref)
    VALUES($1,$2,'cooperative',true,'competent_cooperative_registrar','SYN-AT012-OWNER')`, [enterpriseId,this.tenantId]);
  await this.admin.query(`INSERT INTO symphony.projects(id,tenant_id,organization_id,owner_profile_id,owner_kind,owner_enterprise_profile_id,created_by_actor_id)
    VALUES($1,$2,$3,$4,'cooperative',$4,$5)`, [this.projectId,this.tenantId,organizationId,enterpriseId,this.officerUserId]);

  const siteRepository = new PostgresSiteRepository(this.appPool);
  const site = await siteRepository.create({ tenantId: this.tenantId, actorUserId: this.officerUserId, creatorProfileId: this.officerPersonId,
    description: 'Synthetic AT-012 site', geometry: { type: 'Polygon', coordinates: [[[28,-15],[28.002,-15],[28.002,-15.002],[28,-15.002],[28,-15]]] },
    areaHectares: 0.1, use: 'agriculture', source: 'synthetic_coordinate_fixture', effectiveFrom: '2026-01-01',
    areas: [{ areaId: this.areaId, name: 'Synthetic AT-012 area', areaHectares: 0.1, use: 'crop_production' }],
    authorities: [{ holderId: this.officerPersonId, grantor: 'Synthetic holder', coveredArea: this.areaId,
      evidenceType: 'synthetic_test', evidenceRef: `SYN-${this.areaId}`, validationStatus: 'pending_review' }],
  });
  this.siteId = String(site.siteId); this.authorityId = String((site.authorities as Array<Record<string, unknown>>)[0]!.authorityId);
  await siteRepository.attestAuthority({ tenantId: this.tenantId, actorUserId: this.officerUserId, authorityId: this.authorityId,
    decision: 'holder_confirmed', reason: 'Synthetic AT-012 fixture confirmation' });

  let actor = this.memberUserId;
  this.app = buildApiServer({ config: { dataMode: 'test', runtimeProfile: 'test', host: '127.0.0.1', port: 0,
    publicOrigin: 'http://v5-test.local' } as ApiRuntimeConfig, routes: {
    authorize: async (request) => { actor = request.headers['x-test-actor'] === 'officer' ? this.officerUserId! : this.memberUserId!;
      request.authSession = { tenantId: this.tenantId, userId: actor, sessionId: 'wp-v5-03-at-012' } as never; return undefined; },
    verifyCsrf: async () => true,
    projectAssignments: createProjectAssignmentRoutes(new PostgresProjectAssignmentRepository(this.appPool)),
    activities: createActivityRoutes(new PostgresActivityRecordRepository(this.appPool)),
  } });
  await this.app.ready();
  const assignment = await this.app.inject({ method: 'POST', url: `/projects/${this.projectId}/assignments`,
    headers: { origin: 'http://v5-test.local', 'x-test-actor': 'officer' },
    payload: { personId: this.memberPersonId, role: 'field_contributor', scope: { projectId: this.projectId,
      activityClasses: ['planting'], recordTypes: ['field_activity'], operations: ['create'], locationIds: [this.areaId],
      agreementBases: ['cooperative-agreement'], effectiveFrom: '2026-01-01T00:00:00.000Z', effectiveUntil: null, restrictions: [] } } });
  assert.equal(assignment.statusCode, 201, assignment.body);
  this.body = { projectId: this.projectId, activityClass: 'planting', recordType: 'field_activity',
    agreementBasis: 'cooperative-agreement', locationId: this.areaId, occurredAt: new Date(Date.now()+60_000).toISOString(),
    quantity: '2.000', unit: 'kg', evidenceRef: 'SYN-AT012-ACTIVITY' };
});

defineStep(/^an activity is submitted against an unlinked location$/, async function (this: ActivityGeographyWorld) {
  assert.ok(this.app && this.body);
  this.denied = await this.app.inject({ method: 'POST', url: '/activities', headers: { origin: 'http://v5-test.local' }, payload: this.body });
});

defineStep(/^it is rejected unless an authorised project-site\/area association is first created$/, async function (this: ActivityGeographyWorld) {
  assert.equal(this.denied?.statusCode, 403, this.denied?.body);
  assert.ok(this.admin && this.tenantId && this.projectId && this.app && this.siteId && this.authorityId && this.officerUserId && this.body);
  const before = await this.admin.query<{ activities: number; activityEvents: number }>(
    `SELECT (SELECT count(*)::int FROM symphony.activities WHERE tenant_id=$1 AND project_id=$2) AS activities,
      (SELECT count(*)::int FROM symphony.domain_events WHERE tenant_id=$1 AND aggregate_type='project_activity') AS "activityEvents"`, [this.tenantId,this.projectId]);
  assert.deepEqual(before.rows[0], { activities: 0, activityEvents: 0 }, 'AT-012 denial must leave no activity/event writes.');
  await new PostgresSiteRepository(this.appPool!).linkProjectSite({ tenantId: this.tenantId, actorUserId: this.officerUserId,
    projectId: this.projectId, siteId: this.siteId, authorityId: this.authorityId, siteUseRole: 'activity_hub' });
  this.accepted = await this.app.inject({ method: 'POST', url: '/activities', headers: { origin: 'http://v5-test.local' }, payload: this.body });
  assert.equal(this.accepted.statusCode, 201, this.accepted.body);
});

defineStep(/^assert no location outside project geography is silently accepted\.$/, async function (this: ActivityGeographyWorld) {
  assert.ok(this.app && this.body && this.admin && this.tenantId && this.projectId);
  const outside = await this.app.inject({ method: 'POST', url: '/activities', headers: { origin: 'http://v5-test.local' },
    payload: { ...this.body, locationId: randomUUID(), evidenceRef: 'SYN-AT012-OUTSIDE' } });
  assert.equal(outside.statusCode, 403, outside.body);
  const persisted = await this.admin.query<{ activities: number; locations: number; activityEvents: number }>(
    `SELECT (SELECT count(*)::int FROM symphony.activities WHERE tenant_id=$1 AND project_id=$2) AS activities,
      (SELECT count(*)::int FROM symphony.activity_locations WHERE tenant_id=$1) AS locations,
      (SELECT count(*)::int FROM symphony.domain_events WHERE tenant_id=$1 AND aggregate_type='project_activity') AS "activityEvents"`, [this.tenantId,this.projectId]);
  assert.deepEqual(persisted.rows[0], { activities: 1, locations: 1, activityEvents: 1 });
  assert.deepEqual((this.accepted?.json() as Record<string, unknown>)['locationIds'], [this.areaId]);
});
