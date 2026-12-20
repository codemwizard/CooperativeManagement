import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';
import { fileURLToPath } from 'node:url';
import { localTestDatabaseUrl } from './phase0-migration-role.mjs';
import { provisionPostgisForTestDatabase } from './provision_test_postgis.mjs';

const { Client } = pg;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const artifacts = path.resolve(process.env.WP4_3_ARTIFACT_DIR ?? path.join(root, 'artifacts/phase1/wp4.3'));
const report = path.join(artifacts, 'cucumber-report.json');
const targetName = 'symphony_phase1_test';
const marker = 'symphony-disposable-test:v1';
const roleNames = ['symphony_migrator', 'symphony_app', 'symphony_outbox_writer', 'symphony_phase1_purger'];
const quoteIdentifier = (value) => `"${value.replaceAll('"', '""')}"`;
const quoteLiteral = (value) => `'${value.replaceAll("'", "''")}'`;
const randomPassword = () => randomBytes(32).toString('base64url');
const readUrl = (name) => localTestDatabaseUrl(process.env[name], name);
const databaseUrl = (source, database) => { const url = new URL(source); url.pathname = `/${database}`; return url; };
const connect = async (connectionString) => { const client = new Client({ connectionString }); await client.connect(); return client; };
const npmRun = (script, env) => {
  if (!process.env.npm_execpath) throw new Error('WP4.3 verifier must run through npm so it can execute the reviewed seed command.');
  const result = spawnSync(process.execPath, [process.env.npm_execpath, 'run', script], { cwd: root, env, encoding: 'utf8', windowsHide: true });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${script} failed (${result.status ?? 'no exit code'}): ${(result.stderr ?? '').slice(-4000)}`);
  return result;
};
await mkdir(artifacts, { recursive: true });
await writeFile(report, '[]\n', 'utf8');
if (process.env.DATA_MODE !== 'test') throw new Error('WP4.3 verifier requires DATA_MODE=test.');
const adminBase = readUrl('PHASE1_TEST_ADMIN_DATABASE_URL');
const migrationBase = readUrl('MIGRATION_TEST_DATABASE_URL');
const appBase = readUrl('PHASE1_TEST_APP_DATABASE_URL');
const configuredPurgerBase = process.env.PHASE1_PURGE_TEST_DATABASE_URL
  ? readUrl('PHASE1_PURGE_TEST_DATABASE_URL')
  : undefined;
if (decodeURIComponent(appBase.username) !== 'symphony_app') throw new Error('Configured app database URL does not match the restricted app-role contract.');
if (new Set([adminBase.host, migrationBase.host, appBase.host]).size !== 1) throw new Error('WP4.3 administrator, migration and app URLs must target the same PostgreSQL service.');
if (adminBase.pathname !== migrationBase.pathname || adminBase.pathname !== appBase.pathname) throw new Error('WP4.3 administrator, migration and app URLs must identify the same configured test database.');
if (configuredPurgerBase && (configuredPurgerBase.host !== adminBase.host
  || configuredPurgerBase.pathname !== adminBase.pathname
  || decodeURIComponent(configuredPurgerBase.username) !== 'symphony_phase1_purger')) {
  throw new Error('Configured purger URL must target the same PostgreSQL service with the dedicated purger role.');
}
const configuredAdminDb = decodeURIComponent(adminBase.pathname.slice(1));
const configuredMigrationRole = decodeURIComponent(migrationBase.username);
const migrationPassword = configuredMigrationRole === 'symphony_migrator'
  ? decodeURIComponent(migrationBase.password)
  : randomPassword();
const migrationRoleName = 'symphony_migrator';
const configuredAppPassword = decodeURIComponent(appBase.password);
const purgerPassword = configuredPurgerBase ? decodeURIComponent(configuredPurgerBase.password) : randomPassword();
if (process.env.GITHUB_ACTIONS === 'true' && !configuredPurgerBase) {
  throw new Error('WP4.3 CI requires the pre-provisioned PHASE1_PURGE_TEST_DATABASE_URL credential.');
}
if (process.env.GITHUB_ACTIONS === 'true' && configuredMigrationRole !== 'symphony_migrator') {
  throw new Error('WP4.3 CI requires the pre-provisioned MIGRATION_TEST_DATABASE_URL credential.');
}
const createdRoles = [];
const roleState = new Map();
const changedDatabaseAccess = [];
let targetCreated = false;
let targetWasMarked = false;
let replacedExistingTarget;
let originalTargetOwner;
let migrationWriterMembershipAdded = false;
let admin;
let cucumberResult;
let failure;

try {
  admin = await connect(adminBase.toString());
  const identity = await admin.query(`SELECT current_database() AS database_name, current_setting('server_version_num') AS version,
      (SELECT rolsuper FROM pg_roles WHERE rolname=current_user) AS is_superuser`);
  if (identity.rows[0]?.is_superuser !== true || Math.floor(Number(identity.rows[0].version) / 10000) !== 18) {
    throw new Error('WP4.3 requires the configured PostgreSQL 18 test service and its superuser administrator URL.');
  }
  if (configuredAdminDb !== targetName) {
    const exists = await admin.query('SELECT 1 FROM pg_database WHERE datname=$1', [targetName]);
    if (exists.rowCount) throw new Error(`Refusing to reuse pre-existing ${targetName}; point PHASE1_TEST_ADMIN_DATABASE_URL at that explicitly marked test database or use a fresh service.`);
    await admin.query(`CREATE DATABASE ${quoteIdentifier(targetName)}`);
    targetCreated = true;
  } else {
    // Preserve the explicitly configured local test database byte-for-byte
    // while giving PRV-011 the same clean disposable target CI gets.
    const targetInfo = await admin.query(`SELECT pg_get_userbyid(datdba) AS owner, shobj_description(oid,'pg_database') AS marker
      FROM pg_database WHERE datname=$1`, [targetName]);
    originalTargetOwner = targetInfo.rows[0]?.owner;
    if (!originalTargetOwner) throw new Error('Configured WP4.3 target database is not present in pg_database.');
    targetWasMarked = targetInfo.rows[0].marker === marker;
    if (targetInfo.rows[0].marker && !targetWasMarked) throw new Error(`Existing ${targetName} has an unexpected database marker; refusing to modify it.`);
    const savedName = `codex_wp43_saved_${randomBytes(6).toString('hex')}`;
    await admin.end(); admin = undefined;
    admin = await connect(databaseUrl(adminBase, 'postgres').toString());
    await admin.query('SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname=$1 AND pid<>pg_backend_pid()', [targetName]);
    await admin.query(`ALTER DATABASE ${quoteIdentifier(targetName)} RENAME TO ${quoteIdentifier(savedName)}`);
    replacedExistingTarget = savedName;
    await admin.query(`CREATE DATABASE ${quoteIdentifier(targetName)} OWNER ${quoteIdentifier(originalTargetOwner)}`);
    targetCreated = true;
  }
  await provisionPostgisForTestDatabase(databaseUrl(adminBase, targetName).toString());

  const roles = await admin.query(`SELECT r.rolname, r.rolcanlogin, r.rolinherit, r.rolsuper, r.rolcreatedb, r.rolcreaterole,
      r.rolbypassrls, EXISTS (SELECT 1 FROM pg_auth_members m JOIN pg_roles g ON g.oid=m.roleid
        WHERE m.member=r.oid AND g.rolname='symphony_outbox_writer') AS member_of_writer
      FROM pg_roles r WHERE r.rolname=ANY($1::text[])`, [roleNames]);
  for (const role of roles.rows) roleState.set(role.rolname, role);
  for (const name of roleNames) {
    if (roleState.has(name)) continue;
    if (name === 'symphony_outbox_writer') {
      await admin.query('CREATE ROLE symphony_outbox_writer NOLOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS');
    } else {
      const password = name === 'symphony_migrator' ? migrationPassword : name === 'symphony_app' ? configuredAppPassword : purgerPassword;
      await admin.query(`CREATE ROLE ${quoteIdentifier(name)} LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD ${quoteLiteral(password)}`);
    }
    createdRoles.push(name);
  }
  for (const name of ['symphony_migrator', 'symphony_app', 'symphony_phase1_purger']) {
    const prior = roleState.get(name);
    if (prior && (prior.rolsuper || prior.rolcreatedb || prior.rolcreaterole || prior.rolbypassrls || prior.rolinherit || !prior.rolcanlogin)) {
      throw new Error(`Existing ${name} role has unsafe attributes; WP4.3 setup stopped.`);
    }
    if (name === 'symphony_phase1_purger' && !configuredPurgerBase) {
      // Local bootstrap does not export the ephemeral CI credential. Rotating
      // only this dedicated test role lets a local run authenticate without
      // touching the migrator credential used by subsequent BDD packages.
      await admin.query(`ALTER ROLE symphony_phase1_purger PASSWORD ${quoteLiteral(purgerPassword)}`);
    }
  }
  if (configuredMigrationRole !== 'symphony_migrator') {
    // Local .env.local uses its own non-superuser migration login. Run the
    // isolated fixture as the reviewed migrator role with a one-run local
    // credential; CI uses the pre-provisioned URL and never alters its secret.
    await admin.query(`ALTER ROLE symphony_migrator PASSWORD ${quoteLiteral(migrationPassword)}`);
  }
  const migrationRole = await admin.query('SELECT rolsuper, rolbypassrls FROM pg_roles WHERE rolname=$1', [migrationRoleName]);
  if (migrationRole.rowCount !== 1 || migrationRole.rows[0].rolsuper || migrationRole.rows[0].rolbypassrls) {
    throw new Error('Configured migration login must exist and must not bypass row security.');
  }
  const migrationMembership = await admin.query(
    "SELECT pg_catalog.pg_has_role($1::name, 'symphony_outbox_writer', 'SET') AS can_set_writer",
    [migrationRoleName],
  );
  if (migrationMembership.rows[0]?.can_set_writer !== true) {
    await admin.query(`GRANT symphony_outbox_writer TO ${quoteIdentifier(migrationRoleName)}`);
    migrationWriterMembershipAdded = true;
  }

  const databases = await admin.query(`SELECT d.datname,
      COALESCE(bool_or(a.grantee=0 AND a.privilege_type='CONNECT'), false) AS public_connect,
      COALESCE(bool_or(a.grantee=(SELECT oid FROM pg_roles WHERE rolname='symphony_phase1_purger') AND a.privilege_type='CONNECT'), false) AS purger_connect
    FROM pg_database d LEFT JOIN LATERAL aclexplode(COALESCE(d.datacl, acldefault('d', d.datdba))) a ON true
    WHERE d.datallowconn GROUP BY d.datname`);
  for (const row of databases.rows) {
    if (row.datname === targetName) continue;
    changedDatabaseAccess.push(row);
    // PRV-011 asserts that the purger can connect to exactly one database.
    // PostgreSQL grants CONNECT to PUBLIC by default, so this isolated CI/local
    // test service temporarily removes that inherited access and restores the
    // original per-database grants in finally below.
    if (row.public_connect) await admin.query(`REVOKE CONNECT ON DATABASE ${quoteIdentifier(row.datname)} FROM PUBLIC`);
    if (row.purger_connect) await admin.query(`REVOKE CONNECT ON DATABASE ${quoteIdentifier(row.datname)} FROM symphony_phase1_purger`);
  }
  await admin.query(`GRANT CONNECT ON DATABASE ${quoteIdentifier(targetName)} TO symphony_phase1_purger`);
  await admin.query(`GRANT CONNECT, CREATE ON DATABASE ${quoteIdentifier(targetName)} TO symphony_migrator`);
  await admin.query(`GRANT CONNECT ON DATABASE ${quoteIdentifier(targetName)} TO symphony_app`);
  await admin.query(`COMMENT ON DATABASE ${quoteIdentifier(targetName)} IS ${quoteLiteral(marker)}`);
  await admin.end(); admin = undefined;

  const migrationUrl = databaseUrl(migrationBase, targetName);
  migrationUrl.username = 'symphony_migrator';
  migrationUrl.password = migrationPassword;
  const migration = spawnSync(process.execPath, ['--import', 'tsx', 'packages/db/src/migrate.ts'], {
    cwd: root, env: { ...process.env, DATABASE_URL: migrationUrl.toString(), DATABASE_SCHEMA: 'symphony' }, encoding: 'utf8', windowsHide: true,
  });
  if (migration.error) throw migration.error;
  if (migration.status !== 0 || migration.stdout.includes('Migration runner failed:')) throw new Error(`WP4.3 migration failed (${migration.status ?? 'no exit code'}): ${(migration.stderr ?? '').slice(-4000)}`);
  const targetAdminUrl = databaseUrl(adminBase, targetName).toString();
  npmRun('db:seed:capabilities', { ...process.env, DATABASE_URL: targetAdminUrl, DATABASE_SCHEMA: 'symphony', RUNTIME_PROFILE: 'test', DATA_MODE: 'test', SYNTHETIC_ONLY: 'true' });

  admin = await connect(targetAdminUrl);
  const policy = JSON.parse(await readFile(path.join(root, 'evidence/phase1/wp1.5-tenant-policy-manifest.json'), 'utf8'));
  const matrix = JSON.parse(await readFile(path.join(root, 'evidence/phase1/purge-table-policy-matrix.json'), 'utf8'));
  const parents = policy.policy_entries.flatMap((entry) => entry.parent_tables);
  const deletes = matrix.delete_tables.map(({ table }) => table);
  const readable = [...new Set(['tenants', 'organizations', ...parents, ...deletes])];
  await admin.query('GRANT USAGE ON SCHEMA symphony TO symphony_phase1_purger');
  await admin.query(`GRANT SELECT ON TABLE ${readable.map((table) => `symphony.${quoteIdentifier(table)}`).join(', ')} TO symphony_phase1_purger`);
  await admin.query('GRANT INSERT ON TABLE symphony.tenants, symphony.organizations, symphony.purge_audit TO symphony_phase1_purger');
  await admin.query(`GRANT DELETE ON TABLE ${deletes.map((table) => `symphony.${quoteIdentifier(table)}`).join(', ')} TO symphony_phase1_purger`);
  await admin.end(); admin = undefined;

  const purgerUrl = databaseUrl(configuredPurgerBase ?? adminBase, targetName);
  if (!configuredPurgerBase) {
    purgerUrl.username = 'symphony_phase1_purger';
    purgerUrl.password = purgerPassword;
  }
  const reportPath = report.replaceAll('\\', '/');
  cucumberResult = spawnSync(process.execPath, [path.join(root, 'node_modules/@cucumber/cucumber/bin/cucumber.js'), '--config', 'cucumber.cjs', '--profile', 'wp43', '--tags', '@BDD-PRV-011', '--format', `json:"${reportPath}"`], {
    cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, windowsHide: true,
    env: { ...process.env, PHASE1_PURGE_TEST_ADMIN_DATABASE_URL: targetAdminUrl, PHASE1_PURGE_TEST_DATABASE_URL: purgerUrl.toString(), PHASE1_PURGE_EXPECTED_HOST: adminBase.hostname, PHASE1_PURGE_EXPECTED_PORT: adminBase.port || '5432', PHASE1_PURGE_ACTOR_IDENTITY: 'BDD-PRV-011', RUNTIME_PROFILE: 'test', DATA_MODE: 'test', SYNTHETIC_ONLY: 'true', NODE_OPTIONS: [process.env.NODE_OPTIONS, '--import=tsx'].filter(Boolean).join(' ') },
  });
  await writeFile(path.join(artifacts, 'cucumber.stdout.log'), cucumberResult.stdout ?? '', 'utf8');
  await writeFile(path.join(artifacts, 'cucumber.stderr.log'), cucumberResult.stderr ?? '', 'utf8');
  if (cucumberResult.stdout) process.stdout.write(cucumberResult.stdout);
  if (cucumberResult.stderr) process.stderr.write(cucumberResult.stderr);
  if (cucumberResult.error) throw cucumberResult.error;
  const summary = { status: cucumberResult.status === 0 ? 'passed' : 'failed', candidate: spawnSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).stdout.trim(), scenario: 'BDD-PRV-011', postgresService: `${adminBase.hostname}:${adminBase.port || '5432'}`, target: `${targetName}.symphony`, role: 'symphony_phase1_purger' };
  await writeFile(path.join(artifacts, 'acceptance.json'), `${JSON.stringify(summary, null, 2)}\n`);
  if (cucumberResult.status !== 0) process.exitCode = cucumberResult.status ?? 1;
} catch (error) {
  failure = error;
} finally {
  await admin?.end().catch(() => undefined);
  try {
    admin = await connect(databaseUrl(adminBase, targetCreated || replacedExistingTarget ? 'postgres' : configuredAdminDb).toString());
    if (targetCreated) {
      await admin.query('SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname=$1 AND pid<>pg_backend_pid()', [targetName]);
      await admin.query(`DROP DATABASE IF EXISTS ${quoteIdentifier(targetName)}`);
    } else if (configuredAdminDb === targetName) {
      if (!targetWasMarked) await admin.query(`COMMENT ON DATABASE ${quoteIdentifier(targetName)} IS NULL`);
    }
    for (const row of changedDatabaseAccess.reverse()) {
      if (row.public_connect) await admin.query(`GRANT CONNECT ON DATABASE ${quoteIdentifier(row.datname)} TO PUBLIC`);
      if (row.purger_connect) await admin.query(`GRANT CONNECT ON DATABASE ${quoteIdentifier(row.datname)} TO symphony_phase1_purger`);
    }
    if (replacedExistingTarget) {
      await admin.query(`ALTER DATABASE ${quoteIdentifier(replacedExistingTarget)} RENAME TO ${quoteIdentifier(targetName)}`);
      replacedExistingTarget = undefined;
    }
    if (migrationWriterMembershipAdded) {
      await admin.query(`REVOKE symphony_outbox_writer FROM ${quoteIdentifier(migrationRoleName)}`);
      migrationWriterMembershipAdded = false;
    }
    for (const name of createdRoles.reverse()) await admin.query(`DROP ROLE IF EXISTS ${quoteIdentifier(name)}`);
  } catch (cleanupError) {
    failure ??= new Error(`WP4.3 PostgreSQL service cleanup failed: ${cleanupError instanceof Error ? cleanupError.message : String(cleanupError)}`);
  } finally { await admin?.end().catch(() => undefined); }
}
if (configuredMigrationRole === 'symphony_migrator' && !createdRoles.includes('symphony_migrator')) {
  try {
    await verifyMigrationRoleStillAuthenticates(migrationBase, configuredAdminDb);
  } catch (error) {
    failure ??= new Error(`WP4.3 altered the provisioned migrator credential needed by subsequent BDD migrations: ${error instanceof Error ? error.message : String(error)}`);
  }
}
if (failure) {
  const message = failure instanceof Error ? failure.stack ?? failure.message : String(failure);
  await writeFile(path.join(artifacts, 'runner-error.log'), `${message}\n`, 'utf8');
  console.error(message);
  process.exitCode = 1;
}

async function verifyMigrationRoleStillAuthenticates(configuredUrl, database) {
  const client = await connect(databaseUrl(configuredUrl, database).toString());
  try {
    const identity = await client.query('SELECT current_user AS role_name');
    if (identity.rows[0]?.role_name !== 'symphony_migrator') throw new Error('database login resolved to an unexpected role');
  } finally { await client.end(); }
}
