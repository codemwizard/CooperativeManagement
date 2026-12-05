import Fastify, { type FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createIdentifierRoutes } from '../routes/identifiers.js';
import { IdentifierPersistenceError } from '@symphony/db';

const tenantId = '10f0e859-72b2-4d63-9371-9a35096ce862';
const organizationId = '30f0e859-72b2-4d63-9371-9a35096ce862';
const personId = '20f0e859-72b2-4d63-9371-9a35096ce862';
const actorId = '40f0e859-72b2-4d63-9371-9a35096ce862';

describe('authenticated identifier registration API', () => {
  let app: FastifyInstance;
  const repository = { add: vi.fn(async () => ({ identifierId: '50f0e859-72b2-4d63-9371-9a35096ce862', candidates: [{ personId, identifierId: '60f0e859-72b2-4d63-9371-9a35096ce862' }] })) };

  beforeEach(() => { app = Fastify(); });
  afterEach(async () => {
    repository.add.mockClear();
    await app.close();
  });

  it('requires a trusted session, rejects non-synthetic NRC in test mode, and returns no identifier value', async () => {
    app.decorateRequest('authSession', null);
    app.addHook('onRequest', async (request) => {
      if (request.headers['x-test-session'] === 'valid') request.authSession = { userId: actorId, tenantId } as never;
    });
    await app.register(createIdentifierRoutes(repository as never, { dataMode: 'test' }));
    const unauthenticated = await app.inject({ method: 'POST', url: '/privacy/identifiers', payload: { organizationId, personId, type: 'nrc', value: 'TS0001/01/1' } });
    expect(unauthenticated.statusCode).toBe(401);

    const realNrc = await app.inject({ method: 'POST', url: '/privacy/identifiers', headers: { 'x-test-session': 'valid' }, payload: { organizationId, personId, type: 'nrc', value: '123456/78/9' } });
    expect(realNrc.statusCode).toBe(422);
    expect(repository.add).not.toHaveBeenCalled();

    const response = await app.inject({ method: 'POST', url: '/privacy/identifiers', headers: { 'x-test-session': 'valid' }, payload: { organizationId, personId, type: 'nrc', value: 'TS0001/01/1' } });
    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({ identifierId: '50f0e859-72b2-4d63-9371-9a35096ce862', duplicateCandidates: [{ personId, identifierId: '60f0e859-72b2-4d63-9371-9a35096ce862' }] });
    expect(response.body).not.toContain('TS0001/01/1');
    expect(repository.add).toHaveBeenCalledWith({ tenantId, actorUserId: actorId, organizationId, personId, purpose: 'cooperative_record_keeping', type: 'nrc', value: 'TS0001/01/1' });
  });

  it('rejects extra fields and maps consent and authority denials to safe responses', async () => {
    app.decorateRequest('authSession', null);
    app.addHook('onRequest', async (request) => { request.authSession = { userId: actorId, tenantId } as never; });
    repository.add.mockRejectedValueOnce(new IdentifierPersistenceError('CONSENT_REQUIRED'));
    await app.register(createIdentifierRoutes(repository as never, { dataMode: 'real' }));
    const extra = await app.inject({ method: 'POST', url: '/privacy/identifiers', payload: { organizationId, personId, type: 'nrc', value: '123456/78/9', tenantId } });
    expect(extra.statusCode).toBe(400);
    const noConsent = await app.inject({ method: 'POST', url: '/privacy/identifiers', payload: { organizationId, personId, type: 'nrc', value: '123456/78/9' } });
    expect(noConsent.statusCode).toBe(409);
    expect(noConsent.body).not.toContain('person');
    repository.add.mockRejectedValueOnce(new IdentifierPersistenceError('REVIEW_RATE_LIMITED'));
    const limited = await app.inject({ method: 'POST', url: '/privacy/identifiers', payload: { organizationId, personId, type: 'nrc', value: '123456/78/9' } });
    expect(limited.statusCode).toBe(429);
    expect(limited.json()).toEqual({ code: 'RATE_LIMITED' });
  });
});
