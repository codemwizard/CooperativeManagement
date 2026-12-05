export const PURGE_TARGET = Object.freeze({
  database: 'symphony_phase1_test',
  schema: 'symphony',
  marker: 'symphony-disposable-test:v1',
  role: 'symphony_phase1_purger',
});

export type PurgeEnvironment = Readonly<Record<string, string | undefined>>;

export interface PurgeRoleCapabilities {
  role: string;
  currentDatabase: string;
  allowedDatabases: readonly string[];
  isSuperuser: boolean;
  canCreateDatabase: boolean;
  canCreateRole: boolean;
  bypassesRls: boolean;
  ownsDatabase: boolean;
  ownsSchema: boolean;
  ownsTables: boolean;
  hasDdl: boolean;
  hasForbiddenTablePrivileges: boolean;
  hasScopedSessionUnlinkFunction: boolean;
  hasMissingAllowlistDeletePrivileges: boolean;
  hasRequiredTargetReadPrivileges: boolean;
  canDeleteOutsideAllowlist: boolean;
  inheritsApplicationRole: boolean;
  canConnectProduction: boolean;
  canUpdateAudit: boolean;
  canDeleteAudit: boolean;
}

export interface PurgeMigrationInventory {
  discoveredTables: readonly string[];
  deleteTables: readonly string[];
  preserveTables: readonly string[];
  auditTable: string;
  auditExists: boolean;
  auditInDeleteSet: boolean;
}

export interface PurgeConnectionTarget {
  connectionString: string;
  expectedHost: string;
  expectedPort: number;
  currentDatabase: string;
  currentSchema: string;
  currentRole: string;
  databaseMarker: string | null;
}

export interface PurgeInspectionClient {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    values?: readonly unknown[],
  ): Promise<{ rows: T[] }>;
}

export class PurgePreflightError extends Error {
  constructor(readonly failures: readonly string[]) {
    super(`Purge preflight refused: ${failures.join('; ')}`);
    this.name = 'PurgePreflightError';
  }
}

/** Checks deployment mode without reading or logging connection credentials. */
export function validatePurgeEnvironment(environment: PurgeEnvironment): string[] {
  const failures: string[] = [];
  if (environment['RUNTIME_PROFILE'] !== 'test') failures.push('runtime_profile_must_be_test');
  if (environment['DATA_MODE'] !== 'test') failures.push('data_mode_must_be_test');
  if (environment['SYNTHETIC_ONLY'] !== 'true') failures.push('synthetic_only_must_be_true');
  return failures;
}

/** Checks the live connection identity against the reviewed disposable target. */
export function validatePurgeConnectionTarget(target: PurgeConnectionTarget): string[] {
  const failures: string[] = [];
  let url: URL | undefined;
  try {
    url = new URL(target.connectionString);
  } catch {
    failures.push('connection_string_invalid');
  }
  if (url) {
    if (!['postgres:', 'postgresql:'].includes(url.protocol)) failures.push('connection_scheme_not_postgresql');
    if (url.hostname !== target.expectedHost) failures.push('connection_host_not_approved');
    const port = url.port === '' ? 5432 : Number(url.port);
    if (port !== target.expectedPort) failures.push('connection_port_not_approved');
    let database = '';
    let role = '';
    try {
      database = decodeURIComponent(url.pathname.replace(/^\//, ''));
      role = decodeURIComponent(url.username);
    } catch {
      failures.push('connection_identity_encoding_invalid');
    }
    if (database !== PURGE_TARGET.database) failures.push('connection_database_not_approved');
    if (role !== PURGE_TARGET.role) failures.push('connection_role_not_dedicated_purger');
  }
  if (target.currentDatabase !== PURGE_TARGET.database) failures.push('live_database_identity_mismatch');
  if (target.currentSchema !== PURGE_TARGET.schema) failures.push('live_schema_identity_mismatch');
  if (target.currentRole !== PURGE_TARGET.role) failures.push('live_role_identity_mismatch');
  if (target.databaseMarker !== PURGE_TARGET.marker) failures.push('database_marker_missing_or_mismatched');
  return failures;
}

/** Rejects roles with ownership, cluster, production, DDL, or audit-mutation powers. */
export function validatePurgeRoleCapabilities(role: PurgeRoleCapabilities): string[] {
  const failures: string[] = [];
  if (role.role !== PURGE_TARGET.role) failures.push('role_not_dedicated_purger');
  if (role.currentDatabase !== PURGE_TARGET.database) failures.push('role_not_connected_to_approved_database');
  if (role.allowedDatabases.length !== 1 || role.allowedDatabases[0] !== PURGE_TARGET.database) failures.push('role_database_scope_not_exclusive');
  if (role.isSuperuser) failures.push('role_is_superuser');
  if (role.canCreateDatabase) failures.push('role_can_create_database');
  if (role.canCreateRole) failures.push('role_can_create_role');
  if (role.bypassesRls) failures.push('role_bypasses_rls');
  if (role.ownsDatabase || role.ownsSchema || role.ownsTables) failures.push('role_owns_protected_objects');
  if (role.hasDdl) failures.push('role_has_ddl_privileges');
  if (role.hasForbiddenTablePrivileges) failures.push('role_has_forbidden_table_privileges');
  if (!role.hasScopedSessionUnlinkFunction) failures.push('role_missing_or_unsafe_session_unlink_function');
  if (role.hasMissingAllowlistDeletePrivileges) failures.push('role_missing_allowlist_delete_privilege');
  if (!role.hasRequiredTargetReadPrivileges) failures.push('role_missing_target_read_privilege');
  if (role.canDeleteOutsideAllowlist) failures.push('role_can_delete_outside_allowlist');
  if (role.inheritsApplicationRole) failures.push('role_inherits_application_role');
  if (role.canConnectProduction) failures.push('role_can_connect_production');
  if (role.canUpdateAudit || role.canDeleteAudit) failures.push('role_can_mutate_audit_history');
  return failures;
}

/** Requires an exact inventory match and a protected, non-allowlisted audit ledger. */
export function validatePurgeMigrationInventory(inventory: PurgeMigrationInventory): string[] {
  const failures: string[] = [];
  if (inventory.auditTable !== 'purge_audit') failures.push('audit_ledger_name_not_approved');
  const discovered = [...inventory.discoveredTables].sort();
  const classified = [...inventory.deleteTables, ...inventory.preserveTables].sort();
  if (new Set(discovered).size !== discovered.length) failures.push('migration_inventory_has_duplicate_tables');
  if (new Set(classified).size !== classified.length) failures.push('purge_policy_has_duplicate_or_conflicting_tables');
  if (JSON.stringify(discovered) !== JSON.stringify(classified)) failures.push('migration_inventory_does_not_match_explicit_policy');
  if (!inventory.auditExists) failures.push('audit_ledger_missing');
  if (inventory.auditInDeleteSet || inventory.deleteTables.includes(inventory.auditTable)) failures.push('audit_ledger_is_in_delete_allowlist');
  if (inventory.preserveTables.includes(inventory.auditTable)) failures.push('audit_ledger_must_be_outside_business_table_inventory');
  return failures;
}

/** Produces a validated capability only after every independent preflight passes. */
export function authorizePurgePreflight(input: {
  environment: PurgeEnvironment;
  target: PurgeConnectionTarget;
  role: PurgeRoleCapabilities;
  inventory: PurgeMigrationInventory;
}): Readonly<{ database: string; schema: string; role: string }> {
  const failures = [
    ...validatePurgeEnvironment(input.environment),
    ...validatePurgeConnectionTarget(input.target),
    ...validatePurgeRoleCapabilities(input.role),
    ...validatePurgeMigrationInventory(input.inventory),
  ];
  if (failures.length > 0) throw new PurgePreflightError(failures);
  return Object.freeze({ database: PURGE_TARGET.database, schema: PURGE_TARGET.schema, role: PURGE_TARGET.role });
}

/** Read-only PostgreSQL catalog inspection. It never issues DDL or DML. */
export async function inspectPurgeTarget(client: PurgeInspectionClient, deleteAllowlist: readonly string[] = []): Promise<{
  currentDatabase: string;
  currentSchema: string;
  currentRole: string;
  databaseMarker: string | null;
  allowedDatabases: string[];
  role: PurgeRoleCapabilities;
  discoveredTables: string[];
  auditExists: boolean;
}> {
  const [identity, roleAttributes, databases, objects, tables, auditPrivileges] = await Promise.all([
    client.query<{ database_name: string; schema_name: string | null; role_name: string; database_marker: string | null }>(
      `SELECT current_database() AS database_name, current_schema() AS schema_name, current_user AS role_name,
              shobj_description(d.oid, 'pg_database') AS database_marker
         FROM pg_database d WHERE d.datname = current_database()`,
    ),
    client.query<{
      role_name: string; is_superuser: boolean; can_create_database: boolean; can_create_role: boolean;
      bypasses_rls: boolean; inherits_application_role: boolean;
    }>(
      `SELECT r.rolname AS role_name, r.rolsuper AS is_superuser, r.rolcreatedb AS can_create_database,
              r.rolcreaterole AS can_create_role, r.rolbypassrls AS bypasses_rls,
              pg_has_role(r.oid, app.oid, 'MEMBER') AS inherits_application_role
         FROM pg_roles r CROSS JOIN pg_roles app
        WHERE r.rolname = current_user AND app.rolname = 'symphony_app'`,
    ),
    client.query<{ database_name: string }>(
      `SELECT database.datname AS database_name FROM pg_catalog.pg_database AS database
        WHERE database.datallowconn
          AND has_database_privilege(current_user, database.oid, 'CONNECT')
        ORDER BY database.datname`,
    ),
    client.query<{
      owns_database: boolean; owns_schema: boolean; owns_tables: boolean; has_ddl: boolean;
      has_forbidden_table_privileges: boolean; has_scoped_session_unlink_function: boolean;
      has_missing_allowlist_delete_privileges: boolean;
      has_required_target_read_privileges: boolean; can_delete_outside_allowlist: boolean; can_connect_production: boolean;
    }>(
      `SELECT EXISTS (SELECT 1 FROM pg_database WHERE datdba = (SELECT oid FROM pg_roles WHERE rolname = current_user)) AS owns_database,
              EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'symphony' AND nspowner = (SELECT oid FROM pg_roles WHERE rolname = current_user)) AS owns_schema,
              EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
                       WHERE n.nspname = 'symphony' AND c.relkind IN ('r','p')
                         AND c.relowner = (SELECT oid FROM pg_roles WHERE rolname = current_user)) AS owns_tables,
              (has_schema_privilege(current_user, 'symphony', 'CREATE') OR EXISTS (
                 SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
                  WHERE n.nspname = 'symphony' AND c.relkind IN ('r','p')
                    AND (has_table_privilege(current_user, c.oid, 'TRUNCATE')
                      OR has_table_privilege(current_user, c.oid, 'TRIGGER')
                      OR has_table_privilege(current_user, c.oid, 'REFERENCES')))) AS has_ddl,
              EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
                       WHERE n.nspname = 'symphony' AND c.relkind IN ('r','p')
                         AND has_table_privilege(current_user, c.oid, 'UPDATE'))
                OR EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
                           JOIN pg_attribute a ON a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped
                          WHERE n.nspname='symphony'
                            AND has_column_privilege(current_user, c.oid, a.attname, 'UPDATE')) AS has_forbidden_table_privileges,
              EXISTS (
                SELECT 1 FROM pg_catalog.pg_proc AS function_row
                JOIN pg_catalog.pg_namespace AS function_schema ON function_schema.oid=function_row.pronamespace
                WHERE function_schema.nspname='symphony'
                  AND function_row.proname='revoke_unlink_test_tenant_sessions'
                  AND function_row.pronargs=0
                  AND function_row.prosecdef
                  AND pg_catalog.pg_get_userbyid(function_row.proowner)='symphony_migrator'
                  AND function_row.proconfig @> ARRAY['search_path=pg_catalog, symphony']
                  AND has_function_privilege(current_user, function_row.oid, 'EXECUTE')
                  AND function_row.prosrc LIKE '%session_user <> ''symphony_phase1_purger''%'
                  AND function_row.prosrc LIKE '%a1000000-0000-4000-8000-000000000001%'
                  AND function_row.prosrc LIKE '%UPDATE symphony.auth_sessions%'
                  AND EXISTS (
                    SELECT 1 FROM pg_catalog.pg_class session_table
                    JOIN pg_catalog.pg_namespace session_schema ON session_schema.oid=session_table.relnamespace
                    WHERE session_schema.nspname='symphony' AND session_table.relname='auth_sessions'
                      AND session_table.relrowsecurity AND session_table.relforcerowsecurity
                  )
                  AND NOT EXISTS (
                    SELECT 1 FROM pg_catalog.aclexplode(COALESCE(function_row.proacl, pg_catalog.acldefault('f', function_row.proowner))) AS privilege
                    WHERE privilege.grantee=0 AND privilege.privilege_type='EXECUTE'
                  )
              ) AS has_scoped_session_unlink_function,
              EXISTS (SELECT 1 FROM unnest($1::text[]) AS expected(table_name)
                       WHERE NOT EXISTS (
                         SELECT 1 FROM pg_catalog.pg_class AS relation
                         JOIN pg_catalog.pg_namespace AS namespace ON namespace.oid = relation.relnamespace
                         WHERE namespace.nspname = 'symphony'
                           AND relation.relname = expected.table_name
                           AND has_table_privilege(current_user, relation.oid, 'DELETE')
                       )) AS has_missing_allowlist_delete_privileges,
              (has_table_privilege(current_user, 'symphony.tenants', 'SELECT')
               AND has_table_privilege(current_user, 'symphony.organizations', 'SELECT')) AS has_required_target_read_privileges,
              EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
                       WHERE n.nspname = 'symphony' AND c.relkind IN ('r','p')
                         AND c.relname <> 'purge_audit'
                         AND has_table_privilege(current_user, c.oid, 'DELETE')
                         AND NOT (c.relname = ANY($1::text[]))) AS can_delete_outside_allowlist,
              EXISTS (SELECT 1 FROM pg_catalog.pg_database d WHERE d.datallowconn
                       AND d.datname <> 'symphony_phase1_test'
                       AND has_database_privilege(current_user, d.oid, 'CONNECT')) AS can_connect_production`,
      [deleteAllowlist],
    ),
    client.query<{ table_name: string }>(
      `SELECT relation.relname AS table_name
         FROM pg_catalog.pg_class AS relation
         JOIN pg_catalog.pg_namespace AS namespace ON namespace.oid = relation.relnamespace
        WHERE namespace.nspname = 'symphony'
          AND relation.relkind IN ('r', 'p')
          AND relation.relname NOT IN ('schema_migrations', 'purge_audit')
        ORDER BY relation.relname`,
    ),
    client.query<{ exists: boolean; can_update: boolean; can_delete: boolean }>(
      `SELECT to_regclass('symphony.purge_audit') IS NOT NULL AS exists,
              CASE WHEN to_regclass('symphony.purge_audit') IS NULL THEN false
                   ELSE has_table_privilege(current_user, 'symphony.purge_audit', 'UPDATE') END AS can_update,
              CASE WHEN to_regclass('symphony.purge_audit') IS NULL THEN false
                   ELSE has_table_privilege(current_user, 'symphony.purge_audit', 'DELETE') END AS can_delete`,
    ),
  ]);

  const identityRow = identity.rows[0];
  const roleRow = roleAttributes.rows[0];
  const objectRow = objects.rows[0];
  const auditRow = auditPrivileges.rows[0];
  if (!identityRow || !roleRow || !objectRow || !auditRow) {
    throw new PurgePreflightError(['postgres_catalog_inspection_incomplete']);
  }
  const allowedDatabases = databases.rows.map((row) => row.database_name);
  return {
    currentDatabase: identityRow.database_name,
    currentSchema: identityRow.schema_name ?? '',
    currentRole: identityRow.role_name,
    databaseMarker: identityRow.database_marker,
    allowedDatabases,
    role: {
      role: roleRow.role_name,
      currentDatabase: identityRow.database_name,
      allowedDatabases,
      isSuperuser: roleRow.is_superuser,
      canCreateDatabase: roleRow.can_create_database,
      canCreateRole: roleRow.can_create_role,
      bypassesRls: roleRow.bypasses_rls,
      ownsDatabase: objectRow.owns_database,
      ownsSchema: objectRow.owns_schema,
      ownsTables: objectRow.owns_tables,
      hasDdl: objectRow.has_ddl,
      hasForbiddenTablePrivileges: objectRow.has_forbidden_table_privileges,
      hasScopedSessionUnlinkFunction: objectRow.has_scoped_session_unlink_function,
      hasMissingAllowlistDeletePrivileges: objectRow.has_missing_allowlist_delete_privileges,
      hasRequiredTargetReadPrivileges: objectRow.has_required_target_read_privileges,
      canDeleteOutsideAllowlist: objectRow.can_delete_outside_allowlist,
      inheritsApplicationRole: roleRow.inherits_application_role,
      canConnectProduction: objectRow.can_connect_production,
      canUpdateAudit: auditRow.can_update,
      canDeleteAudit: auditRow.can_delete,
    },
    discoveredTables: tables.rows.map((row) => row.table_name),
    auditExists: auditRow.exists,
  };
}

/** Runs every WP4.1 check in one fail-closed entry point using caller-supplied reviewed policy. */
export async function preflightPurgeTarget(input: {
  client: PurgeInspectionClient;
  environment: PurgeEnvironment;
  connectionString: string;
  expectedHost: string;
  expectedPort: number;
  deleteTables: readonly string[];
  preserveTables: readonly string[];
  auditTable: string;
}): Promise<Readonly<{ database: string; schema: string; role: string }>> {
  const inspected = await inspectPurgeTarget(input.client, input.deleteTables);
  return authorizePurgePreflight({
    environment: input.environment,
    target: {
      connectionString: input.connectionString,
      expectedHost: input.expectedHost,
      expectedPort: input.expectedPort,
      currentDatabase: inspected.currentDatabase,
      currentSchema: inspected.currentSchema,
      currentRole: inspected.currentRole,
      databaseMarker: inspected.databaseMarker,
    },
    role: inspected.role,
    inventory: {
      discoveredTables: inspected.discoveredTables,
      deleteTables: input.deleteTables,
      preserveTables: input.preserveTables,
      auditTable: input.auditTable,
      auditExists: inspected.auditExists,
      auditInDeleteSet: input.deleteTables.includes(input.auditTable),
    },
  });
}
