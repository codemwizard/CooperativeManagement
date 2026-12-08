import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import pg from 'pg';
import { fileURLToPath } from 'node:url';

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
const readUrl = (name) => {
  const raw = process.env[name];
  if (!raw) throw new Error(`${name} is required; load the existing .env and .env.local files.`);
  const url = new URL(raw);
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || decodeURIComponent(url.pathname.replace(/^\//, '')) !== 'symphony_phase1_test') throw new Error(`${name} must identify the approved disposable-test database.`);
  return url;
};
const localUrl = (source, port, database) => { const url = new URL(source); url.hostname = '127.0.0.1'; url.port = String(port); url.pathname = `/${database}`; return url; };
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
const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'codex-wp4-3-pg-'));
const dataDir = path.join(tempRoot, 'data');
const passwordFile = path.join(tempRoot, 'initdb-password');
const serverLog = path.join(tempRoot, 'postgres.log');
const adminPassword = decodeURIComponent(adminBase.password);
let admin;
let serverStarted = false;
let cucumberResult;
try {
  await writeFile(passwordFile, `${adminPassword}\n`, { mode: 0o600 });
  run('initdb', ['--pgdata', dataDir, '--username', adminRole, '--encoding=UTF8', '--locale=C', '--auth-local=trust', '--auth-host=scram-sha-256', '--pwfile', passwordFile, '--no-instructions']);
  run('pg_ctl', ['--pgdata', dataDir, '-o', `-h 127.0.0.1 -p ${port} -c listen_addresses=127.0.0.1`, '-l', serverLog, '-w', 'start'], { stdio: 'ignore' });
  serverStarted = true;
  await rm(passwordFile, { force: true });
  admin = new Client({ connectionString: localUrl(adminBase, port, 'postgres').toString() });
  await admin.connect();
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
  if (serverStarted) { const status = spawnSync('pg_ctl', ['--pgdata', dataDir, 'status'], { stdio: 'ignore', windowsHide: true }); if (status.status === 0) run('pg_ctl', ['--pgdata', dataDir, '-m', 'immediate', '-w', 'stop'], { stdio: 'ignore' }); }
  const absolute = path.resolve(tempRoot);
  if (!absolute.startsWith(path.resolve(os.tmpdir()) + path.sep) || !path.basename(absolute).startsWith('codex-wp4-3-pg-')) throw new Error('Refusing cleanup outside generated WP4.3 temporary PostgreSQL directory.');
  await rm(absolute, { recursive: true, force: true });
}
