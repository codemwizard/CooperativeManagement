import Fastify from 'fastify';
import { afterAll, describe, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { PostgresProjectAssignmentRepository } from '../project-assignment-repository.js';
import { createProjectAssignmentRoutes } from '../routes/project-assignments.js';
import { createProjectObservationRoutes } from '../routes/project-observations.js';

const appUrl = process.env.PHASE1_TEST_APP_DATABASE_URL;
const adminUrl = process.env.PHASE1_TEST_ADMIN_DATABASE_URL;
const contributionScope = (projectId: string, operation: string) => ({ projectId, activityClasses: ['field_work'],
  recordTypes: ['field_activity'], operations: [operation], locationIds: ['synthetic-site-a'],
  agreementBases: ['synthetic-cooperative-agreement'], effectiveFrom: '2026-01-01T00:00:00.000Z',
  effectiveUntil: null, restrictions: [] });

describe.skipIf(!appUrl || !adminUrl)('WP-V5-01 cooperative project assignments with PostgreSQL', () => {
  const tenantId = randomUUID();
  const recipientTenantId = randomUUID();
  const organizationId = randomUUID();
  const recipientOrganizationId = randomUUID();
  const projectIds = [randomUUID(), randomUUID(), randomUUID(), randomUUID()];
  const ownerEnterpriseId = randomUUID();
  const memberProfileId = randomUUID();
  const recipientUserId = randomUUID(); const recipientPersonId = randomUUID();
  const officerPersonId = randomUUID();
  const memberPersonId = randomUUID();
  const unassignedPersonId = randomUUID();
  const officerUserId = randomUUID();
  const memberUserId = randomUUID();
  const unassignedUserId = randomUUID();
  const admin = new pg.Pool({ connectionString: adminUrl ?? '', max: 1 });
  const appPool = new pg.Pool({ connectionString: appUrl ?? '', max: 2 });
  const server = Fastify();

  afterAll(async () => {
    await admin.query("SELECT set_config('app.tenant_id',$1,false)", [tenantId]);
    await admin.query('DELETE FROM symphony.project_assignment_versions WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.project_access_audit WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.project_observation_authorizations WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.project_observations WHERE tenant_id=$1', [recipientTenantId]);
    await admin.query('DELETE FROM symphony.appointments WHERE organization_id=$1', [recipientOrganizationId]);
    await admin.query('DELETE FROM symphony.organization_memberships WHERE tenant_id=$1', [recipientTenantId]);
    await admin.query('DELETE FROM symphony.user_person_links WHERE tenant_id=$1', [recipientTenantId]);
    await admin.query('DELETE FROM symphony.projects WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.appointments WHERE organization_id=$1', [organizationId]);
    await admin.query('DELETE FROM symphony.organization_memberships WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.user_person_links WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.member_operating_profiles WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.person_enterprise_relationships WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.enterprise_profiles WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.persons WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.users WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.organizations WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.organizations WHERE id=$1', [recipientOrganizationId]);
    await admin.query('DELETE FROM symphony.persons WHERE tenant_id=$1', [recipientTenantId]);
    await admin.query('DELETE FROM symphony.users WHERE tenant_id=$1', [recipientTenantId]);
    await admin.query('DELETE FROM symphony.tenants WHERE id=$1', [recipientTenantId]);
    // Domain events are deliberately append-only and retain this synthetic tenant as their audit owner.
    await Promise.all([server.close(), admin.end(), appPool.end()]);
  });

  it('persists isolated assignments, denies member administration, and ends one project without affecting another', async () => {
    await admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)', [tenantId, `wp501-project-${tenantId}`]);
    await admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)', [recipientTenantId, `wp501-recipient-${recipientTenantId}`]);
    await admin.query("SELECT set_config('app.tenant_id',$1,false)", [tenantId]);
    await admin.query('INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,$3,\'active\',\'cooperative\')',
      [organizationId, tenantId, `WP501 project cooperative ${organizationId}`]);
    await admin.query('INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,$3,\'active\',\'cooperative\')',
      [recipientOrganizationId, recipientTenantId, `WP501 recipient cooperative ${recipientOrganizationId}`]);
    await admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$2,$3,$3,'active')`,
      [recipientUserId,recipientTenantId,`${recipientUserId}@example.invalid`]);
    await admin.query('INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3)', [recipientPersonId,recipientTenantId,`recipient-${recipientPersonId}`]);
    await admin.query(`INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id)
      VALUES($1,$2,$3,'synthetic-recipient-officer',$2)`, [recipientTenantId,recipientUserId,recipientPersonId]);
    await admin.query(`INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref)
      VALUES($1,$2,$3,'active',clock_timestamp(),'synthetic-recipient-officer')`, [recipientTenantId,recipientOrganizationId,recipientPersonId]);
    await admin.query(`INSERT INTO symphony.appointments(organization_id,person_id,position_id,started_at,source_ref)
      VALUES($1,$2,'00000000-0000-4000-8000-000000000003',transaction_timestamp(),'synthetic-recipient-board-resolution')`, [recipientOrganizationId,recipientPersonId]);
    await admin.query(
      `INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status)
       VALUES ($1,$2,$3,$3,'active'),($4,$2,$5,$5,'active'),($6,$2,$7,$7,'active')`,
      [officerUserId, tenantId, `${officerUserId}@example.invalid`, memberUserId, `${memberUserId}@example.invalid`, unassignedUserId, `${unassignedUserId}@example.invalid`],
    );
    await admin.query(
      'INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3),($4,$2,$5),($6,$2,$7)',
      [officerPersonId, tenantId, `officer-${officerPersonId}`, memberPersonId, `member-${memberPersonId}`, unassignedPersonId, `other-${unassignedPersonId}`],
    );
    await admin.query(
      `INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id)
       VALUES($1,$2,$3,'synthetic-project-fixture',$2),($1,$4,$5,'synthetic-project-fixture',$2),($1,$6,$7,'synthetic-project-fixture',$2)`,
      [tenantId, officerUserId, officerPersonId, memberUserId, memberPersonId, unassignedUserId, unassignedPersonId],
    );
    await admin.query(
      `INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref)
       VALUES($1,$2,$3,'active',clock_timestamp(),'synthetic-project-fixture'),($1,$2,$4,'active',clock_timestamp(),'synthetic-project-fixture')`, [tenantId, organizationId, memberPersonId, officerPersonId],
    );
    await admin.query(`INSERT INTO symphony.member_operating_profiles(id,tenant_id,person_id,organization_id,identity_evidence_ref)
      VALUES($1,$2,$3,$4,'SYN-MEMBER-PROFILE-062')`, [memberProfileId, tenantId, memberPersonId, organizationId]);
    await admin.query(
      `INSERT INTO symphony.enterprise_profiles(id,tenant_id,legal_form,legal_person,competent_registrar,registration_evidence_ref)
       VALUES($1,$2,'cooperative',true,'competent_cooperative_registrar','SYN-WP501-COOP-ENTERPRISE')`, [ownerEnterpriseId, tenantId],
    );
    await admin.query(`INSERT INTO symphony.person_enterprise_relationships(tenant_id,person_id,enterprise_id,authority,authority_source)
      VALUES($1,$2,$3,'owner','SYN-OWNER-AUTH-028')`, [tenantId,officerPersonId,ownerEnterpriseId]);
    await admin.query(
      `INSERT INTO symphony.projects(id,tenant_id,organization_id,owner_profile_id,owner_kind,owner_member_profile_id,owner_enterprise_profile_id,created_by_actor_id)
       VALUES($1,$3,$4,$5,'cooperative',NULL,$5,$7),($2,$3,$4,$5,'cooperative',NULL,$5,$7),
             ($8,$3,$4,$6,'enterprise',NULL,$6,$7),($9,$3,$4,$10,'member',$10,NULL,$7)`,
      [projectIds[0], projectIds[1], tenantId, organizationId, ownerEnterpriseId, ownerEnterpriseId, officerUserId, projectIds[2], projectIds[3], memberProfileId],
    );
    await admin.query(
      `INSERT INTO symphony.appointments(organization_id,person_id,position_id,started_at,source_ref)
       VALUES($1,$2,'00000000-0000-4000-8000-000000000003',transaction_timestamp(),'synthetic-board-resolution')`,
      [organizationId, officerPersonId],
    );

    server.decorateRequest('authSession', null);
    server.addHook('onRequest', async (request) => {
      const actor = request.headers['x-test-actor'];
      const recipient = request.headers['x-test-recipient'] === 'true';
      request.authSession = { tenantId: recipient ? recipientTenantId : tenantId,
        userId: recipient ? recipientUserId : actor === 'member' ? memberUserId : actor === 'unassigned' ? unassignedUserId : officerUserId } as never;
    });
    await server.register(createProjectAssignmentRoutes(new PostgresProjectAssignmentRepository(appPool)));
    await server.register(createProjectObservationRoutes(new PostgresProjectAssignmentRepository(appPool)));
    await server.ready();

    const first = await server.inject({ method: 'POST', url: `/projects/${projectIds[0]}/assignments`,
      payload: { personId: memberPersonId, role: 'field_contributor', scope: contributionScope(projectIds[0]!, 'create') } });
    expect(first.statusCode).toBe(201);
    const firstAssignmentId = first.json<{ assignmentId: string }>().assignmentId;
    const second = await server.inject({ method: 'POST', url: `/projects/${projectIds[1]}/assignments`,
      payload: { personId: memberPersonId, role: 'livestock_recorder', scope: contributionScope(projectIds[1]!, 'create') } });
    expect(second.statusCode).toBe(201);
    const secondAssignmentId = second.json<{ assignmentId: string }>().assignmentId;

    const mismatchedScopeProject = await server.inject({ method: 'POST', url: `/projects/${projectIds[0]}/assignments`,
      payload: { personId: memberPersonId, role: 'field_contributor', scope: contributionScope(projectIds[1]!, 'create') } });
    expect(mismatchedScopeProject.statusCode, mismatchedScopeProject.body).toBe(422);
    const untypedScope = await server.inject({ method: 'POST', url: `/projects/${projectIds[0]}/assignments`,
      payload: { personId: memberPersonId, role: 'field_contributor', scope: { actions: ['record_activity'] } } });
    expect(untypedScope.statusCode).toBe(400);

    const revisedScope = { ...contributionScope(projectIds[0]!, 'read'), effectiveFrom: '2026-03-01T00:00:00.000Z' };
    const scopeChange = await server.inject({ method: 'PATCH', url: `/projects/${projectIds[0]}/assignments/${firstAssignmentId}/scope`,
      payload: { scope: revisedScope, reason: 'synthetic scope narrows to read-only from March' } });
    expect(scopeChange.statusCode, scopeChange.body).toBe(200);
    expect(scopeChange.json()).toMatchObject({ assignmentVersion: 2, scope: revisedScope });

    const memberAdmin = await server.inject({ method: 'POST', url: `/projects/${projectIds[0]}/assignments`,
      headers: { 'x-test-actor': 'member' },
      payload: { personId: memberPersonId, role: 'administrator', scope: contributionScope(projectIds[0]!, 'administer_project') } });
    expect(memberAdmin.statusCode).toBe(403);
    const memberScopeEdit = await server.inject({ method: 'PATCH', url: `/projects/${projectIds[0]}/assignments/${firstAssignmentId}/scope`,
      headers: { 'x-test-actor': 'member' }, payload: { scope: contributionScope(projectIds[0]!, 'administer_project'), reason: 'synthetic unauthorized edit' } });
    expect(memberScopeEdit.statusCode).toBe(403);

    const workspace = await server.inject({ method: 'GET', url: `/projects/${projectIds[1]}/workspace`, headers: { 'x-test-actor': 'member' } });
    expect(workspace.statusCode).toBe(200);
    expect(workspace.json()).toMatchObject({ ownerKind: 'cooperative', assignments: [{ assignmentId: secondAssignmentId, role: 'livestock_recorder', scope: contributionScope(projectIds[1]!, 'create') }] });
    expect((await server.inject({ method: 'GET', url: `/projects/${projectIds[0]}/workspace`, headers: { 'x-test-actor': 'unassigned' } })).statusCode).toBe(404);

    const ended = await server.inject({ method: 'POST', url: `/projects/${projectIds[0]}/assignments/${firstAssignmentId}/ends`,
      payload: { reason: 'synthetic member left first project' } });
    expect(ended.statusCode, ended.body).toBe(201);
    expect((await server.inject({ method: 'GET', url: `/projects/${projectIds[0]}/workspace`, headers: { 'x-test-actor': 'member' } })).statusCode).toBe(404);
    expect((await server.inject({ method: 'GET', url: `/projects/${projectIds[1]}/workspace`, headers: { 'x-test-actor': 'member' } })).statusCode).toBe(200);

    const stored = await admin.query<{ assignment_id: string; assignment_version: number; active: boolean; change_reason: string | null }>(
      `SELECT assignment_id,assignment_version,active,change_reason FROM symphony.project_assignment_versions
        WHERE tenant_id=$1 AND assignment_id=ANY($2::uuid[]) ORDER BY assignment_id,assignment_version`,
      [tenantId, [firstAssignmentId, secondAssignmentId]],
    );
    expect(stored.rows.filter((row) => row.assignment_id === firstAssignmentId).map((row) => [row.assignment_version, row.active]))
      .toEqual([[1, true], [2, true], [3, false]]);
    expect(stored.rows.find((row) => row.assignment_id === firstAssignmentId && row.assignment_version === 2)?.change_reason)
      .toBe('synthetic scope narrows to read-only from March');
    const retainedScopes = await admin.query<{ assignment_version: number; contribution_scope: Record<string, unknown> }>(
      `SELECT assignment_version,contribution_scope FROM symphony.project_assignment_versions
        WHERE tenant_id=$1 AND assignment_id=$2 ORDER BY assignment_version`, [tenantId, firstAssignmentId]);
    expect(retainedScopes.rows.map((row) => [row.assignment_version, row.contribution_scope.operations])).toEqual([[1, ['create']], [2, ['read']], [3, ['read']]]);
    expect(stored.rows.find((row) => row.assignment_id === firstAssignmentId && row.assignment_version === 3)?.change_reason)
      .toBe('synthetic member left first project');
    expect(stored.rows.filter((row) => row.assignment_id === secondAssignmentId).map((row) => [row.assignment_version, row.active]))
      .toEqual([[1, true]]);

    const independentProjectAttempt = await server.inject({ method: 'POST', url: `/projects/${projectIds[2]}/assignments`,
      payload: { personId: memberPersonId, role: 'administrator', scope: contributionScope(projectIds[2]!, 'create') } });
    expect(independentProjectAttempt.statusCode).toBe(403);
    const memberOwnedView = await server.inject({ method: 'GET', url: `/projects/${projectIds[3]}/workspace` });
    expect(memberOwnedView.statusCode).toBe(200);
    expect(memberOwnedView.json()).toMatchObject({ ownerKind: 'member', ownerProfileId: memberProfileId,
      cooperativeOwnership: false, workspaceAccess: 'read_only', assignments: [] });
    const memberOwnedAdminAttempt = await server.inject({ method: 'POST', url: `/projects/${projectIds[3]}/assignments`,
      payload: { personId: memberPersonId, role: 'administrator', scope: contributionScope(projectIds[3]!, 'administer_project') } });
    expect(memberOwnedAdminAttempt.statusCode).toBe(403);
    const denied = await admin.query<{ action: string; reason_code: string }>(
      `SELECT action,reason_code FROM symphony.project_access_audit WHERE tenant_id=$1 AND project_id=ANY($2::uuid[]) ORDER BY occurred_at`,
      [tenantId, [projectIds[2], projectIds[3]]],
    );
    expect(denied.rows.map((row) => row.action)).toEqual(['assignment.create', 'assignment.create']);
    expect(denied.rows.every((row) => row.reason_code === 'project_not_cooperative_owned')).toBe(true);

    const observation = await new PostgresProjectAssignmentRepository(appPool).issue({ tenantId, actorUserId: officerUserId,
      projectId: projectIds[2]!, recipientTenantId, recipientOrganizationId,
      sourceAuthorizationEvidenceRef: 'SYN-OWNER-CONSENT-028', selectedFields: ['ownershipClass'] });
    expect(observation).toMatchObject({ recipientOrganizationId, workspace: 'cooperative',
      fields: { ownershipClass: 'independent_enterprise_project' }, sourceAuthorization: 'recorded' });
    expect(observation).not.toHaveProperty('sourceTenantId');
    expect(observation).not.toHaveProperty('sourceProjectId');
    const recipientCopy = await admin.query<{ tenant_id: string; recipient_organization_id: string; projection: Record<string, unknown> }>(
      `SELECT tenant_id,recipient_organization_id,projection FROM symphony.project_observations WHERE tenant_id=$1`, [recipientTenantId]);
    expect(recipientCopy.rows).toEqual([{ tenant_id: recipientTenantId, recipient_organization_id: recipientOrganizationId,
      projection: { ownershipClass: 'independent_enterprise_project' } }]);
    const sourceAuthorization = await admin.query<{ source_authorization_evidence_ref: string; selected_fields: string[] }>(
      `SELECT source_authorization_evidence_ref,selected_fields FROM symphony.project_observation_authorizations WHERE tenant_id=$1 AND project_id=$2`,
      [tenantId,projectIds[2]]);
    expect(sourceAuthorization.rows).toEqual([{ source_authorization_evidence_ref: 'SYN-OWNER-CONSENT-028', selected_fields: ['ownershipClass'] }]);
    await new PostgresProjectAssignmentRepository(appPool).list({ tenantId: recipientTenantId, actorUserId: recipientUserId, organizationId: recipientOrganizationId });
    const recipientView = await server.inject({ method: 'GET', url: `/cooperative/project-observations?organizationId=${recipientOrganizationId}`,
      headers: { 'x-test-recipient': 'true' } });
    expect(recipientView.statusCode, recipientView.body).toBe(200);
    expect(recipientView.json()).toMatchObject({ observations: [{ projectionId: observation['projectionId'],
      ownershipClass: 'independent_enterprise_project' }] });
  });
});
