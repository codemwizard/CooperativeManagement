import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';
import { fileURLToPath } from 'node:url';
import { localTestDatabaseUrl } from './phase0-migration-role.mjs';
import { wp43PostgresDockerSpec } from './wp4_3_postgres_docker.mjs';

const { Client } = pg;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const artifacts = path.resolve(process.env.WP4_3_ARTIFACT_DIR ?? path.join(root, 'artifacts/phase1/wp4.3'));
const report = path.join(artifacts, 'cucumber-report.json');
const quoteIdentifier = (value) => `"${value.replaceAll('"', '""')}"`;
const quoteLiteral = (value) => `'${value.replaceAll("'", "''")}'`;
const run = (command, args, options = {}) => {
  const result = spawnSync(command, args, { encoding: 'utf8', windowsHide: true, ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${path.basename(command)} failed (${result.status ?? 'no exit code'}): ${(result.stderr ?? '').slice(-4000)}`);
  return result;
};
const readUrl = (name) => localTestDatabaseUrl(process.env[name], name);
const localUrl = (source, port, database) => { const url = new URL(source); url.hostname = '127.0.0.1'; url.port = String(port); url.pathname = `/${database}`; return url; };
const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
async function connectToReadyPostgres(connectionString) {
  const deadline = Date.now() + 30_000;
  let lastError;
  while (Date.now() < deadline) {
    const client = new Client({ connectionString, connectionTimeoutMillis: 1_000 });
    try {
      await client.connect();
      return client;
    } catch (error) {
      lastError = error;
      await client.end().catch(() => undefined);
      await delay(500);
    }
  }
  throw new Error(`Disposable PostgreSQL Docker service did not become ready: ${lastError instanceof Error ? lastError.message : 'connection timeout'}`);
}
await mkdir(artifacts, { recursive: true });
await writeFile(report, '[]\n', 'utf8');
if (process.env.DATA_MODE !== 'test') throw new Error('WP4.3 verifier requires DATA_MODE=test.');
const adminBase = readUrl('PHASE1_TEST_ADMIN_DATABASE_URL');
const migrationBase = readUrl('MIGRATION_TEST_DATABASE_URL');
const appBase = readUrl('PHASE1_TEST_APP_DATABASE_URL');
const adminRole = decodeURIComponent(adminBase.username);
if (decodeURIComponent(appBase.username) !== 'symphony_app') throw new Error('Configured app database URL does not match the restricted app-role contract.');
const port = 55432 + randomBytes(2).readUInt16BE(0) % 1000;
const purgerPassword = randomBytes(32).toString('base64url');
const containerName = `codex-wp4-3-${randomBytes(6).toString('hex')}`;
const adminPassword = decodeURIComponent(adminBase.password);
let admin;
let containerStarted = false;
let cucumberResult;
try {
  const docker = wp43PostgresDockerSpec({ containerName, port, adminRole, adminPassword });
  run('docker', docker.args, { env: { ...process.env, ...docker.environment } });
  containerStarted = true;
  admin = await connectToReadyPostgres(localUrl(adminBase, port, 'postgres').toString());
  const migrationPassword = decodeURIComponent(migrationBase.password);
  const appPassword = decodeURIComponent(appBase.password);
  await admin.query('CREATE ROLE symphony_outbox_writer NOLOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS');
  await admin.query(`CREATE ROLE symphony_migrator LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD ${quoteLiteral(migrationPassword)}`);
  await admin.query(`CREATE ROLE symphony_app LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD ${quoteLiteral(appPassword)}`);
  await admin.query(`CREATE ROLE symphony_phase1_purger LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD ${quoteLiteral(purgerPassword)}`);
  await admin.query('GRANT symphony_outbox_writer TO symphony_migrator');
  await admin.query('CREATE DATABASE symphony_phase1_test');
  await admin.query('REVOKE CONNECT ON DATABASE postgres FROM PUBLIC');
  await admin.query('REVOKE CONNECT ON DATABASE template1 FROM PUBLIC');
  await admin.query('REVOKE CONNECT ON DATABASE symphony_phase1_test FROM PUBLIC');
  await admin.query('GRANT CONNECT, CREATE ON DATABASE symphony_phase1_test TO symphony_migrator');
  await admin.query('GRANT CONNECT ON DATABASE symphony_phase1_test TO symphony_app, symphony_phase1_purger');
  await admin.query(`COMMENT ON DATABASE symphony_phase1_test IS ${quoteLiteral('symphony-disposable-test:v1')}`);
  await admin.end(); admin = undefined;
  const migrationUrl = localUrl(migrationBase, port, 'symphony_phase1_test'); migrationUrl.username = 'symphony_migrator';
  const migration = run(process.execPath, ['--import', 'tsx', 'packages/db/src/migrate.ts'], { cwd: root, env: { ...process.env, DATABASE_URL: migrationUrl.toString(), DATABASE_SCHEMA: 'symphony' } });
  if (migration.stdout.includes('Migration runner failed:')) throw new Error('WP4.3 migration runner reported failure.');
  const seedAdminUrl = localUrl(adminBase, port, 'symphony_phase1_test').toString();
  if (!process.env.npm_execpath) throw new Error('WP4.3 verifier must run through npm so it can execute the reviewed seed command.');
  run(process.execPath, [process.env.npm_execpath, 'run', 'db:seed:capabilities'], {
    cwd: root,
    env: { ...process.env, DATABASE_URL: seedAdminUrl, DATABASE_SCHEMA: 'symphony', RUNTIME_PROFILE: 'test', DATA_MODE: 'test', SYNTHETIC_ONLY: 'true' },
  });
  const policy = JSON.parse(await (await import('node:fs/promises')).readFile(path.join(root, 'evidence/phase1/wp1.5-tenant-policy-manifest.json'), 'utf8'));
  const matrix = JSON.parse(await (await import('node:fs/promises')).readFile(path.join(root, 'evidence/phase1/purge-table-policy-matrix.json'), 'utf8'));
  const parents = policy.policy_entries.flatMap((entry) => entry.parent_tables);
  const deletes = matrix.delete_tables.map(({ table }) => table);
  admin = new Client({ connectionString: localUrl(adminBase, port, 'symphony_phase1_test').toString() }); await admin.connect();
  const readable = [...new Set(['tenants', 'organizations', ...parents, ...deletes])];
  await admin.query('GRANT USAGE ON SCHEMA symphony TO symphony_phase1_purger');
  await admin.query(`GRANT SELECT ON TABLE ${readable.map((table) => `symphony.${quoteIdentifier(table)}`).join(', ')} TO symphony_phase1_purger`);
  await admin.query('GRANT INSERT ON TABLE symphony.tenants, symphony.organizations, symphony.purge_audit TO symphony_phase1_purger');
  await admin.query(`GRANT DELETE ON TABLE ${deletes.map((table) => `symphony.${quoteIdentifier(table)}`).join(', ')} TO symphony_phase1_purger`);
  await admin.end(); admin = undefined;
  const targetUrl = localUrl(adminBase, port, 'symphony_phase1_test');
  const purgerUrl = new URL(targetUrl); purgerUrl.username = 'symphony_phase1_purger'; purgerUrl.password = purgerPassword;
  cucumberResult = spawnSync(process.execPath, [path.join(root, 'node_modules/@cucumber/cucumber/bin/cucumber.js'), '--config', 'cucumber.cjs', '--profile', 'wp43', '--tags', '@BDD-PRV-011', '--format', `json:"${report.replaceAll('\\', '/')}"`], {
    cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, windowsHide: true,
    env: { ...process.env, PHASE1_PURGE_TEST_ADMIN_DATABASE_URL: targetUrl.toString(), PHASE1_PURGE_TEST_DATABASE_URL: purgerUrl.toString(), PHASE1_PURGE_EXPECTED_HOST: '127.0.0.1', PHASE1_PURGE_EXPECTED_PORT: String(port), PHASE1_PURGE_ACTOR_IDENTITY: 'BDD-PRV-011', RUNTIME_PROFILE: 'test', DATA_MODE: 'test', SYNTHETIC_ONLY: 'true', NODE_OPTIONS: [process.env.NODE_OPTIONS, '--import=tsx'].filter(Boolean).join(' ') },
  });
  await writeFile(path.join(artifacts, 'cucumber.stdout.log'), cucumberResult.stdout ?? '', 'utf8');
  await writeFile(path.join(artifacts, 'cucumber.stderr.log'), cucumberResult.stderr ?? '', 'utf8');
  if (cucumberResult.stdout) process.stdout.write(cucumberResult.stdout);
  if (cucumberResult.stderr) process.stderr.write(cucumberResult.stderr);
  if (cucumberResult.error) throw cucumberResult.error;
  const summary = { status: cucumberResult.status === 0 ? 'passed' : 'failed', candidate: run('git', ['rev-parse', 'HEAD'], { cwd: root }).stdout.trim(), scenario: 'BDD-PRV-011', disposableCluster: true, target: 'symphony_phase1_test.symphony', role: 'symphony_phase1_purger' };
  await writeFile(path.join(artifacts, 'acceptance.json'), `${JSON.stringify(summary, null, 2)}\n`);
  if (cucumberResult.status !== 0) process.exitCode = cucumberResult.status ?? 1;
} finally {
  await admin?.end().catch(() => {});
  if (containerStarted) {
    const stopped = spawnSync('docker', ['stop', containerName], { encoding: 'utf8', windowsHide: true });
    if (stopped.error || stopped.status !== 0) {
      const removed = spawnSync('docker', ['rm', '--force', containerName], { encoding: 'utf8', windowsHide: true });
      if (removed.error || removed.status !== 0) {
        process.exitCode = 1;
        console.error(`WP4.3 disposable PostgreSQL container cleanup failed for ${containerName}.`);
      }
    }
  }
}
