import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { startTestOpenBao } from './test-openbao.mjs';
import { provisionPostgisForTestDatabase } from './provision_test_postgis.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const adminUrl = process.env.PHASE1_TEST_ADMIN_DATABASE_URL;
const migrationUrl = process.env.MIGRATION_TEST_DATABASE_URL;
const appUrl = process.env.PHASE1_TEST_APP_DATABASE_URL;
function validLocalTestUrl(raw) {
  if (!raw) return false;
  try {
    const url = new URL(raw);
    return ['postgres:', 'postgresql:'].includes(url.protocol)
      && ['localhost', '127.0.0.1', '::1'].includes(url.hostname)
      && decodeURIComponent(url.pathname).replace(/^\//, '').toLowerCase().endsWith('_test');
  } catch { return false; }
}
if (process.env.DATA_MODE !== 'test' || !validLocalTestUrl(adminUrl) || !validLocalTestUrl(migrationUrl) || !validLocalTestUrl(appUrl)) {
  throw new Error('WP6.3 BDD requires DATA_MODE=test and local admin/migration/app PostgreSQL URLs with _test database names.');
}
const targetDatabase = (raw) => decodeURIComponent(new URL(raw).pathname).replace(/^\//, '');
if (new Set([targetDatabase(adminUrl), targetDatabase(migrationUrl), targetDatabase(appUrl)]).size !== 1) {
  throw new Error('WP6.3 fixture, migration and application URLs must target the same local *_test database.');
}

const workspacePort = Number(process.env.WP6_3_WORKSPACE_PORT ?? 5179);
const apiPort = Number(process.env.WP6_3_API_PORT ?? 3003);
const origin = `http://127.0.0.1:${workspacePort}`;
const evidenceDirectory = path.resolve(root, process.env.WP6_3_EVIDENCE_DIR ?? 'evidence/phase1/wp6.3');
mkdirSync(evidenceDirectory, { recursive: true });
const reportPath = path.join(evidenceDirectory, 'cucumber-report.json');
const runLogPath = path.join(evidenceDirectory, 'cucumber-run.log');
const apiLogPath = path.join(evidenceDirectory, 'cucumber-api-redacted.log');
const migrationLogPath = path.join(evidenceDirectory, 'migration.log');
writeFileSync(apiLogPath, '');
let isolatedDatabaseName;
let purgeRoleCreated = false;
let outboxMembershipAdded = false;

async function migrateTestDatabase() {
  const admin = new pg.Pool({ connectionString: adminUrl, max: 1 });
  const migrationIdentity = new URL(migrationUrl);
  const migrationRole = decodeURIComponent(migrationIdentity.username);
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(migrationRole)) throw new Error('Migration URL role is not a PostgreSQL identifier.');
  try {
    const role = await admin.query(`SELECT rolsuper, rolcreatedb, rolcreaterole, rolbypassrls, rolinherit, rolcanlogin
      FROM pg_catalog.pg_roles WHERE rolname='symphony_phase1_purger'`);
    if (role.rowCount === 0) {
      await admin.query('CREATE ROLE symphony_phase1_purger LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS');
      purgeRoleCreated = true;
    } else if (role.rows[0].rolsuper || role.rows[0].rolcreatedb || role.rows[0].rolcreaterole
      || role.rows[0].rolbypassrls || role.rows[0].rolinherit || !role.rows[0].rolcanlogin) {
      throw new Error('The pre-provisioned WP4.2 purge role has unsafe attributes; migration stopped.');
    }
    const suffix = (await import('node:crypto')).randomUUID().replaceAll('-', '').slice(0, 16);
    isolatedDatabaseName = `symphony_wp63_${suffix}_test`;
    const quotedDatabase = `"${isolatedDatabaseName}"`;
    await admin.query(`CREATE DATABASE ${quotedDatabase}`);
    const isolatedAdminUrl = new URL(adminUrl); isolatedAdminUrl.pathname = `/${isolatedDatabaseName}`;
    await provisionPostgisForTestDatabase(isolatedAdminUrl.toString());
    await admin.query(`GRANT CONNECT, CREATE ON DATABASE ${quotedDatabase} TO "${migrationRole}"`);
    await admin.query(`GRANT CONNECT ON DATABASE ${quotedDatabase} TO symphony_app`);
    const membership = await admin.query("SELECT pg_catalog.pg_has_role($1::name,'symphony_outbox_writer','SET') AS can_set_writer", [migrationRole]);
    outboxMembershipAdded = membership.rows[0]?.can_set_writer !== true;
    await admin.query(`GRANT symphony_outbox_writer TO "${migrationRole}" WITH SET TRUE`);
    const canSet = await admin.query(
      "SELECT pg_catalog.pg_has_role($1::name, 'symphony_outbox_writer', 'SET') AS allowed",
      [migrationRole],
    );
    if (canSet.rows[0]?.allowed !== true) {
      throw new Error('Migration role cannot SET ROLE to symphony_outbox_writer in the isolated database.');
    }
  } finally {
    await admin.end();
  }
  const isolatedMigration = new URL(migrationUrl);
  const isolatedAdmin = new URL(adminUrl);
  const isolatedApp = new URL(appUrl);
  isolatedMigration.pathname = `/${isolatedDatabaseName}`;
  isolatedAdmin.pathname = `/${isolatedDatabaseName}`;
  isolatedApp.pathname = `/${isolatedDatabaseName}`;
  const environmentForMigration = { ...process.env, DATABASE_URL: isolatedMigration.toString(), DATABASE_SCHEMA: 'symphony' };
  const result = await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['--import', 'tsx', 'packages/db/src/migrate.ts'], {
      cwd: root, env: environmentForMigration, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', (chunk) => { stdout += chunk; });
    child.stderr.setEncoding('utf8').on('data', (chunk) => { stderr += chunk; });
    child.once('error', reject);
    child.once('close', (code) => resolve({ code: code ?? 1, stdout, stderr }));
  });
  writeFileSync(migrationLogPath, `${result.stdout}${result.stderr}`);
  if (result.code !== 0) throw new Error(`WP6.3 local *_test schema migration failed; see ${migrationLogPath}.`);
  const grantAdmin = new pg.Pool({ connectionString: isolatedAdmin.toString(), max: 1 });
  try {
    await grantAdmin.query(`GRANT symphony_outbox_writer TO "${migrationRole}"`);
  } finally {
    await grantAdmin.end();
  }
  return {
    adminUrl: isolatedAdmin.toString(),
    appUrl: isolatedApp.toString(),
    migrationUrl: isolatedMigration.toString(),
  };
}

const environment = {
  ...process.env,
  NODE_ENV: 'test', SYNTHETIC_ONLY: 'true', RUNTIME_PROFILE: 'test', APP_ENV: 'test', DATA_MODE: 'test',
  WP6_3_FIXTURE: 'true', WP6_1_BASE_URL: origin,
  COMMAND_DIGEST_HMAC_KEY: process.env.COMMAND_DIGEST_HMAC_KEY ?? Buffer.alloc(32, 0x63).toString('base64'),
  AUTH_THROTTLE_HMAC_KEY: process.env.AUTH_THROTTLE_HMAC_KEY ?? Buffer.alloc(32, 0x63).toString('base64'),
  PUBLIC_ORIGIN: origin, PORT: String(apiPort), DATABASE_URL: appUrl,
  WP5_5_API_LOG_PATH: apiLogPath,
  VITE_AUTH_API_TARGET: `http://127.0.0.1:${apiPort}`,
  NODE_OPTIONS: [process.env.NODE_OPTIONS, '--import=tsx'].filter(Boolean).join(' '),
};
const children = [];
function start(args, options = {}) {
  const child = spawn(process.execPath, args, { cwd: root, env: environment, windowsHide: true, ...options });
  children.push(child);
  return child;
}
async function waitFor(url, child) {
  const deadline = Date.now() + 120_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`WP6.3 service exited before readiness (${child.exitCode}): ${url}`);
    try { if ((await fetch(url)).ok) return; } catch { /* bounded readiness retry */ }
    await delay(250);
  }
  throw new Error(`WP6.3 service readiness timed out: ${url}`);
}
function runCucumber() {
  const cli = path.join(root, 'node_modules', '@cucumber', 'cucumber', 'bin', 'cucumber.js');
  const report = reportPath.replaceAll('\\', '/');
  return new Promise((resolve, reject) => {
    const child = start([cli, '--config', 'cucumber.cjs', '--profile', 'wp63', '--format', `json:"${report}"`], { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', (chunk) => { stdout += chunk; process.stdout.write(chunk); });
    child.stderr.setEncoding('utf8').on('data', (chunk) => { stderr += chunk; process.stderr.write(chunk); });
    child.once('error', reject);
    child.once('exit', (code) => resolve({ code: code ?? 1, stdout, stderr }));
  });
}

let openBao;
let exitCode = 1;
try {
  const isolatedUrls = await migrateTestDatabase();
  Object.assign(environment, {
    PHASE1_TEST_ADMIN_DATABASE_URL: isolatedUrls.adminUrl,
    PHASE1_TEST_APP_DATABASE_URL: isolatedUrls.appUrl,
    MIGRATION_TEST_DATABASE_URL: isolatedUrls.migrationUrl,
    DATABASE_URL: isolatedUrls.appUrl,
  });
  openBao = await startTestOpenBao();
  Object.assign(environment, openBao.environment);
  const api = start(['--env-file-if-exists=.env.local', '--env-file-if-exists=.env', '--import', 'tsx', 'apps/api/src/main.ts'], { stdio: 'inherit' });
  const workspace = start(['node_modules/vite/bin/vite.js', 'apps/workspace', '--config', 'apps/workspace/vite.config.ts', '--host', '127.0.0.1', '--port', String(workspacePort), '--strictPort'], { stdio: 'inherit' });
  await Promise.all([waitFor(`http://127.0.0.1:${apiPort}/health/live`, api), waitFor(`${origin}/login`, workspace)]);
  const result = await runCucumber();
  writeFileSync(runLogPath, `${result.stdout}${result.stderr}`);
  exitCode = result.code;
  if (exitCode === 0) {
    const report = JSON.parse(readFileSync(reportPath, 'utf8'));
    const scenarios = report.flatMap((feature) => feature.elements ?? []);
    const expected = new Map([['BDD-UXW-005', 8], ['BDD-UXW-009', 1], ['BDD-UXW-013', 1], ['BDD-UXW-015', 1], ['BDD-PRV-005', 5]]);
    for (const [id, count] of expected) {
      const matches = scenarios.filter((scenario) => (scenario.tags ?? []).some((tag) => tag.name === `@${id}`));
      if (matches.length !== count) throw new Error(`Expected ${count} examples for ${id}; observed ${matches.length}.`);
      for (const scenario of matches) {
        if (!scenario.steps?.length || scenario.steps.some((step) => step.result?.status !== 'passed')) {
          throw new Error(`${id} contains a failed, skipped, pending, undefined or zero-step example.`);
        }
      }
    }
    if (scenarios.length !== 16) throw new Error(`WP6.3 mapped scenario set must contain 16 examples; observed ${scenarios.length}.`);
    console.log('WP6.3 live Cucumber PASS: status, blocked action, provenance, institutional audience, and shared member privacy scenarios all passed.');
  }
} catch (error) {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  writeFileSync(runLogPath, `${message}\n`);
  console.error(message);
  exitCode = 1;
} finally {
  for (const child of children.reverse()) if (child.exitCode === null) child.kill('SIGTERM');
  await openBao?.stop();
  if (isolatedDatabaseName) {
    const admin = new pg.Pool({ connectionString: adminUrl, max: 1 });
    try {
      await admin.query('SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname=$1 AND pid<>pg_backend_pid()', [isolatedDatabaseName]);
      await admin.query(`DROP DATABASE IF EXISTS "${isolatedDatabaseName}"`);
      if (outboxMembershipAdded) {
        const migrationRole = decodeURIComponent(new URL(migrationUrl).username);
        await admin.query(`REVOKE symphony_outbox_writer FROM "${migrationRole}"`);
      }
      if (purgeRoleCreated) await admin.query('DROP ROLE IF EXISTS symphony_phase1_purger');
    } finally { await admin.end(); }
  } else if (purgeRoleCreated) {
    const admin = new pg.Pool({ connectionString: adminUrl, max: 1 });
    try { await admin.query('DROP ROLE IF EXISTS symphony_phase1_purger'); }
    finally { await admin.end(); }
  }
  await delay(300);
}
process.exit(exitCode);
