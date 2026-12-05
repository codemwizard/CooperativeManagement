import { afterAll, describe, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { PostgresConsentRepository } from '../repositories/postgres-consent-repository.js';

const appUrl = process.env.PHASE1_TEST_APP_DATABASE_URL;
const adminUrl = process.env.PHASE1_TEST_ADMIN_DATABASE_URL;

describe.skipIf(!appUrl || !adminUrl)('REM-WP3.3 PostgreSQL consent persistence', () => {
  const admin = new pg.Pool({ connectionString: adminUrl ?? '', max: 1 });
  const app = new pg.Pool({ connectionString: appUrl ?? '' });
  const repository = new PostgresConsentRepository(app);
  const tenantId = randomUUID();
  const otherTenantId = randomUUID();
  const personId = randomUUID();
  const otherPersonId = randomUUID();
  const organizationId = randomUUID();
  const enrollerUserId = randomUUID();
  const memberUserId = randomUUID();

  afterAll(async () => {
    for (const [tenant, person] of [[tenantId, personId], [otherTenantId, otherPersonId]]) {
      await admin.query("SELECT set_config('app.tenant_id', $1, false)", [tenant]);
      await admin.query('DELETE FROM symphony.user_person_links WHERE person_id = $1', [person]);
      await admin.query('DELETE FROM symphony.enrolment_sessions WHERE tenant_id = $1', [tenant]);
      await admin.query('DELETE FROM symphony.consent_records WHERE person_id = $1', [person]);
      await admin.query('DELETE FROM symphony.persons WHERE id = $1', [person]);
      await admin.query('DELETE FROM symphony.users WHERE tenant_id = $1', [tenant]);
      if (tenant === tenantId) await admin.query('DELETE FROM symphony.organizations WHERE id = $1', [organizationId]);
      await admin.query('DELETE FROM symphony.tenants WHERE id = $1', [tenant]);
    }
    await Promise.all([admin.end(), app.end()]);
  });

  it('persists consent by tenant, checks it through a fresh connection, and records withdrawal time', async () => {
    await admin.query('INSERT INTO symphony.tenants (id, name) VALUES ($1,$2),($3,$4)', [
      tenantId, `wp3.3-${tenantId}`, otherTenantId, `wp3.3-${otherTenantId}`,
    ]);
    await admin.query("SELECT set_config('app.tenant_id', $1, false)", [tenantId]);
    await admin.query('INSERT INTO symphony.persons (id, tenant_id, pseudonym_id) VALUES ($1,$2,$3)', [personId, tenantId, `p-${personId}`]);
    await admin.query("SELECT set_config('app.tenant_id', $1, false)", [otherTenantId]);
    await admin.query('INSERT INTO symphony.persons (id, tenant_id, pseudonym_id) VALUES ($1,$2,$3)', [otherPersonId, otherTenantId, `p-${otherPersonId}`]);
    await admin.query("SELECT set_config('app.tenant_id', $1, false)", [tenantId]);
    await admin.query('INSERT INTO symphony.organizations (id, tenant_id, name) VALUES ($1,$2,$3)', [organizationId, tenantId, `wp3.3-org-${organizationId}`]);
    await admin.query(
      'INSERT INTO symphony.users (id, tenant_id, email, email_normalized, status) VALUES ($1,$2,$3,$3,$4),($5,$2,$6,$6,$4)',
      [enrollerUserId, tenantId, `wp3.3-${enrollerUserId}@example.invalid`, 'active', memberUserId, `wp3.3-${memberUserId}@example.invalid`],
    );
    await admin.query('INSERT INTO symphony.enrolment_sessions (tenant_id, enroller_user_id, organization_id) VALUES ($1,$2,$3)', [tenantId, enrollerUserId, organizationId]);
    await admin.query('INSERT INTO symphony.user_person_links (tenant_id, user_id, person_id, source_ref, linked_by_user_id) VALUES ($1,$2,$3,$4,$2)', [tenantId, memberUserId, personId, 'synthetic-account-link']);

    const grantTime = new Date('2026-11-23T08:00:00.000Z');
    await expect(repository.record({ tenantId, actorUserId: randomUUID(), organizationId, personId, purpose: 'cooperative_record_keeping', lawfulBasis: 'consent', grantedAt: grantTime, evidenceRef: 'synthetic-consent-proof' })).rejects.toMatchObject({ code: 'ACTOR_UNAUTHORIZED' });
    await Promise.all([
      repository.record({ tenantId, actorUserId: enrollerUserId, organizationId, personId, purpose: 'cooperative_record_keeping', lawfulBasis: 'consent', grantedAt: grantTime, evidenceRef: 'synthetic-consent-proof' }),
      repository.record({ tenantId, actorUserId: enrollerUserId, organizationId, personId, purpose: 'cooperative_record_keeping', lawfulBasis: 'consent', grantedAt: new Date('2026-11-23T08:30:00.000Z'), evidenceRef: 'synthetic-consent-proof' }),
    ]);
    const grantsAfterReplay = await admin.query<{ count: string; granted_at: Date }>(
      'SELECT count(*)::text AS count, min(granted_at) AS granted_at FROM symphony.consent_records WHERE person_id = $1 AND purpose = $2',
      [personId, 'cooperative_record_keeping'],
    );
    expect(grantsAfterReplay.rows[0]?.count).toBe('1');
    expect(grantsAfterReplay.rows[0]?.granted_at).toEqual(grantTime);
    expect(await repository.hasActive({ tenantId, personId, purpose: 'cooperative_record_keeping' })).toBe(true);
    const transaction = await app.connect();
    try {
      await transaction.query('BEGIN');
      await transaction.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
      expect(await repository.hasActiveInTransaction(transaction, { tenantId, personId, purpose: 'cooperative_record_keeping' })).toBe(true);
      await transaction.query('ROLLBACK');
    } catch (error) {
      await transaction.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      transaction.release();
    }
    expect(await repository.hasActive({ tenantId: otherTenantId, personId, purpose: 'cooperative_record_keeping' })).toBe(false);
    expect(await repository.hasActive({ tenantId, personId: otherPersonId, purpose: 'cooperative_record_keeping' })).toBe(false);

    const withdrawalTimes = [new Date('2026-11-23T09:00:00.000Z'), new Date('2026-11-23T09:01:00.000Z')];
    const withdrawalResults = await Promise.allSettled(withdrawalTimes.map((withdrawnAt) =>
      repository.withdraw({ tenantId, actorUserId: memberUserId, personId, purpose: 'cooperative_record_keeping', withdrawnAt }),
    ));
    expect(withdrawalResults.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(withdrawalResults.filter((result) => result.status === 'rejected')).toHaveLength(1);
    expect(await repository.hasActive({ tenantId, personId, purpose: 'cooperative_record_keeping' })).toBe(false);
    const persisted = await admin.query<{ granted_at: Date; withdrawn_at: Date; evidence_ref: string }>(
      'SELECT granted_at, withdrawn_at, evidence_ref FROM symphony.consent_records WHERE person_id = $1 AND purpose = $2',
      [personId, 'cooperative_record_keeping'],
    );
    expect(persisted.rows).toHaveLength(1);
    expect(persisted.rows[0]?.granted_at).toEqual(grantTime);
    expect(withdrawalTimes).toContainEqual(persisted.rows[0]?.withdrawn_at);
    expect(persisted.rows[0]?.evidence_ref).toBe('synthetic-consent-proof');
    await expect(repository.record({ tenantId, actorUserId: enrollerUserId, organizationId, personId, purpose: 'cooperative_record_keeping', lawfulBasis: 'consent', grantedAt: new Date('2026-11-23T10:00:00.000Z'), evidenceRef: 'synthetic-consent-proof' }))
      .rejects.toMatchObject({ code: 'CONSENT_REGRANT_REQUIRES_NEW_FLOW' });
    const afterRegrantAttempt = await admin.query<{ withdrawn_at: Date | null }>(
      'SELECT withdrawn_at FROM symphony.consent_records WHERE person_id = $1 AND purpose = $2',
      [personId, 'cooperative_record_keeping'],
    );
    expect(afterRegrantAttempt.rows[0]?.withdrawn_at).toEqual(persisted.rows[0]?.withdrawn_at);

    await repository.record({ tenantId, actorUserId: enrollerUserId, organizationId, personId, purpose: 'statutory_register', lawfulBasis: 'legal_obligation', grantedAt: grantTime, evidenceRef: 'synthetic-statutory-basis' });
    await expect(repository.withdraw({ tenantId, actorUserId: memberUserId, personId, purpose: 'statutory_register', withdrawnAt: withdrawalTimes[0]! }))
      .rejects.toMatchObject({ code: 'CANNOT_WITHDRAW_LEGAL_OBLIGATION' });
    expect(await repository.hasActive({ tenantId, personId, purpose: 'statutory_register' })).toBe(true);
  });
});
