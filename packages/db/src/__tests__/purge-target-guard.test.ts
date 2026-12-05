import { describe, expect, it } from 'vitest';
import {
  PURGE_TARGET,
  PurgePreflightError,
  authorizePurgePreflight,
  validatePurgeConnectionTarget,
  validatePurgeEnvironment,
  validatePurgeMigrationInventory,
  validatePurgeRoleCapabilities,
} from '../purge-target-guard.js';

const environment = { RUNTIME_PROFILE: 'test', DATA_MODE: 'test', SYNTHETIC_ONLY: 'true' };
const target = {
  connectionString: 'postgresql://symphony_phase1_purger:unused@localhost:5432/symphony_phase1_test',
  expectedHost: 'localhost',
  expectedPort: 5432,
  currentDatabase: PURGE_TARGET.database,
  currentSchema: PURGE_TARGET.schema,
  currentRole: PURGE_TARGET.role,
  databaseMarker: PURGE_TARGET.marker,
};
const role = {
  role: PURGE_TARGET.role,
  currentDatabase: PURGE_TARGET.database,
  allowedDatabases: [PURGE_TARGET.database],
  isSuperuser: false,
  canCreateDatabase: false,
  canCreateRole: false,
  bypassesRls: false,
  ownsDatabase: false,
  ownsSchema: false,
  ownsTables: false,
  hasDdl: false,
  hasForbiddenTablePrivileges: false,
  hasScopedSessionUnlinkFunction: true,
  hasMissingAllowlistDeletePrivileges: false,
  hasRequiredTargetReadPrivileges: true,
  canDeleteOutsideAllowlist: false,
  inheritsApplicationRole: false,
  canConnectProduction: false,
  canUpdateAudit: false,
  canDeleteAudit: false,
};
const inventory = {
  discoveredTables: ['persons', 'person_identifiers'],
  deleteTables: ['persons', 'person_identifiers'],
  preserveTables: [],
  auditTable: 'purge_audit',
  auditExists: true,
  auditInDeleteSet: false,
};

describe('purge target guard', () => {
  it('accepts only the exact test profile and synthetic-only mode', () => {
    expect(validatePurgeEnvironment(environment)).toEqual([]);
    expect(validatePurgeEnvironment({ ...environment, DATA_MODE: 'real' })).toContain('data_mode_must_be_test');
    expect(validatePurgeEnvironment({ ...environment, SYNTHETIC_ONLY: undefined })).toContain('synthetic_only_must_be_true');
  });

  it('rejects a mismatched target identity or marker', () => {
    expect(validatePurgeConnectionTarget(target)).toEqual([]);
    expect(validatePurgeConnectionTarget({ ...target, databaseMarker: null }))
      .toContain('database_marker_missing_or_mismatched');
    expect(validatePurgeConnectionTarget({ ...target, currentRole: 'symphony_app' }))
      .toContain('live_role_identity_mismatch');
    expect(validatePurgeConnectionTarget({ ...target, expectedHost: 'production.example' }))
      .toContain('connection_host_not_approved');
  });

  it('rejects elevated, broad, or audit-mutating purge roles', () => {
    expect(validatePurgeRoleCapabilities(role)).toEqual([]);
    expect(validatePurgeRoleCapabilities({ ...role, isSuperuser: true, canConnectProduction: true }))
      .toEqual(expect.arrayContaining(['role_is_superuser', 'role_can_connect_production']));
    expect(validatePurgeRoleCapabilities({ ...role, canDeleteAudit: true }))
      .toContain('role_can_mutate_audit_history');
  });

  it('requires every reviewed delete grant and the narrow target read grants', () => {
    expect(validatePurgeRoleCapabilities({ ...role, hasMissingAllowlistDeletePrivileges: true }))
      .toContain('role_missing_allowlist_delete_privilege');
    expect(validatePurgeRoleCapabilities({ ...role, hasRequiredTargetReadPrivileges: false }))
      .toContain('role_missing_target_read_privilege');
  });

  it('requires the dedicated fixed-scope session revocation procedure while rejecting direct table updates', () => {
    expect(validatePurgeRoleCapabilities(role)).toEqual([]);
    expect(validatePurgeRoleCapabilities({ ...role, hasScopedSessionUnlinkFunction: false }))
      .toContain('role_missing_or_unsafe_session_unlink_function');
    expect(validatePurgeRoleCapabilities({ ...role, hasForbiddenTablePrivileges: true }))
      .toContain('role_has_forbidden_table_privileges');
  });

  it('requires exact migration inventory and keeps audit outside the delete set', () => {
    expect(validatePurgeMigrationInventory(inventory)).toEqual([]);
    expect(validatePurgeMigrationInventory({ ...inventory, discoveredTables: ['persons', 'new_table'] }))
      .toContain('migration_inventory_does_not_match_explicit_policy');
    expect(validatePurgeMigrationInventory({ ...inventory, deleteTables: ['persons', 'purge_audit'], auditInDeleteSet: true }))
      .toContain('audit_ledger_is_in_delete_allowlist');
  });

  it('issues a preflight capability only when all independent guards pass', () => {
    expect(authorizePurgePreflight({ environment, target, role, inventory })).toEqual({
      database: PURGE_TARGET.database,
      schema: PURGE_TARGET.schema,
      role: PURGE_TARGET.role,
    });
    expect(() => authorizePurgePreflight({
      environment,
      target: { ...target, databaseMarker: null },
      role,
      inventory: { ...inventory, auditExists: false },
    })).toThrow(PurgePreflightError);
  });
});
