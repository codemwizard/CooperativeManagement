import { describe, expect, it } from 'vitest';
import { buildApiServer } from '../server.js';
import type { ApiRuntimeConfig } from '../runtime-config.js';
import { createWorkspaceContextRoutes } from '../routes/workspace-context.js';

const config = {
  dataMode: 'test', runtimeProfile: 'test', host: '127.0.0.1', port: 0,
  publicOrigin: 'http://test.local',
} as ApiRuntimeConfig;
const tenantId = '1f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039';
const userId = '2f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039';
const organizationId = '3f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039';

function makeApp(
  resolve: () => Promise<unknown>,
  logs: string[],
  listForInstitutionalAudience: (userId: string, tenantId: string, organizationId: string) => Promise<unknown> = async () => [],
) {
  return buildApiServer({
    config,
    logStream: { write: (line: string) => { logs.push(line); return true; } },
    routes: {
      workspace: createWorkspaceContextRoutes(
        { resolve } as never,
        { listForAssignedVerifier: async () => [], listForInstitutionalAudience } as never,
      ),
      authorize: async (request) => {
        request.authSession = { userId, tenantId, sessionId: 'session-test' } as never;
        return undefined;
      },
      verifyCsrf: async () => true,
    },
  });
}

describe('institutional workspace API privacy boundary', () => {
  it('derives the PFI read request from the session and returns only the minimal approved projection', async () => {
    const logs: string[] = [];
    const calls: unknown[][] = [];
    const app = makeApp(async () => ({
      tenantId, userId, resolvedAt: '2026-11-25T10:00:00.000Z', personId: null, facts: [],
    }), logs, async (...args) => {
      calls.push(args);
      return [{
        findingId: '7f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
        evidenceItemId: '8f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
        versionNumber: 2, standing: 'verified_internal', scope: 'Financial statement completeness',
        findingAt: '2026-11-25T09:00:00.000Z',
      }];
    });
    try {
      const response = await app.inject({ method: 'GET', url: `/workspace/institutional-findings?organizationId=${organizationId}&role=secretary` });
      expect(response.statusCode).toBe(200);
      expect(response.headers['cache-control']).toBe('no-store, private');
      expect(calls).toEqual([[userId, tenantId, organizationId]]);
      expect(response.json()).toEqual({ data: [{
        findingId: '7f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
        evidenceItemId: '8f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039',
        versionNumber: 2, standing: 'verified_internal', scope: 'Financial statement completeness',
        findingAt: '2026-11-25T09:00:00.000Z',
      }] });
      expect(response.body).not.toMatch(/member-canary|@example\.invalid|123456\/78/);
    } finally { await app.close(); }
  });

  it('returns a trusted PFI context only with persisted cooperative scope and no member PII', async () => {
    const logs: string[] = [];
    const app = makeApp(async () => ({
      tenantId, userId, resolvedAt: '2026-11-25T10:00:00.000Z', personId: null,
      facts: [{
        sourceId: '4f15a1b0-8c9c-4a4f-a0b6-4c3a0b9d9039', kind: 'institutional_role', authority: 'pfi_analyst',
        organizationId, organizationName: 'Synthetic Finance Institution', organizationKind: 'financial_institution', personId: null, membershipId: null,
        scopeOrganizationIds: ['5f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039'], scopeMode: 'delegated_organizations',
        sourceRef: 'synthetic-pfi-scope-fixture', effectiveAt: '2026-11-25T09:00:00.000Z', expiresAt: null,
      }],
    }), logs);
    try {
      const response = await app.inject({ method: 'GET', url: '/workspace/context' });
      expect(response.statusCode).toBe(200);
      expect(response.json<{data:{facts:Array<{authority:string;scopeOrganizationIds:string[]}>}}>().data.facts).toEqual([
        expect.objectContaining({ authority: 'pfi_analyst', scopeOrganizationIds: ['5f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039'] }),
      ]);
      expect(response.body).not.toContain('@example.invalid');
    } finally { await app.close(); }
  });

  it('returns only the exact allowlisted institutional context and no member identifiers', async () => {
    const logs: string[] = [];
    const app = makeApp(async () => ({
      tenantId, userId, resolvedAt: '2026-11-25T10:00:00.000Z', personId: null,
      facts: [{
        sourceId: '4f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039', kind: 'institutional_role', authority: 'union_ta',
        organizationId, organizationName: 'Synthetic Union', organizationKind: 'union', personId: null, membershipId: null,
        scopeOrganizationIds: ['5f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039'], scopeMode: 'delegated_organizations',
        sourceRef: 'synthetic-role-fixture', effectiveAt: '2026-11-25T09:00:00.000Z', expiresAt: null,
      }],
    }), logs);
    try {
      const response = await app.inject({ method: 'GET', url: '/workspace/context' });
      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual({ data: {
        tenantId, userId, resolvedAt: '2026-11-25T10:00:00.000Z', personId: null,
        facts: [{
          sourceId: '4f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039', kind: 'institutional_role', authority: 'union_ta',
          organizationId, organizationName: 'Synthetic Union', organizationKind: 'union', personId: null, membershipId: null,
          scopeOrganizationIds: ['5f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039'], scopeMode: 'delegated_organizations',
          sourceRef: 'synthetic-role-fixture', effectiveAt: '2026-11-25T09:00:00.000Z', expiresAt: null,
        }],
      } });
    } finally { await app.close(); }
  });

  it('fails closed on member PII canaries or nested fields outside the institutional schema', async () => {
    const canaries = [
      'WP31-NAME-CANARY-7f14', 'WP31-ADDRESS-CANARY-91ac', 'WP31-OCCUPATION-CANARY-2c55',
      'member-canary@example.invalid', '123456/78/9', '+260977123456', 'WP31-SENSITIVE-NOTE-68b0',
      'WP31-UPLOAD-CANARY-44e1.pdf', 'WP31-MEMBER-TEXT-CANARY-a331',
    ];
    const logs: string[] = [];
    const app = makeApp(async () => ({
      tenantId, userId, resolvedAt: '2026-11-25T10:00:00.000Z', personId: null,
      facts: [{
        sourceId: '4f15a1b0-8c9c-4a4f-a0b6-4c3a0b5d9039', kind: 'institutional_role', authority: 'union_ta',
        organizationId, organizationName: 'Synthetic Union', organizationKind: 'union', personId: null, membershipId: null,
        scopeOrganizationIds: [], scopeMode: 'delegated_organizations', sourceRef: 'synthetic-role-fixture',
        effectiveAt: '2026-11-25T09:00:00.000Z', expiresAt: null,
        memberDetails: { name: canaries[0], address: canaries[1], occupation: canaries[2], email: canaries[3], nrc: canaries[4],
          phone: canaries[5], sensitiveNotes: canaries[6], filename: canaries[7], memberText: canaries[8] },
      }],
    }), logs);
    try {
      const response = await app.inject({ method: 'GET', url: '/workspace/context' });
      expect(response.statusCode).toBe(500);
      const observable = `${response.body}\n${logs.join('\n')}`;
      for (const canary of canaries) expect(observable).not.toContain(canary);
    } finally { await app.close(); }
  });
});
