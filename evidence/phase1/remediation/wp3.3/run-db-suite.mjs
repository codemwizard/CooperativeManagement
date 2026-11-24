import { spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import pg from 'pg';

const adminUrl = process.env.PHASE1_TEST_ADMIN_DATABASE_URL;
const migrationUrl = process.env.MIGRATION_TEST_DATABASE_URL;
if (process.env.DATA_MODE !== 'test' || !adminUrl || !migrationUrl) {
  throw new Error('Full DB verification requires DATA_MODE=test and the isolated administrator/migration URLs.');
}

const adminIdentity = new URL(adminUrl);
const migrationIdentity = new URL(migrationUrl);
const databaseName = decodeURIComponent(adminIdentity.pathname.replace(/^\//, ''));
const migrationDatabaseName = decodeURIComponent(migrationIdentity.pathname.replace(/^\//, ''));
const migrationRole = decodeURIComponent(migrationIdentity.username);
if (!databaseName.endsWith('_test') || databaseName !== migrationDatabaseName) {
  throw new Error('Refusing full DB suite outside the configured matching *_test database.');
}
if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(migrationRole)) {
  throw new Error('Migration URL role identifier is invalid.');
}

const admin = new pg.Client({ connectionString: adminUrl });
let membershipAdded = false;
let status = 1;
try {
  await admin.connect();
  const identity = await admin.query(
    `SELECT current_database() AS database_name,
            pg_catalog.pg_has_role($1::name, 'symphony_outbox_writer', 'SET') AS can_set_writer,
            EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = 'symphony_outbox_writer') AS writer_exists`,
    [migrationRole],
  );
  if (identity.rows[0]?.database_name !== databaseName || identity.rows[0]?.writer_exists !== true) {
    throw new Error('Migration role bootstrap is incomplete for the isolated database.');
  }
  if (identity.rows[0]?.can_set_writer !== true) {
    const role = `"${migrationRole.replaceAll('"', '""')}"`;
    await admin.query(`GRANT symphony_outbox_writer TO ${role}`);
    membershipAdded = true;
  }
  const npmCli = process.env.npm_execpath;
  const command = npmCli ? process.execPath : process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const args = npmCli
    ? [npmCli, 'run', 'test:db', '--workspace', '@symphony/db']
    : ['run', 'test:db', '--workspace', '@symphony/db'];
  const run = spawnSync(command, args, {
    cwd: process.cwd(), env: process.env, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024,
    shell: !npmCli && process.platform === 'win32',
  });
  if (run.error) throw run.error;
  status = run.status ?? 1;
  const output = `${run.stdout ?? ''}${run.stderr ?? ''}EXIT_CODE=${status}\n`;
  await writeFile('evidence/phase1/remediation/wp3.3/full-db-suite.log', output, 'utf8');
  process.stdout.write(output.split(/\r?\n/).slice(-22).join('\n'));
} finally {
  if (membershipAdded) {
    const role = `"${migrationRole.replaceAll('"', '""')}"`;
    await admin.query(`REVOKE symphony_outbox_writer FROM ${role}`).catch(() => undefined);
  }
  await admin.end().catch(() => undefined);
}
process.exitCode = status;
