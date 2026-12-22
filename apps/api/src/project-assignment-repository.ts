import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import { assignMemberToProject, createSyntheticProjectObservation, endProjectAssignment, type CooperativeProject, type ProjectAssignment } from '@symphony/domain';
import { validateContributionScope, type ContributionScope } from '@symphony/domain';

export class ProjectAssignmentError extends Error {
  constructor(readonly code: 'NOT_FOUND' | 'NOT_AUTHORIZED' | 'CONFLICT' | 'INVALID') {
    super(code); this.name = 'ProjectAssignmentError';
  }
}

export interface ProjectAssignmentPort {
  assign(input: { tenantId: string; actorUserId: string; projectId: string; personId: string; role: string; scope: ContributionScope }): Promise<Record<string, unknown>>;
  updateScope(input: { tenantId: string; actorUserId: string; projectId: string; assignmentId: string; scope: ContributionScope; reason: string }): Promise<Record<string, unknown>>;
  end(input: { tenantId: string; actorUserId: string; projectId: string; assignmentId: string; reason: string }): Promise<Record<string, unknown>>;
  workspace(input: { tenantId: string; actorUserId: string; projectId: string }): Promise<Record<string, unknown>>;
}

/** Tenant-scoped persistence for cooperative project participation; contribution scope
 * limits actions but never grants project administration or ownership. */
export class PostgresProjectAssignmentRepository implements ProjectAssignmentPort {
  constructor(private readonly pool: Pool, private readonly now: () => Date = () => new Date()) {}

  issue(input: { tenantId: string; actorUserId: string; projectId: string; recipientOrganizationId: string;
    recipientTenantId: string; sourceAuthorizationEvidenceRef: string; selectedFields: readonly ['ownershipClass'] }) {
    return this.transaction(input.tenantId, async (client) => {
      const project = await this.project(client, input.tenantId, input.projectId);
      const ownerAuthorization = await client.query(
        `SELECT 1 FROM symphony.user_person_links l
           JOIN symphony.person_enterprise_relationships r ON r.person_id=l.person_id AND r.tenant_id=l.tenant_id
          WHERE l.tenant_id=$1::uuid AND l.user_id=$2::uuid AND l.unlinked_at IS NULL
            AND r.enterprise_id=$3::uuid AND r.authority IN ('owner','authorised_representative') LIMIT 1`,
        [input.tenantId, input.actorUserId, project.ownerProfileId],
      );
      if (!ownerAuthorization.rowCount) throw new ProjectAssignmentError('NOT_AUTHORIZED');
      const observation = createSyntheticProjectObservation({ project,
        sourceAuthorizationEvidenceRef: input.sourceAuthorizationEvidenceRef, selectedFields: input.selectedFields });
      const stored = await client.query<{ projection_id: string; authorization_id: string }>(
        `SELECT * FROM symphony.record_project_observation($1::uuid,$2::uuid,$3::uuid,$4,$5::uuid,$6::uuid,$7::jsonb,$8::jsonb)`,
        [input.tenantId,input.projectId,input.actorUserId,input.sourceAuthorizationEvidenceRef,
          input.recipientTenantId,input.recipientOrganizationId,JSON.stringify(input.selectedFields),JSON.stringify(observation.fields)],
      );
      return { projectionId: stored.rows[0]?.projection_id, recipientOrganizationId: input.recipientOrganizationId,
        workspace: 'cooperative', ...observation };
    });
  }

  async list(input: { tenantId: string; actorUserId: string; organizationId: string }) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      const authority = await client.query(
        `SELECT 1 FROM symphony.user_person_links l JOIN symphony.appointments a ON a.person_id=l.person_id AND a.organization_id=$3::uuid AND a.ended_at IS NULL
          JOIN symphony.position_catalog p ON p.id=a.position_id AND p.active
          JOIN symphony.organization_memberships m ON m.person_id=l.person_id AND m.organization_id=a.organization_id AND m.tenant_id=l.tenant_id AND m.status='active' AND m.ended_at IS NULL
         WHERE l.tenant_id=$1::uuid AND l.user_id=$2::uuid AND l.unlinked_at IS NULL AND a.started_at<=transaction_timestamp()
           AND p.code IN ('chairperson','vice_chairperson','secretary') LIMIT 1`,
        [input.tenantId,input.actorUserId,input.organizationId]);
      if (!authority.rowCount) throw new ProjectAssignmentError('NOT_AUTHORIZED');
      const result = await client.query<{ id: string; projection: Record<string, unknown>; received_at: Date }>(
        `SELECT id,projection,received_at FROM symphony.project_observations WHERE tenant_id=$1::uuid AND recipient_organization_id=$2::uuid ORDER BY received_at,id`,
        [input.tenantId,input.organizationId]);
      await client.query('COMMIT');
      return result.rows.map((row) => ({ projectionId: row.id, ...row.projection, receivedAt: row.received_at.toISOString() }));
    } catch (error) { await client.query('ROLLBACK').catch(()=>undefined); throw error; }
    finally { client.release(); }
  }

  assign(input: Parameters<ProjectAssignmentPort['assign']>[0]) {
    return this.transaction(input.tenantId, async (client) => {
      const project = await this.project(client, input.tenantId, input.projectId);
      if (project.ownerKind !== 'cooperative') throw new ProjectAssignmentError('NOT_AUTHORIZED');
      await this.assertOfficer(client, input.tenantId, input.actorUserId, project.organizationId);
      const member = await client.query(
        `SELECT 1 FROM symphony.organization_memberships
          WHERE tenant_id=$1::uuid AND organization_id=$2::uuid AND person_id=$3::uuid
            AND status='active' AND ended_at IS NULL`,
        [input.tenantId, project.organizationId, input.personId],
      );
      if (!member.rowCount) throw new ProjectAssignmentError('NOT_FOUND');
      const assignment = assignMemberToProject({ id: randomUUID(), project, tenantId: input.tenantId,
        personId: input.personId, role: input.role, scope: input.scope });
      const rowId = randomUUID();
      await client.query(
        `INSERT INTO symphony.project_assignment_versions
         (id,assignment_id,tenant_id,project_id,person_id,assignment_version,role_code,contribution_scope,active,assigned_by_actor_id)
         VALUES ($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::uuid,1,$6,$7::jsonb,true,$8::uuid)`,
        [rowId, assignment.id, input.tenantId, input.projectId, input.personId, assignment.role, JSON.stringify(assignment.scope), input.actorUserId],
      );
      await this.event(client, input.tenantId, assignment.id, 'ProjectAssignmentCreated', {
        actorId: input.actorUserId, projectId: input.projectId, personId: input.personId,
        role: assignment.role, scope: assignment.scope, version: 1,
      });
      return { assignmentId: assignment.id, projectId: assignment.projectId, membershipId: input.personId,
        role: assignment.role, scope: assignment.scope, assignmentVersion: 1, projectOwnerKind: project.ownerKind };
    }).catch(async (error: unknown) => {
      if (error instanceof ProjectAssignmentError && error.code === 'NOT_AUTHORIZED')
        await this.auditDenied(input.tenantId, input.actorUserId, input.projectId, 'assignment.create', 'project_not_cooperative_owned');
      throw error;
    });
  }

  updateScope(input: Parameters<ProjectAssignmentPort['updateScope']>[0]) {
    return this.transition(input, async (client, project, current) => {
      const updated: ProjectAssignment = { id: current.assignment_id, tenantId: input.tenantId,
        projectId: input.projectId, personId: current.person_id, role: current.role_code,
        scope: input.scope, version: current.assignment_version + 1, active: true };
      await this.insertVersion(client, input, project, current, updated, input.reason);
      await this.event(client, input.tenantId, current.assignment_id, 'ProjectAssignmentScopeChanged', {
        actorId: input.actorUserId, projectId: input.projectId, assignmentId: current.assignment_id,
        version: updated.version, scope: updated.scope, reason: input.reason,
      });
      return { assignmentId: updated.id, projectId: updated.projectId, role: updated.role,
        scope: updated.scope, assignmentVersion: updated.version, active: true };
    }).catch(async (error: unknown) => {
      if (error instanceof ProjectAssignmentError && error.code === 'NOT_AUTHORIZED')
        await this.auditDenied(input.tenantId, input.actorUserId, input.projectId, 'assignment.scope.modify', 'project_not_cooperative_owned');
      throw error;
    });
  }

  end(input: Parameters<ProjectAssignmentPort['end']>[0]) {
    return this.transition(input, async (client, project, current) => {
      const ended = endProjectAssignment({ id: current.assignment_id, tenantId: input.tenantId,
        projectId: input.projectId, personId: current.person_id, role: current.role_code,
        scope: validateContributionScope(current.contribution_scope), version: current.assignment_version, active: current.active });
      await this.insertVersion(client, input, project, current, ended, input.reason);
      await this.event(client, input.tenantId, current.assignment_id, 'ProjectAssignmentEnded', {
        actorId: input.actorUserId, projectId: input.projectId, assignmentId: current.assignment_id,
        version: ended.version, reason: input.reason,
      });
      return { assignmentId: ended.id, projectId: ended.projectId, assignmentVersion: ended.version,
        active: false, historicalActionsRetained: true };
    }).catch(async (error: unknown) => {
      if (error instanceof ProjectAssignmentError && error.code === 'NOT_AUTHORIZED')
        await this.auditDenied(input.tenantId, input.actorUserId, input.projectId, 'assignment.end', 'project_not_cooperative_owned');
      throw error;
    });
  }

  workspace(input: Parameters<ProjectAssignmentPort['workspace']>[0]) {
    return this.transaction(input.tenantId, async (client) => {
      const project = await this.project(client, input.tenantId, input.projectId);
      if (project.ownerKind === 'member') {
        const visible = await client.query(
          `SELECT 1 FROM symphony.user_person_links l
             JOIN symphony.organization_memberships m ON m.person_id=l.person_id AND m.tenant_id=l.tenant_id
             JOIN symphony.appointments a ON a.person_id=l.person_id AND a.organization_id=m.organization_id AND a.ended_at IS NULL
             JOIN symphony.position_catalog p ON p.id=a.position_id AND p.active
            WHERE l.tenant_id=$1::uuid AND l.user_id=$2::uuid AND l.unlinked_at IS NULL
              AND m.organization_id=$3::uuid AND m.status='active' AND m.ended_at IS NULL
              AND a.started_at<=transaction_timestamp() AND p.code IN ('chairperson','vice_chairperson','secretary') LIMIT 1`,
          [input.tenantId, input.actorUserId, project.organizationId],
        );
        if (!visible.rowCount) throw new ProjectAssignmentError('NOT_FOUND');
        const owner = await client.query<{ person_id: string }>(
          `SELECT person_id FROM symphony.member_operating_profiles WHERE tenant_id=$1::uuid AND id=$2::uuid`,
          [input.tenantId, project.ownerProfileId],
        );
        const personId = owner.rows[0]?.person_id;
        if (!personId) throw new ProjectAssignmentError('NOT_FOUND');
        return { projectId: project.id, ownerKind: 'member', ownerProfileId: project.ownerProfileId,
          cooperativeOwnership: false, workspaceAccess: 'read_only', assignments: [] };
      }
      const result = await client.query<{ person_id: string; role_code: string; contribution_scope: Record<string, unknown>; assignment_id: string; assignment_version: number }>(
        `SELECT a.person_id,a.role_code,a.contribution_scope,a.assignment_id,a.assignment_version
           FROM symphony.project_assignment_versions a
           JOIN symphony.user_person_links l ON l.person_id=a.person_id AND l.tenant_id=a.tenant_id
          WHERE a.tenant_id=$1::uuid AND a.project_id=$2::uuid AND l.user_id=$3::uuid AND l.unlinked_at IS NULL
            AND a.active AND a.assignment_version=(SELECT max(latest.assignment_version)
              FROM symphony.project_assignment_versions latest WHERE latest.tenant_id=a.tenant_id AND latest.assignment_id=a.assignment_id)
          ORDER BY a.assignment_id`, [input.tenantId, input.projectId, input.actorUserId],
      );
      if (!result.rowCount) throw new ProjectAssignmentError('NOT_FOUND');
      return { projectId: project.id, ownerKind: project.ownerKind, assignments: result.rows.map((row) => ({
        assignmentId: row.assignment_id, personId: row.person_id, role: row.role_code,
        scope: row.contribution_scope, assignmentVersion: row.assignment_version,
      })) };
    });
  }

  private async transition<T extends { assignmentId: string; actorUserId: string; projectId: string; tenantId: string }>(
    input: T,
    run: (client: PoolClient, project: CooperativeProject, current: {
      row_id: string; assignment_id: string; person_id: string; role_code: string;
      contribution_scope: Readonly<Record<string, unknown>>; assignment_version: number; active: boolean;
    }) => Promise<Record<string, unknown>>,
  ) {
    return this.transaction(input.tenantId, async (client) => {
      const project = await this.project(client, input.tenantId, input.projectId);
      if (project.ownerKind !== 'cooperative') throw new ProjectAssignmentError('NOT_AUTHORIZED');
      await this.assertOfficer(client, input.tenantId, input.actorUserId, project.organizationId);
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`${input.tenantId}:project-assignment:${input.assignmentId}`]);
      const result = await client.query<{
        row_id: string; assignment_id: string; person_id: string; role_code: string;
        contribution_scope: Readonly<Record<string, unknown>>; assignment_version: number; active: boolean;
      }>(
        `SELECT id AS row_id,assignment_id,person_id,role_code,contribution_scope,assignment_version,active
           FROM symphony.project_assignment_versions
          WHERE tenant_id=$1::uuid AND project_id=$2::uuid AND assignment_id=$3::uuid
          ORDER BY assignment_version DESC LIMIT 1`,
        [input.tenantId, input.projectId, input.assignmentId],
      );
      const current = result.rows[0];
      if (!current) throw new ProjectAssignmentError('NOT_FOUND');
      if (!current.active) throw new ProjectAssignmentError('CONFLICT');
      return run(client, project, current);
    });
  }

  private async insertVersion(client: PoolClient, input: { tenantId: string; actorUserId: string; projectId: string }, project: CooperativeProject,
    current: { row_id: string; assignment_id: string; person_id: string; role_code: string; assignment_version: number }, next: ProjectAssignment, reason: string) {
    if (Object.keys(next.scope).length === 0) throw new ProjectAssignmentError('INVALID');
    const rowId = randomUUID();
    await client.query(
      `INSERT INTO symphony.project_assignment_versions
       (id,assignment_id,tenant_id,project_id,person_id,assignment_version,role_code,contribution_scope,active,assigned_by_actor_id,supersedes,supersedes_tenant_id,change_reason)
       VALUES ($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::uuid,$6,$7,$8::jsonb,$9,$10::uuid,$11::uuid,$3::uuid,$12)`,
      [rowId, current.assignment_id, input.tenantId, project.id, current.person_id, next.version,
        next.role, JSON.stringify(next.scope), next.active, input.actorUserId, current.row_id, reason],
    );
  }

  private async project(client: PoolClient, tenantId: string, projectId: string): Promise<CooperativeProject & { organizationId: string }> {
    const result = await client.query<{ id: string; tenant_id: string; organization_id: string; owner_profile_id: string; owner_kind: CooperativeProject['ownerKind'] }>(
      `SELECT id,tenant_id,organization_id,owner_profile_id,owner_kind FROM symphony.projects
        WHERE tenant_id=$1::uuid AND id=$2::uuid`, [tenantId, projectId],
    );
    const row = result.rows[0];
    if (!row) throw new ProjectAssignmentError('NOT_FOUND');
    return { id: row.id, tenantId: row.tenant_id, organizationId: row.organization_id,
      ownerProfileId: row.owner_profile_id, ownerKind: row.owner_kind };
  }

  private async assertOfficer(client: PoolClient, tenantId: string, actorUserId: string, organizationId: string) {
    const result = await client.query(
      `SELECT 1 FROM symphony.user_person_links l
         JOIN symphony.appointments a ON a.person_id=l.person_id AND a.organization_id=$3::uuid AND a.ended_at IS NULL
         JOIN symphony.position_catalog p ON p.id=a.position_id AND p.active
         JOIN symphony.organizations o ON o.id=a.organization_id AND o.tenant_id=l.tenant_id AND o.organization_kind='cooperative'
        WHERE l.tenant_id=$1::uuid AND l.user_id=$2::uuid AND l.unlinked_at IS NULL
          AND a.started_at <= transaction_timestamp()
          AND p.code IN ('chairperson','vice_chairperson','secretary') LIMIT 1`,
      [tenantId, actorUserId, organizationId],
    );
    if (!result.rowCount) throw new ProjectAssignmentError('NOT_AUTHORIZED');
  }

  private async event(client: PoolClient, tenantId: string, assignmentId: string, type: string, payload: Record<string, unknown>) {
    const sequence = await client.query<{ next_sequence: number }>(
      `SELECT COALESCE(MAX(sequence),0)+1 AS next_sequence FROM symphony.domain_events
        WHERE tenant_id=$1::uuid AND aggregate_id=$2::uuid`, [tenantId, assignmentId],
    );
    await client.query(
      `INSERT INTO symphony.domain_events(tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
       VALUES ($1::uuid,$2::uuid,'project_assignment',$3,$4::jsonb,$5::timestamptz,$6)`,
      [tenantId, assignmentId, type, JSON.stringify(payload), this.now().toISOString(), sequence.rows[0]?.next_sequence ?? 1],
    );
  }

  private async auditDenied(tenantId: string, actorUserId: string, projectId: string, action: string, reason: string) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [tenantId]);
      await client.query(
        `INSERT INTO symphony.project_access_audit(tenant_id,project_id,actor_user_id,action,outcome,reason_code)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4,'denied',$5)`,
        [tenantId, projectId, actorUserId, action, reason],
      );
      await client.query('COMMIT');
    } catch (error) { await client.query('ROLLBACK').catch(() => undefined); throw error; }
    finally { client.release(); }
  }

  private async transaction<T>(tenantId: string, run: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [tenantId]);
      const result = await run(client); await client.query('COMMIT'); return result;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof ProjectAssignmentError) throw error;
      const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : '';
      if (error instanceof TypeError || (error instanceof Error && ['PROJECT_NOT_COOPERATIVE_OWNED', 'PROJECT_ASSIGNMENT_NOT_ACTIVE'].includes(error.message))) {
        throw new ProjectAssignmentError('INVALID');
      }
      if (code === '23503') throw new ProjectAssignmentError('NOT_FOUND');
      if (code === 'P0002') throw new ProjectAssignmentError('NOT_FOUND');
      if (code === '23514') throw new ProjectAssignmentError('INVALID');
      if (code === '23505') throw new ProjectAssignmentError('CONFLICT');
      throw error;
    } finally { client.release(); }
  }
}
