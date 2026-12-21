import { reconcileAllocationLines, type AllocationLineAmount } from './shared-allocation.js';

export class SharedAllocationError extends Error {
  constructor(readonly code: 'DUPLICATE_SOURCE_EVENT' | 'INVALID' | 'VERSION_CONFLICT') {
    super(code);
    this.name = 'SharedAllocationError';
  }
}

export interface SharedAllocationBasis {
  readonly kind: string;
  readonly unit: string;
  readonly total: string;
}

export interface SharedAllocationInput {
  readonly allocationId: string;
  readonly tenantId: string;
  readonly actorUserId: string;
  readonly sourceEventId: string;
  readonly resourceId: string;
  readonly occurredAt: string;
  readonly basis: SharedAllocationBasis;
  readonly allocations: readonly (AllocationLineAmount & { readonly projectId: string })[];
}

export interface SharedAllocationHistoryVersion {
  readonly version: number;
  readonly actorUserId: string;
  readonly reason: string | null;
  readonly allocations: readonly (AllocationLineAmount & { readonly projectId: string })[];
  readonly reconciled: true;
}

export interface SharedAllocationRecord {
  readonly allocationId: string;
  readonly tenantId: string;
  readonly sourceEventId: string;
  readonly resourceId: string;
  readonly occurredAt: string;
  readonly basis: SharedAllocationBasis;
  readonly version: number;
  readonly versions: readonly SharedAllocationHistoryVersion[];
}

function canonicalUtc(value: string): boolean {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value)) return false;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString() === value;
}

function freezeLines(lines: readonly (AllocationLineAmount & { readonly projectId: string })[]) {
  return Object.freeze(lines.map((line) => Object.freeze({ projectId: line.projectId, amount: line.amount, unit: line.unit })));
}

function validateAllocation(basis: SharedAllocationBasis, lines: readonly (AllocationLineAmount & { readonly projectId: string })[]) {
  if (lines.length < 2) throw new SharedAllocationError('INVALID');
  if (lines.some((line) => !line.projectId.trim())) throw new SharedAllocationError('INVALID');
  if (new Set(lines.map((line) => line.projectId)).size !== lines.length) throw new Error('Allocation project lines must be unique.');
  const result = reconcileAllocationLines({ amount: basis.total, unit: basis.unit, basis: basis.kind, lines });
  if (!result.reconciled) throw new Error('Allocation lines must reconcile exactly to the declared source total.');
}

export function createSharedAllocation(
  input: SharedAllocationInput,
  existingSources: readonly { readonly tenantId: string; readonly sourceEventId: string }[],
): SharedAllocationRecord {
  if ([input.allocationId, input.tenantId, input.actorUserId, input.sourceEventId, input.resourceId].some((value) => !value.trim())) {
    throw new SharedAllocationError('INVALID');
  }
  if (!canonicalUtc(input.occurredAt)) throw new Error('Shared allocation occurredAt must be a canonical UTC instant.');
  if (existingSources.some((source) => source.tenantId === input.tenantId && source.sourceEventId === input.sourceEventId)) {
    throw new SharedAllocationError('DUPLICATE_SOURCE_EVENT');
  }
  validateAllocation(input.basis, input.allocations);
  const version: SharedAllocationHistoryVersion = Object.freeze({
    version: 1,
    actorUserId: input.actorUserId,
    reason: null,
    allocations: freezeLines(input.allocations),
    reconciled: true,
  });
  return Object.freeze({
    allocationId: input.allocationId,
    tenantId: input.tenantId,
    sourceEventId: input.sourceEventId,
    resourceId: input.resourceId,
    occurredAt: input.occurredAt,
    basis: Object.freeze({ ...input.basis }),
    version: 1,
    versions: Object.freeze([version]),
  });
}

export function adjustSharedAllocation(record: SharedAllocationRecord, input: {
  readonly expectedVersion: number;
  readonly actorUserId: string;
  readonly reason: string;
  readonly allocations: readonly (AllocationLineAmount & { readonly projectId: string })[];
}): SharedAllocationRecord {
  if (input.expectedVersion !== record.version) throw new Error('Shared allocation version conflict.');
  if (!input.actorUserId.trim() || !input.reason.trim()) throw new SharedAllocationError('INVALID');
  validateAllocation(record.basis, input.allocations);
  const nextVersion: SharedAllocationHistoryVersion = Object.freeze({
    version: record.version + 1,
    actorUserId: input.actorUserId,
    reason: input.reason.trim(),
    allocations: freezeLines(input.allocations),
    reconciled: true,
  });
  return Object.freeze({ ...record, version: nextVersion.version, versions: Object.freeze([...record.versions, nextVersion]) });
}
