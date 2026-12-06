import { randomBytes, randomUUID, createHash } from 'node:crypto';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PostgresAuthSessionRepository } from '@symphony/db';
import { createAuthComposition } from '../authentication-composition.js';
import { createPostgresDemoResetTargetInspector, createDemoResetRoutes, DEMO_CONTROL_FIXTURE } from '../routes/demo-reset.js';
import { buildApiServer } from '../server.js';
import { loadApiRuntimeConfig } from '../runtime-config.js';

const adminUrl = process.env['WP6_2_DEMO_ADMIN_DATABASE_URL'];
const appUrl = process.env['WP6_2_DEMO_APP_DATABASE_URL'];
const marker = 'synthetic-demo-target-v1';
const origin = 'http://127.0.0.1:5179';
const tenantId = '62000000-0000-4000-8000-000000000001';
const outsideTenantId = '62000000-0000-4000-8000-000000000002';
const actorId = '62000000-0000-4000-8000-000000000003';
const otherActorId = '62000000-0000-4000-8000-000000000004';
const config = loadApiRuntimeConfig({ RUNTIME_PROFILE: 'demo', APP_ENV: 'development', DATA_MODE: 'test' });
const enabled = Boolean(adminUrl && appUrl);

describe.skipIf(!enabled)('WP6.2 disposable PostgreSQL demo reset', () => {
  const admin = new pg.Pool({ connectionString: adminUrl, max: 2 });
  const application = new pg.Pool({ connectionString: appUrl, max: 2 });
  const sessions = new PostgresAuthSessionRepository(application);
  const throttleKey = Buffer.alloc(32, 0x61);
  let app: Awaited<ReturnType<typeof buildApiServer>>;
  let rawToken: string;
  let rawCsrf: string;

  async function issueSession(userId: string): Promise<{ token: string; csrf: string }> {
    const preAuthToken = randomBytes(32).toString('base64url');
    const token = randomBytes(32).toString('base64url');
    const csrf = randomBytes(32).toString('base64url');
    const hash = (value: string) => createHash('sha256').update(value).digest();
    await sessions.createPreAuthSession(hash(preAuthToken), hash(csrf));
    await sessions.createAuthenticatedSession({
      preAuthTokenHash: hash(preAuthToken), tokenHash: hash(token), csrfHash: hash(csrf),
      tenantId, userId, deviceId: `wp62-${userId}`, temporaryCredentialId: null, forcedChangeRequired: false,
    });
    return { token, csrf };
  }

  beforeAll(async () => {
    await admin.query(`INSERT INTO symphony.tenants(id,name) VALUES($1,'WP6.2 synthetic demo'),($2,'WP6.2 outside tenant')`, [tenantId, outsideTenantId]);
    await admin.query(
      `INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status)
       VALUES($1,$3,$4,$4,'active'),($2,$3,$5,$5,'active')`,
      [actorId, otherActorId, tenantId, `demo-${actorId}@example.invalid`, `demo-${otherActorId}@example.invalid`],
    );
    await admin.query(
      `INSERT INTO symphony.aggregate_states(id,tenant_id,aggregate_type,version,state)
       VALUES($1,$2,$3,7,$4::jsonb),($5,$6,$3,4,$7::jsonb)`,
      [DEMO_CONTROL_FIXTURE.aggregateId, tenantId, DEMO_CONTROL_FIXTURE.aggregateType,
        JSON.stringify({ fixture: 'phase1-demo-control-v1', persona: 'treasurer', demoDate: '2030-04-05' }),
        randomUUID(), outsideTenantId, JSON.stringify({ fixture: 'outside-tenant-preserved' })],
    );

    const auth = createAuthComposition({ pool: application, config: { ...config, publicOrigin: origin }, throttleHmacKey: throttleKey });
    const scope = { actorId, tenantId, targetMarker: marker, syntheticOnly: true };
    app = buildApiServer({
      config: { ...config, publicOrigin: origin },
      routes: {
        authentication: auth.authentication,
        verifyCsrf: auth.verifyCsrf,
        authorize: auth.authorize,
        demo: createDemoResetRoutes({
          runtime: config,
          scope,
          inspector: createPostgresDemoResetTargetInspector({ pool: application, databaseUrl: appUrl!, scope, syntheticOnly: true }),
          resetDemoTenant: (id) => import('../routes/demo-reset.js').then(({ resetPostgresDemoControlFixture }) => resetPostgresDemoControlFixture(application, id)),
        }),
      },
    });
    await app.ready();
    ({ token: rawToken, csrf: rawCsrf } = await issueSession(actorId));
  });

  afterAll(async () => {
    await app?.close();
    await admin.query('DELETE FROM symphony.auth_sessions WHERE tenant_id=ANY($1::uuid[])', [[tenantId, outsideTenantId]]).catch(() => undefined);
    await admin.query('DELETE FROM symphony.aggregate_states WHERE tenant_id=ANY($1::uuid[])', [[tenantId, outsideTenantId]]).catch(() => undefined);
    await admin.query('DELETE FROM symphony.users WHERE id=ANY($1::uuid[])', [[actorId, otherActorId]]).catch(() => undefined);
    await admin.query('DELETE FROM symphony.tenants WHERE id=ANY($1::uuid[])', [[tenantId, outsideTenantId]]).catch(() => undefined);
    await admin.end();
    await application.end();
  });

  it('uses a persisted session, resets one configured tenant fixture, and denies wrong actor and marker without changes', async () => {
    const status = await app.inject({ method: 'GET', url: '/demo/status', headers: { cookie: `symphony.sid=${rawToken}` } });
    expect(status.statusCode, status.body).toBe(200);
    expect(status.json()).toMatchObject({ available: true });
    const response = await app.inject({
      method: 'POST', url: '/demo/reset',
      headers: { origin, cookie: `symphony.sid=${rawToken}`, 'x-csrf-token': rawCsrf }, payload: { tenantId: outsideTenantId },
    });
    expect(response.statusCode, response.body).toBe(200);
    const target = await admin.query<{ version: string; state: object }>(
      'SELECT version,state FROM symphony.aggregate_states WHERE id=$1 AND tenant_id=$2', [DEMO_CONTROL_FIXTURE.aggregateId, tenantId],
    );
    expect(target.rows[0]).toEqual({ version: '8', state: DEMO_CONTROL_FIXTURE.baseline });

    const outside = await admin.query<{ version: string; state: object }>(
      'SELECT version,state FROM symphony.aggregate_states WHERE tenant_id=$1', [outsideTenantId],
    );
    expect(outside.rows[0]).toMatchObject({ version: '4', state: { fixture: 'outside-tenant-preserved' } });

    const wrongActor = await issueSession(otherActorId);
    const denied = await app.inject({
      method: 'POST', url: '/demo/reset',
      headers: { origin, cookie: `symphony.sid=${wrongActor.token}`, 'x-csrf-token': wrongActor.csrf }, payload: {},
    });
    expect(denied.statusCode).toBe(403);
    const afterDenial = await admin.query<{ version: string; state: object }>(
      'SELECT version,state FROM symphony.aggregate_states WHERE id=$1 AND tenant_id=$2', [DEMO_CONTROL_FIXTURE.aggregateId, tenantId],
    );
    expect(afterDenial.rows[0]).toEqual(target.rows[0]);

    const wrongMarkerScope = { actorId, tenantId, targetMarker: 'incorrect-marker', syntheticOnly: true };
    const markerAuth = createAuthComposition({ pool: application, config: { ...config, publicOrigin: origin }, throttleHmacKey: throttleKey });
    const markerApp = buildApiServer({
      config: { ...config, publicOrigin: origin },
      routes: {
        authentication: markerAuth.authentication,
        verifyCsrf: markerAuth.verifyCsrf,
        authorize: markerAuth.authorize,
        demo: createDemoResetRoutes({
          runtime: config,
          scope: wrongMarkerScope,
          inspector: createPostgresDemoResetTargetInspector({ pool: application, databaseUrl: appUrl!, scope: wrongMarkerScope, syntheticOnly: true }),
          resetDemoTenant: async () => { throw new Error('Wrong target must never reset.'); },
        }),
      },
    });
    await markerApp.ready();
    try {
      const markerDenied = await markerApp.inject({ method: 'GET', url: '/demo/status', headers: { cookie: `symphony.sid=${rawToken}` } });
      expect(markerDenied.statusCode).toBe(403);
    } finally { await markerApp.close(); }
    const afterMarkerDenial = await admin.query<{ version: string; state: object }>(
      'SELECT version,state FROM symphony.aggregate_states WHERE id=$1 AND tenant_id=$2', [DEMO_CONTROL_FIXTURE.aggregateId, tenantId],
    );
    expect(afterMarkerDenial.rows[0]).toEqual(target.rows[0]);
  });
});
