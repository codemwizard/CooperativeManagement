import { afterEach, describe, expect, it, vi } from 'vitest';
import { Writable } from 'node:stream';
import type { AuthenticatedSessionContext } from '../authentication-composition.js';
import { loadApiRuntimeConfig } from '../runtime-config.js';
import { createDemoResetRoutes } from '../routes/demo-reset.js';
import { buildApiServer } from '../server.js';

const actorId = '10f0e859-72b2-4d63-9371-9a35096ce862';
const tenantId = '20f0e859-72b2-4d63-9371-9a35096ce862';
const otherTenantId = '30f0e859-72b2-4d63-9371-9a35096ce862';
const targetMarker = 'synthetic-demo-target-v1';
const runtime = loadApiRuntimeConfig({ RUNTIME_PROFILE: 'demo', APP_ENV: 'development', DATA_MODE: 'test' });
const scope = { actorId, tenantId, targetMarker, syntheticOnly: true };
const proof = { tenantId, marker: targetMarker, databaseIsDisposable: true, dataIsSynthetic: true };
const session: AuthenticatedSessionContext = {
  userId: actorId, tenantId, deviceId: 'demo-device', forcedChangeRequired: false,
  temporaryCredentialId: null, tokenHash: Buffer.alloc(32, 1),
};

async function buildHarness(input: {
  runtime?: ReturnType<typeof loadApiRuntimeConfig>;
  scope?: typeof scope;
  session?: AuthenticatedSessionContext | null;
  proof?: typeof proof | null;
} = {}) {
  const inspectTarget = vi.fn(async () => input.proof === undefined ? proof : input.proof);
  const resetDemoTenant = vi.fn(async (_tenantId: string) => undefined);
  const logLines: string[] = [];
  const logStream = new Writable({ write(chunk, _encoding, callback) { logLines.push(chunk.toString()); callback(); } });
  const app = buildApiServer({
    config: { ...(input.runtime ?? runtime), publicOrigin: 'http://demo.example' },
    logStream,
    routes: {
      verifyCsrf: async () => true,
      authorize: async (request) => { request.authSession = input.session === undefined ? session : input.session; return undefined; },
      demo: createDemoResetRoutes({
        runtime: input.runtime ?? runtime,
        scope: input.scope ?? scope,
        inspector: { inspect: inspectTarget },
        resetDemoTenant,
      }),
    },
  });
  await app.ready();
  return { app, inspectTarget, resetDemoTenant, logLines };
}

afterEach(() => vi.restoreAllMocks());

describe('WP6.2 demo reset route', () => {
  it('reports reset availability only after authenticated actor, tenant and target proof pass', async () => {
    const harness = await buildHarness();
    const response = await harness.app.inject({ method: 'GET', url: '/demo/status' });
    expect(response.statusCode, response.body).toBe(200);
    expect(response.json()).toEqual({ available: true, scope: 'control fixture only' });
    expect(harness.resetDemoTenant).not.toHaveBeenCalled();
    await harness.app.close();
  });

  it('does not inspect or expose reset availability to a different actor', async () => {
    const harness = await buildHarness({ session: { ...session, userId: otherTenantId } });
    const response = await harness.app.inject({ method: 'GET', url: '/demo/status' });
    expect(response.statusCode).toBe(403);
    expect(harness.inspectTarget).not.toHaveBeenCalled();
    expect(harness.resetDemoTenant).not.toHaveBeenCalled();
    await harness.app.close();
  });

  it('resets only the server-configured tenant after actor, tenant and target proof pass', async () => {
    const harness = await buildHarness();
    const response = await harness.app.inject({ method: 'POST', url: '/demo/reset', headers: { origin: 'http://demo.example', 'x-csrf-token': 'test-csrf' }, payload: { tenantId: otherTenantId, actorId: otherTenantId } });
    expect(response.statusCode, response.body).toBe(200);
    expect(harness.resetDemoTenant).toHaveBeenCalledOnce();
    expect(harness.resetDemoTenant).toHaveBeenCalledWith(tenantId);
    expect(harness.logLines.some((line) => line.includes('demo.fixture_reset.completed'))).toBe(true);
    expect(harness.logLines.join('')).not.toContain(actorId);
    expect(harness.logLines.join('')).not.toContain(tenantId);
    await harness.app.close();
  });

  it.each([
    ['unauthenticated actor', { session: null }],
    ['wrong actor', { session: { ...session, userId: otherTenantId } }],
    ['wrong tenant', { session: { ...session, tenantId: otherTenantId } }],
    ['unmarked target', { proof: null }],
    ['production profile', { runtime: loadApiRuntimeConfig({ RUNTIME_PROFILE: 'production', APP_ENV: 'production', DATA_MODE: 'real' }) }],
    ['incomplete demo config', { scope: { actorId, tenantId, syntheticOnly: true } as never }],
  ])('denies %s without mutating demo state or invoking purge', async (_caseName, options) => {
    const harness = await buildHarness(options as Parameters<typeof buildHarness>[0]);
    const response = await harness.app.inject({ method: 'POST', url: '/demo/reset', headers: { origin: 'http://demo.example', 'x-csrf-token': 'test-csrf' } });
    expect(response.statusCode).toBeGreaterThanOrEqual(400);
    if (_caseName === 'unauthenticated actor') expect(response.statusCode).toBe(401);
    else expect(response.statusCode).toBe(403);
    expect(harness.resetDemoTenant).not.toHaveBeenCalled();
    if (_caseName === 'wrong actor' || _caseName === 'wrong tenant') expect(harness.inspectTarget).not.toHaveBeenCalled();
    expect(harness.inspectTarget.mock.invocationCallOrder.length).toBeLessThanOrEqual(1);
    await harness.app.close();
  });
});
