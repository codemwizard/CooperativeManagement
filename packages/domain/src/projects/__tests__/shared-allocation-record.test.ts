import { describe, expect, it } from 'vitest';
import {
  adjustSharedAllocation,
  createSharedAllocation,
  SharedAllocationError,
  type SharedAllocationInput,
} from '../shared-allocation-record.js';

const source: SharedAllocationInput = {
  allocationId: 'allocation-a', tenantId: 'tenant-a', actorUserId: 'actor-a',
  sourceEventId: 'source-event-a', resourceId: 'resource-a', occurredAt: '2026-01-15T10:00:00.000Z',
  basis: { kind: 'quantity', unit: 'kg', total: '10.00' },
  allocations: [
    { projectId: 'project-a', amount: '4.00', unit: 'kg' },
    { projectId: 'project-b', amount: '6.00', unit: 'kg' },
  ],
};

describe('WP-V5-03 shared-allocation record', () => {
  it('creates a reconciled record with exactly one tenant-scoped source event', () => {
    const record = createSharedAllocation(source, []);
    expect(record).toMatchObject({ allocationId: 'allocation-a', tenantId: 'tenant-a', sourceEventId: 'source-event-a', version: 1 });
    expect(record.versions).toHaveLength(1);
    expect(record.versions[0]).toMatchObject({ version: 1, actorUserId: 'actor-a', reconciled: true });
    expect(() => createSharedAllocation(source, [{ tenantId: 'tenant-a', sourceEventId: 'source-event-a' }]))
      .toThrowError(new SharedAllocationError('DUPLICATE_SOURCE_EVENT'));
    expect(createSharedAllocation({ ...source, tenantId: 'tenant-b' }, [{ tenantId: 'tenant-a', sourceEventId: 'source-event-a' }]).tenantId)
      .toBe('tenant-b');
  });

  it('rejects non-reconciled, duplicate-project and malformed allocation lines', () => {
    expect(() => createSharedAllocation({ ...source, allocations: [{ projectId: 'project-a', amount: '9.00', unit: 'kg' }, { projectId: 'project-b', amount: '0.00', unit: 'kg' }] }, []))
      .toThrow(/reconcile/i);
    expect(() => createSharedAllocation({ ...source, allocations: [
      { projectId: 'project-a', amount: '4.00', unit: 'kg' }, { projectId: 'project-a', amount: '6.00', unit: 'kg' },
    ] }, [])).toThrow(/project/i);
    expect(() => createSharedAllocation({ ...source, occurredAt: 'yesterday' }, [])).toThrow(/UTC/i);
  });

  it('appends an immutable adjustment version and requires the current expected version', () => {
    const original = createSharedAllocation(source, []);
    const adjusted = adjustSharedAllocation(original, {
      expectedVersion: 1, actorUserId: 'actor-b', reason: 'Corrected synthetic usage split',
      allocations: [
        { projectId: 'project-a', amount: '5.00', unit: 'kg' },
        { projectId: 'project-b', amount: '5.00', unit: 'kg' },
      ],
    });
    expect(original.version).toBe(1);
    expect(original.versions[0]?.allocations).toEqual(source.allocations);
    expect(adjusted.version).toBe(2);
    expect(adjusted.versions.map((version) => [version.version, version.reason])).toEqual([
      [1, null], [2, 'Corrected synthetic usage split'],
    ]);
    expect(() => adjustSharedAllocation(adjusted, {
      expectedVersion: 1, actorUserId: 'actor-c', reason: 'Stale update', allocations: source.allocations,
    })).toThrow(/version conflict/i);
  });
});
