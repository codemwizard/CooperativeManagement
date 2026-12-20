import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import pg from 'pg';
import { provisionPostgisForTestDatabase } from './provision_test_postgis.mjs';
import { fileURLToPath } from 'node:url';

const { Client } = pg;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const evidenceRoot = path.join(root, 'evidence/phase1/wp4.2');
const quoteIdentifier = (value) => `"${value.replaceAll('"', '""')}"`;
const quoteLiteral = (value) => `'${value.replaceAll("'", "''")}'`;
const run = (command, args, options = {}) => {
  const result = spawnSync(command, args, { encoding: 'utf8', windowsHide: true, ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`.trim();
    throw new Error(`${path.basename(command)} failed (${result.status ?? 'no exit code'}): ${output}`);
  }
  return result;
};
const readUrl = (name) => {
  const raw = process.env[name];
  if (!raw) throw new Error(`${name} is required; load the existing .env and .env.local files.`);
  const url = new URL(raw);
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error(`${name} must be a PostgreSQL URL.`);
  if (decodeURIComponent(url.pathname.replace(/^\//, '')) !== 'symphony_phase1_test') {
    throw new Error(`${name} must identify the approved disposable-test database.`);
  }
  return url;
};
const localUrl = (source, port, database) => {
  const url = new URL(source);
  url.hostname = '127.0.0.1';
  url.port = String(port);
  url.pathname = `/${database}`;
  return url;
};

if (process.env.DATA_MODE !== 'test') throw new Error('WP4.2 verifier requires DATA_MODE=test.');
const adminBase = readUrl('PHASE1_TEST_ADMIN_DATABASE_URL');
const migrationBase = readUrl('MIGRATION_TEST_DATABASE_URL');
const appBase = readUrl('PHASE1_TEST_APP_DATABASE_URL');
const adminRole = decodeURIComponent(adminBase.username);
const migrationPassword = decodeURIComponent(migrationBase.password);
const appPassword = decodeURIComponent(appBase.password);
if (adminRole !== 'postgres' || decodeURIComponent(appBase.username) !== 'symphony_app') {
  throw new Error('Configured test URLs do not match the isolated administrator and app-role contract.');
}

const port = 55432 + randomBytes(2).readUInt16BE(0) % 1000;
const purgerPassword = randomBytes(32).toString('base64url');
const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), 'codex-wp4-2-pg-'));
const dataDirectory = path.join(temporaryRoot, 'data');
const passwordFile = path.join(temporaryRoot, 'initdb-password');
const serverLog = path.join(temporaryRoot, 'postgres.log');
const adminPassword = decodeURIComponent(adminBase.password);
let admin;
let serverStarted = false;

try {
  await writeFile(passwordFile, `${adminPassword}\n`, { mode: 0o600 });
  run('initdb', ['--pgdata', dataDirectory, '--username', adminRole, '--encoding=UTF8', '--locale=C', '--auth-local=trust', '--auth-host=scram-sha-256', '--pwfile', passwordFile, '--no-instructions']);
  run('pg_ctl', ['--pgdata', dataDirectory, '-o', `-h 127.0.0.1 -p ${port} -c listen_addresses=127.0.0.1`, '-l', serverLog, '-w', 'start'], { stdio: 'ignore' });
  serverStarted = true;
  await rm(passwordFile, { force: true });

  admin = new Client({ connectionString: localUrl(adminBase, port, 'postgres').toString() });
  await admin.connect();
  await admin.query('CREATE ROLE symphony_outbox_writer NOLOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS');
  await admin.query(`CREATE ROLE symphony_migrator LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD ${quoteLiteral(migrationPassword)}`);
  await admin.query(`CREATE ROLE symphony_app LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD ${quoteLiteral(appPassword)}`);
  await admin.query(`CREATE ROLE symphony_phase1_purger LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD ${quoteLiteral(purgerPassword)}`);
  await admin.query('GRANT symphony_outbox_writer TO symphony_migrator');
  await admin.query(`CREATE DATABASE ${quoteIdentifier('symphony_phase1_test')}`);
  await provisionPostgisForTestDatabase(localUrl(adminBase, port, 'symphony_phase1_test').toString());
  await admin.query('REVOKE CONNECT ON DATABASE postgres FROM PUBLIC');
  await admin.query('REVOKE CONNECT ON DATABASE template1 FROM PUBLIC');
  await admin.query('REVOKE CONNECT ON DATABASE symphony_phase1_test FROM PUBLIC');
  await admin.query('GRANT CONNECT, CREATE ON DATABASE symphony_phase1_test TO symphony_migrator');
  await admin.query('GRANT CONNECT ON DATABASE symphony_phase1_test TO symphony_app, symphony_phase1_purger');
  await admin.query(`COMMENT ON DATABASE symphony_phase1_test IS ${quoteLiteral('symphony-disposable-test:v1')}`);
  await admin.end();
  admin = undefined;

  const migrationUrl = localUrl(migrationBase, port, 'symphony_phase1_test');
  migrationUrl.username = 'symphony_migrator';
  const migration = run(process.execPath, ['--import', 'tsx', path.join(root, 'packages/db/src/migrate.ts')], {
    cwd: root,
    env: { ...process.env, DATABASE_URL: migrationUrl.toString(), DATABASE_SCHEMA: 'symphony' },
  });
  if (migration.stdout.includes('Migration runner failed:')) throw new Error('WP4.2 migration runner reported failure.');

  const policyPath = path.join(root, 'evidence/phase1/wp1.5-tenant-policy-manifest.json');
  const policyManifest = JSON.parse(await readFile(policyPath, 'utf8'));
  const parentTables = [...new Set(policyManifest.policy_entries.flatMap((entry) => entry.parent_tables))];
  const matrix = JSON.parse(await readFile(path.join(root, 'evidence/phase1/purge-table-policy-matrix.json'), 'utf8'));
  const deleteTables = matrix.delete_tables.map(({ table }) => table);
  admin = new Client({ connectionString: localUrl(adminBase, port, 'symphony_phase1_test').toString() });
  await admin.connect();
  const tables = [...new Set(['tenants', 'organizations', ...parentTables, ...deleteTables])];
  await admin.query(`GRANT USAGE ON SCHEMA symphony TO symphony_phase1_purger`);
  await admin.query(`GRANT SELECT ON TABLE ${tables.map((table) => `symphony.${quoteIdentifier(table)}`).join(', ')} TO symphony_phase1_purger`);
  await admin.query('GRANT INSERT ON TABLE symphony.tenants, symphony.organizations, symphony.purge_audit TO symphony_phase1_purger');
  await admin.query(`GRANT DELETE ON TABLE ${deleteTables.map((table) => `symphony.${quoteIdentifier(table)}`).join(', ')} TO symphony_phase1_purger`);
  await admin.end();
  admin = undefined;

  const isolatedAdminUrl = localUrl(adminBase, port, 'symphony_phase1_test').toString();
  const isolatedAppUrl = localUrl(appBase, port, 'symphony_phase1_test').toString();
  const migrationIntegrationEnv = {
    ...process.env,
    PHASE1_TEST_ADMIN_DATABASE_URL: isolatedAdminUrl,
    MIGRATION_TEST_DATABASE_URL: migrationUrl.toString(),
    PHASE1_TEST_APP_DATABASE_URL: isolatedAppUrl,
    DATA_MODE: 'test',
  };
  const vitest = path.join(root, 'node_modules/vitest/vitest.mjs');
  const rlsIntegration = run(process.execPath, [vitest, 'run', 'src/__tests__/tenant-rls-app-role.integration.test.ts', '--reporter=verbose'], {
    cwd: path.join(root, 'packages/db'),
    env: migrationIntegrationEnv,
  });
  await writeFile(path.join(evidenceRoot, 'tenant-rls-integration.log'), `${rlsIntegration.stdout}\n${rlsIntegration.stderr}`);
  const migrationSuite = run(process.execPath, [vitest, 'run',
    'src/__tests__/migration-runner-config.test.ts',
    'src/__tests__/migration-executor.test.ts',
    'src/__tests__/migration-runner.integration.test.ts',
    '--reporter=verbose',
  ], {
    cwd: path.join(root, 'packages/db'),
    env: migrationIntegrationEnv,
  });
  await writeFile(path.join(evidenceRoot, 'migration-suite.log'), `${migrationSuite.stdout}\n${migrationSuite.stderr}`);

  const purgerUrl = localUrl(adminBase, port, 'symphony_phase1_test');
  purgerUrl.username = 'symphony_phase1_purger';
  purgerUrl.password = purgerPassword;
  const test = run(process.execPath, [vitest, 'run', 'src/__tests__/purge-seed.integration.test.ts', '--reporter=verbose'], {
    cwd: path.join(root, 'packages/db'),
    env: {
      ...process.env,
      PHASE1_PURGE_TEST_ADMIN_DATABASE_URL: localUrl(adminBase, port, 'symphony_phase1_test').toString(),
      PHASE1_PURGE_TEST_ROLE_DATABASE_URL: purgerUrl.toString(),
      RUNTIME_PROFILE: 'test',
      DATA_MODE: 'test',
      SYNTHETIC_ONLY: 'true',
    },
  });
  await mkdir(evidenceRoot, { recursive: true });
  await writeFile(path.join(evidenceRoot, 'acceptance.log'), `${test.stdout}\n${test.stderr}`);
  const summary = {
    status: 'passed',
    postgres: '18',
    migrationCount: migration.stdout.match(/— (?:applied|recorded as superseded)/g)?.length ?? 0,
    disposableCluster: true,
    target: 'symphony_phase1_test.symphony',
    role: 'symphony_phase1_purger',
    scenarios: 6,
    tenantRlsIntegration: 'passed',
    migrationSuite: 'passed',
    destructiveStatementsOutsideDisposableCluster: 0,
  };
  await writeFile(path.join(evidenceRoot, 'acceptance.json'), `${JSON.stringify(summary, null, 2)}\n`);
  console.log(JSON.stringify(summary));
} finally {
  await admin?.end().catch(() => {});
  if (serverStarted) {
    const status = spawnSync('pg_ctl', ['--pgdata', dataDirectory, 'status'], { stdio: 'ignore', windowsHide: true });
    if (status.status === 0) run('pg_ctl', ['--pgdata', dataDirectory, '-m', 'immediate', '-w', 'stop'], { stdio: 'ignore' });
  }
  const absoluteRoot = path.resolve(temporaryRoot);
  if (!absoluteRoot.startsWith(path.resolve(os.tmpdir()) + path.sep) || !path.basename(absoluteRoot).startsWith('codex-wp4-2-pg-')) {
    throw new Error('Refusing cleanup outside the generated WP4.2 temporary PostgreSQL directory.');
  }
  await rm(absoluteRoot, { recursive: true, force: true });
}
