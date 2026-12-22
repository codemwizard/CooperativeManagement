import { validateContributionScope, type ContributionScope } from '../projects/contribution-scope.js';

export interface CooperativeProject {
  readonly id: string;
  readonly tenantId: string;
  readonly organizationId: string;
  readonly ownerProfileId: string;
  readonly ownerKind: 'cooperative' | 'member' | 'enterprise';
}

export interface ProjectAssignment {
  readonly id: string;
  readonly tenantId: string;
  readonly projectId: string;
  readonly personId: string;
  readonly role: string;
  readonly scope: ContributionScope;
  readonly version: number;
  readonly active: boolean;
}

export function assignMemberToProject(input: {
  readonly id: string; readonly project: CooperativeProject; readonly tenantId: string;
  readonly personId: string; readonly role: string; readonly scope: ContributionScope;
}): ProjectAssignment {
  if (!input.id.trim() || !input.personId.trim() || !input.role.trim()
    || input.tenantId !== input.project.tenantId) {
    throw new TypeError('A project assignment requires tenant-local project and member identities, role, and scope');
  }
  if (input.project.ownerKind !== 'cooperative') throw new Error('PROJECT_NOT_COOPERATIVE_OWNED');
  const scope = validateContributionScope(input.scope);
  if (scope.projectId !== input.project.id) throw new TypeError('Contribution scope project must match its assignment project');
  return { id: input.id, tenantId: input.tenantId, projectId: input.project.id,
    personId: input.personId, role: input.role, scope, version: 1, active: true };
}

export function endProjectAssignment(assignment: ProjectAssignment): ProjectAssignment {
  if (!assignment.active) throw new Error('PROJECT_ASSIGNMENT_NOT_ACTIVE');
  return { ...assignment, version: assignment.version + 1, active: false };
}

/** Membership and scope do not grant project administration or scope-edit authority. */
export function canAdministerProject(input: {
  readonly actorPersonId: string; readonly projectOwnerProfileId: string;
  readonly ownerPersonId?: string; readonly cooperativeOfficer: boolean;
  readonly ownerKind: CooperativeProject['ownerKind'];
}): boolean {
  if (!input.projectOwnerProfileId) return false;
  if (input.ownerKind === 'cooperative') return input.cooperativeOfficer;
  return input.ownerKind === 'member' && input.actorPersonId === input.ownerPersonId;
}

export function projectWorkspaceVisibleTo(input: {
  readonly project: CooperativeProject; readonly actorPersonId: string;
  readonly assignments: readonly ProjectAssignment[];
}): boolean {
  return input.project.ownerKind === 'cooperative' && input.assignments.some((assignment) =>
    assignment.tenantId === input.project.tenantId && assignment.projectId === input.project.id
    && assignment.personId === input.actorPersonId && assignment.active);
}

/** Cooperative staff may see that a member-owned project exists, but not acquire
 * project ownership or administrative authority from that projection. */
export function memberProjectProjectionVisibleTo(input: {
  readonly project: CooperativeProject; readonly tenantId: string;
  readonly cooperativeMember: boolean; readonly cooperativeOfficer: boolean;
}): boolean {
  return input.project.ownerKind === 'member' && input.project.tenantId === input.tenantId
    && input.cooperativeMember && input.cooperativeOfficer;
}
