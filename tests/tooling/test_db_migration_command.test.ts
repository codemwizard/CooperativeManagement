import { describe, expect, it } from 'vitest';
import { runTestDatabaseMigrations } from '../../tools/run_test_database_migrations.mjs';

describe('isolated test database migration command', () => {
  it('uses the migration-role test URL instead of the general DATABASE_URL', () => {
    let invoked: { args: string[]; env: NodeJS.ProcessEnv } | undefined;
    const status = runTestDatabaseMigrations({
      env: {
        DATA_MODE: 'test',
        DATABASE_URL: 'postgresql://owner:secret@localhost:5432/symphony',
        MIGRATION_TEST_DATABASE_URL: 'postgresql://migrator:secret@localhost:5433/symphony_test',
      },
      spawn: (_command, args, options) => { invoked = { args, env: options.env }; return { status: 0 }; },
    });
    expect(status).toBe(0);
    expect(invoked?.env.DATABASE_URL).toBe('postgresql://migrator:secret@localhost:5433/symphony_test');
    expect(invoked?.env.DATABASE_SCHEMA).toBe('symphony');
    expect(invoked?.args.some((argument) => argument.replaceAll('\\', '/').endsWith('packages/db/src/migrate.ts'))).toBe(true);
  });

  it('refuses a non-test database before launching a migration', () => {
    let launched = false;
    expect(() => runTestDatabaseMigrations({
      env: { DATA_MODE: 'test', MIGRATION_TEST_DATABASE_URL: 'postgresql://migrator:secret@localhost:5433/symphony' },
      spawn: () => { launched = true; return { status: 0 }; },
    })).toThrow(/does not end in _test/);
    expect(launched).toBe(false);
  });

  it('refuses non-test mode and missing migration URL', () => {
    expect(() => runTestDatabaseMigrations({ env: { DATA_MODE: 'production' }, spawn: () => ({ status: 0 }) })).toThrow(/DATA_MODE=test/);
    expect(() => runTestDatabaseMigrations({ env: { DATA_MODE: 'test' }, spawn: () => ({ status: 0 }) })).toThrow(/MIGRATION_TEST_DATABASE_URL/);
  });

  it('propagates child failures without printing connection credentials', () => {
    let invoked: { env: NodeJS.ProcessEnv } | undefined;
    const status = runTestDatabaseMigrations({
      env: { DATA_MODE: 'test', MIGRATION_TEST_DATABASE_URL: 'postgresql://migrator:secret@localhost:5433/symphony_test' },
      spawn: (_command, _args, options) => { invoked = { env: options.env }; return { status: 9 }; },
    });
    expect(status).toBe(9);
    expect(invoked?.env.DATABASE_URL).toContain('secret');
  });
});
