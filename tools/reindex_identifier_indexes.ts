import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import pg from 'pg';
import { createIdentifierRepositoryFromEnvironment } from '../apps/api/src/identifier-key-composition.js';

export interface IdentifierReindexArguments {
  readonly tenantId: string;
  readonly retiringVersion: string;
  readonly batchSize: number;
}

export function parseIdentifierReindexArguments(argv: readonly string[], activeVersion?: string): IdentifierReindexArguments {
  if (argv.length < 2 || argv.length > 3) throw new TypeError('Usage: npm run db:reindex:identifiers -- <tenant-uuid> <openbao-hmac-version> [batch-size]');
  const [tenantId, retiringVersion, rawBatchSize] = argv;
  if (!tenantId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(tenantId)) throw new TypeError('Tenant ID must be a UUID.');
  if (!retiringVersion || !/^openbao-hmac-v[1-9]\d*$/.test(retiringVersion)) throw new TypeError('Retiring version must name a supported OpenBao HMAC key version.');
  if (activeVersion && retiringVersion === activeVersion) throw new TypeError('The active OpenBao HMAC version cannot be retired.');
  const batchSize = rawBatchSize === undefined ? 100 : Number(rawBatchSize);
  if (!Number.isSafeInteger(batchSize) || batchSize < 1 || batchSize > 500) throw new RangeError('Batch size must be an integer from 1 to 500.');
  return { tenantId, retiringVersion, batchSize };
}

export function summarizeIdentifierReindexBatches(changedRowsPerBatch: readonly number[]): { readonly rowsReindexed: number; readonly batches: number } {
  if (changedRowsPerBatch.length === 0 || changedRowsPerBatch.some((rows) => !Number.isSafeInteger(rows) || rows < 0)) {
    throw new RangeError('Re-index batches must contain non-negative integer row counts.');
  }
  const rowsReindexed = changedRowsPerBatch.reduce((total, rows) => total + rows, 0);
  if (!Number.isSafeInteger(rowsReindexed)) throw new RangeError('Re-indexed row count exceeds the safe integer range.');
  const batches = Math.max(1, changedRowsPerBatch.filter((rows) => rows > 0).length);
  return { rowsReindexed, batches };
}

export interface IdentifierReindexRoleRow { readonly current_user: string; readonly rolsuper: boolean; readonly rolbypassrls: boolean; }

export function assertRestrictedIdentifierReindexRole(row: IdentifierReindexRoleRow | undefined): void {
  if (!row || row.current_user !== 'symphony_app' || row.rolsuper || row.rolbypassrls) {
    throw new TypeError('DATABASE_URL must authenticate as non-superuser, non-BYPASSRLS symphony_app.');
  }
}

export async function runIdentifierReindexCommand(environment: NodeJS.ProcessEnv, argv: readonly string[]): Promise<void> {
  const activeNumber = Number(environment['OPENBAO_TRANSIT_HMAC_ACTIVE_VERSION']);
  if (!Number.isSafeInteger(activeNumber) || activeNumber < 1) throw new TypeError('OPENBAO_TRANSIT_HMAC_ACTIVE_VERSION must be configured before re-indexing.');
  const activeVersion = `openbao-hmac-v${activeNumber}`;
  const args = parseIdentifierReindexArguments(argv, activeVersion);
  const databaseUrl = environment['DATABASE_URL']?.trim();
  if (!databaseUrl) throw new TypeError('DATABASE_URL must use the restricted application database role.');
  const pool = new pg.Pool({ connectionString: databaseUrl, max: 2 });
  try {
    const role = await pool.query<IdentifierReindexRoleRow>("SELECT current_user, r.rolsuper, r.rolbypassrls FROM pg_catalog.pg_roles r WHERE r.rolname = current_user");
    assertRestrictedIdentifierReindexRole(role.rows[0]);
    const { repository } = createIdentifierRepositoryFromEnvironment(pool, environment);
    const changedRowsPerBatch: number[] = [];
    while (true) {
      const changed = await repository.reindexTenant(args.tenantId, args.batchSize);
      changedRowsPerBatch.push(changed);
      if (changed === 0) break;
    }
    const { rowsReindexed, batches } = summarizeIdentifierReindexBatches(changedRowsPerBatch);
    const auditId = await repository.recordRotationCompletionAudit(args.tenantId, args.retiringVersion, rowsReindexed, batches);
    process.stdout.write(`${JSON.stringify({ tenantId: args.tenantId, retiringVersion: args.retiringVersion, rowsReindexed, batches, priorVersionRowsRemain: false, auditId })}\n`);
  } finally { await pool.end(); }
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : '';
if (invokedPath && pathToFileURL(invokedPath).href === import.meta.url) {
  runIdentifierReindexCommand(process.env, process.argv.slice(2)).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'Unknown re-index error.';
    console.error(`Identifier index re-index failed: ${message}`);
    process.exitCode = 1;
  });
}
