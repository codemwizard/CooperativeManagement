import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { createServer } from 'node:net';
import { randomUUID } from 'node:crypto';
import { After, AfterAll, Before, BeforeAll, Given, Then, When, setDefaultTimeout } from '@cucumber/cucumber';
import type { FastifyInstance } from 'fastify';
import pg from 'pg';
import { buildApiServer } from '../apps/api/src/server.js';
import { loadApiRuntimeConfig } from '../apps/api/src/runtime-config.js';
import { createAuthComposition } from '../apps/api/src/authentication-composition.js';
import { createIdentifierRepositoryFromEnvironment } from '../apps/api/src/identifier-key-composition.js';
import { createIdentifierRoutes } from '../apps/api/src/routes/identifiers.js';
import { createMemberRoutes } from '../apps/api/src/routes/members.js';
import { createConsentRoutes } from '../apps/api/src/routes/consent.js';
import { PostgresConsentRepository } from '@symphony/db';
import { PostgresMemberMutationRepository } from '../apps/api/src/member-mutation-repository.js';
import type { OpenBaoIdentifierKeyProvider } from '@symphony/domain';
import { CredentialLifecycleService } from '@symphony/domain/identity/credential-lifecycle';
import type { SymphonyWorld } from '../packages/testkit/src/step-definitions/world.js';

type OpenBaoState = { readonly address: string; readonly token: string; readonly process: ChildProcess };
type IdentifierResponse = { identifierId: string; duplicateCandidates: Array<{ personId: string; identifierId: string }> };
type LiveState = {
  admin: pg.Pool;
  appPool: pg.Pool;
  app: FastifyInstance;
  provider: OpenBaoIdentifierKeyProvider;
  tenantId: string;
  organizationId: string;
  actorId: string;
  authCookie: string;
  csrfToken: string;
  personIds: string[];
  identifiers: Map<string, { personId: string; value: string; response: IdentifierResponse }>;
  startedAt: Date;
  logLines: string[];
  memberPersonId?: string;
  memberPseudonymId?: string;
  memberNrc?: string;
  memberName?: string;
  consentPersonId?: string;
  consentMemberId?: string;
  consentMemberCookie?: string;
  consentMemberCsrf?: string;
  consentRetentionStartedAt?: string;
  openBaoAddress: string;
  openBaoToken: string;
  transactionEvidenceIds: string[];
};
type W = SymphonyWorld & { _wp32?: LiveState };

const syntheticOrg = 'Nsenga Honey Growers';
const origin = 'http://localhost:5174';
let bao: OpenBaoState | undefined;
setDefaultTimeout(120_000);

BeforeAll(async () => {
  const adminUrl = process.env.PHASE1_TEST_ADMIN_DATABASE_URL;
  const appUrl = process.env.PHASE1_TEST_APP_DATABASE_URL;
  if (process.env.DATA_MODE !== 'test' || !adminUrl || !appUrl) {
    throw new Error('WP3.2 live BDD requires DATA_MODE=test and the configured Phase 1 test-admin and restricted app-role PostgreSQL URLs.');
  }
  const databaseName = decodeURIComponent(new URL(adminUrl).pathname.replace(/^\//, ''));
  if (!databaseName.endsWith('_test')) throw new Error('WP3.2 live BDD refuses a PostgreSQL database without the _test suffix.');
  const admin = new pg.Pool({ connectionString: adminUrl, max: 1 });
  try {
    const migration = await admin.query<{ present: boolean }>("SELECT count(*) FILTER (WHERE name IN ('0039_wp3_2_identifier_rotation_audit.sql','0040_wp3_1_member_api_insert.sql'))=2 AS present FROM symphony.schema_migrations");
    if (!migration.rows[0]?.present) throw new Error('WP3 privacy live BDD requires migrations 0039 and 0040 in the test database migration ledger.');
    const auditRls = await admin.query<{ enabled: boolean; forced: boolean }>("SELECT c.relrowsecurity AS enabled, c.relforcerowsecurity AS forced FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='symphony' AND c.relname='identifier_index_rotation_audit'");
    if (!auditRls.rows[0]?.enabled || !auditRls.rows[0]?.forced) throw new Error('WP3.2 live BDD requires ENABLE+FORCE RLS on the durable rotation audit.');
    const key = await admin.query<{ definition: string }>(
      "SELECT pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE conrelid='symphony.auth_attempt_events'::regclass AND contype='p'",
    );
    if (!key.rows[0]?.definition.includes('identity_hmac')) throw new Error('WP3.2 live BDD requires the dual-version HMAC audit key migration.');
  } finally { await admin.end(); }
  bao = await startOpenBao();
});

AfterAll(async () => {
  if (!bao) return;
  bao.process.kill();
  await new Promise<void>((resolve) => {
    if (bao?.process.exitCode !== null) return resolve();
    const timeout = setTimeout(resolve, 3_000);
    bao?.process.once('close', () => { clearTimeout(timeout); resolve(); });
  });
  bao = undefined;
});

Before(async function (this: W) {
  const adminUrl = process.env.PHASE1_TEST_ADMIN_DATABASE_URL!;
  const appUrl = process.env.PHASE1_TEST_APP_DATABASE_URL!;
  const admin = new pg.Pool({ connectionString: adminUrl, max: 1 });
  const appPool = new pg.Pool({ connectionString: appUrl, max: 2 });
  const tenantId = randomUUID();
  const organizationId = randomUUID();
  const actorId = randomUUID();
  const token = bao?.token;
  const address = bao?.address;
  assert.ok(token && address, 'Temporary OpenBao Transit server must be running.');
  const environment: NodeJS.ProcessEnv = {
    ...process.env,
    OPENBAO_ADDR: address,
    OPENBAO_TOKEN: token,
    OPENBAO_TRANSIT_ENCRYPTION_KEY: 'phase1-identifiers-encryption',
    OPENBAO_TRANSIT_HMAC_KEY: 'phase1-identifiers-hmac',
    OPENBAO_TRANSIT_HMAC_ACTIVE_VERSION: '1',
    OPENBAO_TRANSIT_HMAC_SUPPORTED_VERSIONS: '1',
  };
  const { repository, provider } = createIdentifierRepositoryFromEnvironment(appPool, environment);
  const logLines: string[] = [];
  const config = loadApiRuntimeConfig({ RUNTIME_PROFILE: 'test', APP_ENV: 'test', DATA_MODE: 'test', NODE_ENV: 'test', PUBLIC_ORIGIN: origin });
  const auth = createAuthComposition({ pool: appPool, config, throttleHmacKey: Buffer.alloc(32, 0x32) });
  const app = buildApiServer({
    config,
    routes: {
      authentication: auth.authentication,
      privacy: async (fastify) => {
        await fastify.register(createConsentRoutes(new PostgresConsentRepository(appPool)));
        await fastify.register(createIdentifierRoutes(repository, { dataMode: 'test' }));
        await fastify.register(createMemberRoutes(new PostgresMemberMutationRepository(appPool, provider, repository), { dataMode: 'test' }));
      },
      verifyCsrf: auth.verifyCsrf,
      authorize: auth.authorize,
      rotateSession: auth.rotateSession,
    },
    logStream: { write: (line: string) => { logLines.push(line); return true; } },
  });
  await app.ready();
  await admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)', [tenantId, `WP3.2 BDD ${tenantId}`]);
  await admin.query("SELECT set_config('app.tenant_id',$1,false)", [tenantId]);
  await admin.query("INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,$3,'active','cooperative')", [organizationId, tenantId, syntheticOrg]);
  await admin.query('INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$2,$3,$3,\'active\')', [actorId, tenantId, `secretary-${actorId}@example.invalid`]);
  await admin.query('INSERT INTO symphony.enrolment_sessions(tenant_id,enroller_user_id,organization_id) VALUES($1,$2,$3)', [tenantId, actorId, organizationId]);
  const syntheticCredential = `wp3.2 BDD credential ${randomUUID()}`;
  const passwordHash = await new CredentialLifecycleService({ now: () => new Date().toISOString() }).hashPermanentPassword(syntheticCredential);
  const credentialClient = await appPool.connect();
  try {
    await credentialClient.query('BEGIN');
    await credentialClient.query("SELECT set_config('app.tenant_id',$1,true)", [tenantId]);
    await credentialClient.query('INSERT INTO symphony.password_credentials(tenant_id,user_id,secret_hash) VALUES($1,$2,$3)', [tenantId, actorId, passwordHash]);
    await credentialClient.query('COMMIT');
  } catch (error) { await credentialClient.query('ROLLBACK').catch(() => undefined); throw error; }
  finally { credentialClient.release(); }
  const csrfResponse = await app.inject({ method: 'GET', url: '/auth/csrf' });
  assert.equal(csrfResponse.statusCode, 200);
  const preAuthCookie = cookieFrom(csrfResponse.headers['set-cookie']);
  const loginResponse = await app.inject({
    method: 'POST', url: '/auth/login',
    headers: { cookie: preAuthCookie, origin, 'x-csrf-token': csrfResponse.json<{ csrfToken: string }>().csrfToken },
    payload: { userId: actorId, credential: syntheticCredential, deviceId: 'wp3.2-live-bdd' },
  });
  assert.equal(loginResponse.statusCode, 200, 'The synthetic Secretary must obtain a persisted authenticated session.');
  const authCookie = cookieFrom(loginResponse.headers['set-cookie']);
  const sessionResponse = await app.inject({ method: 'GET', url: '/auth/session', headers: { cookie: authCookie } });
  assert.equal(sessionResponse.statusCode, 200);
  this._wp32 = {
    admin, appPool, app, provider, tenantId, organizationId, actorId, authCookie,
    csrfToken: sessionResponse.json<{ csrfToken: string }>().csrfToken,
    personIds: [], identifiers: new Map(), startedAt: new Date(), logLines,
    openBaoAddress: address, openBaoToken: token, transactionEvidenceIds: [],
  };
});

After(async function (this: W) {
  const state = this._wp32;
  if (!state) return;
  try {
    const actorBytes = Buffer.from(state.actorId.replaceAll('-', ''), 'hex');
    const tenantBytes = Buffer.from(state.tenantId.replaceAll('-', ''), 'hex');
    const identityHmac = await state.provider.hmacWithVersion(
      Buffer.concat([Buffer.from('phase1-identifier-review-actor-v1\0', 'ascii'), tenantBytes, actorBytes]),
      'openbao-hmac-v1',
    );
    await state.admin.query("DELETE FROM symphony.auth_attempt_events WHERE dimension='identifier_review' AND identity_hmac=$1", [identityHmac]);
    if (state.transactionEvidenceIds.length) {
      await state.admin.query('DELETE FROM symphony.cooperative_transaction_evidence WHERE id=ANY($1::uuid[])', [state.transactionEvidenceIds]);
    }
    if (state.personIds.length) {
      await state.admin.query('DELETE FROM symphony.organization_memberships WHERE tenant_id=$1 AND person_id=ANY($2::uuid[])', [state.tenantId, state.personIds]);
      await state.admin.query('DELETE FROM symphony.person_pii_vault WHERE person_id=ANY($1::uuid[])', [state.personIds]);
      await state.admin.query('DELETE FROM symphony.person_identifiers WHERE person_id=ANY($1::uuid[])', [state.personIds]);
      await state.admin.query('DELETE FROM symphony.consent_records WHERE person_id=ANY($1::uuid[])', [state.personIds]);
    }
    const events = await state.admin.query<{id:string}>(
      'SELECT id FROM symphony.domain_events WHERE tenant_id=$1 AND aggregate_type=\'organization_membership\'', [state.tenantId],
    );
    if (events.rows.length) {
      await state.admin.query('DELETE FROM symphony.event_outbox WHERE event_id=ANY($1::uuid[])', [events.rows.map((row) => row.id)]);
      await state.admin.query('ALTER TABLE symphony.domain_events DISABLE TRIGGER domain_events_immutability');
      await state.admin.query('DELETE FROM symphony.domain_events WHERE id=ANY($1::uuid[])', [events.rows.map((row) => row.id)]);
      await state.admin.query('ALTER TABLE symphony.domain_events ENABLE TRIGGER domain_events_immutability');
    }
    await state.admin.query('DELETE FROM symphony.enrolment_sessions WHERE tenant_id=$1', [state.tenantId]);
    await state.admin.query('DELETE FROM symphony.user_person_links WHERE tenant_id=$1', [state.tenantId]);
    await state.admin.query('DELETE FROM symphony.auth_sessions WHERE tenant_id=$1', [state.tenantId]);
    await state.admin.query('DELETE FROM symphony.password_credentials WHERE tenant_id=$1', [state.tenantId]);
    await state.admin.query('DELETE FROM symphony.users WHERE tenant_id=$1', [state.tenantId]);
    await state.admin.query('DELETE FROM symphony.organizations WHERE id=$1', [state.organizationId]);
    if (state.personIds.length) await state.admin.query('DELETE FROM symphony.persons WHERE id=ANY($1::uuid[])', [state.personIds]);
    await state.admin.query('DELETE FROM symphony.tenants WHERE id=$1', [state.tenantId]);
  } finally {
    await state.app.close();
    await Promise.all([state.appPool.end(), state.admin.end()]);
    delete this._wp32;
  }
});

Given('an active cooperative {string} with synthetic members', function (this: W, name: string) {
  assert.equal(name, syntheticOrg);
  requireState(this);
});

When('a Secretary tries to add member {string} without recorded consent for purpose {string}', async function (this: W, _name: string, purpose: string) {
  const state = requireState(this);
  assert.equal(purpose, 'cooperative_record_keeping');
  const personId = await createPerson(state);
  state.consentPersonId = personId;
  const response = await addMemberForConsent(state, personId);
  assert.equal(response.statusCode, 409);
  (this as W & { _consentResponseCode?: string })._consentResponseCode = response.json<{ code: string }>().code;
});

Then('the command is rejected with reason {string}', function (this: W, expected: string) {
  assert.equal((this as W & { _consentResponseCode?: string })._consentResponseCode, expected);
});

When('consent is recorded as {string} for that purpose', async function (this: W, _method: string) {
  const state = requireState(this);
  assert.ok(state.consentPersonId);
  const response = await state.app.inject({ method: 'POST', url: '/privacy/consents', headers: consentHeaders(state), payload: {
    action: 'record', organizationId: state.organizationId, personId: state.consentPersonId,
    purpose: 'cooperative_record_keeping', lawfulBasis: 'consent', evidenceRef: `wp32-consent-${randomUUID()}`,
  } });
  assert.equal(response.statusCode, 201, response.body);
  (this as W & { _consentMemberAdded?: boolean })._consentMemberAdded = false;
});

When('the Secretary adds the member', async function (this: W) {
  const state = requireState(this);
  assert.ok(state.consentPersonId);
  const response = await addMemberForConsent(state, state.consentPersonId);
  (this as W & { _consentMemberAdded?: boolean })._consentMemberAdded = response.statusCode === 201;
  assert.equal(response.statusCode, 201, response.body);
});

Then('the member is recorded', function (this: W) {
  assert.equal((this as W & { _consentMemberAdded?: boolean })._consentMemberAdded, true);
});

Given('member {string} with consent for {string}', async function (this: W, _name: string, purpose: string) {
  const state = requireState(this);
  assert.equal(purpose, 'cooperative_record_keeping');
  const personId = await createPerson(state);
  state.consentPersonId = personId;
  const grant = await state.app.inject({ method: 'POST', url: '/privacy/consents', headers: consentHeaders(state), payload: {
    action: 'record', organizationId: state.organizationId, personId,
    purpose, lawfulBasis: 'consent', evidenceRef: `wp32-consent-${randomUUID()}`,
  } });
  assert.equal(grant.statusCode, 201, grant.body);
  const member = await createLinkedMemberSession(state, personId);
  state.consentMemberId = member.userId;
  state.consentMemberCookie = member.cookie;
  state.consentMemberCsrf = member.csrf;
});

When('the member withdraws consent', async function (this: W) {
  const state = requireState(this);
  assert.ok(state.consentPersonId && state.consentMemberCookie && state.consentMemberCsrf);
  const response = await state.app.inject({ method: 'POST', url: '/privacy/consents', headers: {
    origin, cookie: state.consentMemberCookie, 'x-csrf-token': state.consentMemberCsrf,
  }, payload: { action: 'withdraw', personId: state.consentPersonId, purpose: 'cooperative_record_keeping' } });
  assert.equal(response.statusCode, 200, response.body);
  const body = response.json<{ state: string; retentionStartedAt: string }>();
  assert.equal(body.state, 'consent_withdrawn');
  state.consentRetentionStartedAt = body.retentionStartedAt;
  const check = await state.admin.query<{ withdrawn_at: Date | null }>('SELECT withdrawn_at FROM symphony.consent_records WHERE person_id=$1 AND purpose=$2', [state.consentPersonId, 'cooperative_record_keeping']);
  assert.ok(check.rows[0]?.withdrawn_at);
  assert.equal(check.rows[0]!.withdrawn_at!.toISOString(), body.retentionStartedAt);
});

Then('the record is flagged {string}', async function (this: W, expected: string) {
  const state = requireState(this);
  assert.equal(expected, 'consent_withdrawn');
  assert.ok(state.consentPersonId);
  const row = await state.admin.query<{ withdrawn_at: Date | null }>('SELECT withdrawn_at FROM symphony.consent_records WHERE person_id=$1 AND purpose=$2', [state.consentPersonId, 'cooperative_record_keeping']);
  assert.ok(row.rows[0]?.withdrawn_at);
});

Then('the retention policy for {string} starts', async function (this: W, policy: string) {
  const state = requireState(this);
  assert.equal(policy, 'personal_membership_data');
  assert.ok(state.consentRetentionStartedAt);
});

Then("the member's identifiers are no longer shown to officers without a lawful purpose", async function (this: W) {
  const state = requireState(this);
  assert.ok(state.consentPersonId);
  const active = await new PostgresConsentRepository(state.appPool).hasActive({ tenantId: state.tenantId, personId: state.consentPersonId, purpose: 'cooperative_record_keeping' });
  assert.equal(active, false, 'Withdrawn consent must no longer authorize identifier use.');
  const denied = await addMemberForConsent(state, state.consentPersonId);
  assert.equal(denied.statusCode, 409);
  assert.equal(denied.json<{ code: string }>().code, 'CONSENT_REQUIRED');
});

Given('a member with NRC {string} matching the synthetic pattern', async function (this: W, nrc: string) {
  assert.match(nrc, /^TS[A-Z0-9]+\/\d{2}\/\d$/);
  const state = requireState(this);
  const personId = await createConsentedPerson(state);
  const response = await addIdentifier(state, personId, 'nrc', nrc);
  state.identifiers.set('nrc', { personId, value: nrc, response });
});

Then('the stored identifier is encrypted', async function (this: W) {
  const state = requireState(this);
  const item = mustIdentifier(state, 'nrc');
  const row = await state.admin.query<{ identifier_encrypted: Buffer }>('SELECT identifier_encrypted FROM symphony.person_identifiers WHERE id=$1', [item.response.identifierId]);
  assert.equal(row.rowCount, 1);
  assert.ok(!row.rows[0]!.identifier_encrypted.toString('utf8').includes(item.value));
  assert.deepEqual(await state.provider.decrypt(row.rows[0]!.identifier_encrypted, item.response.identifierId), Buffer.from(item.value));
  const envelope = row.rows[0]!.identifier_encrypted.toString('utf8');
  const transit = envelope.slice(5);
  const separator = transit.indexOf(':', transit.indexOf(':') + 1);
  assert.ok(separator > 0);
  const payload = Buffer.from(transit.slice(separator + 1), 'base64');
  payload[payload.length - 1] ^= 1;
  const tampered = Buffer.from(envelope.slice(0, 5) + transit.slice(0, separator + 1) + payload.toString('base64'), 'utf8');
  await assert.rejects(state.provider.decrypt(tampered, item.response.identifierId));
});

Then('a blind index exists for the identifier', async function (this: W) {
  const state = requireState(this);
  const item = mustIdentifier(state, 'nrc');
  const row = await state.admin.query<{ blind_index: Buffer; blind_index_key_version: string }>('SELECT blind_index,blind_index_key_version FROM symphony.person_identifiers WHERE id=$1', [item.response.identifierId]);
  assert.equal(row.rows[0]?.blind_index.length, 32);
  assert.equal(row.rows[0]?.blind_index_key_version, 'openbao-hmac-v1');
});

When('another person is added with the same NRC', async function (this: W) {
  const state = requireState(this);
  const first = mustIdentifier(state, 'nrc');
  const personId = await createConsentedPerson(state);
  const response = await addIdentifier(state, personId, 'nrc', first.value);
  state.identifiers.set('nrc-duplicate', { personId, value: first.value, response });
});

Then('a duplicate review is opened', function (this: W) {
  const item = mustIdentifier(requireState(this), 'nrc-duplicate');
  assert.deepEqual(item.response.duplicateCandidates, [{ personId: mustIdentifier(requireState(this), 'nrc').personId, identifierId: mustIdentifier(requireState(this), 'nrc').response.identifierId }]);
});

Then('the two records are not merged automatically', async function (this: W) {
  const state = requireState(this);
  const people = await state.admin.query('SELECT id FROM symphony.persons WHERE id=ANY($1::uuid[])', [state.personIds]);
  const identifiers = await state.admin.query('SELECT id FROM symphony.person_identifiers WHERE person_id=ANY($1::uuid[])', [state.personIds]);
  assert.equal(people.rowCount, 2);
  assert.equal(identifiers.rowCount, 2);
  assert.notEqual(state.identifiers.get('nrc')?.personId, state.identifiers.get('nrc-duplicate')?.personId);
});

When('a Secretary adds an adult member without an NRC with identifier type {string}', async function (this: W, type: string) {
  assert.equal(type, 'community_attested');
  const state = requireState(this);
  const personId = await createConsentedPerson(state);
  const value = `community-attested-${randomUUID()}`;
  const response = await addIdentifier(state, personId, type, value);
  state.identifiers.set('community', { personId, value, response });
});

Then('the member is recorded with identifier type {string}', async function (this: W, type: string) {
  const state = requireState(this);
  const item = mustIdentifier(state, 'community');
  const row = await state.admin.query<{ identifier_type: string }>('SELECT identifier_type FROM symphony.person_identifiers WHERE id=$1', [item.response.identifierId]);
  assert.equal(row.rows[0]?.identifier_type, type);
});

Then('duplicate review uses the blind indexes that exist for that person', async function (this: W) {
  const state = requireState(this);
  const first = mustIdentifier(state, 'community');
  const stored = await state.admin.query<{ blind_index: Buffer }>('SELECT blind_index FROM symphony.person_identifiers WHERE id=$1', [first.response.identifierId]);
  assert.equal(stored.rows[0]?.blind_index.length, 32);
  const secondPersonId = await createConsentedPerson(state);
  const second = await addIdentifier(state, secondPersonId, 'community_attested', first.value);
  assert.deepEqual(second.duplicateCandidates, [{ personId: first.personId, identifierId: first.response.identifierId }]);
});

function requireState(world: W): LiveState {
  assert.ok(world._wp32, 'Live OpenBao/PostgreSQL fixture was not initialized.');
  return world._wp32;
}

When('members are added, edited and verified', async function (this: W) {
  const state = requireState(this);
  const personId = await createConsentedPerson(state);
  const pseudonymResult = await state.admin.query<{pseudonym_id:string}>('SELECT pseudonym_id FROM symphony.persons WHERE id=$1 AND tenant_id=$2', [personId,state.tenantId]);
  const pseudonymId = pseudonymResult.rows[0]?.pseudonym_id;
  assert.ok(pseudonymId, 'Expected the member tenant pseudonym.');
  const identifier = `TS${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}/01/1`;
  const name = `WP31-NAME-CANARY-${randomUUID()}`;
  const headers = { origin, 'content-type': 'application/json', cookie: state.authCookie, 'x-csrf-token': state.csrfToken };
  const added = await state.app.inject({
    method: 'POST', url: '/privacy/members', headers,
    payload: { organizationId: state.organizationId, personId, name, identifierType: 'nrc', identifier },
  });
  assert.equal(added.statusCode, 201, `Member API add rejected: ${added.statusCode} ${added.body}`);
  assert.ok(!added.body.includes(identifier) && !added.body.includes(name), 'Add response must not echo member PII.');
  const duplicate = await state.app.inject({ method: 'POST', url: '/privacy/members', headers,
    payload: { organizationId: state.organizationId, personId, name, identifierType: 'nrc', identifier },
  });
  assert.equal(duplicate.statusCode, 409, 'A repeated add must not create another pending membership.');
  assert.ok(!duplicate.body.includes(identifier) && !duplicate.body.includes(name));
  const editedName = `WP31-EDIT-CANARY-${randomUUID()}`;
  const edited = await state.app.inject({
    method: 'PATCH', url: `/privacy/members/${personId}`, headers,
    payload: { organizationId: state.organizationId, name: editedName },
  });
  assert.equal(edited.statusCode, 200, `Member API edit rejected: ${edited.statusCode} ${edited.body}`);
  assert.ok(!edited.body.includes(identifier) && !edited.body.includes(editedName), 'Edit response must not echo member PII.');
  const verify = await state.appPool.connect();
  try {
    await verify.query('BEGIN');
    await verify.query("SELECT set_config('app.tenant_id',$1,true)", [state.tenantId]);
    const persisted = await verify.query<{status:string}>('SELECT status FROM symphony.organization_memberships WHERE tenant_id=$1 AND organization_id=$2 AND person_id=$3', [state.tenantId, state.organizationId, personId]);
    assert.deepEqual(persisted.rows, [{status:'pending'}], 'BDD “verified” is the tenant-scoped read-after-write membership assertion only.');
    const pii = await verify.query<{encrypted_value:Buffer;key_ref:string}>('SELECT encrypted_value,key_ref FROM symphony.person_pii_vault WHERE person_id=$1 AND field_name=\'name\'', [personId]);
    assert.equal(pii.rowCount, 1);
    assert.ok(!pii.rows[0]!.encrypted_value.toString('utf8').includes(editedName));
    assert.equal((await state.provider.decrypt(pii.rows[0]!.encrypted_value, pii.rows[0]!.key_ref)).toString('utf8'), editedName);
    const identifierRow = await verify.query<{identifier_encrypted:Buffer;blind_index:Buffer;id:string}>('SELECT id,identifier_encrypted,blind_index FROM symphony.person_identifiers WHERE person_id=$1', [personId]);
    assert.equal(identifierRow.rowCount, 1);
    assert.equal(identifierRow.rows[0]!.blind_index.length, 32);
    assert.ok(!identifierRow.rows[0]!.identifier_encrypted.toString('utf8').includes(identifier));
    assert.ok(!identifierRow.rows[0]!.blind_index.toString('utf8').includes(identifier));
    assert.equal((await state.provider.decrypt(identifierRow.rows[0]!.identifier_encrypted, identifierRow.rows[0]!.id)).toString('utf8'), identifier);
    await verify.query('COMMIT');
  } catch (error) { await verify.query('ROLLBACK').catch(() => undefined); throw error; }
  finally { verify.release(); }
  state.memberPersonId = personId;
  state.memberPseudonymId = pseudonymId;
  state.memberNrc = identifier;
  state.memberName = `${name}|${editedName}`;
});

Given('data mode {string}', function (this: W, mode: string) {
  assert.equal(mode, 'test');
  assert.equal(process.env.DATA_MODE, 'test');
});

When('a Secretary adds a member with NRC {string}', async function (this: W, nrc: string) {
  const state = requireState(this);
  const personId = await createConsentedPerson(state);
  const pseudonym = await state.admin.query<{ pseudonym_id: string }>(
    'SELECT pseudonym_id FROM symphony.persons WHERE id=$1 AND tenant_id=$2', [personId, state.tenantId],
  );
  const name = `WP31-PRV009-NAME-${randomUUID()}`;
  const response = await state.app.inject({
    method: 'POST', url: '/privacy/members',
    headers: { origin, 'content-type': 'application/json', cookie: state.authCookie, 'x-csrf-token': state.csrfToken },
    payload: { organizationId: state.organizationId, personId, name, identifierType: 'nrc', identifier: nrc },
  });
  if (response.statusCode === 201) {
    state.memberPersonId = personId;
    state.memberPseudonymId = pseudonym.rows[0]?.pseudonym_id;
    state.memberNrc = nrc;
    state.memberName = name;
    (this as W & { _outlineResult?: { ok: boolean } })._outlineResult = { ok: true };
  } else {
    (this as W & { _outlineResult?: { ok: boolean; code?: string } })._outlineResult = {
      ok: false, code: response.json<{ code: string }>().code,
    };
  }
});

Then('the result is {string}', function (this: W, expected: string) {
  const result = (this as W & { _outlineResult?: { ok: boolean; code?: string } })._outlineResult;
  assert.ok(result, 'Expected the authenticated member API result.');
  if (expected === 'recorded') assert.equal(result.ok, true);
  else if (expected.startsWith('rejected ')) {
    assert.equal(result.ok, false);
    assert.equal(result.code, expected.slice('rejected '.length));
  } else assert.fail(`Unsupported expected WP3.1 result: ${expected}`);
});

Then('no domain event payload contains an NRC-shaped value', async function (this: W) {
  const state = requireState(this);
  const client = await state.appPool.connect();
  try {
    await client.query('BEGIN');
    await client.query("SELECT set_config('app.tenant_id',$1,true)", [state.tenantId]);
    const events = await client.query<{event_type:string; payload:Record<string,unknown>}>('SELECT event_type,payload FROM symphony.domain_events WHERE tenant_id=$1 AND aggregate_type=\'organization_membership\'', [state.tenantId]);
    assert.ok(events.rowCount && events.rowCount >= 2, 'Expected persisted MemberAdded and MemberEdited events.');
    assert.deepEqual(events.rows.map((row) => row.event_type).sort(), ['MemberAdded','MemberEdited']);
    const serialized = JSON.stringify(events.rows);
    assert.doesNotMatch(serialized, /\d{6}\/\d{2}\/\d/);
    assert.ok(!serialized.includes(state.memberNrc!), 'Persisted event payload must not contain the submitted identifier.');
    assert.ok(!serialized.includes(state.memberName!.split('|')[0]!) && !serialized.includes(state.memberName!.split('|')[1]!));
    assert.ok(events.rows.every((row) => row.payload.personId === state.memberPseudonymId));
    await client.query('COMMIT');
  } catch (error) { await client.query('ROLLBACK').catch(() => undefined); throw error; }
  finally { client.release(); }
});

Then('no application log line contains an NRC-shaped value', function (this: W) {
  const state = requireState(this);
  assert.ok(state.logLines.length > 0, 'Expected actual API application log output to be captured.');
  const logs = state.logLines.join('\n');
  assert.doesNotMatch(logs, /\d{6}\/\d{2}\/\d/);
  assert.ok(!logs.includes(state.memberNrc!), 'Application logs must not contain the submitted identifier.');
  for (const canary of state.memberName!.split('|')) assert.ok(!logs.includes(canary), 'Application logs must not contain member name canaries.');
});

Then('events reference persons by pseudonymous id only', async function (this: W) {
  const state = requireState(this);
  const client = await state.appPool.connect();
  try {
    await client.query('BEGIN');
    await client.query("SELECT set_config('app.tenant_id',$1,true)", [state.tenantId]);
    const events = await client.query<{payload:Record<string,unknown>}>('SELECT payload FROM symphony.domain_events WHERE tenant_id=$1 AND aggregate_type=\'organization_membership\'', [state.tenantId]);
    assert.ok(events.rowCount && events.rowCount >= 2);
    for (const {payload} of events.rows) assert.deepEqual(Object.keys(payload).sort(), ['personId']);
    assert.ok(events.rows.every(({payload}) => payload.personId === state.memberPseudonymId));
    assert.ok(!JSON.stringify(events.rows).includes(state.memberPersonId!), 'Events must not use internal person UUIDs.');
    await client.query('COMMIT');
  } catch (error) { await client.query('ROLLBACK').catch(() => undefined); throw error; }
  finally { client.release(); }
});

function mustIdentifier(state: LiveState, key: string) {
  const item = state.identifiers.get(key);
  assert.ok(item, `Missing identifier fixture "${key}".`);
  return item;
}

async function createConsentedPerson(state: LiveState): Promise<string> {
  const personId = await createPerson(state);
  await state.admin.query("INSERT INTO symphony.consent_records(person_id,purpose,lawful_basis,granted_at,evidence_ref) VALUES($1,'cooperative_record_keeping','consent',clock_timestamp(),'wp3.2-live-bdd-synthetic')", [personId]);
  return personId;
}

async function createPerson(state: LiveState): Promise<string> {
  const personId = randomUUID();
  await state.admin.query("SELECT set_config('app.tenant_id',$1,false)", [state.tenantId]);
  await state.admin.query('INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3)', [personId, state.tenantId, `wp32-${randomUUID()}`]);
  state.personIds.push(personId);
  return personId;
}

function consentHeaders(state: LiveState) {
  return { origin, 'content-type': 'application/json', cookie: state.authCookie, 'x-csrf-token': state.csrfToken };
}

async function addMemberForConsent(state: LiveState, personId: string) {
  return state.app.inject({
    method: 'POST', url: '/privacy/members', headers: consentHeaders(state),
    payload: {
      organizationId: state.organizationId, personId, name: `WP32-CONSENT-${randomUUID()}`,
      identifierType: 'nrc', identifier: `TS${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}/01/1`,
    },
  });
}

async function createLinkedMemberSession(state: LiveState, personId: string): Promise<{ userId: string; cookie: string; csrf: string }> {
  const userId = randomUUID();
  const credential = `WP3.2 member credential ${randomUUID()} ${randomUUID()}`;
  const email = `wp32-member-${userId}@example.invalid`;
  await state.admin.query('INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$2,$3,$3,\'active\')', [userId, state.tenantId, email]);
  await state.admin.query('INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id) VALUES($1,$2,$3,$4,$5)', [state.tenantId, userId, personId, `wp32-member-link-${userId}`, state.actorId]);
  const credentialClient = await state.appPool.connect();
  try {
    const hash = await new CredentialLifecycleService({ now: () => new Date().toISOString() }).hashPermanentPassword(credential);
    await credentialClient.query('BEGIN');
    await credentialClient.query("SELECT set_config('app.tenant_id',$1,true)", [state.tenantId]);
    await credentialClient.query('INSERT INTO symphony.password_credentials(tenant_id,user_id,secret_hash) VALUES($1,$2,$3)', [state.tenantId, userId, hash]);
    await credentialClient.query('COMMIT');
  } catch (error) { await credentialClient.query('ROLLBACK').catch(() => undefined); throw error; }
  finally { credentialClient.release(); }
  const csrf = await state.app.inject({ method: 'GET', url: '/auth/csrf' });
  assert.equal(csrf.statusCode, 200);
  const preAuthCookie = cookieFrom(csrf.headers['set-cookie']);
  const login = await state.app.inject({
    method: 'POST', url: '/auth/login', headers: { cookie: preAuthCookie, origin, 'x-csrf-token': csrf.json<{ csrfToken: string }>().csrfToken },
    payload: { userId, credential, deviceId: 'wp3.2-member-withdrawal-bdd' },
  });
  assert.equal(login.statusCode, 200, `Synthetic linked member login failed: ${login.statusCode} ${login.body}`);
  const sessionCookie = cookieFrom(login.headers['set-cookie']);
  const session = await state.app.inject({ method: 'GET', url: '/auth/session', headers: { cookie: sessionCookie } });
  assert.equal(session.statusCode, 200);
  return { userId, cookie: sessionCookie, csrf: session.json<{ csrfToken: string }>().csrfToken };
}

async function addIdentifier(state: LiveState, personId: string, type: string, value: string): Promise<IdentifierResponse> {
  const response = await state.app.inject({
    method: 'POST',
    url: '/privacy/identifiers',
    headers: { origin, 'content-type': 'application/json', cookie: state.authCookie, 'x-csrf-token': state.csrfToken },
    payload: { organizationId: state.organizationId, personId, type, value },
  });
  assert.equal(response.statusCode, 201, `Identifier API rejected the synthetic fixture with HTTP ${response.statusCode}: ${response.body}`);
  return response.json<IdentifierResponse>();
}

function cookieFrom(header: string | string[] | undefined): string {
  const value = Array.isArray(header) ? header[0] : header;
  assert.ok(value, 'Expected the API authentication route to issue a session cookie.');
  return value.split(';', 1)[0]!;
}

async function startOpenBao(): Promise<OpenBaoState> {
  const bin = process.env.OPENBAO_BIN ?? 'C:\\OpenBao\\2.7.3\\bao.exe';
  const port = await reservePort();
  const token = `wp32-${randomUUID()}-${randomUUID()}`;
  const address = `http://127.0.0.1:${port}`;
  const child = spawn(bin, ['server', '-dev', '-dev-no-store-token', `-dev-listen-address=127.0.0.1:${port}`], {
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, BAO_ADDR: address, BAO_DEV_ROOT_TOKEN_ID: token },
  });
  let startupOutput = '';
  child.stdout?.setEncoding('utf8').on('data', (chunk: string) => { startupOutput = (startupOutput + chunk).slice(-6000); });
  child.stderr?.setEncoding('utf8').on('data', (chunk: string) => { startupOutput = (startupOutput + chunk).slice(-6000); });
  for (let attempt = 0; attempt < 100; attempt++) {
    if (child.exitCode !== null) throw new Error(`Temporary OpenBao server exited during startup (code ${child.exitCode}).`);
    try {
      const health = await fetch(`${address}/v1/sys/health`);
      if (health.status < 500) break;
    } catch { /* local server is still starting */ }
    await new Promise((resolve) => setTimeout(resolve, 100));
    if (attempt === 99) {
      child.kill();
      throw new Error(`Temporary OpenBao server did not become healthy. ${startupOutput.replaceAll(token, '[REDACTED]')}`);
    }
  }
  const state = { address, token, process: child };
  await baoPost(state, '/v1/sys/mounts/transit', { type: 'transit' });
  await baoPost(state, '/v1/transit/keys/phase1-identifiers-encryption', { type: 'aes256-gcm96' });
  await baoPost(state, '/v1/transit/keys/phase1-identifiers-hmac', { type: 'hmac', key_size: 32 });
  return state;
}

async function baoPost(state: OpenBaoState, path: string, body: Record<string, string | number>): Promise<void> {
  const response = await fetch(`${state.address}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'X-Vault-Token': state.token },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const details = (await response.text()).replaceAll(state.token, '[REDACTED]');
    throw new Error(`Temporary OpenBao setup failed at ${path} with HTTP ${response.status}: ${details}`);
  }
}

async function reservePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const port = address.port;
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}
