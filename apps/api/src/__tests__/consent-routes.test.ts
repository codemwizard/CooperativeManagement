import Fastify from 'fastify';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createConsentRoutes } from '../routes/consent.js';

const tenantId = '10f0e859-72b2-4d63-9371-9a35096ce862';
const organizationId = '30f0e859-72b2-4d63-9371-9a35096ce862';
const personId = '20f0e859-72b2-4d63-9371-9a35096ce862';
const actorId = '40f0e859-72b2-4d63-9371-9a35096ce862';

describe('authenticated privacy consent routes', () => {
  const app = Fastify();
  const repository = {
    record: vi.fn(async () => undefined),
    withdraw: vi.fn(async () => undefined),
    hasActive: vi.fn(async () => true),
  };

  afterEach(async () => {
    repository.record.mockClear();
    repository.withdraw.mockClear();
    repository.hasActive.mockClear();
    await app.close();
  });

  it('requires a trusted session and uses its tenant for persisted consent', async () => {
    app.decorateRequest('authSession', null);
    const timestamps = [new Date('2026-11-23T08:00:00.000Z'), new Date('2026-11-23T09:00:00.000Z')];
    let timestampIndex = 0;
    app.addHook('onRequest', async (request) => {
      if (request.headers['x-test-session'] === 'valid') {
        request.authSession = { userId: actorId, tenantId } as never;
      }
    });
    await app.register(createConsentRoutes(repository as never, { now: () => timestamps[timestampIndex++]! }));
    const unauthenticated = await app.inject({
      method: 'POST', url: '/privacy/consents',
      payload: { action: 'record', personId, purpose: 'cooperative_record_keeping', lawfulBasis: 'consent', evidenceRef: 'synthetic-proof' },
    });
    expect(unauthenticated.statusCode).toBe(401);
    expect(repository.record).not.toHaveBeenCalled();

    const forgedTenant = await app.inject({
      method: 'POST', url: '/privacy/consents', headers: { 'x-test-session': 'valid' },
      payload: { action: 'record', tenantId: '50f0e859-72b2-4d63-9371-9a35096ce862', organizationId, personId, purpose: 'cooperative_record_keeping', lawfulBasis: 'consent', evidenceRef: 'synthetic-proof' },
    });
    expect(forgedTenant.statusCode).toBe(400);

    const response = await app.inject({
      method: 'POST', url: '/privacy/consents',
      headers: { 'x-test-session': 'valid' },
      payload: { action: 'record', organizationId, personId, purpose: 'cooperative_record_keeping', lawfulBasis: 'consent', evidenceRef: 'synthetic-proof' },
    });
    expect(response.statusCode).toBe(201);
    expect(repository.record).toHaveBeenCalledWith(expect.objectContaining({ tenantId, actorUserId: actorId, organizationId, personId, purpose: 'cooperative_record_keeping' }));

    const withdrawal = await app.inject({
      method: 'POST', url: '/privacy/consents', headers: { 'x-test-session': 'valid' },
      payload: { action: 'withdraw', personId, purpose: 'cooperative_record_keeping' },
    });
    expect(withdrawal.statusCode).toBe(200);
    expect(withdrawal.json()).toEqual({ state: 'consent_withdrawn', retentionStartedAt: '2026-11-23T09:00:00.000Z' });
    expect(repository.withdraw).toHaveBeenCalledWith(expect.objectContaining({ tenantId, actorUserId: actorId, personId }));
  });
});
