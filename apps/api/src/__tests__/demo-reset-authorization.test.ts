import { describe, expect, it } from 'vitest';
import { loadApiRuntimeConfig } from '../runtime-config.js';
import { authorizeDemoReset } from '../demo-reset-authorization.js';

const actorId = '10f0e859-72b2-4d63-9371-9a35096ce862';
const tenantId = '20f0e859-72b2-4d63-9371-9a35096ce862';
const targetMarker = 'synthetic-demo-target-v1';
const runtime = loadApiRuntimeConfig({
  RUNTIME_PROFILE: 'demo', APP_ENV: 'development', DATA_MODE: 'test',
});
const scope = { actorId, tenantId, targetMarker, syntheticOnly: true };
const session = { userId: actorId, tenantId };
const targetProof = {
  tenantId,
  marker: targetMarker,
  databaseIsDisposable: true,
  dataIsSynthetic: true,
};

describe('demo reset authorization', () => {
  it('allows only the configured actor and tenant against a server-proven synthetic disposable target', () => {
    expect(authorizeDemoReset({ runtime, scope, session, targetProof }))
      .toEqual({ allowed: true, tenantId });
  });

  it('denies production, wrong actor, wrong tenant, and missing target proof', () => {
    const production = loadApiRuntimeConfig({
      RUNTIME_PROFILE: 'production', APP_ENV: 'production', DATA_MODE: 'real',
    });
    expect(authorizeDemoReset({ runtime: production, scope, session, targetProof }))
      .toMatchObject({ allowed: false, reason: 'wrong_runtime_profile' });
    expect(authorizeDemoReset({ runtime, scope, session: { ...session, userId: tenantId }, targetProof }))
      .toMatchObject({ allowed: false, reason: 'wrong_actor' });
    expect(authorizeDemoReset({ runtime, scope, session: { ...session, tenantId: actorId }, targetProof }))
      .toMatchObject({ allowed: false, reason: 'wrong_tenant' });
    expect(authorizeDemoReset({ runtime, scope, session, targetProof: null }))
      .toMatchObject({ allowed: false, reason: 'target_marker_unverified' });
  });

  it('denies unconfigured scope and caller identity is never accepted as an input', () => {
    expect(authorizeDemoReset({
      runtime,
      scope: { syntheticOnly: true },
      session,
      targetProof,
    })).toMatchObject({ allowed: false, reason: 'demo_scope_unconfigured' });
  });
});
