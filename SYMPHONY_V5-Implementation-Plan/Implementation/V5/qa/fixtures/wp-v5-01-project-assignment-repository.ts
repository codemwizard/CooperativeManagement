import { randomUUID } from 'node:crypto';
import { assignMemberToProject, createSyntheticProjectObservation, endProjectAssignment, projectWorkspaceVisibleTo, type CooperativeProject, type ProjectAssignment } from '@symphony/domain';
import type { ProjectAssignmentPort } from '../../../../../apps/api/src/project-assignment-repository.js';

const tenantId = '00000000-0000-4000-8000-000000000201';
const organizationId = '00000000-0000-4000-8000-000000000203';
const memberPersonId = '00000000-0000-4000-8000-000000000301';
const officerUserId = '00000000-0000-4000-8000-000000000202';
const memberUserId = '00000000-0000-4000-8000-000000000209';
const unassignedUserId = '00000000-0000-4000-8000-000000000210';

export const projectFixtureIds = {
  firstProject: '00000000-0000-4000-8000-000000000401',
  secondProject: '00000000-0000-4000-8000-000000000402',
  independentEnterpriseProject: '00000000-0000-4000-8000-000000000403',
  memberOwnedProject: '00000000-0000-4000-8000-000000000404',
  memberPersonId, officerUserId, memberUserId, unassignedUserId,
};

/** Real domain rules and tenant-local state for API-boundary acceptance; SQL/RLS is
 * covered separately by the PostgreSQL integration suite. */
export class SyntheticProjectAssignmentRepository implements ProjectAssignmentPort {
  readonly projects = new Map<string, CooperativeProject>([
    [projectFixtureIds.firstProject, { id: projectFixtureIds.firstProject, tenantId, organizationId,
      ownerProfileId: '00000000-0000-4000-8000-000000000211', ownerKind: 'cooperative' }],
    [projectFixtureIds.secondProject, { id: projectFixtureIds.secondProject, tenantId, organizationId,
      ownerProfileId: '00000000-0000-4000-8000-000000000211', ownerKind: 'cooperative' }],
    [projectFixtureIds.independentEnterpriseProject, { id: projectFixtureIds.independentEnterpriseProject, tenantId, organizationId,
      ownerProfileId: '00000000-0000-4000-8000-000000000213', ownerKind: 'enterprise' }],
    [projectFixtureIds.memberOwnedProject, { id: projectFixtureIds.memberOwnedProject, tenantId, organizationId,
      ownerProfileId: '00000000-0000-4000-8000-000000000214', ownerKind: 'member' }],
  ]);
  readonly userPerson = new Map([[memberUserId, memberPersonId], [unassignedUserId, '00000000-0000-4000-8000-000000000212']]);
  readonly assignments = new Map<string, ProjectAssignment>();
  readonly versions: { assignmentId: string; version: number; active: boolean; changeReason: string | null }[] = [];
  readonly accessAudit: { projectId: string; actorUserId: string; action: string; outcome: 'denied'; reason: string }[] = [];
  readonly observations: { projectionId: string; recipientOrganizationId: string; recipientTenantId: string; projection: Record<string, unknown> }[] = [];

  async issue(input: { tenantId: string; actorUserId: string; projectId: string; recipientOrganizationId: string;
    recipientTenantId: string; sourceAuthorizationEvidenceRef: string; selectedFields: readonly ['ownershipClass'] }) {
    const project = this.requireProject(input.tenantId, input.projectId);
    if (input.actorUserId !== officerUserId) throw Object.assign(new Error('NOT_AUTHORIZED'), { code: 'NOT_AUTHORIZED' });
    try {
      const observation = createSyntheticProjectObservation({ project,
        sourceAuthorizationEvidenceRef: input.sourceAuthorizationEvidenceRef, selectedFields: input.selectedFields });
      const projectionId = randomUUID();
      this.observations.push({ projectionId, recipientOrganizationId: input.recipientOrganizationId,
        recipientTenantId: input.recipientTenantId, projection: observation.fields });
      return { projectionId, recipientOrganizationId: input.recipientOrganizationId, workspace: 'cooperative', ...observation };
    } catch { throw Object.assign(new Error('INVALID'), { code: 'INVALID' }); }
  }

  async list(input: { tenantId: string; actorUserId: string; organizationId: string }) {
    if (input.actorUserId !== officerUserId) throw Object.assign(new Error('NOT_AUTHORIZED'), { code: 'NOT_AUTHORIZED' });
    return this.observations.filter((item) => item.recipientTenantId === input.tenantId && item.recipientOrganizationId === input.organizationId)
      .map((item) => ({ projectionId: item.projectionId, ...item.projection }));
  }

  async assign(input: Parameters<ProjectAssignmentPort['assign']>[0]) {
    this.assertOfficer(input.actorUserId);
    const project = this.requireProject(input.tenantId, input.projectId);
    if (project.ownerKind !== 'cooperative') {
      this.accessAudit.push({ projectId: project.id, actorUserId: input.actorUserId,
        action: 'assignment.create', outcome: 'denied', reason: 'project_not_cooperative_owned' });
      throw Object.assign(new Error('NOT_AUTHORIZED'), { code: 'NOT_AUTHORIZED' });
    }
    if (input.personId !== memberPersonId) throw Object.assign(new Error('NOT_FOUND'), { code: 'NOT_FOUND' });
    const assignment = assignMemberToProject({ id: randomUUID(), project, tenantId: input.tenantId,
      personId: input.personId, role: input.role, scope: input.scope });
    this.assignments.set(assignment.id, assignment);
    this.versions.push({ assignmentId: assignment.id, version: assignment.version, active: true, changeReason: null });
    return { assignmentId: assignment.id, projectId: project.id, membershipId: input.personId,
      role: assignment.role, scope: assignment.scope, assignmentVersion: assignment.version,
      projectOwnerKind: project.ownerKind };
  }

  async updateScope(input: Parameters<ProjectAssignmentPort['updateScope']>[0]) {
    this.assertOfficer(input.actorUserId);
    const assignment = this.requireAssignment(input.tenantId, input.projectId, input.assignmentId);
    const updated = { ...assignment, scope: { ...input.scope }, version: assignment.version + 1 };
    this.assignments.set(updated.id, updated);
    this.versions.push({ assignmentId: updated.id, version: updated.version, active: true, changeReason: input.reason });
    return { assignmentId: updated.id, projectId: updated.projectId, role: updated.role,
      scope: updated.scope, assignmentVersion: updated.version, active: true };
  }

  async end(input: Parameters<ProjectAssignmentPort['end']>[0]) {
    this.assertOfficer(input.actorUserId);
    const assignment = this.requireAssignment(input.tenantId, input.projectId, input.assignmentId);
    const ended = endProjectAssignment(assignment);
    this.assignments.set(ended.id, ended);
    this.versions.push({ assignmentId: ended.id, version: ended.version, active: false, changeReason: input.reason });
    return { assignmentId: ended.id, projectId: ended.projectId, assignmentVersion: ended.version,
      active: false, historicalActionsRetained: true };
  }

  async workspace(input: Parameters<ProjectAssignmentPort['workspace']>[0]) {
    const project = this.requireProject(input.tenantId, input.projectId);
    if (project.ownerKind === 'member' && input.actorUserId === officerUserId) {
      return { projectId: project.id, ownerKind: 'member', ownerProfileId: project.ownerProfileId,
        cooperativeOwnership: false, workspaceAccess: 'read_only', assignments: [] };
    }
    const personId = this.userPerson.get(input.actorUserId);
    const assignments = [...this.assignments.values()];
    if (!personId || !projectWorkspaceVisibleTo({ project, actorPersonId: personId, assignments })) {
      throw Object.assign(new Error('NOT_FOUND'), { code: 'NOT_FOUND' });
    }
    return { projectId: project.id, ownerKind: project.ownerKind, assignments: assignments
      .filter((assignment) => assignment.projectId === project.id && assignment.personId === personId && assignment.active)
      .map((assignment) => ({ assignmentId: assignment.id, personId: assignment.personId,
        role: assignment.role, scope: assignment.scope, assignmentVersion: assignment.version })) };
  }

  private requireProject(tenant: string, id: string) {
    const project = this.projects.get(id);
    if (!project || project.tenantId !== tenant) throw Object.assign(new Error('NOT_FOUND'), { code: 'NOT_FOUND' });
    return project;
  }

  private requireAssignment(tenant: string, projectId: string, assignmentId: string) {
    const assignment = this.assignments.get(assignmentId);
    if (!assignment || assignment.tenantId !== tenant || assignment.projectId !== projectId) {
      throw Object.assign(new Error('NOT_FOUND'), { code: 'NOT_FOUND' });
    }
    return assignment;
  }

  private assertOfficer(actorUserId: string) {
    if (actorUserId !== officerUserId) throw Object.assign(new Error('NOT_AUTHORIZED'), { code: 'NOT_AUTHORIZED' });
  }
}
