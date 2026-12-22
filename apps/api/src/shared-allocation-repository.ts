import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import {
  adjustSharedAllocation,
  createSharedAllocation,
  SharedAllocationError,
  reconcileAllocationLines,
  type SharedAllocationHistoryVersion,
  type SharedAllocationInput,
  type SharedAllocationRecord,
} from '@symphony/domain';

export class SharedAllocationRepositoryError extends Error {
  constructor(readonly code: 'NOT_FOUND' | 'NOT_AUTHORIZED' | 'CONFLICT' | 'INVALID', readonly reconciliation?: ReturnType<typeof reconcileAllocationLines>) {
    super(code);
    this.name = 'SharedAllocationRepositoryError';
  }
}

export type CreateSharedAllocationInput = Omit<SharedAllocationInput, 'allocationId' | 'allocations'> & {
  readonly allocations: readonly { readonly projectId: string; readonly amount: string }[];
};

export interface SharedAllocationRepositoryPort {
  create(input: CreateSharedAllocationInput): Promise<Record<string, unknown>>;
  adjust(input: { tenantId: string; actorUserId: string; allocationId: string; expectedVersion: number;
    reason: string; allocations: readonly { projectId: string; amount: string }[] }): Promise<Record<string, unknown>>;
}

/** Tenant-scoped shared source allocation persistence with append-only snapshots. */
export class PostgresSharedAllocationRepository implements SharedAllocationRepositoryPort {
  constructor(private readonly pool: Pool) {}

  create(input: CreateSharedAllocationInput) {
    const allocationId = randomUUID();
    const lines = input.allocations.map((line) => ({ ...line, unit: input.basis.unit }));
    const domainInput: SharedAllocationInput = { ...input, allocationId, allocations: lines };
    const reconciliation=reconcileAllocationLines({amount:input.basis.total,unit:input.basis.unit,basis:input.basis.kind,lines});
    if(!reconciliation.reconciled) throw new SharedAllocationRepositoryError('INVALID',reconciliation);
    const validated = createSharedAllocation(domainInput, []);
    return this.transaction(input.tenantId, async (client) => {
      await this.assertProjectAuthority(client, input.tenantId, input.actorUserId, lines.map((line) => line.projectId));
      const sourceEventId = randomUUID();
      const source = await client.query(
        `INSERT INTO symphony.domain_events(id,tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
         VALUES($1::uuid,$2::uuid,$3::uuid,'shared_source','SharedSourceRecorded',$4::jsonb,$5::timestamptz,1)
         ON CONFLICT (id) DO NOTHING RETURNING id`,
        [sourceEventId, input.tenantId, input.resourceId,
          JSON.stringify({ resourceId: input.resourceId, sourceReferenceId: input.sourceEventId }), input.occurredAt],
      );
      if (!source.rowCount) throw new SharedAllocationRepositoryError('CONFLICT');
      await client.query(
        `INSERT INTO symphony.shared_allocations
         (id,tenant_id,source_event_id,source_reference_id,resource_id,occurred_at,basis_kind,unit,source_total,created_by_actor_id)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::uuid,$6::timestamptz,$7,$8,$9::numeric,$10::uuid)`,
        [allocationId, input.tenantId, sourceEventId, input.sourceEventId, input.resourceId, input.occurredAt,
          input.basis.kind, input.basis.unit, input.basis.total, input.actorUserId],
      );
      await this.insertVersion(client, validated, 1, input.actorUserId, null, lines);
      await this.event(client, input.tenantId, allocationId, 'SharedAllocationCreated', {
        sourceEventId: input.sourceEventId, projectIds: lines.map((line) => line.projectId), basis: input.basis,
      });
      return { allocationId, sourceEventId: input.sourceEventId, version: 1, allocationsReconciled: true };
    }).catch((error: unknown) => this.mapError(error));
  }

  adjust(input: Parameters<SharedAllocationRepositoryPort['adjust']>[0]) {
    return this.transaction(input.tenantId, async (client) => {
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`${input.tenantId}:shared-allocation:${input.allocationId}`]);
      const result = await client.query<{
        id: string; tenant_id: string; source_event_id: string; resource_id: string; occurred_at: Date;
        basis_kind: string; unit: string; source_total: string;
      }>(
        `SELECT id,tenant_id,source_event_id,resource_id,occurred_at,basis_kind,unit,source_total
           FROM symphony.shared_allocations WHERE tenant_id=$1::uuid AND id=$2::uuid`, [input.tenantId, input.allocationId],
      );
      const root = result.rows[0];
      if (!root) throw new SharedAllocationRepositoryError('NOT_FOUND');
      const historyRows = await client.query<{
        version: number; actor_user_id: string; change_reason: string | null;
        project_id: string; amount: string; unit: string;
      }>(
        `SELECT v.version,v.actor_user_id,v.change_reason,l.project_id,l.amount,l.unit
           FROM symphony.shared_allocation_versions v
           JOIN symphony.shared_allocation_lines l ON l.tenant_id=v.tenant_id AND l.allocation_version_id=v.id
          WHERE v.tenant_id=$1::uuid AND v.allocation_id=$2::uuid ORDER BY v.version,l.project_id`,
        [input.tenantId, input.allocationId],
      );
      const versions: SharedAllocationHistoryVersion[] = [];
      for (const row of historyRows.rows) {
        let version = versions.find((item) => item.version === row.version);
        if (!version) {
          version = { version: row.version, actorUserId: row.actor_user_id, reason: row.change_reason, allocations: [], reconciled: true };
          versions.push(version);
        }
        (version.allocations as { projectId: string; amount: string; unit: string }[]).push({ projectId: row.project_id, amount: row.amount, unit: row.unit });
      }
      const current: SharedAllocationRecord = {
        allocationId: root.id, tenantId: root.tenant_id, sourceEventId: root.source_event_id,
        resourceId: root.resource_id, occurredAt: root.occurred_at.toISOString(),
        basis: { kind: root.basis_kind, unit: root.unit, total: root.source_total },
        version: versions.at(-1)?.version ?? 0, versions,
      };
      let adjusted: SharedAllocationRecord;
      try {
        adjusted = adjustSharedAllocation(current, { expectedVersion: input.expectedVersion, actorUserId: input.actorUserId,
          reason: input.reason, allocations: input.allocations.map((line) => ({ ...line, unit: root.unit })) });
      } catch (error) { throw error; }
      const lines = adjusted.versions.at(-1)!.allocations;
      await this.assertProjectAuthority(client, input.tenantId, input.actorUserId, lines.map((line) => line.projectId));
      await this.insertVersion(client, adjusted, adjusted.version, input.actorUserId, input.reason, lines);
      await this.event(client, input.tenantId, input.allocationId, 'SharedAllocationAdjusted', {
        version: adjusted.version, reason: input.reason, projectIds: lines.map((line) => line.projectId),
      });
      return { allocationId: input.allocationId, version: adjusted.version, allocationsReconciled: true };
    }).catch((error: unknown) => this.mapError(error));
  }

  private async assertProjectAuthority(client: PoolClient, tenantId: string, actorUserId: string, projectIds: readonly string[]) {
    if (projectIds.length < 2 || new Set(projectIds).size !== projectIds.length) throw new SharedAllocationRepositoryError('INVALID');
    const projects = await client.query<{ id: string; organization_id: string; owner_kind: string }>(
      `SELECT id,organization_id,owner_kind FROM symphony.projects
        WHERE tenant_id=$1::uuid AND id=ANY($2::uuid[])`, [tenantId, projectIds],
    );
    if (projects.rowCount !== projectIds.length) throw new SharedAllocationRepositoryError('NOT_FOUND');
    for (const project of projects.rows) {
      if (project.owner_kind !== 'cooperative') throw new SharedAllocationRepositoryError('NOT_AUTHORIZED');
      const authority = await client.query(
        `SELECT 1 FROM symphony.user_person_links l
           JOIN symphony.appointments a ON a.person_id=l.person_id AND a.organization_id=$3::uuid AND a.ended_at IS NULL
           JOIN symphony.position_catalog p ON p.id=a.position_id AND p.active
           JOIN symphony.organizations o ON o.id=a.organization_id AND o.tenant_id=l.tenant_id AND o.organization_kind='cooperative'
          WHERE l.tenant_id=$1::uuid AND l.user_id=$2::uuid AND l.unlinked_at IS NULL
            AND a.started_at <= transaction_timestamp()
            AND p.code IN ('chairperson','vice_chairperson','secretary') LIMIT 1`,
        [tenantId, actorUserId, project.organization_id],
      );
      if (!authority.rowCount) throw new SharedAllocationRepositoryError('NOT_AUTHORIZED');
    }
  }

  private async insertVersion(client: PoolClient, record: SharedAllocationRecord, version: number, actorUserId: string,
    reason: string | null, lines: readonly { projectId: string; amount: string; unit: string }[]) {
    const inserted = await client.query<{ id: string }>(
      `INSERT INTO symphony.shared_allocation_versions(tenant_id,allocation_id,version,actor_user_id,change_reason)
       VALUES($1::uuid,$2::uuid,$3,$4::uuid,$5) RETURNING id`,
      [record.tenantId, record.allocationId, version, actorUserId, reason],
    );
    const versionId = inserted.rows[0]!.id;
    for (const line of lines) {
      await client.query(
        `INSERT INTO symphony.shared_allocation_lines(tenant_id,allocation_version_id,allocation_id,version,project_id,amount,unit)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5::uuid,$6::numeric,$7)`,
        [record.tenantId, versionId, record.allocationId, version, line.projectId, line.amount, line.unit],
      );
    }
  }

  private async event(client: PoolClient, tenantId: string, aggregateId: string, type: string, payload: Record<string, unknown>) {
    const sequence = await client.query<{ next_sequence: string }>(
      `SELECT COALESCE(MAX(sequence),0)+1 AS next_sequence FROM symphony.domain_events
        WHERE tenant_id=$1::uuid AND aggregate_id=$2::uuid`, [tenantId, aggregateId],
    );
    await client.query(
      `INSERT INTO symphony.domain_events(tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
       VALUES($1::uuid,$2::uuid,'shared_allocation',$3,$4::jsonb,transaction_timestamp(),$5::bigint)`,
      [tenantId, aggregateId, type, JSON.stringify(payload), sequence.rows[0]?.next_sequence ?? '1'],
    );
  }

  private async transaction<T>(tenantId: string, run: (client: PoolClient) => Promise<T>) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [tenantId]);
      const value = await run(client);
      await client.query('COMMIT');
      return value;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally { client.release(); }
  }

  private mapError(error: unknown): never {
    if (error instanceof SharedAllocationRepositoryError) throw error;
    if (error instanceof SharedAllocationError) {
      if (error.code === 'DUPLICATE_SOURCE_EVENT') throw new SharedAllocationRepositoryError('CONFLICT');
      throw new SharedAllocationRepositoryError('INVALID');
    }
    if (error instanceof Error && error.message.includes('version conflict')) throw new SharedAllocationRepositoryError('CONFLICT');
    const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : '';
    if (code === '23505') throw new SharedAllocationRepositoryError('CONFLICT');
    if (code === '23503' || code === 'P0002') throw new SharedAllocationRepositoryError('NOT_FOUND');
    if (code === '23514' || error instanceof TypeError) throw new SharedAllocationRepositoryError('INVALID');
    throw error;
  }
}
