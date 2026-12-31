import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  validateEvidence,
  validateDependencyGraph,
  validateDeferredFollowups,
  validatePhase1Gate,
  validatePhase1BddReport,
  validateBddOwnerMap,
  validateRuntimeMode,
  validateTenantTableInventory,
  validateTenantPolicyMatrix,
  validateTenantPolicyManifest,
  validateAuthorityDependencyInventory,
  validatePurgeTablePolicyMatrix,
} from '../../tools/phase1-contracts.js';
import {
  canonicalizeJcs,
  commandDigest,
  digestForReceipt,
  parseJsonRejectingDuplicateKeys,
  resolveReceiptAttempts,
  semanticEnvelope,
  decideReconciliationAccess,
  correctedCommandUsesFreshId,
  checkPurgePreflight,
  authorizeDemoMutation,
  sessionValidity,
  reconciliationExpiryDisposition,
  forcedChangeRouteAllowed,
  validateUnsafeSessionRequest,
  receiptReplayVisibility,
  isSafeReceiptResult,
  authorityRaceOutcome,
  validateAndMaterializeCommandPayload,
  resolveCommandContractVersions,
  resolveUncertainCommandCommit,
} from '../../tools/phase1-command-contract-oracle.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = (relativePath: string): any => JSON.parse(readFileSync(path.join(root, relativePath), 'utf8'));

describe('REM-WP0.1 executable command contract vectors', () => {
  const vectors = readJson('evidence/phase1/command-contract-vectors.json');

  it('canonicalizes the approved semantic envelope and matches the fixed HMAC-SHA-256 vector', () => {
    const envelope = semanticEnvelope(vectors.semantic_command);
    expect(canonicalizeJcs(envelope)).toBe(vectors.expected_canonical_semantic_json);
    expect(commandDigest(vectors.semantic_command, vectors.fixture_key)).toBe(vectors.expected_hmac_sha256);
    expect(envelope).not.toHaveProperty('command_id');
  });

  it('materializes schema defaults before canonicalization, preserves null semantics, and rejects unknown fields', () => {
    const schema = { properties: { name: { type: 'string', required: true }, active: { type: 'boolean', default: true }, note: { type: 'string', nullable: true } } };
    const defaulted = validateAndMaterializeCommandPayload({ name: 'Co-op' }, schema);
    const explicit = validateAndMaterializeCommandPayload({ name: 'Co-op', active: true }, schema);
    expect(canonicalizeJcs(defaulted)).toBe(canonicalizeJcs(explicit));
    expect(canonicalizeJcs(validateAndMaterializeCommandPayload({ name: 'Co-op' }, schema)))
      .not.toBe(canonicalizeJcs(validateAndMaterializeCommandPayload({ name: 'Co-op', note: null }, schema)));
    expect(() => validateAndMaterializeCommandPayload({ name: 'Co-op', ownerRole: 'admin' }, schema)).toThrow(/unknown field/);
    expect(() => validateAndMaterializeCommandPayload({ active: true }, schema)).toThrow(/required field/);
  });

  it('loads the receipt schema and canonicalizer versions and fails closed when either version is missing', () => {
    const available = { schemaVersions: [1], canonicalizationVersions: ['jcs-rfc8785-v1'] };
    expect(resolveCommandContractVersions({ command_schema_version: 1, canonicalization_version: 'jcs-rfc8785-v1' }, available))
      .toEqual({ schema_version: 1, canonicalization_version: 'jcs-rfc8785-v1' });
    expect(() => resolveCommandContractVersions({ command_schema_version: 0, canonicalization_version: 'jcs-rfc8785-v1' }, available)).toThrow(/schema version/);
    expect(() => resolveCommandContractVersions({ command_schema_version: 1, canonicalization_version: 'retired' }, available)).toThrow(/canonicalization version/);
  });

  it('excludes client timestamps, device, request, trace and correlation metadata from command identity', () => {
    const changedMetadata = structuredClone(vectors.semantic_command);
    for (const field of vectors.metadata_fields) changedMetadata[field] = `changed-${field}`;
    expect(commandDigest(changedMetadata, vectors.fixture_key)).toBe(vectors.expected_hmac_sha256);
  });

  it('changes semantic identity when semantic fields change but excludes command_id lookup identity', () => {
    const changedLookupId = structuredClone(vectors.semantic_command);
    changedLookupId.command_id = 'command-02';
    expect(commandDigest(changedLookupId, vectors.fixture_key)).toBe(vectors.expected_hmac_sha256);
    expect(semanticEnvelope(changedLookupId)).not.toHaveProperty('command_id');

    for (const change of [
      (command: any) => { command.actor_id = 'actor-02'; },
      (command: any) => { command.command_type = 'membership.delete'; },
      (command: any) => { command.command_schema_version = 2; },
      (command: any) => { command.expected_aggregate_version = 8; },
      (command: any) => { command.payload.name = 'Changed'; },
    ]) {
      const changed = structuredClone(vectors.semantic_command);
      change(changed);
      expect(commandDigest(changed, vectors.fixture_key)).not.toBe(vectors.expected_hmac_sha256);
    }
  });

  it('uses tenant plus command ID as lookup identity, with no binding after denial or pre-commit failure', () => {
    const attempts = [
      { tenant_id: 'tenant-01', command_id: 'command-01', actor_id: 'actor-01', payload: {}, authorized: false },
      { tenant_id: 'tenant-01', command_id: 'command-01', actor_id: 'actor-01', payload: {}, authorized: true },
      { tenant_id: 'tenant-01', command_id: 'command-02', actor_id: 'actor-01', payload: {}, authorized: true },
      { tenant_id: 'tenant-02', command_id: 'command-01', actor_id: 'actor-01', payload: {}, authorized: true },
    ];
    expect(resolveReceiptAttempts(attempts, vectors.fixture_key)).toEqual(['denied_no_receipt', 'committed', 'committed', 'committed']);
  });

  it('commits authorized stale conflict as terminal replayable outcome without accepting a second result', () => {
    const attempts = [
      { tenant_id: 'tenant-01', command_id: 'command-01', actor_id: 'actor-01', payload: { name: 'stale' }, authorized: true, terminal_stale: true },
      { tenant_id: 'tenant-01', command_id: 'command-01', actor_id: 'actor-01', payload: { name: 'stale' }, authorized: true },
    ];
    expect(resolveReceiptAttempts(attempts, vectors.fixture_key)).toEqual(['committed_terminal_conflict', 'replayed']);
  });

  it('keeps uncommitted receipts invisible and resolves a lost post-commit response with the same ID', () => {
    expect(receiptReplayVisibility({ transactionCommitted: false, resultClassification: 'success', safeResult: { status: 'ok' } }))
      .toEqual({ visible: false, replayable: false });
    expect(receiptReplayVisibility({ transactionCommitted: true, resultClassification: 'pending', safeResult: null }))
      .toEqual({ visible: false, replayable: false });
    expect(receiptReplayVisibility({ transactionCommitted: true, resultClassification: 'success', safeResult: { status: 'ok' } }))
      .toEqual({ visible: true, replayable: true });
    expect(resolveReceiptAttempts([
      { tenant_id: 'tenant-01', command_id: 'command-01', actor_id: 'actor-01', payload: {}, authorized: true, response_lost_after_commit: true },
      { tenant_id: 'tenant-01', command_id: 'command-01', actor_id: 'actor-01', payload: {}, authorized: true },
    ], vectors.fixture_key)).toEqual(['committed_response_lost', 'replayed']);
  });

  it('resolves uncertain commit only from authoritative receipt state and never retries under a new ID', () => {
    expect(resolveUncertainCommandCommit({ receiptState: 'committed_matching' })).toEqual('replay_committed_result');
    expect(resolveUncertainCommandCommit({ receiptState: 'committed_mismatching' })).toEqual('non_disclosing_key_reuse_denial');
    expect(resolveUncertainCommandCommit({ receiptState: 'absent_after_lock' })).toEqual('retry_same_id_as_new_owner');
    expect(resolveUncertainCommandCommit({ receiptState: 'unknown' })).toEqual('retry_or_query_same_id_only');
  });

  it('accepts only allowlisted safe receipt fields and rejects raw request payloads and NRC canaries', () => {
    expect(isSafeReceiptResult({ status: 'conflict', aggregate_version: 4, reconciliation_id: 'opaque-ref' })).toBe(true);
    expect(isSafeReceiptResult({ status: 'ok', payload: { name: 'Raw request' } })).toBe(false);
    expect(isSafeReceiptResult({ status: 'ok', detail: 'NRC TS0001/01/1' }, ['status', 'detail'])).toBe(false);
  });

  it('verifies an existing receipt with its retained key version and fails closed if that key is missing', () => {
    expect(digestForReceipt(vectors.semantic_command, vectors.historical_key_version, {
      [vectors.historical_key_version]: vectors.historical_fixture_key,
      [vectors.key_version]: vectors.fixture_key,
    })).toBe(vectors.expected_historical_hmac_sha256);
    expect(() => digestForReceipt(vectors.semantic_command, 'retired-too-early', {
      [vectors.key_version]: vectors.fixture_key,
    })).toThrow(/missing historical HMAC key/);
  });

  it('uses JCS object-key ordering, stable array ordering, and ECMAScript number serialization', () => {
    expect(canonicalizeJcs({ z: 333333333.33333329, a: -0, list: [2, 1] }))
      .toBe('{"a":0,"list":[2,1],"z":333333333.3333333}');
  });

  it('rejects duplicate JSON member names, invalid Unicode, non-finite and non-JSON values', () => {
    expect(() => parseJsonRejectingDuplicateKeys('{"a":1,"a":2}')).toThrow(/duplicate object key/);
    expect(() => parseJsonRejectingDuplicateKeys('{"x":"\\ud800"}')).toThrow(/surrogate/);
    expect(() => canonicalizeJcs({ n: Number.POSITIVE_INFINITY })).toThrow(/non-finite/);
    expect(() => canonicalizeJcs({ n: undefined })).toThrow(/valid JSON/);
  });

  for (const race of vectors.races) it(`matches the ${race.id} attempt/receipt outcome vector`, () => {
    expect(resolveReceiptAttempts(race.attempts, vectors.fixture_key)).toEqual(race.expected);
  });
});

describe('approved later-phase privacy scenario deferrals', () => {
  it('excludes only explicitly phase-assigned privacy scenarios from Phase 1 BDD acceptance', () => {
    const manifest = readJson('evidence/phase1/bdd-scenarios.json');
    const deferred = ['BDD-PRV-008', 'BDD-PRV-015', 'BDD-PRV-016', 'BDD-PRV-018', 'BDD-PRV-019', 'BDD-PRV-020'];
    const phase1 = manifest.scenarios.filter((scenario: { phase?: number }) => (scenario.phase ?? 1) === 1);
    expect(phase1).toHaveLength(35);
    expect(phase1.map((scenario: { id: string }) => scenario.id)).not.toEqual(expect.arrayContaining(deferred));
    expect(deferred.every((id) => manifest.scenarios.some((scenario: { id: string; deferred_to?: string[] }) => scenario.id === id && scenario.deferred_to?.length))).toBe(true);
    const report = [{ elements: [] }];
    expect(validatePhase1BddReport(report, { ...manifest, scenarios: phase1 })).toEqual(phase1.map((scenario: { id: string }) => `${scenario.id} was not executed (missing, filtered, or still @wip)`));
  });

  it('retains an explicit Phase 2, 3 and 5 task assignment for each deferred scenario', () => {
    const registry = readJson('Implementation-Plan-V4/task-id-registry.json');
    const ids = new Set(registry.original_tasks.map((task: { id: string }) => task.id));
    const manifest = readJson('evidence/phase1/bdd-scenarios.json');
    for (const id of ['BDD-PRV-008', 'BDD-PRV-015', 'BDD-PRV-016', 'BDD-PRV-018', 'BDD-PRV-019', 'BDD-PRV-020']) {
      const scenario = manifest.scenarios.find((entry: { id: string }) => entry.id === id);
      expect(scenario.phase).not.toBe(1);
      expect(scenario.deferred_to?.length).toBeGreaterThan(0);
      expect(scenario.deferred_to.every((taskId: string) => ids.has(taskId))).toBe(true);
    }
  });
});

describe('REM-WP0.2 executable reconciliation contract vectors', () => {
  const vectors = readJson('evidence/phase1/reconciliation-contract-vectors.json');

  for (const testCase of vectors.access_cases) it(`enforces ${testCase.id} with current tenant membership and permission`, () => {
    const item = {
      ...vectors.open_item,
      lifecycle: testCase.item_lifecycle ?? vectors.open_item.lifecycle,
      expires_at: testCase.item_expires_at ?? vectors.open_item.expires_at,
    };
    const actual = decideReconciliationAccess({
      item,
      actorId: testCase.actor_id,
      tenantId: testCase.tenant_id,
      memberActive: testCase.member_active,
      canReadOwn: testCase.can_read_own,
      canTakeOver: testCase.can_take_over,
      now: vectors.now,
    });
    expect(actual).toEqual(testCase.expected);
  });

  for (const testCase of vectors.fresh_command_id_cases) it(`enforces ${testCase.id}`, () => {
    expect(correctedCommandUsesFreshId(testCase.original, testCase.corrected)).toBe(testCase.expected);
  });

  it('retains encrypted payload before policy expiry and deletes active payload at the exact expiry boundary', () => {
    expect(reconciliationExpiryDisposition({ now: '2030-01-01T23:59:59.999Z', expiresAt: vectors.open_item.expires_at, lifecycle: 'open' }))
      .toEqual({ action: 'retain_encrypted_active_payload', payloadAccessible: true });
    expect(reconciliationExpiryDisposition({ now: vectors.open_item.expires_at, expiresAt: vectors.open_item.expires_at, lifecycle: 'open' }))
      .toEqual({ action: 'delete_active_payload_and_retain_tombstone', payloadAccessible: false });
    expect(reconciliationExpiryDisposition({ now: '2030-01-02T00:00:00.001Z', expiresAt: vectors.open_item.expires_at, lifecycle: 'open' }))
      .toEqual({ action: 'delete_active_payload_and_retain_tombstone', payloadAccessible: false });
  });
});

describe('REM-WP0.5 purge preflight decision vectors', () => {
  const baseline = {
    runtimeProfile: 'test', dataMode: 'test', syntheticOnly: true,
    database: 'symphony_phase1_test', expectedDatabase: 'symphony_phase1_test',
    schema: 'symphony', expectedSchema: 'symphony', marker: 'symphony-disposable-test:v1', expectedMarker: 'symphony-disposable-test:v1',
    role: 'symphony_phase1_purger', expectedPurgeRole: 'symphony_phase1_purger',
    roleConnectDatabase: 'symphony_phase1_test',
    roleCapabilities: { isOwner: false, superuser: false, createdb: false, createrole: false, bypassrls: false, canConnectProduction: false, canDdl: false, isApplicationRole: false, deleteOutsideAllowlist: false, mutateAudit: false },
    allowlist: ['tenant_records'], auditLedger: 'purge_audit',
    unknownTables: [], cascade: false,
  };

  it('allows destructive SQL only after every independent target and privilege guard passes', () => {
    expect(checkPurgePreflight(baseline)).toEqual({ allowed: true, errors: [], destructiveSqlMayRun: true });
  });

  it.each([
    ['wrong profile', { runtimeProfile: 'production' }, 'runtime_profile_not_test'],
    ['real-data mode', { dataMode: 'real' }, 'data_mode_not_test'],
    ['non-synthetic data', { syntheticOnly: false }, 'data_not_confirmed_synthetic'],
    ['wrong database', { database: 'symphony' }, 'database_identity_mismatch'],
    ['wrong schema', { schema: 'public' }, 'schema_identity_mismatch'],
    ['missing marker', { marker: null }, 'disposable_marker_mismatch'],
    ['application role', { role: 'symphony_app' }, 'dedicated_purge_role_required'],
    ['wrong marker', { marker: 'wrong-marker' }, 'disposable_marker_mismatch'],
    ['wrong role database', { roleConnectDatabase: 'production' }, 'purge_role_database_scope_mismatch'],
    ['owner role', { roleCapabilities: { ...baseline.roleCapabilities, isOwner: true } }, 'purge_role_must_not_own_target_objects'],
    ['cluster privilege', { roleCapabilities: { ...baseline.roleCapabilities, bypassrls: true } }, 'purge_role_has_forbidden_cluster_privilege'],
    ['production-capable credential', { roleCapabilities: { ...baseline.roleCapabilities, canConnectProduction: true } }, 'purge_role_production_scope_not_excluded'],
    ['DDL privilege', { roleCapabilities: { ...baseline.roleCapabilities, canDdl: true } }, 'purge_role_grants_exceed_contract'],
    ['application role reuse', { roleCapabilities: { ...baseline.roleCapabilities, isApplicationRole: true } }, 'purge_role_grants_exceed_contract'],
    ['missing allowlist', { allowlist: [] }, 'explicit_allowlist_required'],
    ['audit ledger in allowlist', { allowlist: ['tenant_records', 'purge_audit'] }, 'audit_ledger_must_be_excluded'],
    ['unknown table', { unknownTables: ['new_table'] }, 'unknown_tables_in_inventory'],
    ['cascade delete', { cascade: true }, 'cascade_prohibited'],
  ])('refuses before destructive SQL for %s', (_name, overrides, error) => {
    const result = checkPurgePreflight({ ...baseline, ...overrides });
    expect(result.allowed).toBe(false);
    expect(result.destructiveSqlMayRun).toBe(false);
    expect(result.errors).toContain(error);
  });
});

describe('REM-WP0.6 server-side demo authorization vectors', () => {
  const baseline = {
    runtimeProfile: 'demo', dataMode: 'test', syntheticOnly: true,
    actorId: 'demo-actor', configuredActorId: 'demo-actor',
    tenantId: 'demo-tenant', configuredTenantId: 'demo-tenant',
    operation: 'demo.reset', serverAuthorized: true,
  };

  it('allows only the configured synthetic actor and tenant for the demo reset operation', () => {
    expect(authorizeDemoMutation({ ...baseline, clientClaimedRole: 'admin' }))
      .toEqual({ allowed: true, reason: 'allowed' });
  });

  it.each([
    ['production profile', { runtimeProfile: 'production' }],
    ['real-data mode', { dataMode: 'real' }],
    ['non-synthetic data', { syntheticOnly: false }],
    ['wrong actor despite forged admin header', { actorId: 'attacker', clientClaimedRole: 'admin' }],
    ['wrong tenant', { tenantId: 'other-tenant' }],
    ['purge operation', { operation: 'purge:seed' }],
    ['failed server authorization', { serverAuthorized: false }],
  ])('denies %s without revealing scope', (_name, overrides) => {
    expect(authorizeDemoMutation({ ...baseline, ...overrides }))
      .toEqual({ allowed: false, reason: 'denied_non_disclosing' });
  });
});

describe('REM-WP0.10 session policy boundary vectors', () => {
  const policy = { idleLimitMs: 30 * 60 * 1000, absoluteLimitMs: 12 * 60 * 60 * 1000 };
  const issuedAtMs = 1_000_000;

  it('accepts immediately before both expiry boundaries', () => {
    expect(sessionValidity({ nowMs: issuedAtMs + policy.idleLimitMs - 1, issuedAtMs, lastActivityAtMs: issuedAtMs, ...policy }))
      .toEqual({ valid: true, reason: 'active' });
    expect(sessionValidity({ nowMs: issuedAtMs + policy.absoluteLimitMs - 1, issuedAtMs, lastActivityAtMs: issuedAtMs + policy.absoluteLimitMs - 1, ...policy }))
      .toEqual({ valid: true, reason: 'active' });
  });

  it('rejects exactly at and after idle or absolute expiry and always rejects revoked sessions', () => {
    expect(sessionValidity({ nowMs: issuedAtMs + policy.idleLimitMs, issuedAtMs, lastActivityAtMs: issuedAtMs, ...policy }))
      .toEqual({ valid: false, reason: 'idle_expiry' });
    expect(sessionValidity({ nowMs: issuedAtMs + policy.absoluteLimitMs, issuedAtMs, lastActivityAtMs: issuedAtMs + policy.absoluteLimitMs - 1, ...policy }))
      .toEqual({ valid: false, reason: 'absolute_expiry' });
    expect(sessionValidity({ nowMs: issuedAtMs + 1, issuedAtMs, lastActivityAtMs: issuedAtMs, revokedAtMs: issuedAtMs + 1, ...policy }))
      .toEqual({ valid: false, reason: 'revoked' });
  });

  it('allows only the exact forced-change auth endpoints and rejects protected product routes', () => {
    for (const [method, route] of [
      ['GET', '/auth/csrf'], ['GET', '/auth/session'],
      ['POST', '/auth/change-password'], ['POST', '/auth/logout'],
    ]) expect(forcedChangeRouteAllowed(method, route), `${method} ${route}`).toBe(true);
    for (const [method, route] of [
      ['POST', '/auth/login'], ['GET', '/members'], ['POST', '/commands'],
      ['POST', '/auth/logout/'], ['GET', '/auth/change-password'],
    ]) expect(forcedChangeRouteAllowed(method, route), `${method} ${route}`).toBe(false);
  });

  it('requires both same-origin and synchronizer token on every unsafe session request', () => {
    const baseline = { method: 'POST', origin: 'https://app.example.test', expectedOrigin: 'https://app.example.test', csrfToken: 'token-a', expectedCsrfToken: 'token-a' };
    expect(validateUnsafeSessionRequest(baseline)).toEqual({ allowed: true, reason: 'validated' });
    expect(validateUnsafeSessionRequest({ ...baseline, origin: 'https://attacker.example' })).toEqual({ allowed: false, reason: 'origin_denied' });
    expect(validateUnsafeSessionRequest({ ...baseline, csrfToken: 'token-b' })).toEqual({ allowed: false, reason: 'csrf_denied' });
    expect(validateUnsafeSessionRequest({ ...baseline, csrfToken: undefined })).toEqual({ allowed: false, reason: 'csrf_denied' });
    expect(validateUnsafeSessionRequest({ ...baseline, method: 'GET', csrfToken: undefined, origin: undefined })).toEqual({ allowed: true, reason: 'safe_method' });
  });

  it('matches the approved auth matrix values and exact forced-change endpoint set', () => {
    const matrix = readJson('evidence/phase1/authentication-session-policy-matrix.json');
    expect(matrix.session.cookie).toEqual({ httpOnly: true, secure: true, sameSite: 'Lax', path: '/' });
    expect(matrix.session.idle_timeout_seconds).toBe(1800);
    expect(matrix.session.absolute_timeout_seconds).toBe(43200);
    expect(matrix.temporary_credential.lifetime_seconds).toBe(259200);
    expect(matrix.unsafe_request_protection.synchronizer_token_required).toBe(true);
    expect(matrix.unsafe_request_protection.origin_required).toBe(true);
    for (const route of matrix.forced_change_allowlist) expect(forcedChangeRouteAllowed(route.method, route.path)).toBe(true);
    for (const route of matrix.explicitly_denied_while_forced_change) expect(forcedChangeRouteAllowed(route.method, route.path)).toBe(false);
    expect(matrix.rate_limit.dimensions).toEqual(['account', 'trusted_source']);
    expect(matrix.rate_limit.window_seconds).toBe(900);
    expect(matrix.rate_limit.threshold_failures_without_added_delay).toBe(5);
    expect(matrix.rate_limit.delay_seconds_after_five_prior_failures).toEqual([1, 2, 4, 8, 16, 32]);
    expect(matrix.rate_limit.maximum_delay_seconds).toBe(32);
    expect(matrix.rate_limit.permanent_lockout).toBe(false);
    expect(matrix.password_policy.minimum_unicode_code_points).toBe(12);
    expect(matrix.password_policy.composition_rules).toBe('none');
    expect(matrix.password_policy.hash).toMatchObject({ algorithm: 'Argon2id', memory_kib: 19456, iterations: 2, parallelism: 1, unique_random_salt_per_credential: true });
  });
});

describe('REM-WP0.12 evidence contract', () => {
  it('accepts the published example against the versioned JSON Schema', () => {
    const schema = readJson('evidence/phase1/task-evidence.schema.json');
    const example = readJson('evidence/phase1/examples/wp0-12.example.json');
    expect(validateEvidence(example, schema)).toEqual([]);
  });

  it.each([
    ['missing required task ID', (record: Record<string, unknown>) => { delete record.task_id; }],
    ['invalid status', (record: Record<string, any>) => { record.status.implementation = 'done'; }],
    ['secret-shaped property', (record: Record<string, any>) => { record.claims.api_key = 'not-a-real-secret'; }],
    ['absolute artifact path', (record: Record<string, any>) => { record.commands[0].artifact = 'C:/private/run.log'; }],
    ['parent traversal artifact path', (record: Record<string, any>) => { record.commands[0].artifact = '../../outside.log'; }],
    ['nested parent traversal artifact path', (record: Record<string, any>) => { record.commands[0].artifact = 'evidence/../../../outside.log'; }],
    ['dot-segment artifact path', (record: Record<string, any>) => { record.commands[0].artifact = 'evidence/./run.log'; }],
  ])('rejects %s', (_name, mutate) => {
    const schema = readJson('evidence/phase1/task-evidence.schema.json');
    const record = structuredClone(readJson('evidence/phase1/examples/wp0-12.example.json')) as Record<string, any>;
    mutate(record);
    expect(validateEvidence(record, schema).length).toBeGreaterThan(0);
  });

  it('accepts a downstream product-path follow-up without treating it as an unresolved WP0 decision', () => {
    const schema = readJson('evidence/phase1/task-evidence.schema.json');
    const record = structuredClone(readJson('evidence/phase1/examples/wp0-12.example.json')) as Record<string, any>;
    record.deferred_followups = [{
      task_id: 'REM-WP1.2',
      scope: 'Exercise receipt atomicity against the PostgreSQL transaction adapter.',
      acceptance_evidence: 'Focused PostgreSQL integration suite proves rollback and no partial receipt/event/outbox rows.',
    }];
    expect(validateEvidence(record, schema)).toEqual([]);
  });

  it('rejects a downstream follow-up without an owning task or acceptance evidence', () => {
    const schema = readJson('evidence/phase1/task-evidence.schema.json');
    const record = structuredClone(readJson('evidence/phase1/examples/wp0-12.example.json')) as Record<string, any>;
    record.deferred_followups = [{ scope: 'Test PostgreSQL behavior later.' }];
    expect(validateEvidence(record, schema).join(' ')).toMatch(/deferred_followups/);
  });
});

describe('REM-WP1.2 evidence sub-gates', () => {
  it('runs the security-attempt persistence proof through the restricted application role', () => {
    const source = readFileSync(path.join(root, 'packages/db/src/__tests__/security-attempt-audit.integration.test.ts'), 'utf8');
    expect(source).toContain("process.env['PHASE1_TEST_APP_DATABASE_URL']");
    expect(source).toContain('createDb(appDatabaseUrl ??');
    expect(source).toContain('SELECT current_user AS role');
    expect(source).toContain("role: 'symphony_app'");
    expect(source).not.toContain("const databaseUrl = process.env['MIGRATION_TEST_DATABASE_URL']");
  });

  it('accepts the completed REM-WP1.2 gate with both sub-gates and pinned-toolchain evidence', () => {
    const schema = readJson('evidence/phase1/task-evidence.schema.json');
    const envelope = readJson('evidence/phase1/wp1.2/task-evidence.json');
    expect(validateEvidence(envelope, schema)).toEqual([]);
    expect(envelope.status.implementation).toBe('complete');
    expect(envelope.status.gate_verified).toBe('passed');
    expect(envelope.sub_gates.map((gate: Record<string, any>) => gate.status)).toEqual(['passed', 'passed']);
    expect(envelope.commands.some((command: Record<string, any>) => command.result === 'passed')).toBe(true);
    expect(envelope.commands.every((command: Record<string, any>) => command.result === 'passed')).toBe(true);
  });

  const passingWp1Record = () => {
    const record = structuredClone(readJson('evidence/phase1/examples/wp0-12.example.json')) as Record<string, any>;
    record.task_id = 'REM-WP1.2';
    record.status.gate_verified = 'passed';
    record.commit = '0123456789abcdef0123456789abcdef01234567';
    const commands = [
      {
        command: 'npm run test:unit --workspace @symphony/domain -- src/kernel/__tests__/command-bus-transaction.test.ts',
        result: 'passed',
        artifact: 'evidence/phase1/wp1.2/domain-transaction-tests.log',
      },
      {
        command: 'npm run test:db --workspace @symphony/db -- src/__tests__/command-transaction.integration.test.ts',
        result: 'passed',
        artifact: 'evidence/phase1/wp1.2/command-transaction-tests.log',
      },
      {
        command: 'npm run test:db --workspace @symphony/db -- src/__tests__/security-attempt-audit.integration.test.ts',
        result: 'passed',
        artifact: 'evidence/phase1/wp1.2/security-audit-tests.log',
      },
      {
        command: 'npm run test:db:migrations',
        result: 'passed',
        artifact: 'evidence/phase1/wp1.2/migration-tests.log',
      },
      {
        command: 'npm run typecheck:v4',
        result: 'passed',
        artifact: 'evidence/phase1/wp1.2/typecheck-v4.log',
      },
      {
        command: 'npm run verify:arch',
        result: 'passed',
        artifact: 'evidence/phase1/wp1.2/verify-arch.log',
      },
    ];
    record.commands = commands;
    record.sub_gates = ['REM-WP1.2-A', 'REM-WP1.2-B'].map((gate_id) => ({
      gate_id,
      status: 'passed',
      commands: gate_id === 'REM-WP1.2-A'
        ? [commands[0], commands[1]]
        : [commands[2], commands[1], commands[3]],
    }));
    return record;
  };

  it('requires both REM-WP1.2-A and REM-WP1.2-B with distinct evidence before task gate can pass', () => {
    const schema = readJson('evidence/phase1/task-evidence.schema.json');
    const complete = passingWp1Record();
    const gateA = complete.sub_gates.find((gate: Record<string, any>) => gate.gate_id === 'REM-WP1.2-A');
    const gateB = complete.sub_gates.find((gate: Record<string, any>) => gate.gate_id === 'REM-WP1.2-B');
    const artifactsA = gateA.commands.map((command: Record<string, any>) => command.artifact);
    const artifactsB = gateB.commands.map((command: Record<string, any>) => command.artifact);
    expect(artifactsA).toEqual([
      'evidence/phase1/wp1.2/domain-transaction-tests.log',
      'evidence/phase1/wp1.2/command-transaction-tests.log',
    ]);
    expect(artifactsB).toEqual([
      'evidence/phase1/wp1.2/security-audit-tests.log',
      'evidence/phase1/wp1.2/command-transaction-tests.log',
      'evidence/phase1/wp1.2/migration-tests.log',
    ]);
    expect(artifactsA).not.toEqual(artifactsB);
    expect(validateEvidence(complete, schema)).toEqual([]);

    const incomplete = passingWp1Record();
    incomplete.sub_gates = incomplete.sub_gates.filter((gate: Record<string, unknown>) => gate.gate_id !== 'REM-WP1.2-B');
    expect(validateEvidence(incomplete, schema).join(' ')).toMatch(/sub_gates/);
  });

  it('requires an immutable SHA and all audit, end-to-end, and migration evidence for a pass', () => {
    const schema = readJson('evidence/phase1/task-evidence.schema.json');
    const workingTree = passingWp1Record();
    workingTree.commit = 'working-tree';
    expect(validateEvidence(workingTree, schema).join(' ')).toMatch(/commit/);

    for (const artifact of ['security-audit-tests.log', 'command-transaction-tests.log', 'migration-tests.log']) {
      const incomplete = passingWp1Record();
      incomplete.sub_gates[1].commands = incomplete.sub_gates[1].commands.filter((command: Record<string, string>) => !command.artifact.endsWith(artifact));
      expect(validateEvidence(incomplete, schema).join(' ')).toMatch(/sub_gates/);
    }
  });

  it('rejects an overall REM-WP1.2 pass while either sub-gate or one of its commands is pending', () => {
    const schema = readJson('evidence/phase1/task-evidence.schema.json');
    const incomplete = passingWp1Record();
    incomplete.sub_gates[1].status = 'pending';
    incomplete.sub_gates[1].commands[0].result = 'not_run';
    expect(validateEvidence(incomplete, schema).join(' ')).toMatch(/sub_gates/);
  });

  it('rejects a sub-gate marked passed when one of its commands failed even if the overall task is pending', () => {
    const schema = readJson('evidence/phase1/task-evidence.schema.json');
    const inconsistent = passingWp1Record();
    inconsistent.status.gate_verified = 'pending';
    inconsistent.sub_gates[0].commands[1].result = 'failed';
    expect(validateEvidence(inconsistent, schema).join(' ')).toMatch(/sub_gates/);
  });

  it('allows both sub-gates to pass while task-level checks remain pending', () => {
    const schema = readJson('evidence/phase1/task-evidence.schema.json');
    const pendingOverall = passingWp1Record();
    pendingOverall.status.gate_verified = 'pending';
    pendingOverall.commands[4].result = 'not_run';
    expect(validateEvidence(pendingOverall, schema)).toEqual([]);
  });

  it('rejects an overall pass until every task-level command has passed', () => {
    const schema = readJson('evidence/phase1/task-evidence.schema.json');
    const incomplete = passingWp1Record();
    incomplete.commands[4].result = 'not_run';
    expect(validateEvidence(incomplete, schema).join(' ')).toMatch(/commands/);
  });

  it('rejects traversal artifacts nested in a sub-gate command', () => {
    const schema = readJson('evidence/phase1/task-evidence.schema.json');
    const unsafe = passingWp1Record();
    unsafe.sub_gates[0].commands[0].artifact = 'evidence/../../../outside.log';
    expect(validateEvidence(unsafe, schema).join(' ')).toMatch(/repository-relative path/);
  });
});

describe('REM-WP1.3 immutable evidence pin', () => {
  it('rejects working-tree and malformed commits for passed evidence and accepts a full source SHA', () => {
    const schema = readJson('evidence/phase1/task-evidence.schema.json');
    const record = structuredClone(readJson('evidence/phase1/wp1.3/task-evidence.json')) as Record<string, any>;
    record.status.gate_verified = 'passed';
    record.commit = 'working-tree';
    expect(validateEvidence(record, schema).join(' ')).toMatch(/commit/);

    record.commit = '0123456789abcdef';
    expect(validateEvidence(record, schema).join(' ')).toMatch(/commit/);

    record.commit = '0123456789abcdef0123456789abcdef01234567';
    expect(validateEvidence(record, schema)).toEqual([]);
  });
});

describe('REM-WP0.13 dependency gate', () => {
  it('requires all WP0 tasks, known nodes, justified acyclic edges, and passing predecessors', () => {
    const graph = readJson('evidence/phase1/task-dependencies.yml');
    const records = Object.fromEntries((readJson('evidence/phase1/tasks.json') as Array<Record<string, any>>).map((record) => [record.task_id, record]));
    const readiness = readJson('evidence/phase1/wp0-closure-readiness.json');
    expect(validateDependencyGraph(graph, records, 'REM-WP0.13', readiness)).toEqual([]);
    expect(validateDependencyGraph(graph, records, 'REM-WP1.1')).toEqual([]);
    expect(validateDependencyGraph(graph, records, 'REM-WP0.13', { ...readiness, phase0_candidate_worktree_dirty: true })).toContain('REM-WP0.13 Phase 0 candidate must be a clean exact commit');
    const incomplete = { ...records, 'REM-WP0.13': { ...records['REM-WP0.13'], status: { ...records['REM-WP0.13'].status, gate_verified: 'pending' } } };
    expect(validateDependencyGraph(graph, incomplete, 'REM-WP1.1')).toContain('REM-WP0.13 has no passing completion record');
  });

  it('rejects a cycle, an unknown predecessor, and a predecessor without a reason', () => {
    const invalid = {
      version: 1,
      tasks: {
        'REM-WP0.1': { depends_on: ['REM-WP0.2'], edge_reasons: { 'REM-WP0.2': 'fixture reason' } },
        'REM-WP0.2': { depends_on: ['REM-WP0.1'], edge_reasons: { 'REM-WP0.1': 'fixture reason' } },
      },
    };
    expect(validateDependencyGraph(invalid, {}, 'REM-WP0.1').join(' ')).toMatch(/cycle/i);
    expect(validateDependencyGraph({ version: 1, tasks: { 'REM-WP0.1': { depends_on: ['WP9.9'], edge_reasons: {} } } }, {}, 'REM-WP0.1').join(' ')).toMatch(/unknown/i);
  });

  it('does not let REM-WP0.13 pass without explicit owner, Phase 0, decision, and independent-review sign-off', () => {
    const graph = readJson('evidence/phase1/task-dependencies.yml');
    expect(validateDependencyGraph(graph, {}, 'REM-WP0.13', {}).join(' ')).toContain('project_owner_signed is not confirmed');
  });

  it('rejects a dirty Phase 0 candidate even when every reviewer and owner flag is true', () => {
    const graph = readJson('evidence/phase1/task-dependencies.yml');
    const readiness = {
      project_owner_signed: true, phase0_candidate_passed: true, phase0_candidate_worktree_dirty: true,
      phase0_candidate_commit: 'c25b616fa2e0f75b14327d87747880a227cbb8b2', all_contract_decisions_resolved: true,
      independent_reviewer_named: true, reviewer_independent: true, reviewer_available: true,
    };
    expect(validateDependencyGraph(graph, {}, 'REM-WP0.13', readiness).join(' ')).toContain('must be a clean exact commit');
  });
});

describe('WP0 phase-boundary evidence', () => {
  it('requires product-path deferrals to name a real downstream task and acceptance evidence', () => {
    const graph = readJson('evidence/phase1/task-dependencies.yml');
    const records = readJson('evidence/phase1/tasks.json') as Array<Record<string, any>>;
    expect(validateDeferredFollowups(records, graph)).toEqual([]);
  });

  it('rejects a missing or self-owned deferred product-path test', () => {
    const graph = { tasks: { 'REM-WP0.1': {}, 'REM-WP1.2': {} } };
    const record = {
      task_id: 'REM-WP0.1',
      status: { integration_test: 'not_applicable', bdd_ui_test: 'not_applicable' },
      deferred_followups: [{ task_id: 'REM-WP0.1' }],
    };
    expect(validateDeferredFollowups([record], graph).join(' ')).toMatch(/cannot be owned by the same task/);
  });
});

describe('Phase 1 BDD discovery', () => {
  it('fails instead of accepting zero discovery or a missing frozen scenario', () => {
    const manifest = readJson('evidence/phase1/bdd-scenarios.json');
    const errors = validatePhase1BddReport([], manifest);
    expect(errors).toContain('BDD-ENR-004 was not executed (missing, filtered, or still @wip)');
  });

  it('accepts a scenario only when it is reported with every step passed', () => {
    const manifest = { scenarios: [{ id: 'BDD-AUD-001' }] };
    const passed = [{ elements: [{ tags: [{ name: '@BDD-AUD-001' }], steps: [{ result: { status: 'passed' } }] }] }];
    const pending = [{ elements: [{ tags: [{ name: '@BDD-AUD-001' }], steps: [{ result: { status: 'pending' } }] }] }];
    expect(validatePhase1BddReport(passed, manifest)).toEqual([]);
    expect(validatePhase1BddReport(pending, manifest)).toContain('BDD-AUD-001 did not pass every step');
  });

  it('maps every frozen scenario exactly once to a source requirement, real owner task, and required path', () => {
    const manifest = readJson('evidence/phase1/bdd-scenarios.json');
    const mapping = readJson('evidence/phase1/bdd-work-package-map.json');
    const graph = readJson('evidence/phase1/task-dependencies.yml');
    const registry = readJson('Implementation-Plan-V4/task-id-registry.json');
    expect(validateBddOwnerMap(mapping, manifest, graph, registry)).toEqual([]);
    const owners = new Map(mapping.scenarios.map((scenario: { id: string; owner_tasks: string[] }) => [scenario.id, scenario.owner_tasks]));
    for (const id of ['BDD-UXW-001', 'BDD-UXW-002', 'BDD-UXW-003', 'BDD-UXW-004']) {
      expect(owners.get(id)).toContain('REM-WP6.1');
    }
    for (const id of ['BDD-UXW-005', 'BDD-UXW-009', 'BDD-UXW-013']) {
      expect(owners.get(id)).toEqual(['REM-WP6.3']);
    }
    expect(owners.get('BDD-PRV-008')).toEqual(['IMP-P2-WP2.11']);
  });

  it('fails closed if a frozen scenario is omitted or its owner is not in the task graph', () => {
    const manifest = { scenarios: [{ id: 'BDD-AUD-001', feature: 'features/09_commands_audit_and_integrity.feature' }] };
    const graph = { tasks: { 'REM-WP1.2': {} } };
    const missing = { scenarios: [] };
    expect(validateBddOwnerMap(missing, manifest, graph).join(' ')).toContain('exactly one owner/path mapping');
    const invalid = { scenarios: [{ id: 'BDD-AUD-001', feature: manifest.scenarios[0].feature, requirements: ['REQ-AUD-001'], owner_tasks: ['WP9.9'], required_path: 'real API path with observable assertions', assertion_rule: 'observable assertions required' }] };
    expect(validateBddOwnerMap(invalid, manifest, graph).join(' ')).toContain('unknown owner WP9.9');
  });
});

describe('REM-WP0.11 runtime/data mode contract', () => {
  const matrix = readJson('evidence/phase1/runtime-mode-matrix.json');

  it('accepts each documented profile only when its critical composition guard is present', () => {
    for (const profile of matrix.profiles) {
      const config = {
        RUNTIME_PROFILE: profile.id,
        APP_ENV: profile.APP_ENV,
        DATA_MODE: profile.DATA_MODE,
        key_provider: profile.key_provider,
        synthetic_only: profile.DATA_MODE === 'test',
        residency_approved: profile.DATA_MODE === 'real',
        demo_controls: false,
        demo_actor_tenant_configured: profile.demo === 'designated-actor-and-tenant-only',
        purge_enabled: false,
        purge_role_dedicated: false,
        database_isolated_disposable: profile.database.includes('disposable'),
        persistent_database: profile.DATA_MODE === 'real',
        app_role_least_privilege: true,
      };
      expect(validateRuntimeMode(matrix, config), profile.id).toEqual([]);
    }
  });

  it.each([
    ['test', 'real'], ['development', 'real'], ['staging', 'test'], ['production', 'test'],
  ])('rejects unratified profile %s/%s', (APP_ENV, DATA_MODE) => {
    expect(validateRuntimeMode(matrix, { APP_ENV, DATA_MODE }).join(' ')).toMatch(/unsupported or missing RUNTIME_PROFILE/);
  });

  it('rejects contradictory key, residency, demo, purge and synthetic-data settings', () => {
    const baseline = { database_isolated_disposable: true, app_role_least_privilege: true, persistent_database: false, purge_role_dedicated: false, demo_actor_tenant_configured: false };
    expect(validateRuntimeMode(matrix, { ...baseline, RUNTIME_PROFILE: 'production', APP_ENV: 'production', DATA_MODE: 'real', key_provider: 'local-test', residency_approved: true, demo_controls: true, purge_enabled: true }).join(' ')).toMatch(/local\/test.*prohibits demo.*prohibits purge/);
    expect(validateRuntimeMode(matrix, { ...baseline, RUNTIME_PROFILE: 'demo', APP_ENV: 'development', DATA_MODE: 'test', key_provider: 'local-development', synthetic_only: false })).toContain('demo requires synthetic_only=true');
    expect(validateRuntimeMode(matrix, { ...baseline, RUNTIME_PROFILE: 'real-data-staging', APP_ENV: 'staging', DATA_MODE: 'real', key_provider: 'approved-managed', residency_approved: false, persistent_database: true })).toContain('real-data-staging requires approved residency before startup');
    expect(validateRuntimeMode(matrix, { ...baseline, RUNTIME_PROFILE: 'production', APP_ENV: 'staging', DATA_MODE: 'real' })).toContain('production requires APP_ENV=production and DATA_MODE=real');
    expect(validateRuntimeMode(matrix, { ...baseline, RUNTIME_PROFILE: 'demo', APP_ENV: 'development', DATA_MODE: 'test', key_provider: 'ephemeral-test', synthetic_only: true })).toContain('demo requires key_provider=development-demo');
    expect(validateRuntimeMode(matrix, { ...baseline, RUNTIME_PROFILE: 'test', APP_ENV: 'test', DATA_MODE: 'test', key_provider: 'ephemeral-test', synthetic_only: true, purge_enabled: true })).toContain('test purge requires a dedicated purge role');
    expect(validateRuntimeMode(matrix, { ...baseline, RUNTIME_PROFILE: 'demo', APP_ENV: 'development', DATA_MODE: 'test', key_provider: 'development-demo', synthetic_only: true, demo_controls: true })).toContain('demo requires configured demo actor and tenant');
    expect(validateRuntimeMode(matrix, { ...baseline, app_role_least_privilege: false, RUNTIME_PROFILE: 'test', APP_ENV: 'test', DATA_MODE: 'test', key_provider: 'ephemeral-test', synthetic_only: true })).toContain('test requires a least-privilege application role');
    expect(validateRuntimeMode(matrix, { ...baseline, database_isolated_disposable: false, RUNTIME_PROFILE: 'test', APP_ENV: 'test', DATA_MODE: 'test', key_provider: 'ephemeral-test', synthetic_only: true })).toContain('test requires an isolated disposable database');
    expect(validateRuntimeMode(matrix, { ...baseline, persistent_database: false, RUNTIME_PROFILE: 'production', APP_ENV: 'production', DATA_MODE: 'real', key_provider: 'approved-production', synthetic_only: false, residency_approved: true })).toContain('production requires a persistent database');
  });
});

describe('REM-WP0.3 migrated table inventory', () => {
  it('classifies every actual migration table and reports current ENABLE plus FORCE RLS accurately', () => {
    const inventory = readJson('evidence/phase1/tenant-table-inventory.json');
    const purgePolicy = readJson('evidence/phase1/purge-table-policy-matrix.json');
    const migrationDirectory = path.join(root, 'migrations');
    const migrations = readdirSync(migrationDirectory)
      .filter((name) => name.endsWith('.sql'))
      .map((name) => readFileSync(path.join(migrationDirectory, name), 'utf8'));
    const migrationTableNames = migrations.flatMap((sql) => [...sql.matchAll(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:symphony\.)?([a-z_][a-z0-9_]*)/gi)].map((match) => match[1]!.toLowerCase()));
    expect([...inventory.tables, ...inventory.planned_phase1_tables].map((entry: { table: string }) => entry.table)).not.toContain(purgePolicy.audit_ledger.table);
    expect(migrationTableNames).toContain(purgePolicy.audit_ledger.table);
    expect(purgePolicy.delete_tables.map((entry: { table: string }) => entry.table)).not.toContain(purgePolicy.audit_ledger.table);
    expect(validateTenantTableInventory(inventory, migrations)).toEqual([]);
    expect(inventory.tables.length).toBeGreaterThan(40);
    expect(inventory.tables.filter((table: { rls_current: boolean }) => table.rls_current).map((table: { table: string }) => table.table).sort()).toEqual([
      'acting_officer_appointment_endings', 'acting_officer_appointments', 'audio_processing_jobs', 'command_receipts',
      'company_beneficial_owner_access_events', 'company_beneficial_owner_versions', 'company_beneficial_owner_visibility_grants',
      'company_signing_mandate_events', 'company_signing_mandate_versions', 'cooperative_transaction_evidence', 'domain_events',
      'governance_candidate_decisions', 'governance_decision_events', 'governance_decisions', 'governance_policy_versions',
      'identifier_index_rotation_audit', 'institutional_cooperative_read_scopes', 'meeting_audio_records', 'reconciliation_inbox',
      'reconciliation_inbox_access_audit', 'reconciliation_takeover_assignments', 'tenants', 'transaction_evidence_lifecycle_audit',
      'transcript_review_events', 'transcript_versions', 'verification_finding_attributions',
    ]);
    expect(inventory.post_phase1_tables.filter((table: { origin: string }) => table.origin.startsWith('WP-V5-03')).map((table: { table: string }) => table.table).sort()).toEqual(['activities', 'activity_locations', 'activity_participants', 'activity_revisions', 'member_contributions', 'offline_activity_commands', 'shared_allocation_lines', 'shared_allocation_versions', 'shared_allocations']);
  });

  it('defines a least-privilege RLS/grant policy for every migrated table and keeps baseline inventory distinct from REM-WP1.5 deployment proof', () => {
    const inventory = readJson('evidence/phase1/tenant-table-inventory.json');
    const matrix = readJson('evidence/phase1/tenant-table-policy-matrix.json');
    expect(validateTenantPolicyMatrix(matrix, inventory)).toEqual([]);
    const matrixTableNames = new Set([
      ...matrix.tables.map((table: { table: string }) => table.table),
      ...matrix.planned_phase1_tables.map((table: { table: string }) => table.table),
      ...matrix.post_phase1_tables.map((table: { table: string }) => table.table),
    ]);
    expect([...inventory.tables, ...inventory.planned_phase1_tables].every((table: { table: string }) => matrixTableNames.has(table.table))).toBe(true);
    expect(matrix.roles.application).toContain('provisioned on local');
    expect(matrix.policy_specification.tenant_scoped_table_count).toBe(
      [...inventory.tables, ...inventory.planned_phase1_tables]
        .filter((table: { classification: string }) => table.classification === 'tenant_scoped').length,
    );
  });

  it('freezes executable policy expressions and named mismatch cases for all tenant tables', () => {
    const matrix = readJson('evidence/phase1/tenant-table-policy-matrix.json');
    const manifest = readJson('evidence/phase1/wp1.5-tenant-policy-manifest.json');
    const pfiScope = manifest.policy_entries.find((entry: { table: string }) => entry.table === 'institutional_cooperative_read_scopes');
    expect(pfiScope?.missing_parent_behavior).toContain('false');
    expect(pfiScope?.cross_tenant_parent_behavior).toContain('false');
    expect(validateTenantPolicyManifest(manifest, matrix)).toEqual([]);
    expect(manifest.status).toBe('candidate_frozen_pending_restricted_role_integration_and_review');
  });

  it('freezes the event_outbox RLS writer capability separately from tenant-table policies', () => {
    const matrix = readJson('evidence/phase1/tenant-table-policy-matrix.json');
    const manifest = readJson('evidence/phase1/wp1.5-tenant-policy-manifest.json') as Record<string, any>;
    expect(manifest.outbox_policy).toMatchObject({
      table: 'event_outbox',
      name: 'event_outbox_pending_writer_insert',
      permissive: true,
      command: 'INSERT',
      roles: ['symphony_outbox_writer'],
      using: null,
      with_check: expect.stringContaining("status = 'pending'"),
      function: {
        signature: 'symphony.enqueue_command_outbox_message(uuid, uuid)',
        owner: 'symphony_outbox_writer',
        security_definer: true,
        search_path: 'pg_catalog, symphony',
        public_execute: false,
        app_execute: true,
      },
    });
    expect(validateTenantPolicyManifest(manifest, matrix)).toEqual([]);

    const wrongOwner = structuredClone(manifest);
    wrongOwner.outbox_policy.function.owner = 'symphony_app';
    expect(validateTenantPolicyManifest(wrongOwner, matrix).join(' ')).toMatch(/outbox/);
  });
});

describe('REM-WP0.4 authority dependency inventory', () => {
  it('covers each Phase 1 authority dependency with race proofs or enforceable runtime-freeze proofs', () => {
    const inventory = readJson('evidence/phase1/authority-dependency-inventory.json');
    const tables = readJson('evidence/phase1/tenant-table-inventory.json');
    expect(validateAuthorityDependencyInventory(inventory, tables)).toEqual([]);
    for (const dependency of inventory.dependencies) {
      for (const testCase of dependency.required_race_cases ?? []) {
        if (!testCase.includes('first-then')) continue;
        const protectedFirst = testCase.startsWith('protected-command-first-');
        const result = authorityRaceOutcome({
          linearizationOrder: protectedFirst ? 'protected-command-first' : 'authority-change-first',
          authorityActiveBeforeCommand: true,
        });
        expect(result.command, `${dependency.id}:${testCase}`).toBe(protectedFirst ? 'commits_before_authority_change' : 'denied_after_recheck');
      }
    }
  });

  it('freezes the single D-16 serialization model and excludes Phase 2 identity conflicts', () => {
    const inventory = readJson('evidence/phase1/authority-dependency-inventory.json');
    expect(inventory.version).toBe(3);
    expect(inventory.authority_contract).toBe('phase1-authorization-capacity-v3');
    expect(inventory.serialization.table).toBe('symphony.authority_scope_versions');
    expect(inventory.serialization.actor_tenant_aggregate).toMatch(/actor_tenant scope row/);
    expect(inventory.serialization.lock_order).toEqual([
      'command_aggregate', 'global_policy', 'organization', 'tenant', 'actor_tenant', 'actor',
    ]);
    expect(inventory.serialization.protected_command_lock_mode).toMatch(/FOR SHARE/);
    expect(inventory.serialization.authority_mutation_lock_mode).toMatch(/FOR UPDATE/);
    expect(inventory.serialization.canonical_scope_keys).toMatchObject({
      global_policy: '(global_policy, NULL, fixed sentinel UUID 00000000-0000-0000-0000-000000000001)',
      organization: '(organization, tenant_id UUID, organization scope_id UUID)',
      tenant: '(tenant, tenant_id UUID, same tenant scope_id UUID)',
      actor_tenant: '(actor_tenant, tenant_id UUID, actor_user_id scope_id UUID)',
      actor: '(actor, NULL, actor_user_id scope_id UUID)',
    });
    expect(inventory.serialization.database_identity).toMatch(/UNIQUE NULLS NOT DISTINCT/);
    expect(inventory.serialization.lock_order_rule).toMatch(/COALESCE\(tenant_id::text, empty string\) COLLATE C.*scope_id::text COLLATE C/);
    expect(inventory.serialization.rls_and_privilege_contract).toMatch(/ENABLE.*FORCE ROW LEVEL SECURITY.*UPDATE \(version\)/);
    expect(inventory.serialization.row_provisioning).toMatch(/INSERT only tenant, organization, and actor_tenant.*migration\/bootstrap owner seeds.*global_policy.*actor.*fails closed/);
    const identity = inventory.dependencies.find((row: { id: string }) => row.id === 'identity-conflict-and-ineligibility-facts');
    expect(identity.phase1_authorization_dependency).toBe(false);
    expect(identity.phase_scope).toBe('original-phase-2-carry-forward');
    expect(identity.scope_types).toEqual([]);
    expect(identity.required_race_cases).toBeUndefined();
    expect(identity.phase2_required_race_cases.length).toBeGreaterThan(0);
    const taScope = inventory.dependencies.find((row: { id: string }) => row.id === 'ta-scope-delegation-and-revocation');
    expect(taScope.scope).toMatch(/one persisted cooperative per command/);
    expect(taScope.phase1_mutation_contract).toMatch(/no cohort or nested delegation descendants/);
    expect(taScope.required_race_cases).toContain('protected-command-first-then-direct-ta-scope-revoke');
  });

  it('rejects a competing lock mode, Phase 2 scope leakage, or an unproved runtime freeze', () => {
    const inventory = readJson('evidence/phase1/authority-dependency-inventory.json');
    const tables = readJson('evidence/phase1/tenant-table-inventory.json');
    const wrongOrder = structuredClone(inventory);
    wrongOrder.serialization.lock_order = ['command_aggregate', 'organization', 'global_policy'];
    expect(validateAuthorityDependencyInventory(wrongOrder, tables).join(' ')).toMatch(/lock_order/);

    const wrongTuple = structuredClone(inventory);
    wrongTuple.serialization.canonical_scope_keys.actor_tenant = '(actor_tenant, actor UUID only)';
    expect(validateAuthorityDependencyInventory(wrongTuple, tables).join(' ')).toMatch(/canonical key for actor_tenant/);

    const wrongPrivileges = structuredClone(inventory);
    wrongPrivileges.serialization.rls_and_privilege_contract = 'RLS enabled only';
    expect(validateAuthorityDependencyInventory(wrongPrivileges, tables).join(' ')).toMatch(/enabled and forced RLS/);

    const unsafeProvisioning = structuredClone(inventory);
    unsafeProvisioning.serialization.row_provisioning = 'Runtime inserts all scope rows.';
    expect(validateAuthorityDependencyInventory(unsafeProvisioning, tables).join(' ')).toMatch(/separate tenant-owned runtime inserts/);

    const phase2Leak = structuredClone(inventory);
    phase2Leak.dependencies.find((row: { id: string }) => row.id === 'identity-conflict-and-ineligibility-facts').scope_types = ['tenant'];
    expect(validateAuthorityDependencyInventory(phase2Leak, tables).join(' ')).toMatch(/Phase 2-only dependency must not declare Phase 1 scope rows/);

    const unprovedFreeze = structuredClone(inventory);
    const frozen = unprovedFreeze.dependencies.find((row: { id: string }) => row.id === 'tenant-membership');
    delete frozen.required_freeze_proofs;
    expect(validateAuthorityDependencyInventory(unprovedFreeze, tables).join(' ')).toMatch(/privilege and registry\/startup negative proofs/);
  });
});

describe('REM-WP0.7 privacy requirement-to-persistence trace', () => {
  it('maps every frozen privacy BDD ID to normative requirements, fields/gaps, actor audience and retention', () => {
    const mapping = readJson('evidence/phase1/privacy-field-requirement-map.json');
    const manifest = readJson('evidence/phase1/bdd-scenarios.json');
    const privacyScenarios = (manifest.scenarios as Array<{ id: string; feature: string }>).filter((scenario) => scenario.id.startsWith('BDD-PRV-'));
    const frozenPrivacyIds = privacyScenarios.map((scenario) => scenario.id).sort();
    const mappedIds = mapping.mappings.flatMap((row: { bdd_ids: string[] }) => row.bdd_ids).sort();
    expect(mappedIds).toEqual(frozenPrivacyIds);
    for (const row of mapping.mappings) {
      expect(row.requirements.length).toBeGreaterThan(0);
      expect(row.current_entity_fields.length).toBeGreaterThan(0);
      expect(row.command_or_transition.length).toBeGreaterThan(0);
      expect(row.audience.length).toBeGreaterThan(0);
      expect(row.lawful_basis.length).toBeGreaterThan(0);
      expect(row.retention.length).toBeGreaterThan(0);
      expect(row.status.length).toBeGreaterThan(0);
      const sourceText = row.bdd_ids.map((id: string) => {
        const sourceScenario = privacyScenarios.find((entry) => entry.id === id);
        return readFileSync(path.join(root, sourceScenario!.feature), 'utf8');
      });
      for (const requirement of row.requirements) expect(sourceText.some((source: string) => source.includes(`@${requirement}`))).toBe(true);
      for (const id of row.bdd_ids) {
        const scenario = privacyScenarios.find((entry) => entry.id === id);
        expect(scenario, `frozen source for ${id}`).toBeDefined();
      }
    }
  });
});

describe('REM-WP0.5 purge allowlist and preservation matrix', () => {
  it('covers every migration table exactly once with explicit safe deletion or preservation semantics', () => {
    const matrix = readJson('evidence/phase1/purge-table-policy-matrix.json');
    const inventory = readJson('evidence/phase1/tenant-table-inventory.json');
    expect(validatePurgeTablePolicyMatrix(matrix, inventory)).toEqual([]);
    expect(matrix.target.marker_installed).toBe(false);
    expect(matrix.purge_role_contract.status).toContain('not provisioned');
    expect(matrix.delete_tables.length + matrix.preserve_tables.length + matrix.planned_preserve_tables.length).toBe(
      inventory.tables.length + inventory.planned_phase1_tables.length + (inventory.post_phase1_tables?.length ?? 0),
    );
  });
});

describe('REM-WP0.9 Phase 1 gate contract', () => {
  it('names real mandatory checks and preserves child failures without optional-script semantics', () => {
    const pkg = readJson('package.json');
    const gate = validatePhase1Gate(pkg, root);
    expect(gate).toEqual([]);
  });

  it('proves a failing fixture command prevents later gate commands from running', async () => {
    const { spawnSync } = await import('node:child_process');
    const { mkdtempSync, writeFileSync, existsSync, rmSync } = await import('node:fs');
    const os = await import('node:os');
    const directory = mkdtempSync(path.join(os.tmpdir(), 'phase1-gate-contract-'));
    try {
      const marker = path.join(directory, 'must-not-run.txt');
      writeFileSync(path.join(directory, 'package.json'), JSON.stringify({
        private: true,
        scripts: {
          fail: 'node -e "process.exit(29)"',
          later: `node -e "require('node:fs').writeFileSync('${marker.replace(/\\/g, '/')}', 'ran')"`,
          aggregate: 'npm run fail && npm run later',
        },
      }));
      const npmExecPath = process.env.npm_execpath;
      const command = npmExecPath ? process.execPath : process.platform === 'win32' ? 'npm.cmd' : 'npm';
      const args = npmExecPath ? [npmExecPath, 'run', 'aggregate'] : ['run', 'aggregate'];
      const result = spawnSync(command, args, { cwd: directory, encoding: 'utf8', shell: !npmExecPath && process.platform === 'win32' });
      expect(result.status).not.toBe(0);
      expect(existsSync(marker)).toBe(false);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it('keeps the REM-WP5.3 API-backed login test out of legacy E2E while retaining its dedicated Phase 1 gate', () => {
    const pkg = readJson('package.json');
    const legacyConfig = readFileSync(path.join(root, 'playwright.config.ts'), 'utf8');
    const dedicatedConfig = readFileSync(path.join(root, 'playwright.phase1.config.ts'), 'utf8');
    const wp6Config = readFileSync(path.join(root, 'playwright.wp6.1.config.ts'), 'utf8');
    const loginApiRunner = readFileSync(path.join(root, 'tools/run_wp5_4_browser.mjs'), 'utf8');
    const phase1Runner = readFileSync(path.join(root, 'tools/run_phase1_gate.mjs'), 'utf8');
    expect(pkg.scripts['test:e2e']).toContain('tools/run_e2e.mjs');
    expect(pkg.scripts['test:login:api']).toContain('tools/run_wp5_4_browser.mjs');
    expect(loginApiRunner).toContain('playwright.phase1.config.ts');
    expect(loginApiRunner).toContain('tests/workspace/login-api.spec.ts');
    expect(phase1Runner).toContain("'test:login:api'");
    expect(legacyConfig).toMatch(/testIgnore\s*:\s*\[[^\]]*tests\/workspace\/login-api\.spec\.ts/s);
    expect(legacyConfig).toMatch(/testIgnore\s*:\s*\[[^\]]*tests\/workspace\/routes\.spec\.ts/s);
    expect(dedicatedConfig).toContain("testMatch: /login-api\\.spec\\.ts/");
    expect(phase1Runner).toContain("'test:wp6.1'");
    expect(wp6Config).toContain('testMatch: /routes\\.spec\\.ts/');
  });

  it('requires WP1.6 gate closure before WP2.5 can pass and permits mapped sibling evidence updates', () => {
    const wp25Evidence = readJson('evidence/phase1/wp2.5/task-evidence.json');
    const wp16Evidence = readJson('evidence/phase1/wp1.6/task-evidence.json');
    const wp25Scope = readFileSync(path.join(root, 'tools/verify_wp2_5_scope.mjs'), 'utf8');
    const wp25Verifier = readFileSync(path.join(root, 'evidence/phase1/wp2.5/verify-exact-candidate.mjs'), 'utf8');
    const wp54Verifier = readFileSync(path.join(root, 'evidence/phase1/wp5.4/verify-exact-candidate.mjs'), 'utf8');
    const wp55Verifier = readFileSync(path.join(root, 'evidence/phase1/wp5.5/verify-exact-candidate.mjs'), 'utf8');

    expect(wp16Evidence.status.gate_verified).toBe('passed');
    expect(wp25Evidence.status.gate_verified).toBe('passed');
    expect(wp25Scope).toContain("wp16Evidence.status?.gate_verified !== 'passed'");
    expect(wp25Verifier).toContain("record.status.gate_verified, 'passed'");
    expect(wp25Verifier).toContain('wp5\\.4|wp5\\.5');
    expect(wp54Verifier).toContain('wp5\\.5');
    expect(wp55Verifier).toContain('wp5\\.5');
  });
});

