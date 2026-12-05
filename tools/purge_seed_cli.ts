import pg from 'pg';
import { purgeAndReseed } from '../packages/db/src/purge-seed.js';
import { formatPurgeSeedCliError, readPurgeSeedCliConfig } from '../packages/db/src/purge-seed-cli.js';

const { Pool } = pg;
let pool: pg.Pool | undefined;

try {
  const config = readPurgeSeedCliConfig(process.env);
  pool = new Pool({ connectionString: config.connectionString, max: 1 });
  const result = await purgeAndReseed(pool, config);
  process.stdout.write(`${JSON.stringify({
    status: 'completed',
    targetTenantId: result.targetTenantId,
    organizationId: result.organizationId,
    operationVersion: result.operationVersion,
    affectedRows: result.affectedRows,
  })}\n`);
} catch (error) {
  process.stderr.write(`${formatPurgeSeedCliError(error)}\n`);
  process.exitCode = 1;
} finally {
  await pool?.end().catch(() => undefined);
}
