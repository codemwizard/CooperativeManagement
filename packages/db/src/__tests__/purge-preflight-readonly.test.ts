import { describe, expect, it } from 'vitest';
import { authorizePurgePreflight, inspectPurgeTarget, PurgePreflightError, PURGE_TARGET } from '../purge-target-guard.js';

describe('purge target inspection', () => {
  it('uses catalog SELECTs only and refuses when the protected audit table is absent', async () => {
    const statements: string[] = [];
    const client = {
      async query<T extends Record<string, unknown>>(sql: string): Promise<{ rows: T[] }> {
        statements.push(sql.trim());
        const rows = (values: Record<string, unknown>[]) => ({ rows: values as unknown as T[] });
        if (sql.includes('current_database() AS database_name')) return rows([{ database_name: 'symphony_phase1_test', schema_name: 'symphony', role_name: 'symphony_phase1_purger', database_marker: 'symphony-disposable-test:v1' }]);
        if (sql.includes('FROM pg_roles r CROSS JOIN pg_roles app')) return rows([{ role_name: 'symphony_phase1_purger', is_superuser: false, can_create_database: false, can_create_role: false, bypasses_rls: false, inherits_application_role: false }]);
        if (sql.includes('has_database_privilege(current_user, database.oid')) return rows([{ database_name: 'symphony_phase1_test' }]);
        if (sql.includes('owns_database')) return rows([{ owns_database: false, owns_schema: false, owns_tables: false, has_ddl: false, has_forbidden_table_privileges: false, has_scoped_session_unlink_function: true, has_missing_allowlist_delete_privileges: false, has_required_target_read_privileges: true, can_delete_outside_allowlist: false, can_connect_production: false }]);
        if (sql.includes('pg_catalog.pg_class AS relation')) return rows([{ table_name: 'tenants' }]);
        if (sql.includes('to_regclass')) return rows([{ exists: false, can_update: false, can_delete: false }]);
        throw new Error('Unexpected catalog query');
      },
    };

    const inspected = await inspectPurgeTarget(client, ['tenants']);
    expect(statements).toHaveLength(6);
    expect(statements.every((sql) => /^SELECT\b/i.test(sql))).toBe(true);
    expect(statements.some((sql) => sql.includes('pg_catalog.pg_class'))).toBe(true);
    expect(statements.some((sql) => sql.includes('datallowconn'))).toBe(true);
    expect(statements.some((sql) => sql.includes('information_schema.tables'))).toBe(false);
    expect(inspected.auditExists).toBe(false);
    expect(() => authorizePurgePreflight({
      environment: { RUNTIME_PROFILE: 'test', DATA_MODE: 'test', SYNTHETIC_ONLY: 'true' },
      target: {
        connectionString: 'postgresql://symphony_phase1_purger:unused@localhost:5432/symphony_phase1_test',
        expectedHost: 'localhost', expectedPort: 5432,
        currentDatabase: inspected.currentDatabase, currentSchema: inspected.currentSchema,
        currentRole: inspected.currentRole, databaseMarker: inspected.databaseMarker,
      },
      role: inspected.role,
      inventory: {
        discoveredTables: inspected.discoveredTables,
        deleteTables: ['tenants'], preserveTables: [], auditTable: 'purge_audit',
        auditExists: inspected.auditExists, auditInDeleteSet: false,
      },
    })).toThrow(PurgePreflightError);
  });
});
