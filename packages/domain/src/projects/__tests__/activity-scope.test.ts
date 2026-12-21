import { describe, expect, it } from 'vitest';
import { authorizeActivityRecord } from '../activity-record.js';
import type { ContributionScopeVersion } from '../contribution-scope.js';

const scope = {
  projectId: 'project-a', activityClasses: ['planting'], recordTypes: ['field_activity'],
  operations: ['create'], locationIds: ['area-a'], agreementBases: ['cooperative-agreement'],
  effectiveFrom: '2026-01-01T00:00:00.000Z', effectiveUntil: null, restrictions: [],
} as const;
const versions: readonly ContributionScopeVersion[] = [
  { version: 1, scope },
  { version: 2, scope: { ...scope, operations: ['read'], effectiveFrom: '2026-03-01T00:00:00.000Z' } },
];
const request = {
  projectId: 'project-a', activityClass: 'planting', recordType: 'field_activity', operation: 'create',
  locationId: 'area-a', agreementBasis: 'cooperative-agreement', occurredAt: '2026-02-15T10:00:00.000Z',
};

describe('WP-V5-03 activity scope attribution', () => {
  it('authorizes an in-scope action and returns the exact immutable scope version', () => {
    expect(authorizeActivityRecord(versions, request)).toEqual({ allowed: true, scopeVersion: 1 });
  });

  it('reauthorizes against the version effective at the activity instant', () => {
    expect(authorizeActivityRecord(versions, { ...request, occurredAt: '2026-03-01T00:00:00.000Z' }))
      .toEqual({ allowed: false, reason: 'OPERATION_OUTSIDE_SCOPE' });
    expect(authorizeActivityRecord(versions, { ...request, locationId: 'unlinked-area' }))
      .toEqual({ allowed: false, reason: 'LOCATION_OUTSIDE_SCOPE' });
  });

  it('never grants administrative action through contribution scope', () => {
    expect(authorizeActivityRecord([{ version: 1, scope: { ...scope, operations: ['manage_assignments'] } }],
      { ...request, operation: 'manage_assignments' }))
      .toEqual({ allowed: false, reason: 'PRIVILEGED_OPERATION_NOT_GRANTED_BY_CONTRIBUTION_SCOPE' });
  });

  it('denies an activity when the assignment has no effective scope version', () => {
    expect(authorizeActivityRecord([], request)).toEqual({ allowed: false, reason: 'NO_EFFECTIVE_CONTRIBUTION_SCOPE' });
  });
});
