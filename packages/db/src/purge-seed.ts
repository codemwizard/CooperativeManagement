import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type pg from 'pg';
import { preflightPurgeTarget } from './purge-target-guard.js';

export const WP4_2_FIXTURE = Object.freeze({
  tenantId: 'a1000000-0000-4000-8000-000000000001',
  organizationId: 'a2000000-0000-4000-8000-000000000001',
  tenantName: 'Phase 1 deterministic synthetic tenant',
  organizationName: 'Phase 1 deterministic synthetic cooperative',
  operationVersion: 'phase1-purge-seed-v1',
});

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const matrix = JSON.parse(readFileSync(path.join(root, 'evidence/phase1/purge-table-policy-matrix.json'), 'utf8')) as {
  delete_dependency_order: string[];
  delete_tables: { table: string; predicate: string }[];
  preserve_tables: string[];
  planned_preserve_tables: { table: string }[];
  audit_ledger: { table: string };
};
function tenantPredicate(table: string): string {
  const entry = matrix.delete_tables.find((candidate) => candidate.table === table);
  if (!entry || !entry.predicate) throw new Error(`No reviewed tenant predicate exists for purge table ${table}.`);
  let predicate = entry.predicate.replaceAll("NULLIF(current_setting('app.tenant_id', true), '')", '$1::text')
    .replaceAll('captured_test_tenant_id', '$1::uuid')
    .replaceAll('captured_test_tenant_organization_ids', '$2::uuid[]');
  if (predicate.includes('$2::uuid[]') && !predicate.includes('$1::')) predicate = `(${predicate}) AND $1::uuid IS NOT NULL`;
  return predicate;
}

function validateActorIdentity(actorIdentity: string): void {
  if (actorIdentity.trim() !== actorIdentity || actorIdentity.length < 1 || actorIdentity.length > 120) {
    throw new Error('Purge actor identity must be a non-empty controlled value of at most 120 characters.');
  }
}

export interface PurgeAndReseedOptions {
  connectionString: string;
  expectedHost: string;
  expectedPort: number;
  environment: Readonly<Record<string, string | undefined>>;
  actorIdentity: string;
  injectFailureAfterAudit?: boolean;
}

export interface PurgeAndReseedResult {
  targetTenantId: string;
  organizationId: string;
  affectedRows: Readonly<Record<string, number>>;
  operationVersion: string;
}

/** Purges only the fixed synthetic tenant and restores its stable baseline atomically. */
export async function purgeAndReseed(
  pool: pg.Pool,
  options: PurgeAndReseedOptions,
): Promise<PurgeAndReseedResult> {
  validateActorIdentity(options.actorIdentity);
  const client = await pool.connect();
  let inTransaction = false;
  try {
    await client.query('SET search_path TO symphony, public');
    await preflightPurgeTarget({
      client,
      environment: options.environment,
      connectionString: options.connectionString,
      expectedHost: options.expectedHost,
      expectedPort: options.expectedPort,
      deleteTables: matrix.delete_tables.map(({ table }) => table),
      preserveTables: [
        ...matrix.preserve_tables,
        ...matrix.planned_preserve_tables.map(({ table }) => table),
      ],
      auditTable: matrix.audit_ledger.table,
    });

    await client.query('BEGIN');
    inTransaction = true;
    await client.query("SELECT set_config('app.tenant_id', $1, true)", [WP4_2_FIXTURE.tenantId]);
    const tenant = await client.query<{ name: string }>(
      'SELECT name FROM symphony.tenants WHERE id=$1::uuid',
      [WP4_2_FIXTURE.tenantId],
    );
    if (tenant.rows.length > 0 && tenant.rows[0]?.name !== WP4_2_FIXTURE.tenantName) {
      throw new Error('Fixed synthetic tenant anchor has an unexpected name; purge refused.');
    }
    if (tenant.rows.length === 0) {
      await client.query(
        'INSERT INTO symphony.tenants (id, name) VALUES ($1::uuid, $2)',
        [WP4_2_FIXTURE.tenantId, WP4_2_FIXTURE.tenantName],
      );
    }
    const organizations = await client.query<{ id: string }>(
      'SELECT id FROM symphony.organizations WHERE tenant_id = $1::uuid ORDER BY id',
      [WP4_2_FIXTURE.tenantId],
    );
    const organizationIds = organizations.rows.map(({ id }) => id);
    const affectedRows: Record<string, number> = {};
    const unlinkedSessions = await client.query<{ affected_count: number }>(
      'SELECT symphony.revoke_unlink_test_tenant_sessions() AS affected_count',
    );
    affectedRows['auth_sessions_unlinked'] = unlinkedSessions.rows[0]?.affected_count ?? 0;
    const ordered = matrix.delete_dependency_order.filter((table) => matrix.delete_tables.some((entry) => entry.table === table));
    if (ordered.length !== matrix.delete_tables.length || new Set(ordered).size !== ordered.length) {
      throw new Error('Purge delete order does not exactly classify the reviewed table allowlist.');
    }

    for (const table of ordered) {
      const predicate = tenantPredicate(table);
      const result = await client.query(
        `DELETE FROM symphony.${table} WHERE ${predicate} RETURNING 1`,
        predicate.includes('$2') ? [WP4_2_FIXTURE.tenantId, organizationIds] : [WP4_2_FIXTURE.tenantId],
      );
      affectedRows[table] = result.rowCount ?? result.rows.length;
    }

    await client.query(
      `INSERT INTO symphony.organizations (id, tenant_id, name, organization_kind)
       VALUES ($1::uuid, $2::uuid, $3, 'cooperative')`,
      [WP4_2_FIXTURE.organizationId, WP4_2_FIXTURE.tenantId, WP4_2_FIXTURE.organizationName],
    );
    await client.query(
      `INSERT INTO symphony.purge_audit
         (actor_identity, target_database, target_schema, operation_version, table_counts)
       VALUES ($1, 'symphony_phase1_test', 'symphony', $2, $3::jsonb)`,
      [options.actorIdentity, WP4_2_FIXTURE.operationVersion, JSON.stringify(affectedRows)],
    );
    if (options.injectFailureAfterAudit) throw new Error('injected WP4.2 failure');
    await client.query('COMMIT');
    inTransaction = false;
    return Object.freeze({
      targetTenantId: WP4_2_FIXTURE.tenantId,
      organizationId: WP4_2_FIXTURE.organizationId,
      affectedRows: Object.freeze(affectedRows),
      operationVersion: WP4_2_FIXTURE.operationVersion,
    });
  } catch (error) {
    if (inTransaction) await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
