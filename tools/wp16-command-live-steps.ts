import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { After, Before, Given, Then, When, setDefaultTimeout } from '@cucumber/cucumber';
import pg from 'pg';
import { provisionPostgisForTestDatabase } from './provision_test_postgis.mjs';
import { CredentialLifecycleService } from '@symphony/domain/identity/credential-lifecycle';
import { createAuthComposition } from '../apps/api/src/authentication-composition.js';
import { buildApiServer } from '../apps/api/src/server.js';
import { loadApiRuntimeConfig } from '../apps/api/src/runtime-config.js';
import { createPostgresCommandComposition } from '../apps/api/src/command-composition.js';
import { createCommandRoutes } from '../apps/api/src/routes/commands.js';
import { createWorkspaceContextRoutes } from '../apps/api/src/routes/workspace-context.js';
import { PostgresVerifiedFindingRepository, PostgresWorkspaceContextRepository } from '@symphony/db';
import { LocalDevKeyProvider } from '@symphony/domain/privacy/key-provider';
import { isOrganizationInContext, presentWorkspaceContexts } from '../apps/workspace/src/presenters/present-workspace-context.js';
import type { SymphonyWorld } from '../packages/testkit/src/step-definitions/world.js';

type Actor = { userId: string; tenantId: string; organizationId: string; role: string; password: string };
type GrantRequest = { commandId: string; organizationId: string; occurredAt: string; expectedVersion: number | null; schemaVersion: 1; type: 'GrantCapacity'; payload: { capacityGrantId: string; targetUserId: string; capacityType: 'field_agent' | 'internal_verifier'; activeFrom: string; activeTo: string; sourceRef: string } };
type LiveState = {
  admin: pg.Pool; appPool: pg.Pool; database: string; adminUrl: string; appUrl: string;
  tenantA: string; tenantB: string; orgA: string; orgB: string; secretary: Actor; chair: Actor; viceChair: Actor; targetUserA: string; targetUserB: string;
  orgC: string; unionOrganizationId?: string; programmeManager?: Actor; unionTa?: Actor;
  piiCanaries?: { name: string; nrc: string }; delegationId?: string;
  delegationCommandIds?: string[]; grantAuditSnapshot?: { events: unknown[]; receipts: unknown[] };
  latestWorkspaceResponse?: { statusCode: number; body: Record<string, any> };
  app: import('fastify').FastifyInstance; commands: ReturnType<typeof createPostgresCommandComposition>;
  session?: { cookie: string; csrf: string; actor: Actor };
  lastResponse?: { statusCode: number; body: Record<string, unknown> };
  lastConflictResponse?: { statusCode: number; body: Record<string, unknown> };
  firstStaleTestCommand?: GrantRequest;
  conflictingStaleTestCommand?: GrantRequest;
  reconciliationId?: string;
  takeoverAssignmentId?: string;
  lastConflictAggregateId?: string;
  request?: GrantRequest; eventCountBefore?: number; auditCommandId?: string;
  orgBSnapshot?: { evidence: string; capacities: string; events: string };
};
const stateOf = (world: SymphonyWorld): LiveState | undefined => (world as unknown as { _wp16Live?: LiveState })._wp16Live;
// Use canonical scenario IDs for WP2.5 so the runnable feature remains
// synchronized with its frozen source; retain the existing WP1.6 selector.
const liveTag = '(@wp16-live or @BDD-UNI-001 or @BDD-UNI-002 or @BDD-AUD-004)';

setDefaultTimeout(120_000);

Before({ tags: liveTag }, async function (this: SymphonyWorld) {
  const adminBase = process.env.PHASE1_TEST_ADMIN_DATABASE_URL;
  const appBase = process.env.PHASE1_TEST_APP_DATABASE_URL;
  const migrationBase = process.env.MIGRATION_TEST_DATABASE_URL;
  if (process.env.DATA_MODE !== 'test' || !adminBase || !appBase || !migrationBase) {
    throw new Error('Mapped WP1.6 command scenarios require DATA_MODE=test and isolated test-admin, app-role and migration PostgreSQL URLs.');
  }
  const sourceName = decodeURIComponent(new URL(adminBase).pathname.replace(/^\//, ''));
  if (!sourceName.endsWith('_test')) throw new Error('Refusing to create the WP1.6 database from a non-test PostgreSQL database.');
  const database = `phase1_aud_${randomUUID().replaceAll('-', '').slice(0, 16)}_test`;
  const admin = new pg.Pool({ connectionString: adminBase, max: 3 });
  const quoted = `"${database.replaceAll('"', '""')}"`;
  await admin.query(`CREATE DATABASE ${quoted}`);
  const isolatedAdminUrl = new URL(adminBase); isolatedAdminUrl.pathname = `/${database}`;
  await provisionPostgisForTestDatabase(isolatedAdminUrl.toString());
  const migrationRole = decodeURIComponent(new URL(migrationBase).username);
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(migrationRole)) throw new Error('Migration role is not a valid PostgreSQL identifier.');
  await admin.query(`GRANT CONNECT, CREATE ON DATABASE ${quoted} TO "${migrationRole}"`);
  await admin.query(`GRANT CONNECT ON DATABASE ${quoted} TO symphony_app`);
  const isolatedMigrationUrl = new URL(migrationBase); isolatedMigrationUrl.pathname = `/${database}`;
  let migrated: { status: number | null; stdout: string; stderr: string };
  try {
    migrated = await runMigrationWithTemporaryWriterMembership(admin, migrationRole, isolatedMigrationUrl.toString());
  } catch (error) {
    await admin.query(`DROP DATABASE IF EXISTS ${quoted}`).catch(() => undefined);
    throw error;
  }
  if (migrated.status !== 0) {
    await admin.query(`DROP DATABASE IF EXISTS ${quoted}`).catch(() => undefined);
    throw new Error(`WP1.6 isolated PostgreSQL migrations failed: ${migrated.stderr}\n${migrated.stdout}`);
  }
  const isolatedAppUrl = new URL(appBase); isolatedAppUrl.pathname = `/${database}`;
  const state: LiveState = {
    admin: new pg.Pool({ connectionString: isolatedAdminUrl.toString(), max: 3 }),
    appPool: new pg.Pool({ connectionString: isolatedAppUrl.toString(), max: 3 }),
    database, adminUrl: isolatedAdminUrl.toString(), appUrl: isolatedAppUrl.toString(),
    tenantA: randomUUID(), tenantB: randomUUID(), orgA: randomUUID(), orgB: randomUUID(), orgC: randomUUID(), targetUserA: randomUUID(), targetUserB: randomUUID(),
    secretary: makeActor(randomUUID(), '', '', 'secretary'), chair: makeActor(randomUUID(), '', '', 'chairperson'),
    viceChair: makeActor(randomUUID(), '', '', 'vice_chairperson'),
    app: undefined as never, commands: undefined as never,
  };
  state.secretary = { ...state.secretary, tenantId: state.tenantA, organizationId: state.orgA };
  state.chair = { ...state.chair, tenantId: state.tenantA, organizationId: state.orgA };
  state.viceChair = { ...state.viceChair, tenantId: state.tenantA, organizationId: state.orgA };
  const env: NodeJS.ProcessEnv = {
    ...process.env, DATABASE_URL: state.appUrl, RUNTIME_PROFILE: 'test', APP_ENV: 'test', DATA_MODE: 'test',
    NODE_ENV: 'test', SYNTHETIC_ONLY: 'true', PUBLIC_ORIGIN: 'http://localhost:5174',
    COMMAND_DIGEST_HMAC_KEY: Buffer.alloc(32, 0x44).toString('base64'),
    AUTH_THROTTLE_HMAC_KEY: Buffer.alloc(32, 0x53).toString('base64'),
  };
  const config = loadApiRuntimeConfig(env);
  const auth = createAuthComposition({ pool: state.appPool, config, throttleHmacKey: Buffer.alloc(32, 0x53) });
  state.commands = createPostgresCommandComposition(env);
  const workspace = createWorkspaceContextRoutes(
    new PostgresWorkspaceContextRepository(state.appPool),
    new PostgresVerifiedFindingRepository(state.appPool),
  );
  state.app = buildApiServer({ config, routes: {
    authentication: auth.authentication, verifyCsrf: auth.verifyCsrf, authorize: auth.authorize,
    rotateSession: auth.rotateSession, commands: createCommandRoutes(state.commands), workspace,
  } });
  await state.app.ready();
  await state.admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2),($3,$4)', [state.tenantA, `WP1.6-A-${state.tenantA}`, state.tenantB, `WP1.6-B-${state.tenantB}`]);
  await state.admin.query(
    `INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind)
     VALUES($1,$2,'WP1.6 Org A','active','cooperative'),($3,$4,'WP1.6 Org B','active','cooperative')`,
    [state.orgA, state.tenantA, state.orgB, state.tenantB],
  );
  await state.admin.query('INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$2,$3,$3,\'active\'),($4,$5,$6,$6,\'active\')',
    [state.targetUserA, state.tenantA, `target-${state.targetUserA}@example.invalid`, state.targetUserB, state.tenantB, `target-${state.targetUserB}@example.invalid`]);
  await insertActor(state, state.secretary, false);
  await insertActor(state, state.chair, true, 'chairperson');
  await insertActor(state, state.viceChair, true, 'vice_chairperson');
  (this as unknown as { _wp16Live: LiveState })._wp16Live = state;
  this.organisations['Org A'] = { id: state.orgA, tenantId: state.tenantA };
  this.organisations['Org B'] = { id: state.orgB, tenantId: state.tenantB };
});

Before({ tags: '(@BDD-UNI-001 or @BDD-UNI-002)' }, async function (this: SymphonyWorld) {
  const state = requireLive(this);
  state.orgC = randomUUID();
  state.unionOrganizationId = randomUUID();
  await state.admin.query(
    `INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind)
     VALUES($1,$2,'WP2.5 Unassigned Cooperative','active','cooperative'),($3,$2,'WP2.5 Union','active','union')`,
    [state.orgC, state.tenantA, state.unionOrganizationId],
  );
  state.programmeManager = makeActor(randomUUID(), state.tenantA, state.orgA, 'programme_manager');
  state.unionTa = makeActor(randomUUID(), state.tenantA, state.orgA, 'union_ta');
  await insertActor(state, state.programmeManager, false);
  await insertActor(state, state.unionTa, false);
  await state.admin.query(
    `INSERT INTO symphony.institutional_role_assignments(tenant_id,user_id,institution_organization_id,role_code,granted_at,source_ref)
     VALUES($1,$2,$3,'union_ta',clock_timestamp()-interval '1 day','wp2.5-live-fixture')`,
    [state.tenantA, state.unionTa.userId, state.unionOrganizationId],
  );
  await state.admin.query(
    `INSERT INTO symphony.programme_manager_scopes(tenant_id,programme_manager_user_id,target_organization_id,scope_kind,granted_at,source_ref)
     VALUES($1,$2,$3,'ta_delegation',clock_timestamp()-interval '1 day','wp2.5-live-fixture'),
           ($1,$2,$4,'ta_delegation',clock_timestamp()-interval '1 day','wp2.5-live-fixture')`,
    [state.tenantA, state.programmeManager.userId, state.orgA, state.orgC],
  );
  state.piiCanaries = await seedMemberPiiCanaries(state);
  this.organisations['Org C'] = { id: state.orgC, tenantId: state.tenantA };
});

After({ tags: liveTag }, async function (this: SymphonyWorld) {
  const state = stateOf(this); if (!state) return;
  await state.app.close().catch(() => undefined);
  await state.commands.close().catch(() => undefined);
  await state.appPool.end().catch(() => undefined);
  await state.admin.end().catch(() => undefined);
  const adminBase = process.env.PHASE1_TEST_ADMIN_DATABASE_URL;
  if (adminBase) {
    const root = new pg.Pool({ connectionString: adminBase, max: 1 });
    try {
      await root.query('SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname=$1 AND pid<>pg_backend_pid()', [state.database]);
      await root.query(`DROP DATABASE IF EXISTS "${state.database.replaceAll('"', '""')}"`);
    } finally { await root.end(); }
  }
});

Given('a persisted Chairperson session in {string}', async function (this: SymphonyWorld, _org: string) {
  const state = requireLive(this); state.session = await login(state, state.chair); this.currentActor = { userId: state.chair.userId, tenantId: state.tenantA, role: 'chairperson' };
});

Given('a supported capacity aggregate has no prior version', async function (this: SymphonyWorld) {
  const state = requireLive(this);
  state.request = grantRequest(state, state.orgA);
  state.request.expectedVersion = 0;
  state.request.payload.targetUserId = state.targetUserA;
  const aggregate = await state.admin.query('SELECT version FROM symphony.aggregate_states WHERE tenant_id=$1 AND id=$2', [state.tenantA, state.request.payload.capacityGrantId]);
  assert.equal(aggregate.rowCount, 0, 'The command fixture must not insert an aggregate outcome before the product command runs.');
});

When('the Chairperson and Vice-Chairperson submit capacity grants both expecting version 0', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.request);
  const aggregateId = state.request.payload.capacityGrantId;
  const firstCommand = { ...state.request, commandId: randomUUID(), expectedVersion: 0 };
  state.session = await login(state, state.chair);
  state.lastResponse = await post(state, firstCommand, state.session);
  state.firstStaleTestCommand = firstCommand;

  const secondCommand: GrantRequest = {
    ...firstCommand,
    commandId: randomUUID(),
    expectedVersion: 0,
    payload: { ...firstCommand.payload, targetUserId: state.targetUserA, capacityType: 'internal_verifier', sourceRef: 'wp16-aud004-second-input' },
  };
  state.session = await login(state, state.viceChair);
  state.conflictingStaleTestCommand = secondCommand;
  state.lastConflictResponse = await post(state, secondCommand, state.session);
  state.lastConflictAggregateId = aggregateId;
});

Then('the first edit is applied', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.firstStaleTestCommand);
  assert.equal(state.lastResponse?.statusCode, 200, `First supported command must apply via POST /commands: ${JSON.stringify(state.lastResponse?.body)}`);
  assert.equal(state.lastResponse?.body.ok, true);
  const source = await state.admin.query(
    `SELECT g.id, g.capacity_type, r.result_classification, r.safe_result
       FROM symphony.capacity_grants g
       JOIN symphony.command_receipts r ON r.command_id=$2 AND r.tenant_id=$3
      WHERE g.id=$1 AND r.tenant_id=$3`,
    [state.firstStaleTestCommand.payload.capacityGrantId, state.firstStaleTestCommand.commandId, state.tenantA],
  );
  assert.equal(source.rowCount, 1, 'The winning registered command must persist its source and receipt.');
  assert.equal(source.rows[0]?.capacity_type, 'field_agent');
  assert.equal(source.rows[0]?.result_classification, 'committed_success');
});

Then('the second is rejected with reason {string}', async function (this: SymphonyWorld, expected: string) {
  const state = requireLive(this);
  assert.equal(expected, 'VERSION_CONFLICT');
  assert.equal(state.lastConflictResponse?.statusCode, 409);
  assert.equal(state.lastConflictResponse?.body.code, 'VERSION_CONFLICT');
  const command = state.conflictingStaleTestCommand!;
  const receipt = await state.admin.query<{ result_classification: string; safe_result: Record<string, unknown> }>(
    'SELECT result_classification,safe_result FROM symphony.command_receipts WHERE tenant_id=$1 AND command_id=$2',
    [state.tenantA, command.commandId],
  );
  assert.equal(receipt.rowCount, 1);
  assert.equal(receipt.rows[0]?.result_classification, 'terminal_rejection');
  assert.equal(receipt.rows[0]?.safe_result['code'], 'VERSION_CONFLICT');
  assert.equal(receipt.rows[0]?.safe_result['expected_version'], 0);
  assert.equal(receipt.rows[0]?.safe_result['observed_version'], 1);
  state.reconciliationId = String(receipt.rows[0]?.safe_result['reconciliation_id']);
});

Then('the rejected input is stored for reconciliation', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.reconciliationId && state.conflictingStaleTestCommand);
  const inbox = await state.admin.query<{ payload_ciphertext: Buffer; encryption_key_ref: string; lifecycle: string }>(
    `SELECT payload_ciphertext,encryption_key_ref,lifecycle FROM symphony.reconciliation_inbox
      WHERE tenant_id=$1 AND reconciliation_id=$2`, [state.tenantA, state.reconciliationId],
  );
  assert.equal(inbox.rowCount, 1);
  assert.equal(inbox.rows[0]?.lifecycle, 'open');
  const provider = new LocalDevKeyProvider({ rootKeyHex: '71'.repeat(32), pepper: Buffer.from('phase1-synthetic-test-only') });
  const plaintext = await provider.decrypt(inbox.rows[0]!.payload_ciphertext, inbox.rows[0]!.encryption_key_ref);
  const attempted = JSON.parse(Buffer.from(plaintext).toString('utf8')) as Record<string, any>;
  assert.equal(attempted.command_id, state.conflictingStaleTestCommand.commandId);
  assert.equal(attempted.original_actor_id, state.viceChair.userId);
  assert.equal(attempted.expected_version, 0);
  assert.equal(attempted.observed_version, 1);
  assert.deepEqual(attempted.changes, state.conflictingStaleTestCommand.payload);
  assert.equal((await state.admin.query('SELECT count(*)::int AS n FROM symphony.domain_events WHERE tenant_id=$1 AND aggregate_id=$2', [state.tenantA, state.lastConflictAggregateId])).rows[0]?.n, 1,
    'The rejected input must not create a business event.');
});

When('the rejected-command submitter opens their reconciliation item', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.reconciliationId);
  state.session = await login(state, state.viceChair);
  const response = await state.app.inject({ method: 'GET', url: `/reconciliation/${state.reconciliationId}`, headers: { cookie: state.session.cookie } });
  state.lastResponse = { statusCode: response.statusCode, body: response.json<Record<string, unknown>>() };
});

Then('the current authorized submitter can read the item', async function (this: SymphonyWorld) {
  const state = requireLive(this);
  assert.equal(state.lastResponse?.statusCode, 200, 'The current source-backed original actor should retain access.');
  const audit = await state.admin.query('SELECT 1 FROM symphony.reconciliation_inbox_access_audit WHERE tenant_id=$1 AND reconciliation_id=$2 AND actor_user_id=$3 AND access_basis=$4',
    [state.tenantA, state.reconciliationId, state.viceChair.userId, 'original_actor_current_authority']);
  assert.equal(audit.rowCount, 1);
});

When('the Chairperson grants cooperative reconciliation takeover to a current member', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.reconciliationId);
  state.takeoverAssignmentId = randomUUID();
  const command = { commandId: randomUUID(), organizationId: state.orgA, occurredAt: new Date().toISOString(),
    expectedVersion: 0, schemaVersion: 1, type: 'SetReconciliationTakeover', payload: {
      assignmentId: state.takeoverAssignmentId, operation: 'grant', targetUserId: state.secretary.userId,
      activeFrom: new Date(Date.now() - 60_000).toISOString(), activeTo: new Date(Date.now() + 3_600_000).toISOString(),
      sourceRef: 'WP1.7-synthetic-resolution-1',
    } };
  state.session = await login(state, state.chair);
  const result = await post(state, command, state.session);
  assert.equal(result.statusCode, 200, `The scoped takeover grant must be persisted through the command API: ${JSON.stringify(result.body)}`);
});

Then('the assigned member can read the item and the access is audited', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.reconciliationId);
  state.session = await login(state, state.secretary);
  const response = await state.app.inject({ method: 'GET', url: `/reconciliation/${state.reconciliationId}`, headers: { cookie: state.session.cookie } });
  assert.equal(response.statusCode, 200, 'A current cooperative member with the persisted takeover capability should read the item.');
  const audit = await state.admin.query('SELECT 1 FROM symphony.reconciliation_inbox_access_audit WHERE tenant_id=$1 AND reconciliation_id=$2 AND actor_user_id=$3 AND access_basis=$4',
    [state.tenantA, state.reconciliationId, state.secretary.userId, 'reconciliation_takeover']);
  assert.equal(audit.rowCount, 1);
});

When('the Chairperson revokes that reconciliation takeover', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.takeoverAssignmentId);
  const command = { commandId: randomUUID(), organizationId: state.orgA, occurredAt: new Date().toISOString(),
    expectedVersion: 1, schemaVersion: 1, type: 'SetReconciliationTakeover',
    payload: { assignmentId: state.takeoverAssignmentId, operation: 'revoke' } };
  state.session = await login(state, state.chair);
  const result = await post(state, command, state.session);
  assert.equal(result.statusCode, 200, `The Chairperson must be able to revoke the exact takeover assignment: ${JSON.stringify(result.body)}`);
});

Then('the former assignee cannot read the item', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.reconciliationId);
  state.session = await login(state, state.secretary);
  const response = await state.app.inject({ method: 'GET', url: `/reconciliation/${state.reconciliationId}`, headers: { cookie: state.session.cookie } });
  assert.equal(response.statusCode, 404, 'Revoked takeover access must fail with the non-disclosing not-found response.');
});

Given('the Programme Manager delegates TA scope for cooperative {string} through the union to the assigned Union TA', async function (this: SymphonyWorld, cooperative: string) {
  const state = requireLive(this);
  const organizationId = cooperative === 'Org A' ? state.orgA : cooperative === 'Org C' ? state.orgC : undefined;
  assert.ok(organizationId && state.programmeManager && state.unionTa && state.unionOrganizationId);
  state.session = await login(state, state.programmeManager);
  state.delegationId = randomUUID();
  const command = taScopeRequest(state, organizationId, state.delegationId, 'grant');
  const response = await post(state, command, state.session);
  assert.equal(response.statusCode, 200, `Persisted direct-cooperative TA grant must pass via POST /commands: ${JSON.stringify(response.body)}`);
  assert.equal((response.body.data as Record<string, unknown>)?.operation, 'granted');
  state.delegationCommandIds = [command.commandId];
});

When('the assigned Union TA opens the capability-gap workflow for cooperative {string}', async function (this: SymphonyWorld, _cooperative: string) {
  const state = requireLive(this); assert.ok(state.unionTa);
  state.session = await login(state, state.unionTa);
  state.latestWorkspaceResponse = await getWorkspaceContext(state, state.session);
});

When('the Union TA opens the capability-gap workflow before revocation', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.unionTa);
  state.session = await login(state, state.unionTa);
  state.latestWorkspaceResponse = await getWorkspaceContext(state, state.session);
});

Then('the trusted context includes {string} in the assigned cooperative scope', function (this: SymphonyWorld, cooperative: string) {
  const state = requireLive(this); const response = state.latestWorkspaceResponse;
  assert.equal(response?.statusCode, 200);
  const organizationId = cooperative === 'Org A' ? state.orgA : state.orgC;
  const contexts = presentWorkspaceContexts(response?.body.data as Parameters<typeof presentWorkspaceContexts>[0]);
  const unionTaContext = contexts.find((context) => context.persona === 'union_ta');
  assert.ok(unionTaContext && isOrganizationInContext(unionTaContext, organizationId),
    `Trusted persisted context did not include assigned cooperative ${cooperative}.`);
  assert.ok(unionTaContext.navigation.some((item) => item.path === 'capability-gaps'),
    'Assigned Union TA context did not expose the capability-gap workflow route.');
});

Then('the complete workspace response excludes the member PII canaries', function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.piiCanaries && state.latestWorkspaceResponse);
  const serialized = JSON.stringify(state.latestWorkspaceResponse.body);
  assert.ok(!serialized.includes(state.piiCanaries.name), 'Full trusted API response exposed the member-name canary.');
  assert.ok(!serialized.includes(state.piiCanaries.nrc), 'Full trusted API response exposed the member identifier canary.');
});

When('the assigned Union TA checks capability-gap scope for unassigned cooperative {string}', async function (this: SymphonyWorld, cooperative: string) {
  const state = requireLive(this); assert.equal(cooperative, 'Org C'); assert.ok(state.unionTa);
  state.session = await login(state, state.unionTa);
  state.latestWorkspaceResponse = await getWorkspaceContext(state, state.session);
});

Then('{string} is absent from the assigned cooperative scope', function (this: SymphonyWorld, cooperative: string) {
  const state = requireLive(this); const organizationId = cooperative === 'Org C' ? state.orgC : state.orgA;
  const contexts = presentWorkspaceContexts(state.latestWorkspaceResponse?.body.data as Parameters<typeof presentWorkspaceContexts>[0]);
  const unionTaContext = contexts.find((context) => context.persona === 'union_ta');
  assert.ok(!unionTaContext || !isOrganizationInContext(unionTaContext, organizationId),
    `Unassigned cooperative ${cooperative} appeared in the Union TA trusted context.`);
});

When('the Programme Manager revokes the delegation for cooperative {string}', async function (this: SymphonyWorld, cooperative: string) {
  const state = requireLive(this); assert.equal(cooperative, 'Org A');
  assert.ok(state.programmeManager && state.delegationId);
  state.session = await login(state, state.programmeManager);
  const command = taScopeRequest(state, state.orgA, state.delegationId, 'revoke');
  const response = await post(state, command, state.session);
  assert.equal(response.statusCode, 200, `Persisted direct-cooperative TA revoke must pass via POST /commands: ${JSON.stringify(response.body)}`);
  state.delegationCommandIds?.push(command.commandId);
});

Then('the Union TA loses access to cooperative {string}', async function (this: SymphonyWorld, cooperative: string) {
  await assertUnionTaCannotAccess(this, cooperative);
});

Then('the delegation grant and revoke audit actions remain immutable', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.delegationId);
  const events = await state.admin.query<{ event_type: string; payload: Record<string, unknown>; sequence: string }>(
    `SELECT event_type,payload,sequence::text FROM symphony.domain_events
      WHERE tenant_id=$1 AND aggregate_id=$2 ORDER BY sequence`, [state.tenantA, state.delegationId]);
  assert.deepEqual(events.rows.map((row) => row.event_type), ['TaScopeDelegated', 'TaScopeRevoked']);
  assert.equal((events.rows[0]!.payload.cooperativeOrganizationId), state.orgA);
  assert.equal(state.delegationCommandIds?.length, 2);
  const receipts = await state.admin.query(
    `SELECT command_id::text,command_type,actor_user_id::text,result_classification,safe_result
       FROM symphony.command_receipts WHERE tenant_id=$1 AND command_id=ANY($2::uuid[]) ORDER BY command_id`,
    [state.tenantA, state.delegationCommandIds],
  );
  assert.equal(receipts.rowCount, 2);
  assert.ok(receipts.rows.every((row) => row.command_type === 'DelegateTaScope'));
  state.grantAuditSnapshot = { events: events.rows, receipts: receipts.rows };
});

When('the Programme Manager grants and revokes a new delegation before the Union TA opens its context', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.programmeManager && state.unionTa && state.unionOrganizationId);
  const priorDelegationId = state.delegationId;
  assert.ok(priorDelegationId);
  const existing = await state.admin.query<{ count: string }>(
    `SELECT count(*)::text AS count FROM symphony.ta_scope_delegations WHERE id=$1`, [priorDelegationId]);
  assert.equal(existing.rows[0]?.count, '1');
  const secondId = randomUUID();
  state.session = await login(state, state.programmeManager);
  const grantCommand = taScopeRequest(state, state.orgA, secondId, 'grant');
  const grant = await post(state, grantCommand, state.session);
  assert.equal(grant.statusCode, 200, `Second persisted cooperative grant failed: ${JSON.stringify(grant.body)}`);
  const revokeCommand = taScopeRequest(state, state.orgA, secondId, 'revoke');
  const revoke = await post(state, revokeCommand, state.session);
  assert.equal(revoke.statusCode, 200, `Second persisted cooperative revoke failed: ${JSON.stringify(revoke.body)}`);
  assert.ok(state.grantAuditSnapshot);
  const originalHistory = await state.admin.query(
    `SELECT event_type,payload,sequence::text FROM symphony.domain_events
      WHERE tenant_id=$1 AND aggregate_id=$2 ORDER BY sequence`, [state.tenantA, priorDelegationId]);
  assert.deepEqual(originalHistory.rows, state.grantAuditSnapshot.events, 'Historical grant/revoke events changed after later authority mutations.');
  const originalReceipts = await state.admin.query(
    `SELECT command_id::text,command_type,actor_user_id::text,result_classification,safe_result
       FROM symphony.command_receipts WHERE tenant_id=$1 AND command_id=ANY($2::uuid[]) ORDER BY command_id`,
    [state.tenantA, state.delegationCommandIds],
  );
  assert.deepEqual(originalReceipts.rows, state.grantAuditSnapshot.receipts, 'Historical grant/revoke command receipts changed after later authority mutations.');
  state.delegationCommandIds?.push(grantCommand.commandId, revokeCommand.commandId);
  state.delegationId = secondId;
});

Then('the Union TA still has no access to cooperative {string}', async function (this: SymphonyWorld, cooperative: string) {
  await assertUnionTaCannotAccess(this, cooperative);
});

Given('a registered GrantCapacity command has been applied', async function (this: SymphonyWorld) {
  const state = requireLive(this); if (!state.session) state.session = await login(state, state.chair);
  state.request = grantRequest(state, state.orgA);
  state.request.payload.targetUserId = state.targetUserA;
  const before = await eventCount(state, state.request.payload.capacityGrantId); state.eventCountBefore = before;
  state.lastResponse = await post(state, state.request, state.session);
  if (state.lastResponse.statusCode !== 200) {
    const diagnostics = await chairAuthorityFacts(state);
    throw new Error(`Initial registered command must succeed through HTTP: ${JSON.stringify(state.lastResponse.body)}; persisted chair authority facts=${JSON.stringify(diagnostics)}`);
  }
  this.lastCommandId = state.request.commandId;
});

When('the same registered command is submitted again', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.request && state.session);
  state.lastResponse = await post(state, state.request, state.session);
});

Then('the HTTP result is a replay of the original command result', function (this: SymphonyWorld) {
  const state = requireLive(this); assert.equal(state.lastResponse?.statusCode, 200);
  assert.equal(state.lastResponse?.body.replayed, true); assert.deepEqual(state.lastResponse?.body.data, { operation: 'granted', sourceId: state.request?.payload.capacityGrantId });
});

Then('no additional event is written for the replay', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.request); assert.equal(await eventCount(state, state.request.payload.capacityGrantId), state.eventCountBefore! + 1);
});

When('a registered command reuses the id with a different payload', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.request && state.session);
  state.lastResponse = await post(state, { ...state.request, payload: { ...state.request.payload, sourceRef: 'changed-provenance' } }, state.session);
});

Then('the HTTP command result is {string}', function (this: SymphonyWorld, expected: string) {
  const state = requireLive(this); assert.equal(state.lastResponse?.body.code, expected);
  assert.equal(state.lastResponse?.statusCode, expected === 'NOT_AUTHORIZED' ? 403 : expected === 'INVALID_COMMAND' ? 400 : 409);
});

When('the Secretary in {string} submits GrantCapacity for {string}', async function (this: SymphonyWorld, _actorOrg: string, targetOrg: string) {
  const state = requireLive(this); const actor = state.secretary; state.session = await login(state, actor);
  const targetId = targetOrg === 'Org B' ? state.orgB : state.orgA;
  state.orgBSnapshot = await orgBSnapshot(state);
  const targetUser = targetOrg === 'Org B' ? state.targetUserB : state.targetUserA;
  const base = grantRequest(state, targetId);
  const request = { ...base, commandId: randomUUID(), organizationId: targetId, payload: { ...base.payload, targetUserId: targetUser } };
  state.auditCommandId = request.commandId; state.lastResponse = await post(state, request, state.session);
});

When('they submit the registered {string} command', async function (this: SymphonyWorld, commandType: string) {
  assert.equal(commandType, 'GrantCapacity'); const state = requireLive(this);
  const role = (this as unknown as { _wp16ReadonlyRole?: string })._wp16ReadonlyRole ?? 'pfi_analyst';
  const actor = await createReadOnlyActor(state, role); state.session = await login(state, actor);
  const request = grantRequest(state, state.orgA); request.payload.targetUserId = state.targetUserA; state.auditCommandId = request.commandId;
  state.lastResponse = await post(state, request, state.session);
});

When('a client submits a registered command with injected {string}: {string}', async function (this: SymphonyWorld, field: string, value: string) {
  const state = requireLive(this); state.session = await login(state, state.chair);
  const request = grantRequest(state, state.orgA); request.payload.targetUserId = state.targetUserA;
  const accepted = await post(state, request, state.session);
  assert.equal(accepted.statusCode, 200, 'The source-backed capacity state must be created by an accepted command before testing the injected status.');
  state.request = request;
  const body = { ...request, payload: { ...request.payload, [field]: value } };
  state.eventCountBefore = await eventCount(state, request.payload.capacityGrantId);
  state.lastResponse = await post(state, body, state.session);
});

Then('the client-supplied status is rejected by the command schema', function (this: SymphonyWorld) {
  const state = requireLive(this); assert.equal(state.lastResponse?.statusCode, 400); assert.equal(state.lastResponse?.body.code, 'INVALID_COMMAND');
});

Then('the persisted capacity remains linked to its committed domain event', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.request);
  const rows = await state.admin.query<{ source_event_id: string | null; event_id: string | null; receipts: number; outbox: number }>(
    `SELECT g.source_event_id::text source_event_id,e.id::text event_id,
            (SELECT count(*)::int FROM symphony.command_receipts r WHERE r.tenant_id=$2 AND r.command_id=$3) receipts,
            (SELECT count(*)::int FROM symphony.event_outbox o JOIN symphony.domain_events oe ON oe.id=o.event_id WHERE oe.aggregate_id=$4) outbox
       FROM symphony.capacity_grants g LEFT JOIN symphony.domain_events e ON e.id=g.source_event_id
      WHERE g.id=$1 AND g.organization_id=$5`, [state.request.payload.capacityGrantId, state.tenantA, state.request.commandId, state.request.payload.capacityGrantId, state.orgA]);
  assert.equal(rows.rowCount, 1); assert.equal(rows.rows[0]!.source_event_id, rows.rows[0]!.event_id);
  assert.equal(rows.rows[0]!.receipts, 1); assert.equal(rows.rows[0]!.outbox, 1);
  assert.equal(await eventCount(state, state.request.payload.capacityGrantId), state.eventCountBefore);
});

Then('the rejected request writes no capacity, event, receipt or outbox state', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.equal(state.lastResponse?.body.code, 'INVALID_COMMAND');
  assert.ok(state.request);
  const rows = await state.admin.query<{ source_event_id: string | null; event_id: string | null; receipts: number; outbox: number }>(
    `SELECT g.source_event_id::text source_event_id,e.id::text event_id,
            (SELECT count(*)::int FROM symphony.command_receipts r WHERE r.tenant_id=$2 AND r.command_id=$3) receipts,
            (SELECT count(*)::int FROM symphony.event_outbox o JOIN symphony.domain_events oe ON oe.id=o.event_id WHERE oe.aggregate_id=$4) outbox
       FROM symphony.capacity_grants g LEFT JOIN symphony.domain_events e ON e.id=g.source_event_id
      WHERE g.id=$1 AND g.tenant_id=$2`, [state.request.payload.capacityGrantId, state.tenantA, state.request.commandId, state.request.payload.capacityGrantId]);
  assert.equal(rows.rowCount, 1); assert.equal(rows.rows[0]!.source_event_id, rows.rows[0]!.event_id);
  assert.equal(rows.rows[0]!.receipts, 1); assert.equal(rows.rows[0]!.outbox, 1);
  assert.equal(await eventCount(state, state.request.payload.capacityGrantId), state.eventCountBefore);
});

When('a Secretary sends GrantCapacity with a forged platform-admin role header', async function (this: SymphonyWorld) {
  const state = requireLive(this); state.session = await login(state, state.secretary);
  const request = grantRequest(state, state.orgA); request.payload.targetUserId = state.targetUserA; state.auditCommandId = request.commandId;
  state.lastResponse = await post(state, request, state.session, { 'x-role': 'platform_admin' });
});

Then('the same authenticated Secretary is denied without the forged header', async function (this: SymphonyWorld) {
  const state = requireLive(this); assert.ok(state.session);
  const request = grantRequest(state, state.orgA); request.payload.targetUserId = state.targetUserA; request.commandId = randomUUID(); state.auditCommandId = request.commandId;
  const plain = await post(state, request, state.session);
  assert.equal(plain.statusCode, state.lastResponse?.statusCode); assert.deepEqual(plain.body, state.lastResponse?.body);
});

Then('no business command state was written', async function (this: SymphonyWorld) {
  const state = requireLive(this);
  const rows = await state.admin.query<{ grants: number; events: number; receipts: number }>(
    `SELECT (SELECT count(*)::int FROM symphony.capacity_grants WHERE organization_id=$1) grants,
            (SELECT count(*)::int FROM symphony.domain_events WHERE tenant_id=$2) events,
            (SELECT count(*)::int FROM symphony.command_receipts WHERE tenant_id=$2) receipts`, [state.orgA, state.tenantA]);
  assert.deepEqual(rows.rows[0], { grants: 0, events: 0, receipts: 0 });
});

export function liveState(world: SymphonyWorld): LiveState | undefined { return stateOf(world); }

export async function orgBSnapshot(state: LiveState): Promise<{ evidence: string; capacities: string; events: string }> {
  const counts = await state.admin.query<{ evidence: string; capacities: string; events: string }>(
    `SELECT (SELECT count(*)::text FROM symphony.evidence_items WHERE organization_id=$1) evidence,
            (SELECT count(*)::text FROM symphony.capacity_grants WHERE organization_id=$1) capacities,
            (SELECT count(*)::text FROM symphony.domain_events WHERE tenant_id=$2) events`, [state.orgB, state.tenantB]);
  return counts.rows[0]!;
}

async function chairAuthorityFacts(state: LiveState): Promise<unknown> {
  const client = await state.appPool.connect();
  try {
    await client.query('BEGIN'); await client.query("SELECT set_config('app.tenant_id',$1,true)", [state.tenantA]);
    const facts = await client.query(`SELECT u.status,
      (SELECT count(*)::int FROM symphony.user_person_links l WHERE l.tenant_id=$1 AND l.user_id=$2 AND l.unlinked_at IS NULL) links,
      (SELECT array_agg(DISTINCT p.code) FROM symphony.appointments a JOIN symphony.position_catalog p ON p.id=a.position_id
        WHERE a.organization_id=$3 AND a.person_id IN (SELECT person_id FROM symphony.user_person_links WHERE tenant_id=$1 AND user_id=$2)) positions,
      (SELECT count(*)::int FROM symphony.appointments a JOIN symphony.position_catalog p ON p.id=a.position_id
        WHERE a.organization_id=$3 AND a.person_id IN (SELECT person_id FROM symphony.user_person_links WHERE tenant_id=$1 AND user_id=$2)
          AND a.started_at <= transaction_timestamp() AND (a.ended_at IS NULL OR a.ended_at > transaction_timestamp())) appointments,
      (SELECT count(*)::int FROM symphony.organization_memberships m WHERE m.tenant_id=$1 AND m.organization_id=$3
        AND m.person_id IN (SELECT person_id FROM symphony.user_person_links WHERE tenant_id=$1 AND user_id=$2)
        AND m.status='active' AND m.joined_at <= transaction_timestamp() AND (m.ended_at IS NULL OR m.ended_at > transaction_timestamp())) memberships
      FROM symphony.users u WHERE u.tenant_id=$1 AND u.id=$2`, [state.tenantA, state.chair.userId, state.orgA]);
    let audit: unknown = null;
    if (state.request) {
      try { audit = (await state.admin.query('SELECT denial_code FROM symphony.security_attempts WHERE observed_command_id=$1', [state.request.commandId])).rows[0] ?? null; }
      catch (error) { audit = { unavailable: error instanceof Error ? error.message : String(error) }; }
    }
    await client.query('COMMIT'); return { actor: facts.rows[0] ?? null, denialAudit: audit };
  } finally { client.release(); }
}

async function insertActor(state: LiveState, actor: Actor, officeholder: boolean, positionCode = 'chairperson'): Promise<void> {
  await state.admin.query('INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$2,$3,$3,\'active\')', [actor.userId, actor.tenantId, `${actor.role}-${actor.userId}@example.invalid`]);
  const personId = randomUUID();
  await state.admin.query('INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3)', [personId, actor.tenantId, `wp16-${personId}`]);
  await state.admin.query('INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id) VALUES($1,$2,$3,\'wp16-bdd-fixture\',$2)', [actor.tenantId, actor.userId, personId]);
  await state.admin.query("INSERT INTO symphony.authority_scope_versions(scope_type,tenant_id,scope_id) VALUES('actor',NULL,$1) ON CONFLICT DO NOTHING", [actor.userId]);
  await state.admin.query('INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref) VALUES($1,$2,$3,\'active\',clock_timestamp()-interval \'1 day\',\'wp16-bdd-fixture\')', [actor.tenantId, actor.organizationId, personId]);
  if (officeholder) await state.admin.query(
    `INSERT INTO symphony.appointments(organization_id,person_id,position_id,started_at,source_ref)
     SELECT $1,$2,id,clock_timestamp()-interval '1 hour','wp16-bdd-fixture' FROM symphony.position_catalog WHERE code=$3`,
    [actor.organizationId, personId, positionCode],
  );
  if (actor.role !== 'chairperson' && actor.role !== 'vice_chairperson' && actor.role !== 'secretary') {
    const role = await state.admin.query<{ id: string }>('INSERT INTO symphony.platform_roles(code,name) VALUES($1,$1) ON CONFLICT(code) DO UPDATE SET name=EXCLUDED.name RETURNING id', [actor.role]);
    await state.admin.query('INSERT INTO symphony.user_role_assignments(user_id,platform_role_id,tenant_id) VALUES($1,$2,$3)', [actor.userId, role.rows[0]!.id, actor.tenantId]);
  }
  const lifecycle = new CredentialLifecycleService({ now: () => new Date().toISOString() });
  const hash = await lifecycle.hashPermanentPassword(actor.password);
  const client = await state.appPool.connect();
  try { await client.query('BEGIN'); await client.query("SELECT set_config('app.tenant_id',$1,true)", [actor.tenantId]); await client.query('INSERT INTO symphony.password_credentials(tenant_id,user_id,secret_hash) VALUES($1,$2,$3)', [actor.tenantId, actor.userId, hash]); await client.query('COMMIT'); }
  catch (error) { await client.query('ROLLBACK').catch(() => undefined); throw error; } finally { client.release(); }
}

export async function createReadOnlyActor(state: LiveState, role: string): Promise<Actor> {
  const actor = makeActor(randomUUID(), state.tenantA, state.orgA, role); await insertActor(state, actor, false);
  if (role === 'union_ta') {
    const unionId = randomUUID(); await state.admin.query("INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,'WP1.6 Union','active','union')", [unionId, state.tenantA]);
    await state.admin.query("INSERT INTO symphony.institutional_role_assignments(tenant_id,user_id,institution_organization_id,role_code,granted_at,source_ref) VALUES($1,$2,$3,'union_ta',clock_timestamp(),'wp16-bdd-fixture')", [state.tenantA, actor.userId, unionId]);
  }
  return actor;
}

async function login(state: LiveState, actor: Actor): Promise<{ cookie: string; csrf: string; actor: Actor }> {
  const csrfResponse = await state.app.inject({ method: 'GET', url: '/auth/csrf' });
  const token = csrfResponse.json<{ csrfToken: string }>().csrfToken; const cookie = getCookie(csrfResponse.headers['set-cookie']);
  const response = await state.app.inject({ method: 'POST', url: '/auth/login', headers: { cookie, origin: 'http://localhost:5174', 'x-csrf-token': token }, payload: { userId: actor.userId, credential: actor.password, deviceId: 'wp16-cucumber' } });
  assert.equal(response.statusCode, 200, `Test actor login failed for ${actor.role}.`);
  const sessionCookie = getCookie(response.headers['set-cookie']);
  const session = await state.app.inject({ method: 'GET', url: '/auth/session', headers: { cookie: sessionCookie } });
  assert.equal(session.statusCode, 200);
  return { cookie: sessionCookie, csrf: session.json<{ csrfToken: string }>().csrfToken, actor };
}

function grantRequest(state: LiveState, organizationId: string): GrantRequest {
  return { commandId: randomUUID(), organizationId, occurredAt: new Date().toISOString(), expectedVersion: null, schemaVersion: 1, type: 'GrantCapacity', payload: { capacityGrantId: randomUUID(), targetUserId: randomUUID(), capacityType: 'field_agent', activeFrom: new Date(Date.now() - 60_000).toISOString(), activeTo: new Date(Date.now() + 3_600_000).toISOString(), sourceRef: 'wp16-cucumber' } };
}
function taScopeRequest(state: LiveState, organizationId: string, delegationId: string, operation: 'grant' | 'revoke') {
  const envelope = {
    commandId: randomUUID(), organizationId, occurredAt: new Date().toISOString(),
    expectedVersion: operation === 'grant' ? 0 : 1, schemaVersion: 1, type: 'DelegateTaScope',
  } as const;
  return operation === 'grant'
    ? { ...envelope, payload: {
      delegationId, operation, delegateeUserId: state.unionTa!.userId,
      unionOrganizationId: state.unionOrganizationId!, agreementRef: `WP2.5-${randomUUID()}`,
      activeFrom: new Date(Date.now() - 60_000).toISOString(), activeTo: new Date(Date.now() + 3_600_000).toISOString(),
    } }
    : { ...envelope, payload: { delegationId, operation } };
}
async function getWorkspaceContext(state: LiveState, session: { cookie: string }): Promise<{ statusCode: number; body: Record<string, any> }> {
  const response = await state.app.inject({ method: 'GET', url: '/workspace/context', headers: { cookie: session.cookie } });
  let body: Record<string, any>;
  try { body = response.json<Record<string, any>>(); } catch { body = {}; }
  return { statusCode: response.statusCode, body };
}
async function assertUnionTaCannotAccess(world: SymphonyWorld, cooperative: string): Promise<void> {
  const state = requireLive(world); assert.equal(cooperative, 'Org A'); assert.ok(state.unionTa);
  state.session = await login(state, state.unionTa);
  state.latestWorkspaceResponse = await getWorkspaceContext(state, state.session);
  assert.equal(state.latestWorkspaceResponse.statusCode, 200);
  const facts = (state.latestWorkspaceResponse.body.data as { facts?: Array<{ authority: string; scopeOrganizationIds: string[] }> }).facts ?? [];
  assert.ok(!facts.some((fact) => fact.authority === 'union_ta' && fact.scopeOrganizationIds.includes(state.orgA)),
    'Revoked cooperative remained in the trusted Union TA context.');
}
async function seedMemberPiiCanaries(state: LiveState): Promise<{ name: string; nrc: string }> {
  const personId = randomUUID();
  const canaries = { name: `WP25_MEMBER_NAME_CANARY_${randomUUID()}`, nrc: `TS${randomUUID().replaceAll('-', '').slice(0, 8).toUpperCase()}/71/2` };
  await state.admin.query(
    `INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3)`,
    [personId, state.tenantA, `wp25-${personId}`],
  );
  await state.admin.query(
    `INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref)
     VALUES($1,$2,$3,'active',clock_timestamp()-interval '1 day','wp2.5-privacy-fixture')`,
    [state.tenantA, state.orgA, personId],
  );
  const provider = new LocalDevKeyProvider({ rootKeyHex: 'a'.repeat(64), pepper: Buffer.from('wp2.5-test-only-pepper') });
  const nameKey = `wp2.5:${personId}:name`;
  const nrcKey = `wp2.5:${personId}:nrc`;
  const nameCiphertext = await provider.encrypt(Buffer.from(canaries.name), nameKey);
  const nrcCiphertext = await provider.encrypt(Buffer.from(canaries.nrc), nrcKey);
  const blindIndex = await provider.hmac(Buffer.from(canaries.nrc.toLowerCase()), Buffer.from('wp2.5-test-only-pepper'));
  await state.admin.query(
    `INSERT INTO symphony.person_pii_vault(person_id,field_name,encrypted_value,key_ref) VALUES($1,'full_name',$2,$3)`,
    [personId, nameCiphertext, nameKey],
  );
  await state.admin.query(
    `INSERT INTO symphony.person_identifiers(person_id,identifier_type,identifier_encrypted,blind_index,is_primary)
     VALUES($1,'nrc',$2,$3,true)`, [personId, nrcCiphertext, blindIndex],
  );
  return canaries;
}
async function post(state: LiveState, body: unknown, session: { cookie: string; csrf: string }, extra: Record<string, string> = {}) {
  const response: any = await state.app.inject({ method: 'POST', url: '/commands', headers: { cookie: session.cookie, origin: 'http://localhost:5174', 'x-csrf-token': session.csrf, ...extra }, payload: body as never });
  let json: Record<string, unknown>; try { json = response.json<Record<string, unknown>>(); } catch { json = {}; }
  return { statusCode: response.statusCode, body: json };
}
async function eventCount(state: LiveState, aggregateId: string): Promise<number> { const row = await state.admin.query<{ count: string }>('SELECT count(*)::text count FROM symphony.domain_events WHERE aggregate_id=$1', [aggregateId]); return Number(row.rows[0]!.count); }
function getCookie(header: string | string[] | undefined): string { const value = typeof header === 'string' ? header : Array.isArray(header) ? header[0] : undefined; assert.ok(value); return value.split(';', 1)[0]!; }
function makeActor(userId: string, tenantId: string, organizationId: string, role: string): Actor { return { userId, tenantId, organizationId, role, password: `wp16 ${role} ${randomUUID()} credential` }; }
function requireLive(world: SymphonyWorld): LiveState { const state = stateOf(world); assert.ok(state, 'Live PostgreSQL/API fixture was not initialized.'); return state; }
function runMigration(databaseUrl: string): Promise<{ status: number | null; stdout: string; stderr: string }> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(process.execPath, ['--import', 'tsx', 'packages/db/src/migrate.ts'], { cwd: resolve(process.cwd()), env: { ...process.env, DATABASE_URL: databaseUrl, DATABASE_SCHEMA: 'symphony' }, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = ''; let stderr = ''; child.stdout.setEncoding('utf8').on('data', (chunk: string) => { stdout += chunk; }); child.stderr.setEncoding('utf8').on('data', (chunk: string) => { stderr += chunk; }); child.once('error', reject); child.once('close', (status) => resolvePromise({ status, stdout, stderr }));
  });
}
async function runMigrationWithTemporaryWriterMembership(admin: pg.Pool, migrationRole: string, databaseUrl: string): Promise<{ status: number | null; stdout: string; stderr: string }> {
  const membership = await admin.query<{ can_set_writer: boolean }>(
    "SELECT pg_catalog.pg_has_role($1::name, 'symphony_outbox_writer', 'SET') AS can_set_writer",
    [migrationRole],
  );
  if (membership.rows[0]?.can_set_writer) return runMigration(databaseUrl);
  await admin.query(`GRANT symphony_outbox_writer TO \"${migrationRole}\"`);
  try {
    return await runMigration(databaseUrl);
  } finally {
    await admin.query(`REVOKE symphony_outbox_writer FROM \"${migrationRole}\"`);
  }
}
