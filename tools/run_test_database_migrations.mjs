import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { process.exitCode = runTestDatabaseMigrations(); }
  catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
