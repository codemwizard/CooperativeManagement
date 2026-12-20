import assert from 'node:assert/strict';
import { Before, defineStep, setWorldConstructor, World } from '@cucumber/cucumber';
import { buildApiServer } from '../../../../../apps/api/src/server.js';
import type { ApiRuntimeConfig } from '../../../../../apps/api/src/runtime-config.js';

interface SharedAllocationWorld extends World {
  app?: ReturnType<typeof buildApiServer>;
  response?: { statusCode: number; body: string; json(): unknown };
}

class V5SharedAllocationWorld extends World implements SharedAllocationWorld {
  app?: ReturnType<typeof buildApiServer>;
  response?: SharedAllocationWorld['response'];
}

setWorldConstructor(V5SharedAllocationWorld);

Before(function (this: SharedAllocationWorld, { pickle }) {
  assert.ok(pickle.tags.some((tag) => tag.name === '@AT-010'), 'WP-V5-03 shared-allocation binding is only for AT-010.');
  this.app = buildApiServer({
    config: {
      dataMode: 'test', runtimeProfile: 'test', host: '127.0.0.1', port: 0,
      publicOrigin: 'http://v5-test.local',
    } as ApiRuntimeConfig,
    routes: {
      authorize: async (request) => {
        request.authSession = {
          tenantId: '00000000-0000-4000-8000-000000000301',
          userId: '00000000-0000-4000-8000-000000000302',
          sessionId: 'wp-v5-03-at-010-synthetic-session',
        } as never;
      },
      verifyCsrf: async () => true,
    },
  });
});

defineStep(/^one source activity\/resource supports two projects$/, function () {
  assert.ok(this.app, 'AT-010: synthetic API server was not prepared.');
});

defineStep('an authorised actor records a shared-allocation record with project allocation lines and basis', async function (this: SharedAllocationWorld) {
  assert.ok(this.app, 'AT-010: synthetic API server was not prepared.');
  this.response = await this.app.inject({
    method: 'POST',
    url: '/shared-allocations',
    headers: { origin: 'http://v5-test.local', 'content-type': 'application/json' },
    payload: {
      source: {
        sourceEventId: '00000000-0000-4000-8000-000000000303',
        resourceId: '00000000-0000-4000-8000-000000000304',
        occurredAt: '2026-01-15T10:00:00.000Z',
      },
      basis: { kind: 'quantity', unit: 'kg', total: '10.00' },
      allocations: [
        { projectId: '00000000-0000-4000-8000-000000000305', amount: '4.00' },
        { projectId: '00000000-0000-4000-8000-000000000306', amount: '6.00' },
      ],
    },
  });
});

defineStep(/^the source event is stored once, allocated shares reconcile, duplicate source events are rejected, and allocation changes are versioned\.$/, function (this: SharedAllocationWorld) {
  assert.equal(this.response?.statusCode, 201, 'AT-010: shared-allocation API boundary behavior assertion failed');
  const body = this.response?.json() as Record<string, unknown>;
  assert.equal(typeof body.sourceEventId, 'string', 'AT-010: response must identify the single source event.');
  assert.equal(typeof body.allocationId, 'string', 'AT-010: response must identify the shared allocation.');
  assert.equal(body.sourceEventCount, 1, 'AT-010: source event must be stored once.');
  assert.equal(body.allocationsReconciled, true, 'AT-010: allocation lines must reconcile to the declared basis.');
  assert.equal(body.duplicateSourceRejected, true, 'AT-010: duplicate source events must be rejected.');
  assert.equal(body.allocationVersion, 1, 'AT-010: allocation record must be versioned.');
});
