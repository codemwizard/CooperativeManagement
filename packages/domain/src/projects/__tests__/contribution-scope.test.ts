import { describe, expect, it } from 'vitest';
import {
  authorizeContributionAction,
  resolveContributionScopeVersion,
  validateContributionScope,
  type ContributionScopeVersion,
} from '../contribution-scope.js';

const scope = {
  projectId: 'project-a',
  activityClasses: ['planting'],
  recordTypes: ['field_activity'],
  operations: ['create', 'read'],
  locationIds: ['site-a', 'area-a'],
  agreementBases: ['synthetic-cooperative-agreement'],
  effectiveFrom: '2026-01-01T00:00:00.000Z',
  effectiveUntil: null,
  restrictions: ['no_project_administration'],
} as const;

describe('WP-V5-03 typed contribution scope', () => {
  it('requires every authorization dimension and canonical UTC effective instants', () => {
    expect(validateContributionScope(scope)).toEqual(scope);
    expect(() => validateContributionScope({ ...scope, operations: [] })).toThrow(/operations/i);
    expect(() => validateContributionScope({ ...scope, effectiveFrom: '2026-01-01' })).toThrow(/UTC/i);
    expect(() => validateContributionScope({ ...scope, effectiveUntil: '2025-12-31T23:59:59.999Z' })).toThrow(/effective/i);
  });

  it('authorizes only when all typed dimensions match and never grants administration', () => {
    const request = {
      projectId: 'project-a', activityClass: 'planting', recordType: 'field_activity',
      operation: 'create', locationId: 'area-a', agreementBasis: 'synthetic-cooperative-agreement',
      at: '2026-02-01T12:00:00.000Z',
    };
    expect(authorizeContributionAction(scope, request).allowed).toBe(true);
    expect(authorizeContributionAction(scope, { ...request, locationId: 'unlinked-area' }).allowed).toBe(false);
    expect(authorizeContributionAction(scope, { ...request, operation: 'manage_assignments' }).allowed).toBe(false);
    expect(authorizeContributionAction(scope, { ...request, at: '2025-12-31T23:59:59.999Z' }).allowed).toBe(false);
  });

  it('resolves the latest immutable version effective at the command instant and detects gaps', () => {
    const v1: ContributionScopeVersion = { version: 1, scope };
    const v2: ContributionScopeVersion = { version: 2, scope: { ...scope, operations: ['read'], effectiveFrom: '2026-03-01T00:00:00.000Z' } };
    expect(resolveContributionScopeVersion([v1, v2], '2026-02-28T23:59:59.999Z')?.version).toBe(1);
    expect(resolveContributionScopeVersion([v1, v2], '2026-03-01T00:00:00.000Z')?.version).toBe(2);
    expect(resolveContributionScopeVersion([], '2026-03-01T00:00:00.000Z')).toBeUndefined();
    const expired: ContributionScopeVersion = { version: 3, scope: { ...scope, effectiveFrom: '2026-04-01T00:00:00.000Z', effectiveUntil: '2026-05-01T00:00:00.000Z' } };
    expect(resolveContributionScopeVersion([v1, v2, expired], '2026-05-01T00:00:00.000Z')).toBeUndefined();
    expect(() => resolveContributionScopeVersion([v1, { ...v2, scope: { ...v2.scope, effectiveFrom: '2025-12-01T00:00:00.000Z' } }], '2026-02-15T00:00:00.000Z')).toThrow(/increase with effective time/i);
  });
});
