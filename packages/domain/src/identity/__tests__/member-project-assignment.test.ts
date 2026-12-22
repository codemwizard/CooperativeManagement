import { describe, expect, it } from 'vitest';
import { assignMemberToProject, canAdministerProject, endProjectAssignment, memberProjectProjectionVisibleTo, projectWorkspaceVisibleTo } from '../project-membership.js';
import { createSyntheticProjectObservation } from '../project-observation.js';

const project = { id: 'project-a', tenantId: 'tenant-a', organizationId: 'coop-a', ownerProfileId: 'enterprise-a', ownerKind: 'cooperative' as const };
const scope = (projectId: string, operation: string) => ({ projectId, activityClasses: ['planting'], recordTypes: ['field_activity'],
  operations: [operation], locationIds: ['site-a'], agreementBases: ['synthetic-cooperative-agreement'],
  effectiveFrom: '2026-01-01T00:00:00.000Z', effectiveUntil: null, restrictions: [] });

describe('WP-V5-01 cooperative project participation', () => {
  it('creates a tenant-local assignment whose contribution scope is not project ownership', () => {
    const assignment = assignMemberToProject({ id: 'assignment-a', project, tenantId: 'tenant-a',
      personId: 'person-a', role: 'field_contributor', scope: scope(project.id, 'create') });
    expect(assignment).toMatchObject({ tenantId: 'tenant-a', projectId: 'project-a', role: 'field_contributor', active: true });
    expect(project.ownerKind).toBe('cooperative');
  });

  it('rejects cross-tenant and non-cooperative assignment inputs', () => {
    expect(() => assignMemberToProject({ id: 'assignment-a', project, tenantId: 'tenant-b',
      personId: 'person-a', role: 'member', scope: scope(project.id, 'read') })).toThrow();
    expect(() => assignMemberToProject({ id: 'assignment-a', project: { ...project, ownerKind: 'member' }, tenantId: 'tenant-a',
      personId: 'person-a', role: 'member', scope: scope(project.id, 'read') })).toThrow('PROJECT_NOT_COOPERATIVE_OWNED');
  });

  it('ends one project assignment without making it visible in that workspace', () => {
    const assignment = assignMemberToProject({ id: 'assignment-a', project, tenantId: 'tenant-a',
      personId: 'person-a', role: 'field_contributor', scope: scope(project.id, 'create') });
    const ended = endProjectAssignment(assignment);
    expect(ended).toMatchObject({ version: 2, active: false });
    expect(projectWorkspaceVisibleTo({ project, actorPersonId: 'person-a', assignments: [ended] })).toBe(false);
  });

  it('does not expose workspace to an unassigned member', () => {
    const assignment = assignMemberToProject({ id: 'assignment-a', project, tenantId: 'tenant-a',
      personId: 'person-a', role: 'field_contributor', scope: scope(project.id, 'create') });
    expect(projectWorkspaceVisibleTo({ project, actorPersonId: 'person-b', assignments: [assignment] })).toBe(false);
  });

  it('does not grant a cooperative officer administration over member or independent enterprise projects', () => {
    expect(canAdministerProject({ actorPersonId: 'officer', projectOwnerProfileId: 'enterprise', ownerKind: 'enterprise', cooperativeOfficer: true })).toBe(false);
    expect(canAdministerProject({ actorPersonId: 'officer', projectOwnerProfileId: 'member-profile', ownerKind: 'member', ownerPersonId: 'member', cooperativeOfficer: true })).toBe(false);
    expect(canAdministerProject({ actorPersonId: 'officer', projectOwnerProfileId: 'cooperative', ownerKind: 'cooperative', cooperativeOfficer: true })).toBe(true);
  });

  it('issues only the selected allow-listed source projection', () => {
    const observation = createSyntheticProjectObservation({ project: { ...project, ownerKind: 'enterprise' },
      sourceAuthorizationEvidenceRef: 'SYN-AUTH-028', selectedFields: ['ownershipClass'] });
    expect(observation.fields).toEqual({ ownershipClass: 'independent_enterprise_project' });
    expect(observation.sourceTenantLoginCreated).toBe(false);
    expect(() => createSyntheticProjectObservation({ project: { ...project, ownerKind: 'enterprise' },
      sourceAuthorizationEvidenceRef: 'SYN-AUTH-028', selectedFields: ['ownershipClass', 'other'] as never })).toThrow();
  });

  it('limits default member-project observability to a cooperative officer in the same tenant', () => {
    expect(memberProjectProjectionVisibleTo({ project: { ...project, ownerKind: 'member' }, tenantId: 'tenant-a', cooperativeMember: true, cooperativeOfficer: true })).toBe(true);
    expect(memberProjectProjectionVisibleTo({ project: { ...project, ownerKind: 'member' }, tenantId: 'tenant-b', cooperativeMember: true, cooperativeOfficer: true })).toBe(false);
  });
});
