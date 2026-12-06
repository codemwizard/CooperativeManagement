import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildApiServer } from '../server.js';
import type { ApiRuntimeConfig } from '../runtime-config.js';
import { createMemberRoutes } from '../routes/members.js';

const config = {
  dataMode: 'test', runtimeProfile: 'test', host: '127.0.0.1', port: 0,
  publicOrigin: 'http://test.local',
} as ApiRuntimeConfig;

describe('authenticated member mutation privacy boundary', () => {
  afterEach(() => vi.restoreAllMocks());

  it('accepts add/edit through the trusted session, rejects a verify endpoint, and keeps PII canaries out of responses and logs', async () => {
    const logs: string[] = [];
    const logStream = { write: (line: string) => { logs.push(line); return true; } };
    const repository = {
      add: vi.fn(async (input: { tenantId: string; actorUserId: string; identifier: string }) => ({
        personId: '2f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
        membershipId: '4f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
        event: { eventType: 'MemberAdded', payload: { personId: 'person-test-001', actorUserId: input.actorUserId } },
      })),
      edit: vi.fn(async () => ({ event: { eventType: 'MemberEdited', payload: { personId: 'person-test-001' } } })),
      list: vi.fn(async () => [{ membershipId: '4f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039', memberReference: 'person-test-001', identifierDisplay: 'masked, reveal on need' }]),
    };
    const contextRepository = { resolve: vi.fn(async () => ({ facts: [{ kind: 'appointment', authority: 'secretary', organizationId: '1f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039' }] })) };
    const app = buildApiServer({ config, logStream, routes: {
      privacy: createMemberRoutes(repository as never, contextRepository, { dataMode: 'test' }),
      authorize: async (request) => {
        request.authSession = { userId: 'user-01', tenantId: 'tenant-01', sessionId: 'session-01' } as never;
        return undefined;
      },
      verifyCsrf: async () => true,
    } });
    const nrc = 'TS123456/78/1';
    try {
      const added = await app.inject({ method: 'POST', url: '/privacy/members', payload: {
        organizationId: '1f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
        personId: '2f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039', name: 'NRC-CANARY-NAME',
        identifier: nrc, identifierType: 'nrc',
      }, headers: { origin: 'http://test.local' } });
      expect(added.statusCode).toBe(201);
      expect(added.body).not.toContain(nrc);
      expect(added.json()).toEqual({
        membershipId: '4f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
        personId: '2f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
      });
      expect(repository.add).toHaveBeenCalledWith(expect.objectContaining({ tenantId: 'tenant-01', actorUserId: 'user-01' }));

      const memberList = await app.inject({ method: 'GET', url: '/privacy/members?organizationId=1f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039' });
      expect(memberList.statusCode).toBe(200);
      expect(memberList.json()).toEqual({ data: [{
        membershipId: '4f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
        memberReference: 'person-test-001', identifierDisplay: 'masked, reveal on need',
      }] });
      expect(memberList.body).not.toContain(nrc);
      expect(repository.list).toHaveBeenCalledWith({ tenantId: 'tenant-01', organizationId: '1f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039' });
      contextRepository.resolve.mockResolvedValue({ facts: [{ kind: 'institutional_role', authority: 'pfi_analyst', organizationId: 'financial-institution-id' }] });
      const institutionalList = await app.inject({ method: 'GET', url: '/privacy/members?organizationId=1f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039' });
      expect(institutionalList.json()).toEqual({ data: [] });
      expect(repository.list).toHaveBeenCalledTimes(1);

      const rejectedRealIdentifier = await app.inject({ method: 'POST', url: '/privacy/members', payload: {
        organizationId: '1f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
        personId: '2f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039', name: 'TEST-MODE-NAME',
        identifier: '123456/78/9', identifierType: 'nrc',
      }, headers: { origin: 'http://test.local' } });
      expect(rejectedRealIdentifier.statusCode).toBe(422);
      expect(rejectedRealIdentifier.json()).toEqual({ code: 'NON_SYNTHETIC_IDENTIFIER_IN_TEST_MODE' });

      const personId = '2f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039';
      const edited = await app.inject({ method: 'PATCH', url: `/privacy/members/${personId}`, payload: {
        organizationId: '1f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039', name: 'NRC-CANARY-EDITED-NAME',
      }, headers: { origin: 'http://test.local' } });
      expect(edited.statusCode, edited.body).toBe(200);
      // WP2.2 treats membership as a persisted read-model fact. Verify persistence
      // in the integration test; do not invent a member-verification API/event.
      const unsupportedVerifyEndpoint = await app.inject({ method: 'POST', url: `/privacy/members/${personId}/verify`, payload: {}, headers: { origin: 'http://test.local' } });
      expect(unsupportedVerifyEndpoint.statusCode).toBe(404);
      const observable = JSON.stringify({ response: [added.body, edited.body], logs });
      expect(observable).not.toContain(nrc);
      expect(observable).not.toContain('NRC-CANARY-NAME');
      expect(observable).not.toContain('NRC-CANARY-EDITED-NAME');
      expect(repository.edit).toHaveBeenCalledWith(expect.objectContaining({ tenantId: 'tenant-01', actorUserId: 'user-01', personId }));
    } finally {
      await app.close();
    }
  });
});
