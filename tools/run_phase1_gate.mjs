import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { runRequiredCommand } from './phase1-gate-runner.mjs';
import { startTestOpenBao } from './test-openbao.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PHASE1_GATE_COMMANDS = [
  'verify:phase0', 'verify:phase1:contracts', 'verify:phase1:predecessors', 'verify:wp1.7',
  'typecheck:v4', 'build:workspace', 'verify:arch', 'test:unit', 'test:db:migrations', 'test:db --workspace @symphony/db',
  'test:api', 'test:workspace', 'test:wp6.1', 'test:bdd:phase1', 'verify:wp1.6', 'verify:wp6.1',
  'test:wp5.5', 'verify:trace', 'test:a11y', 'test:login:api', 'verify:legacy-floor', 'test:e2e',
];

export async function withLocalTestMigrationMembership(baseEnv, fn, { Pool = pg.Pool } = {}) {
  const adminRaw = baseEnv.PHASE1_TEST_ADMIN_DATABASE_URL;
  const migrationRaw = baseEnv.MIGRATION_TEST_DATABASE_URL;
  if (!adminRaw || !migrationRaw) return fn();
  const adminId = new URL(adminRaw);
  const migrationId = new URL(migrationRaw);
  const databaseName = (url) => decodeURIComponent(url.pathname).replace(/^\//, '');
  if (adminId.hostname !== migrationId.hostname || adminId.port !== migrationId.port) {
    throw new Error('Local Phase 1 gate requires admin and migration URLs to target the same host and port.');
  }
  const dbName = databaseName(adminId);
  if (dbName !== databaseName(migrationId) || !/_test$/i.test(dbName)) {
    throw new Error('Local Phase 1 gate refuses non-test databases for temporary migration-role provisioning.');
  }
  const role = decodeURIComponent(migrationId.username);
  assert.match(role, /^[A-Za-z_][A-Za-z0-9_$]*$/, 'Migration role must be a simple SQL identifier.');
  const admin = new Pool({ connectionString: adminRaw, connectionTimeoutMillis: 3000 });
  let added = false;
  try {
    const { rows: adminRows } = await admin.query('SELECT rolsuper FROM pg_roles WHERE rolname = current_user');
    assert.equal(adminRows[0]?.rolsuper, true, 'Configured test admin role must be a PostgreSQL superuser.');
    const { rows: membership } = await admin.query(
      'SELECT pg_has_role($1, $2, $3) AS member',
      [role, 'symphony_outbox_writer', 'MEMBER'],
    );
    if (!membership[0]?.member) {
      await admin.query(`GRANT symphony_outbox_writer TO "${role}"`);
      added = true;
    }
  } finally {
    await admin.end();
  }

  let result;
  let gateError;
  try {
    result = await fn();
  } catch (error) {
    gateError = error;
  }

  let revokeError;
  if (added) {
    const cleanup = new Pool({ connectionString: adminRaw, connectionTimeoutMillis: 3000 });
    try {
      await cleanup.query(`REVOKE symphony_outbox_writer FROM "${role}"`);
    } catch (error) {
      revokeError = error;
    } finally {
      await cleanup.end();
    }
  }
  if (gateError && revokeError) throw new AggregateError([gateError, revokeError], 'Gate failed and temporary migration membership cleanup also failed.');
  if (revokeError) throw revokeError;
  if (gateError) throw gateError;
  return result;
}

export async function withLocalPhase1GateEnvironment(fn, baseEnv = process.env) {
  if (baseEnv.GITHUB_ACTIONS === 'true') return fn(baseEnv);
  const openbao = await startTestOpenBao();
  try {
    return await withLocalTestMigrationMembership(baseEnv, () => fn({ ...baseEnv, ...openbao.environment }));
  } finally {
    await openbao.stop();
  }
}

export async function runPhase1Gate({
  candidateSha = process.env.PHASE1_CANDIDATE_SHA,
  wp17CandidateSha,
  run = runRequiredCommand,
  env = process.env,
} = {}) {
  assert.match(candidateSha ?? '', /^[0-9a-f]{40}$/i, 'Set PHASE1_CANDIDATE_SHA to the full clean candidate commit before running the Phase 1 gate.');
  const wp17Record = JSON.parse(await readFile(path.join(ROOT, 'evidence/phase1/wp1.7/task-evidence.json'), 'utf8'));
  const exactWp17Sha = wp17CandidateSha ?? wp17Record.commit ?? wp17Record.candidate?.implementation_commit;
  assert.match(exactWp17Sha ?? '', /^[0-9a-f]{40}$/i, 'WP1.7 evidence must identify its full exact candidate SHA.');
  for (const entry of PHASE1_GATE_COMMANDS) {
    const [script, ...fixedArgs] = entry.split(' ');
    const args = ['run', script];
    if (script === 'verify:wp1.7') args.push('--', exactWp17Sha);
    else if (fixedArgs.length) args.push(...fixedArgs);
    console.log(`\n> npm ${args.join(' ')}`);
    await run('npm', args, { cwd: ROOT, env });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  withLocalPhase1GateEnvironment((env) => runPhase1Gate({ env })).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
