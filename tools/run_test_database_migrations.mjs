import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { assertPhase0MigrationAdminIdentity } from './phase0-migration-role.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function resolveTestMigrationEnvironment(env) {
  assert.equal(env.DATA_MODE, 'test', 'Test database migration requires DATA_MODE=test.');
  const migrationUrl = env.MIGRATION_TEST_DATABASE_URL;
  assert.ok(migrationUrl, 'MIGRATION_TEST_DATABASE_URL is required for test database migrations.');
  let parsed;
  try { parsed = new URL(migrationUrl); }
  catch { throw new Error('MIGRATION_TEST_DATABASE_URL must be a valid PostgreSQL URL.'); }
  assert.ok(['postgres:', 'postgresql:'].includes(parsed.protocol), 'MIGRATION_TEST_DATABASE_URL must use PostgreSQL.');
  const databaseName = decodeURIComponent(parsed.pathname.replace(/^\//, ''));
  assert.ok(databaseName.endsWith('_test'), 'Refusing to migrate a database that does not end in _test.');
  assert.ok(!env.DATABASE_SCHEMA || env.DATABASE_SCHEMA === 'symphony', 'Test migration requires the canonical symphony schema.');
  return { ...env, DATABASE_URL: migrationUrl, DATABASE_SCHEMA: 'symphony' };
}

export function runTestDatabaseMigrations({ env = process.env, spawn = spawnSync } = {}) {
  const childEnv = resolveTestMigrationEnvironment(env);
  const migrationScript = path.join(root, 'packages/db/src/migrate.ts');
  const result = spawn(process.execPath, ['--import', 'tsx', migrationScript], {
    cwd: root,
    env: childEnv,
    encoding: 'utf8',
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  return Number.isInteger(result.status) ? result.status : 1;
}

export async function ensureTestDatabasePostgis(env=process.env){
  const migrationUrl=env.MIGRATION_TEST_DATABASE_URL;
  const adminUrl=env.PHASE1_TEST_ADMIN_DATABASE_URL;
  assert.ok(migrationUrl&&adminUrl,'PostGIS test setup requires migration and administrator URLs.');
  const migration=new URL(migrationUrl),adminTarget=new URL(adminUrl);
  assert.equal(decodeURIComponent(migration.pathname.replace(/^\//,'')),decodeURIComponent(adminTarget.pathname.replace(/^\//,'')),
    'PostGIS administrator and migration URLs must target the same isolated test database.');
  assert.equal(migration.hostname,adminTarget.hostname,'PostGIS administrator and migration URLs must use the same database host.');
  assert.equal(migration.port||'5432',adminTarget.port||'5432','PostGIS administrator and migration URLs must use the same database port.');
  const client=new pg.Client({connectionString:adminUrl});
  await client.connect();
  try{
    const identity=await client.query(`SELECT current_database() AS database_name,current_setting('server_version_num') AS server_version_num,role.rolsuper
      FROM pg_catalog.pg_roles AS role WHERE role.rolname=current_user`);
    assertPhase0MigrationAdminIdentity(identity.rows[0]);
    const extension=await client.query("SELECT default_version FROM pg_available_extensions WHERE name='postgis'");
    assert.ok(extension.rows[0]&&String(extension.rows[0].default_version).startsWith('3.7'),
      'The PostgreSQL test service must provide PostGIS 3.7.');
    await client.query('CREATE EXTENSION IF NOT EXISTS postgis');
  }finally{await client.end();}
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { await ensureTestDatabasePostgis(); process.exitCode = runTestDatabaseMigrations(); }
  catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
