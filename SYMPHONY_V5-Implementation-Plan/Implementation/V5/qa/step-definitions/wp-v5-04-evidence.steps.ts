import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { After, Before, defineStep, setWorldConstructor, World } from '@cucumber/cucumber';
import pg from 'pg';
import { buildApiServer } from '../../../../../apps/api/src/server.js';
import type { ApiRuntimeConfig } from '../../../../../apps/api/src/runtime-config.js';

interface EvidenceWorld extends World {
  app?: ReturnType<typeof buildApiServer>;
  admin?: pg.Pool;
  appPool?: pg.Pool;
  tenantId?: string;
  actorUserId?: string;
  evidenceId?: string;
  sourceVersionId?: string;
  derivedVersionId?: string;
  derivationResponse?: { statusCode: number; body: string; json(): unknown };
  provenanceResponse?: { statusCode: number; body: string; json(): unknown };
}

class V5EvidenceWorld extends World implements EvidenceWorld {}
setWorldConstructor(V5EvidenceWorld);

Before({ tags: '@AT-017' }, async function (this: EvidenceWorld) {
  const adminUrl = process.env['PHASE1_TEST_ADMIN_DATABASE_URL'];
  const appUrl = process.env['PHASE1_TEST_APP_DATABASE_URL'];
  assert.ok(adminUrl && appUrl, 'AT-017 requires isolated PostgreSQL administrator and application URLs.');
  process.env['DATA_MODE'] = 'test';
  process.env['SYNTHETIC_ONLY'] = 'true';
  this.tenantId = randomUUID();
  this.actorUserId = randomUUID();
  this.evidenceId = randomUUID();
  this.sourceVersionId = randomUUID();
  this.derivedVersionId = randomUUID();
  this.admin = new pg.Pool({ connectionString: adminUrl, max: 1 });
  this.appPool = new pg.Pool({ connectionString: appUrl, max: 2 });
  await this.admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)',
    [this.tenantId, `synthetic-wp504-at017-${this.tenantId}`]);
  await this.admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status)
    VALUES($1,$2,$3,$3,'active')`, [this.actorUserId, this.tenantId, `${this.actorUserId}@example.invalid`]);
  this.app = buildApiServer({
    config: { dataMode: 'test', runtimeProfile: 'test', host: '127.0.0.1', port: 0, publicOrigin: 'http://v5-test.local' } as ApiRuntimeConfig,
    routes: {
      authorize: async (request) => {
        request.authSession = { tenantId: this.tenantId, userId: this.actorUserId, sessionId: 'wp-v5-04-at-017' } as never;
        return undefined;
      },
      verifyCsrf: async () => true,
    },
  });
  await this.app.ready();
});

After({ tags: '@AT-017' }, async function (this: EvidenceWorld) {
  await Promise.all([this.app?.close(), this.admin?.end(), this.appPool?.end()]);
});

defineStep(/^an original evidence object and a derived report\/transcript$/, function (this: EvidenceWorld) {
  assert.ok(this.tenantId && this.actorUserId && this.evidenceId && this.sourceVersionId && this.derivedVersionId,
    'AT-017 synthetic PostgreSQL tenant and evidence identifiers must be prepared.');
});

defineStep('the derivation is recorded', async function (this: EvidenceWorld) {
  assert.ok(this.app && this.evidenceId && this.sourceVersionId && this.derivedVersionId);
  this.derivationResponse = await this.app.inject({
    method: 'POST',
    url: `/evidence/${this.evidenceId}/derivations`,
    headers: { origin: 'http://v5-test.local' },
    payload: {
      sourceVersionId: this.sourceVersionId,
      outputVersionId: this.derivedVersionId,
      activity: 'synthetic-report-generation',
      responsibleActorId: this.actorUserId,
      tool: 'synthetic-deriver',
      toolVersion: '1.0.0',
      occurredAt: '2026-12-01T12:00:00.000Z',
    },
  });
});

defineStep(/^the derivation API returns a response$/, function (this: EvidenceWorld) {
  assert.ok(this.derivationResponse, 'AT-017: authenticated derivation request must reach the API and receive an HTTP response.');
});

defineStep(/^assert provenance identifies source entity, processing activity, responsible agent, tool\/version and output, and can be exported and reconstructed\.$/, async function (this: EvidenceWorld) {
  assert.equal(this.derivationResponse?.statusCode, 201,
    'AT-017: evidence provenance API behavior assertion failed');
  const body = this.derivationResponse?.json() as { derivation?: Record<string, unknown> };
  const derivation = body.derivation;
  assert.ok(derivation, 'AT-017: derivation response must include the persisted provenance record.');
  assert.equal(derivation['sourceVersionId'], this.sourceVersionId);
  assert.equal(derivation['outputVersionId'], this.derivedVersionId);
  assert.equal(derivation['activity'], 'synthetic-report-generation');
  assert.equal(derivation['responsibleActorId'], this.actorUserId);
  assert.equal(derivation['tool'], 'synthetic-deriver');
  assert.equal(derivation['toolVersion'], '1.0.0');
  assert.equal(derivation['occurredAt'], '2026-12-01T12:00:00.000Z');
  assert.ok(this.app && this.evidenceId);
  this.provenanceResponse = await this.app.inject({
    method: 'GET',
    url: `/evidence/${this.evidenceId}/provenance`,
    headers: { origin: 'http://v5-test.local' },
  });
  assert.equal(this.provenanceResponse.statusCode, 200, 'AT-017: provenance graph must be independently readable/exportable.');
  const exported = this.provenanceResponse.json() as { derivations?: Array<Record<string, unknown>> };
  const record = exported.derivations?.find((item) => item['sourceVersionId'] === this.sourceVersionId
    && item['outputVersionId'] === this.derivedVersionId);
  assert.ok(record, 'AT-017: exported graph must reconstruct the exact source-to-output derivation.');
  assert.equal(record['responsibleActorId'], this.actorUserId);
  assert.equal(record['toolVersion'], '1.0.0');
});
