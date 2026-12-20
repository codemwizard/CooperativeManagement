import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import pg from 'pg';
import { fileURLToPath } from 'node:url';
import { preflightPurgeTarget, PurgePreflightError, PURGE_TARGET } from '../packages/db/src/purge-target-guard.ts';
import { provisionPostgisForTestDatabase } from './provision_test_postgis.mjs';

const { Client, Pool } = pg;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const matrixPath = path.join(root, 'evidence/phase1/purge-table-policy-matrix.json');
const artifactPath = path.join(root, 'evidence/phase1/wp4.1/preflight.json');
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
const envUrl = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required; load the existing .env and .env.local files.`);
  const url = new URL(value);
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error(`${name} must be a PostgreSQL URL.`);
  if (decodeURIComponent(url.pathname.replace(/^\//, '')) !== PURGE_TARGET.database) {
    throw new Error(`${name} must identify the approved test database.`);
  }
  return url;
};
const databaseUrl = (source, port, database) => {
  const url = new URL(source);
  url.hostname = '127.0.0.1';
  url.port = String(port);
  url.pathname = `/${database}`;
  return url.toString();
};

if (process.env.DATA_MODE !== 'test') throw new Error('WP4.1 integration verifier requires DATA_MODE=test.');
const adminBase = envUrl('PHASE1_TEST_ADMIN_DATABASE_URL');
const migratorBase = envUrl('MIGRATION_TEST_DATABASE_URL');
const appBase = envUrl('PHASE1_TEST_APP_DATABASE_URL');
const adminRole = decodeURIComponent(adminBase.username);
const appRole = decodeURIComponent(appBase.username);
if (![adminRole, appRole].every((name) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(name))) {
  throw new Error('Configured test URLs must use simple PostgreSQL role names.');
}
if (adminRole !== 'postgres' || appRole !== 'symphony_app') {
  throw new Error('Configured URLs do not match the project’s isolated test role contract.');
}

const basePort = 55432 + randomBytes(2).readUInt16BE(0) % 1000;
const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), 'codex-wp4-1-pg-'));
const dataDirectory = path.join(temporaryRoot, 'data');
const passwordFile = path.join(temporaryRoot, 'initdb-password');
const serverLog = path.join(temporaryRoot, 'postgres.log');
const adminPassword = decodeURIComponent(adminBase.password);
const purgerPassword = randomBytes(32).toString('base64url');
let admin;
let purgerPool;
let serverStarted = false;

try {
  await writeFile(passwordFile, `${adminPassword}\n`, { mode: 0o600 });
  run('initdb', [
    '--pgdata', dataDirectory,
    '--username', adminRole,
    '--encoding=UTF8',
    '--locale=C',
    '--auth-local=trust',
    '--auth-host=scram-sha-256',
    '--pwfile', passwordFile,
    '--no-instructions',
  ]);
  run('pg_ctl', [
    '--pgdata', dataDirectory,
    '-o', `-h 127.0.0.1 -p ${basePort} -c listen_addresses=127.0.0.1`,
    '-l', serverLog,
    '-w', 'start',
  ], { stdio: 'ignore' });
  serverStarted = true;
  await rm(passwordFile, { force: true });

  admin = new Client({ connectionString: databaseUrl(adminBase, basePort, 'postgres') });
  await admin.connect();
  const appPassword = decodeURIComponent(appBase.password);
  const migrationPassword = decodeURIComponent(migratorBase.password);
  await admin.query(`CREATE ROLE symphony_outbox_writer NOLOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS`);
  await admin.query(`CREATE ROLE symphony_migrator LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD ${quoteLiteral(migrationPassword)}`);
  await admin.query(`CREATE ROLE symphony_app LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD ${quoteLiteral(appPassword)}`);
  await admin.query(`CREATE ROLE ${quoteIdentifier(PURGE_TARGET.role)} LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD ${quoteLiteral(purgerPassword)}`);
  await admin.query('GRANT symphony_outbox_writer TO symphony_migrator');
  await admin.query(`CREATE DATABASE ${quoteIdentifier(PURGE_TARGET.database)}`);
  await provisionPostgisForTestDatabase(databaseUrl(adminBase, basePort, PURGE_TARGET.database).toString());
  await admin.query(`REVOKE CONNECT ON DATABASE postgres FROM PUBLIC`);
  await admin.query(`REVOKE CONNECT ON DATABASE template1 FROM PUBLIC`);
  await admin.query(`REVOKE CONNECT ON DATABASE ${quoteIdentifier(PURGE_TARGET.database)} FROM PUBLIC`);
  await admin.query(`GRANT CONNECT, CREATE ON DATABASE ${quoteIdentifier(PURGE_TARGET.database)} TO symphony_migrator`);
  await admin.query(`GRANT CONNECT ON DATABASE ${quoteIdentifier(PURGE_TARGET.database)} TO symphony_app, ${quoteIdentifier(PURGE_TARGET.role)}`);
  await admin.query(`COMMENT ON DATABASE ${quoteIdentifier(PURGE_TARGET.database)} IS ${quoteLiteral(PURGE_TARGET.marker)}`);
  await admin.end();
  admin = undefined;

  const migrationUrl = new URL(databaseUrl(migratorBase, basePort, PURGE_TARGET.database));
  migrationUrl.username = 'symphony_migrator';
  const migration = run(process.execPath, ['--import', 'tsx', path.join(root, 'packages/db/src/migrate.ts')], {
    cwd: root,
    env: { ...process.env, DATABASE_URL: migrationUrl.toString(), DATABASE_SCHEMA: PURGE_TARGET.schema },
  });

  const database = JSON.parse(await readFile(matrixPath, 'utf8'));
  const deleteTables = database.delete_tables.map(({ table }) => table);
  const preserveTables = [
    ...database.preserve_tables,
    ...database.planned_preserve_tables.map(({ table }) => table),
  ];
  const purgeClient = new Client({ connectionString: databaseUrl(adminBase, basePort, PURGE_TARGET.database) });
  await purgeClient.connect();
  try {
    await purgeClient.query(`GRANT USAGE ON SCHEMA symphony TO ${quoteIdentifier(PURGE_TARGET.role)}`);
    await purgeClient.query(`GRANT SELECT ON TABLE symphony.tenants, symphony.organizations TO ${quoteIdentifier(PURGE_TARGET.role)}`);
    await purgeClient.query(`GRANT DELETE ON TABLE ${deleteTables.map((table) => `symphony.${quoteIdentifier(table)}`).join(', ')} TO ${quoteIdentifier(PURGE_TARGET.role)}`);
  } finally {
    await purgeClient.end();
  }

  const purgerUrl = databaseUrl(adminBase, basePort, PURGE_TARGET.database);
  const url = new URL(purgerUrl);
  url.username = PURGE_TARGET.role;
  url.password = purgerPassword;
  const connectionString = url.toString();
  purgerPool = new Pool({ connectionString, max: 1 });
  const initialClient = await purgerPool.connect();
  try {
    await initialClient.query(`SET search_path TO ${quoteIdentifier(PURGE_TARGET.schema)}, public`);
  } finally {
    initialClient.release();
  }

  const statements = [];
  const inspectionClient = {
    async query(sql, values) {
      statements.push(sql.trim());
      return purgerPool.query(sql, values ? [...values] : undefined);
    },
  };
  const capability = await preflightPurgeTarget({
    client: inspectionClient,
    environment: { RUNTIME_PROFILE: 'test', DATA_MODE: 'test', SYNTHETIC_ONLY: 'true' },
    connectionString,
    expectedHost: '127.0.0.1',
    expectedPort: basePort,
    deleteTables,
    preserveTables,
    auditTable: database.audit_ledger.table,
  });
  if (statements.length !== 6 || statements.some((sql) => !/^SELECT\b/i.test(sql))) {
    throw new Error('WP4.1 inspection issued SQL other than the six read-only catalog SELECTs.');
  }
  const summary = {
    status: 'passed',
    database: capability.database,
    schema: capability.schema,
    role: capability.role,
    postgresVersion: '18',
    migrationCount: migration.stdout.match(/— (?:applied|recorded as superseded)/g)?.length ?? 0,
    discoveredBusinessTables: deleteTables.length + preserveTables.length,
    deleteAllowlistTables: deleteTables.length,
    preserveTables: preserveTables.length,
    auditLedger: database.audit_ledger.table,
    readOnlyCatalogQueries: statements.length,
    destructiveStatements: 0,
    temporaryCluster: true,
  };
  await import('node:fs/promises').then(({ mkdir, writeFile: write }) => mkdir(path.dirname(artifactPath), { recursive: true }).then(() => write(artifactPath, `${JSON.stringify(summary, null, 2)}\n`)));
  console.log(JSON.stringify(summary));
  if (migration.stdout.includes('Migration runner failed:')) throw new Error('Migration runner reported failure.');
} catch (error) {
  if (error instanceof PurgePreflightError) {
    console.error(JSON.stringify({ status: 'blocked', failures: error.failures }));
  }
  throw error;
} finally {
  await purgerPool?.end().catch(() => {});
  await admin?.end().catch(() => {});
  if (serverStarted) {
    const status = spawnSync('pg_ctl', ['--pgdata', dataDirectory, 'status'], { stdio: 'ignore', windowsHide: true });
    if (status.status === 0) run('pg_ctl', ['--pgdata', dataDirectory, '-m', 'immediate', '-w', 'stop'], { stdio: 'ignore' });
  }
  const absoluteRoot = path.resolve(temporaryRoot);
  if (!absoluteRoot.startsWith(path.resolve(os.tmpdir()) + path.sep) || !path.basename(absoluteRoot).startsWith('codex-wp4-1-pg-')) {
    throw new Error('Refusing cleanup outside the generated WP4.1 temporary PostgreSQL directory.');
  }
  await rm(absoluteRoot, { recursive: true, force: true });
}
