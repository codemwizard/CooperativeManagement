import Fastify from 'fastify';
import { afterAll, describe, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { PostgresConsentRepository } from '@symphony/db';
import { createConsentRoutes } from '../routes/consent.js';

const appUrl = process.env.PHASE1_TEST_APP_DATABASE_URL;
const adminUrl = process.env.PHASE1_TEST_ADMIN_DATABASE_URL;

describe.skipIf(!appUrl || !adminUrl)('REM-WP3.3 authenticated privacy API with PostgreSQL', () => {
  const tenantId = randomUUID();
  const personId = randomUUID();
  const organizationId = randomUUID();
  const enrollerId = randomUUID();
  const memberUserId = randomUUID();
  const admin = new pg.Pool({ connectionString: adminUrl ?? '', max: 1 });
  const appPool = new pg.Pool({ connectionString: appUrl ?? '', max: 2 });
  const server = Fastify();

  afterAll(async () => {
    await admin.query("SELECT set_config('app.tenant_id', $1, false)", [tenantId]);
    await admin.query('DELETE FROM symphony.user_person_links WHERE tenant_id = $1', [tenantId]);
    await admin.query('DELETE FROM symphony.enrolment_sessions WHERE tenant_id = $1', [tenantId]);
    await admin.query('DELETE FROM symphony.consent_records WHERE person_id = $1', [personId]);
    await admin.query('DELETE FROM symphony.persons WHERE id = $1', [personId]);
    await admin.query('DELETE FROM symphony.users WHERE tenant_id = $1', [tenantId]);
    await admin.query('DELETE FROM symphony.organizations WHERE id = $1', [organizationId]);
    await admin.query('DELETE FROM symphony.tenants WHERE id = $1', [tenantId]);
    await Promise.all([server.close(), admin.end(), appPool.end()]);
  });

  it('uses authenticated tenant context and persists grant and withdrawal through the API', async () => {
    await admin.query('INSERT INTO symphony.tenants (id, name) VALUES ($1,$2)', [tenantId, `wp3.3-api-${tenantId}`]);
    await admin.query("SELECT set_config('app.tenant_id', $1, false)", [tenantId]);
    await admin.query('INSERT INTO symphony.persons (id, tenant_id, pseudonym_id) VALUES ($1,$2,$3)', [personId, tenantId, `p-${personId}`]);
    await admin.query('INSERT INTO symphony.organizations (id, tenant_id, name) VALUES ($1,$2,$3)', [organizationId, tenantId, `wp3.3-org-${organizationId}`]);
    await admin.query(
      'INSERT INTO symphony.users (id, tenant_id, email, email_normalized, status) VALUES ($1,$2,$3,$3,$4),($5,$2,$6,$6,$4)',
      [enrollerId, tenantId, `wp3.3-${enrollerId}@example.invalid`, 'active', memberUserId, `wp3.3-${memberUserId}@example.invalid`],
    );
    await admin.query('INSERT INTO symphony.enrolment_sessions (tenant_id, enroller_user_id, organization_id) VALUES ($1,$2,$3)', [tenantId, enrollerId, organizationId]);
    await admin.query('INSERT INTO symphony.user_person_links (tenant_id, user_id, person_id, source_ref, linked_by_user_id) VALUES ($1,$2,$3,$4,$2)', [tenantId, memberUserId, personId, 'synthetic-account-link']);

    server.decorateRequest('authSession', null);
    server.addHook('onRequest', async (request) => {
      const actor = request.headers['x-test-actor'];
      request.authSession = { userId: actor === 'member' ? memberUserId : actor === 'wrong' ? randomUUID() : enrollerId, tenantId } as never;
    });
    await server.register(createConsentRoutes(new PostgresConsentRepository(appPool)));

    const wrongActor = await server.inject({
      method: 'POST', url: '/privacy/consents', headers: { 'x-test-actor': 'wrong' },
      payload: { action: 'record', organizationId, personId, purpose: 'cooperative_record_keeping', lawfulBasis: 'consent', evidenceRef: 'synthetic-proof' },
    });
    expect(wrongActor.statusCode).toBe(403);

    const grant = await server.inject({
      method: 'POST', url: '/privacy/consents',
      payload: { action: 'record', organizationId, personId, purpose: 'cooperative_record_keeping', lawfulBasis: 'consent', evidenceRef: 'synthetic-proof' },
    });
    expect(grant.statusCode).toBe(201);
    expect(await new PostgresConsentRepository(appPool).hasActive({ tenantId, personId, purpose: 'cooperative_record_keeping' })).toBe(true);

    const withdrawal = await server.inject({
      method: 'POST', url: '/privacy/consents', headers: { 'x-test-actor': 'member' },
      payload: { action: 'withdraw', personId, purpose: 'cooperative_record_keeping' },
    });
    expect(withdrawal.statusCode).toBe(200);
    const withdrawalBody = withdrawal.json<{ state: string; retentionStartedAt: string }>();
    expect(withdrawalBody.state).toBe('consent_withdrawn');

    expect(await new PostgresConsentRepository(appPool).hasActive({ tenantId, personId, purpose: 'cooperative_record_keeping' })).toBe(false);

    const stored = await admin.query<{ granted_at: Date; withdrawn_at: Date | null; evidence_ref: string }>(
      'SELECT granted_at, withdrawn_at, evidence_ref FROM symphony.consent_records WHERE person_id = $1', [personId],
    );
    expect(stored.rows).toHaveLength(1);
    expect(stored.rows[0]?.granted_at).toBeInstanceOf(Date);
    expect(stored.rows[0]?.withdrawn_at).toBeInstanceOf(Date);
    expect(stored.rows[0]?.withdrawn_at?.toISOString()).toBe(withdrawalBody.retentionStartedAt);
    expect(stored.rows[0]?.evidence_ref).toBe('synthetic-proof');
  });
});
