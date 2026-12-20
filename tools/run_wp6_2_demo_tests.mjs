import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { startTestOpenBao } from './test-openbao.mjs';
import { provisionPostgisForTestDatabase } from './provision_test_postgis.mjs';
import { assertDisposableDatabaseAdministrator, roleContractErrors } from './phase0-migration-role.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const evidenceDir = path.resolve(root, process.env.WP6_2_EVIDENCE_DIR ?? path.join('evidence', 'phase1', 'wp6.2'));
mkdirSync(evidenceDir, { recursive: true });
rmSync(path.join(evidenceDir, 'disposable-cluster-error.log'), { force: true });
const reportPath = path.join(evidenceDir, 'cucumber-report.json');
writeFileSync(reportPath, '[]\n', 'utf8');
const { Client } = pg;
const quoteIdentifier = (value) => `"${value.replaceAll('"', '""')}"`;
const quoteLiteral = (value) => `'${value.replaceAll("'", "''")}'`;
const requiredUrl = (name) => {
  const raw = process.env[name];
  if (!raw) throw new Error(`${name} is required; load the project .env.local/.env files.`);
  const url = new URL(raw);
  if (!['postgres:', 'postgresql:'].includes(url.protocol)
    || !decodeURIComponent(url.pathname.replace(/^\//, '')).toLowerCase().endsWith('_test')) {
    throw new Error(`${name} must be a configured PostgreSQL _test URL.`);
  }
  if (!['localhost', '127.0.0.1', '::1'].includes(url.hostname)) throw new Error(`${name} must use the local disposable test PostgreSQL endpoint.`);
  return url;
};
const setDatabase = (source, database) => {
  const url = new URL(source);
  url.pathname = `/${database}`;
  return url;
};
const run = (command, args, options = {}) => {
  const result = spawnSync(command, args, { encoding: 'utf8', windowsHide: true, ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${path.basename(command)} failed (${result.status ?? 'no exit code'}): ${`${result.stdout ?? ''}\n${result.stderr ?? ''}`.trim()}`);
  return result;
};

if (process.env.DATA_MODE !== 'test') throw new Error('WP6.2 requires DATA_MODE=test for disposable synthetic data.');
const adminBase = requiredUrl('PHASE1_TEST_ADMIN_DATABASE_URL');
const migrationBase = requiredUrl('MIGRATION_TEST_DATABASE_URL');
const appBase = requiredUrl('PHASE1_TEST_APP_DATABASE_URL');
if (decodeURIComponent(appBase.username) !== 'symphony_app') {
  throw new Error('Configured test app URL does not match the restricted app-role contract.');
}
for (const url of [migrationBase, appBase]) {
  if (url.hostname !== adminBase.hostname || url.port !== adminBase.port) throw new Error('Configured migration/app URLs must use the same local test PostgreSQL endpoint.');
}
const database = `symphony_wp62_${randomBytes(5).toString('hex')}_demo`;
const marker = 'synthetic-demo-target-v1';
const purgerPassword = randomBytes(32).toString('base64url');
const admin = new Client({ connectionString: adminBase.toString() });
const vitest = path.join(root, 'node_modules', 'vitest', 'vitest.mjs');
const commands = [
  ['test:api:wp6.2', path.join(root, 'apps', 'api'), [vitest, 'run', 'src/__tests__/demo-reset-authorization.test.ts', 'src/__tests__/demo-reset-routes.test.ts', 'src/__tests__/demo-reset-postgres.integration.test.ts', '--reporter=verbose']],
  ['test:workspace:wp6.2', path.join(root, 'apps', 'workspace'), [vitest, 'run', 'src/demo/DemoPanel.test.tsx', 'src/api/demo-client.test.ts', '--reporter=verbose']],
];
const results = [];
const children = [];
let openBao;
let created = false;
let createdPurgerRole = false;
let failed = false;
let temporaryMigratorPassword;
let previousMigratorPasswordVerifier;
let migratorCredentialChanged = false;
let migratorWriterMembershipAdded = false;

try {
  await admin.connect();
  const administratorResult = await admin.query(
    'SELECT rolname, rolsuper FROM pg_catalog.pg_roles WHERE rolname=current_user',
  );
  assertDisposableDatabaseAdministrator(administratorResult.rows[0]);
  const roleCheck = await admin.query(
    `SELECT rolname, rolcanlogin, rolinherit, rolsuper, rolcreatedb, rolcreaterole, rolbypassrls,
            CASE WHEN rolname='symphony_migrator'
                      AND EXISTS(SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='symphony_outbox_writer')
              THEN pg_catalog.pg_has_role('symphony_migrator', 'symphony_outbox_writer', 'SET')
              ELSE false END AS migrator_can_set_writer,
            (SELECT rolpassword FROM pg_catalog.pg_authid WHERE rolname='symphony_migrator') AS migrator_password_verifier
       FROM pg_catalog.pg_roles
      WHERE rolname=ANY($1::text[])`,
    [['symphony_migrator', 'symphony_app', 'symphony_outbox_writer', 'symphony_phase1_purger']],
  );
  const roles = new Map(roleCheck.rows.map((role) => [role.rolname, role]));
  for (const name of ['symphony_migrator', 'symphony_app', 'symphony_outbox_writer']) {
    const role = roles.get(name);
    if (!role) throw new Error(`The configured test PostgreSQL endpoint is missing required role ${name}.`);
    const errors = roleContractErrors(name, role);
    if (errors.length) throw new Error(`Configured database role contract is invalid: ${errors.join('; ')}.`);
  }
  if (!roles.has('symphony_phase1_purger')) {
    await admin.query(`CREATE ROLE symphony_phase1_purger LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD ${quoteLiteral(purgerPassword)}`);
    createdPurgerRole = true;
  }
  const purgerRole = roles.get('symphony_phase1_purger');
  if (purgerRole && (purgerRole.rolcanlogin !== true || purgerRole.rolinherit !== false || purgerRole.rolsuper !== false
    || purgerRole.rolcreatedb !== false || purgerRole.rolcreaterole !== false || purgerRole.rolbypassrls !== false)) {
    throw new Error('Configured symphony_phase1_purger role violates its restricted non-BYPASSRLS contract.');
  }
  const migrator = roles.get('symphony_migrator');
  previousMigratorPasswordVerifier = migrator.migrator_password_verifier;
  temporaryMigratorPassword = randomBytes(32).toString('base64url');
  if (migrator.migrator_can_set_writer !== true) {
    await admin.query('GRANT symphony_outbox_writer TO symphony_migrator');
    migratorWriterMembershipAdded = true;
  }
  await admin.query(`ALTER ROLE symphony_migrator PASSWORD ${quoteLiteral(temporaryMigratorPassword)}`);
  migratorCredentialChanged = true;
  const collision = await admin.query('SELECT 1 FROM pg_database WHERE datname=$1', [database]);
  if (collision.rowCount) throw new Error('Refusing to reuse an existing WP6.2 temporary database name.');
  await admin.query(`CREATE DATABASE ${quoteIdentifier(database)}`);
  created = true;
  await provisionPostgisForTestDatabase(setDatabase(adminBase, database).toString());
  await admin.query(`GRANT CONNECT, CREATE ON DATABASE ${quoteIdentifier(database)} TO symphony_migrator`);
  await admin.query(`GRANT CONNECT ON DATABASE ${quoteIdentifier(database)} TO symphony_app, symphony_phase1_purger`);
  await admin.query(`COMMENT ON DATABASE ${quoteIdentifier(database)} IS ${quoteLiteral(marker)}`);
  const migrationUrl = setDatabase(adminBase, database);
  migrationUrl.username = 'symphony_migrator';
  migrationUrl.password = temporaryMigratorPassword;
  const migration = run(process.execPath, ['--import', 'tsx', path.join(root, 'packages/db/src/migrate.ts')], {
    cwd: root, env: { ...process.env, DATABASE_URL: migrationUrl.toString(), DATABASE_SCHEMA: 'symphony' },
  });
  if (migration.stdout.includes('Migration runner failed:')) throw new Error('WP6.2 disposable demo database migration failed.');

  const isolatedTestEnv = {
    ...process.env,
    RUNTIME_PROFILE: 'demo', APP_ENV: 'development', DATA_MODE: 'test', SYNTHETIC_ONLY: 'true',
    WP6_2_DEMO_ADMIN_DATABASE_URL: setDatabase(adminBase, database).toString(),
    WP6_2_DEMO_APP_DATABASE_URL: setDatabase(appBase, database).toString(),
  };
  const apiPort = Number(process.env.WP6_2_API_PORT ?? 5301);
  const workspacePort = Number(process.env.WP6_2_WORKSPACE_PORT ?? 5179);
  const origin = `http://127.0.0.1:${workspacePort}`;
  Object.assign(isolatedTestEnv, {
    PHASE1_TEST_ADMIN_DATABASE_URL: setDatabase(adminBase, database).toString(),
    PHASE1_TEST_APP_DATABASE_URL: setDatabase(appBase, database).toString(),
    WP6_2_DEMO_BDD: 'true',
    DEMO_ACTOR_ID: randomUUID(),
    DEMO_TENANT_ID: randomUUID(),
    DEMO_OUTSIDE_TENANT_ID: randomUUID(),
    DEMO_TARGET_MARKER: marker,
    DATABASE_URL: setDatabase(appBase, database).toString(),
    NODE_ENV: 'test', PUBLIC_ORIGIN: origin, PORT: String(apiPort), HOST: '127.0.0.1',
    VITE_DEMO: 'true', VITE_AUTH_API_TARGET: `http://127.0.0.1:${apiPort}`,
    WP6_1_BASE_URL: origin, AUTH_THROTTLE_HMAC_KEY: process.env.AUTH_THROTTLE_HMAC_KEY ?? Buffer.alloc(32, 0x61).toString('base64'),
    COMMAND_DIGEST_HMAC_KEY: process.env.COMMAND_DIGEST_HMAC_KEY ?? Buffer.alloc(32, 0x44).toString('base64'),
    WP5_5_API_LOG_PATH: path.join(evidenceDir, 'demo-api-redacted.log'),
    NODE_OPTIONS: [process.env.NODE_OPTIONS, '--import=tsx'].filter(Boolean).join(' '),
  });
  writeFileSync(path.join(evidenceDir, 'demo-api-redacted.log'), '');
  for (const [name, cwd, args] of commands) {
    const result = spawnSync(process.execPath, args, { cwd, encoding: 'utf8', windowsHide: true, env: isolatedTestEnv });
    const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;
    const code = result.status ?? 1;
    writeFileSync(path.join(evidenceDir, `${name.replaceAll(':', '-')}.log`), output);
    results.push({ command: name, result: code === 0 ? 'passed' : 'failed', exit_code: code });
    process.stdout.write(output);
    if (result.error) throw result.error;
    if (code !== 0) { failed = true; break; }
  }
  if (!failed) {
    openBao = await startTestOpenBao();
    Object.assign(isolatedTestEnv, openBao.environment);
    isolatedTestEnv.IDENTIFIER_KEY_PROVIDER_CLASS = 'development';
    const start = (args, stdio = ['ignore', 'pipe', 'pipe']) => {
      const child = spawn(process.execPath, args, { cwd: root, env: isolatedTestEnv, stdio, windowsHide: true });
      children.push(child);
      return child;
    };
    const waitFor = async (url, child) => {
      const deadline = Date.now() + 120_000;
      while (Date.now() < deadline) {
        if (child.exitCode !== null) throw new Error(`WP6.2 service exited before readiness: ${url}`);
        try { if ((await fetch(url)).ok) return; } catch { /* bounded readiness retry */ }
        await delay(250);
      }
      throw new Error(`WP6.2 service readiness timed out: ${url}`);
    };
    const api = start(['--env-file-if-exists=.env.local', '--env-file-if-exists=.env', '--import', 'tsx', 'apps/api/src/main.ts']);
    const workspace = start(['node_modules/vite/bin/vite.js', 'apps/workspace', '--config', 'apps/workspace/vite.config.ts', '--host', '127.0.0.1', '--port', String(workspacePort), '--strictPort']);
    for (const service of [api, workspace]) {
      service.stdout?.pipe(process.stdout);
      service.stderr?.pipe(process.stderr);
    }
    await Promise.all([waitFor(`http://127.0.0.1:${apiPort}/health/live`, api), waitFor(`${origin}/login`, workspace)]);
    const cucumberCli = path.join(root, 'node_modules', '@cucumber', 'cucumber', 'bin', 'cucumber.js');
    const cucumberReportPath = reportPath.replaceAll('\\', '/');
    const cucumber = start([cucumberCli, '--config', 'cucumber.cjs', '--profile', 'wp62', '--format', `json:"${cucumberReportPath}"`]);
    let stdout = '';
    let stderr = '';
    cucumber.stdout.setEncoding('utf8').on('data', (chunk) => { stdout += chunk; process.stdout.write(chunk); });
    cucumber.stderr.setEncoding('utf8').on('data', (chunk) => { stderr += chunk; process.stderr.write(chunk); });
    const cucumberCode = await new Promise((resolve, reject) => {
      cucumber.once('error', reject);
      cucumber.once('exit', (code) => resolve(code ?? 1));
    });
    writeFileSync(path.join(evidenceDir, 'cucumber-run.log'), `${stdout}${stderr}`);
    results.push({ command: 'test:bdd:wp6.2', result: cucumberCode === 0 ? 'passed' : 'failed', exit_code: cucumberCode });
    if (cucumberCode !== 0) failed = true;
    else {
      const report = JSON.parse(readFileSync(reportPath, 'utf8'));
      const elements = report.flatMap((feature) => feature.elements ?? []);
      for (const id of ['BDD-UXW-010', 'BDD-UXW-011']) {
        const scenarios = elements.filter((scenario) => (scenario.tags ?? []).some((tag) => tag.name === `@${id}`));
        if (scenarios.length !== 1 || scenarios.some((scenario) => !scenario.steps?.length || scenario.steps.some((step) => step.result?.status !== 'passed'))) {
          throw new Error(`${id} must execute exactly once with every step passing.`);
        }
      }
    }
  }
} catch (error) {
  writeFileSync(path.join(evidenceDir, 'disposable-cluster-error.log'), `${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
  console.error(error instanceof Error ? error.message : error);
  failed = true;
} finally {
  for (const child of children.reverse()) if (child.exitCode === null) child.kill('SIGTERM');
  await openBao?.stop();
  await delay(300);
  if (created) {
    await admin.query('SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname=$1 AND pid<>pg_backend_pid()', [database]).catch(() => undefined);
    await admin.query(`DROP DATABASE IF EXISTS ${quoteIdentifier(database)}`).catch((error) => {
      console.error(`Could not drop generated WP6.2 database ${database}: ${error instanceof Error ? error.message : error}`);
      failed = true;
    });
  }
  if (createdPurgerRole) await admin.query('DROP ROLE IF EXISTS symphony_phase1_purger').catch((error) => {
    console.error(`Could not drop temporary WP6.2 inspection role: ${error instanceof Error ? error.message : error}`);
    failed = true;
  });
  if (migratorWriterMembershipAdded) await admin.query('REVOKE symphony_outbox_writer FROM symphony_migrator').catch((error) => {
    console.error(`Could not restore the symphony_migrator membership state: ${error instanceof Error ? error.message : error}`);
    failed = true;
  });
  if (migratorCredentialChanged) {
    const previousPassword = previousMigratorPasswordVerifier === null ? 'NULL' : quoteLiteral(previousMigratorPasswordVerifier);
    await admin.query(`ALTER ROLE symphony_migrator PASSWORD ${previousPassword}`).catch((error) => {
      console.error(`Could not restore the symphony_migrator credential state: ${error instanceof Error ? error.message : error}`);
      failed = true;
    });
  }
  await admin.end().catch(() => undefined);
  writeFileSync(path.join(evidenceDir, 'focused-test-summary.json'), `${JSON.stringify({ task_id: 'REM-WP6.2', commands: results, disposable_database_created_and_dropped: database, database_marker: marker, migration_role: 'symphony_migrator', migration_role_bypasses_rls: false }, null, 2)}\n`);
}
if (failed) process.exit(1);
