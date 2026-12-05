import { afterAll, describe, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { LocalDevKeyProvider } from '@symphony/domain';
import { PostgresIdentifierRepository } from '../repositories/postgres-identifier-repository.js';

const appUrl = process.env.PHASE1_TEST_APP_DATABASE_URL;
const adminUrl = process.env.PHASE1_TEST_ADMIN_DATABASE_URL;

describe.skipIf(!appUrl || !adminUrl)('REM-WP3.2 identifier persistence', () => {
  const admin = new pg.Pool({ connectionString: adminUrl ?? '', max: 1 });
  const app = new pg.Pool({ connectionString: appUrl ?? '' });
  const tenantId = randomUUID();
  const otherTenantId = randomUUID();
  const personId = randomUUID();
  const secondPersonId = randomUUID();
  const otherPersonId = randomUUID();
  const organizationId = randomUUID();
  const enrollerId = randomUUID();
  const otherOrganizationId = randomUUID();
  const otherEnrollerId = randomUUID();
  const keyProvider = new LocalDevKeyProvider({ rootKeyHex: '91'.repeat(32), pepper: Buffer.from('separate-test-pepper') });
  const repository = new PostgresIdentifierRepository(app, keyProvider, {
    active: { version: 'test-index-v1', secret: Buffer.from('separate-test-pepper') },
    supported: [{ version: 'test-index-v1', secret: Buffer.from('separate-test-pepper') }],
  });

  afterAll(async () => {
    await admin.query("SELECT set_config('app.tenant_id', $1, false)", [tenantId]);
    await admin.query('DELETE FROM symphony.person_identifiers WHERE person_id = ANY($1::uuid[])', [[personId, secondPersonId]]);
    await admin.query('DELETE FROM symphony.consent_records WHERE person_id = ANY($1::uuid[])', [[personId, secondPersonId]]);
    await admin.query('DELETE FROM symphony.enrolment_sessions WHERE tenant_id = $1', [tenantId]);
    await admin.query('DELETE FROM symphony.users WHERE id = $1', [enrollerId]);
    await admin.query('DELETE FROM symphony.organizations WHERE id = $1', [organizationId]);
    await admin.query('DELETE FROM symphony.persons WHERE id = ANY($1::uuid[])', [[personId, secondPersonId]]);
    await admin.query("SELECT set_config('app.tenant_id', $1, false)", [otherTenantId]);
    await admin.query('DELETE FROM symphony.consent_records WHERE person_id = $1', [otherPersonId]);
    await admin.query('DELETE FROM symphony.enrolment_sessions WHERE tenant_id = $1', [otherTenantId]);
    await admin.query('DELETE FROM symphony.users WHERE id = $1', [otherEnrollerId]);
    await admin.query('DELETE FROM symphony.organizations WHERE id = $1', [otherOrganizationId]);
    await admin.query('DELETE FROM symphony.persons WHERE id = $1', [otherPersonId]);
    await admin.query('DELETE FROM symphony.identifier_index_rotation_audit WHERE tenant_id = ANY($1::uuid[])', [[tenantId, otherTenantId]]);
    await admin.query('DELETE FROM symphony.tenants WHERE id = ANY($1::uuid[])', [[tenantId, otherTenantId]]);
    await Promise.all([admin.end(), app.end()]);
  });

  it('requires consent and authorized enroller, persists ciphertext/index, and returns tenant scoped candidates only', async () => {
    await admin.query('INSERT INTO symphony.tenants (id, name) VALUES ($1,$2),($3,$4)', [tenantId, `wp3.2-${tenantId}`, otherTenantId, `wp3.2-${otherTenantId}`]);
    await admin.query("SELECT set_config('app.tenant_id', $1, false)", [tenantId]);
    await admin.query('INSERT INTO symphony.persons (id, tenant_id, pseudonym_id) VALUES ($1,$2,$3),($4,$2,$5)', [personId, tenantId, `p-${personId}`, secondPersonId, `p-${secondPersonId}`]);
    await admin.query('INSERT INTO symphony.organizations (id, tenant_id, name) VALUES ($1,$2,$3)', [organizationId, tenantId, `org-${organizationId}`]);
    await admin.query('INSERT INTO symphony.users (id, tenant_id, email, email_normalized, status) VALUES ($1,$2,$3,$3,$4)', [enrollerId, tenantId, `${enrollerId}@example.invalid`, 'active']);
    await admin.query('INSERT INTO symphony.enrolment_sessions (tenant_id, enroller_user_id, organization_id) VALUES ($1,$2,$3)', [tenantId, enrollerId, organizationId]);
    await admin.query("SELECT set_config('app.tenant_id', $1, false)", [otherTenantId]);
    await admin.query('INSERT INTO symphony.persons (id, tenant_id, pseudonym_id) VALUES ($1,$2,$3)', [otherPersonId, otherTenantId, `p-${otherPersonId}`]);
    await admin.query('INSERT INTO symphony.organizations (id, tenant_id, name) VALUES ($1,$2,$3)', [otherOrganizationId, otherTenantId, `org-${otherOrganizationId}`]);
    await admin.query('INSERT INTO symphony.users (id, tenant_id, email, email_normalized, status) VALUES ($1,$2,$3,$3,$4)', [otherEnrollerId, otherTenantId, `${otherEnrollerId}@example.invalid`, 'active']);
    await admin.query('INSERT INTO symphony.enrolment_sessions (tenant_id, enroller_user_id, organization_id) VALUES ($1,$2,$3)', [otherTenantId, otherEnrollerId, otherOrganizationId]);

    const input = { tenantId, personId, organizationId, actorUserId: enrollerId, purpose: 'cooperative_record_keeping' as const, type: 'nrc' as const, value: 'TS0001/01/1' };
    await expect(repository.add({ ...input, actorUserId: randomUUID() })).rejects.toMatchObject({ code: 'ACTOR_UNAUTHORIZED' });
    await expect(repository.add(input)).rejects.toMatchObject({ code: 'CONSENT_REQUIRED' });
    await admin.query('INSERT INTO symphony.consent_records (person_id,purpose,lawful_basis,granted_at,evidence_ref) VALUES ($1,$2,$3,now(),$4),($5,$2,$3,now(),$4)', [personId, input.purpose, 'consent', 'synthetic-proof', secondPersonId]);

    const first = await repository.add(input);
    expect(first.candidates).toEqual([]);
    const stored = await admin.query<{ identifier_encrypted: Buffer; blind_index: Buffer; encryption_key_version: string; blind_index_key_version: string }>(
      'SELECT identifier_encrypted, blind_index, encryption_key_version, blind_index_key_version FROM symphony.person_identifiers WHERE id=$1', [first.identifierId],
    );
    expect(stored.rows[0]?.identifier_encrypted.toString('utf8')).not.toContain(input.value);
    expect(stored.rows[0]?.blind_index.toString('utf8')).not.toContain(input.value);
    expect(stored.rows[0]?.encryption_key_version).toBe(keyProvider.metadata.key_version);
    expect(stored.rows[0]?.blind_index_key_version).toBe('test-index-v1');
    expect((await keyProvider.decrypt(stored.rows[0]!.identifier_encrypted, first.identifierId)).toString('utf8')).toBe(input.value);
    const freshConnection = await app.connect();
    try {
      await freshConnection.query('BEGIN');
      await freshConnection.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
      const persisted = await freshConnection.query<{ id: string }>('SELECT id FROM symphony.person_identifiers WHERE id=$1', [first.identifierId]);
      expect(persisted.rowCount).toBe(1);
      await freshConnection.query('ROLLBACK');
    } finally { freshConnection.release(); }

    const second = await repository.add({ ...input, personId: secondPersonId });
    expect(second.candidates).toEqual([{ personId, identifierId: first.identifierId }]);
    const secondStored = await admin.query<{ identifier_encrypted: Buffer }>('SELECT identifier_encrypted FROM symphony.person_identifiers WHERE id=$1', [second.identifierId]);
    expect(secondStored.rows[0]?.identifier_encrypted).not.toEqual(stored.rows[0]?.identifier_encrypted);
    await admin.query('INSERT INTO symphony.consent_records (person_id,purpose,lawful_basis,granted_at,evidence_ref) VALUES ($1,$2,$3,now(),$4)', [otherPersonId, input.purpose, 'consent', 'synthetic-proof']);
    expect(await repository.review({ ...input, tenantId: otherTenantId, personId: otherPersonId, organizationId: otherOrganizationId, actorUserId: otherEnrollerId })).toEqual([]);

    const nextIndexKey = Buffer.from('separate-rotated-test-pepper');
    const rotatingRepository = new PostgresIdentifierRepository(app, keyProvider, {
      active: { version: 'test-index-v2', secret: nextIndexKey },
      supported: [
        { version: 'test-index-v1', secret: Buffer.from('separate-test-pepper') },
        { version: 'test-index-v2', secret: nextIndexKey },
      ],
    });
    let decryptCalls = 0;
    const failingReindexProvider = new Proxy(keyProvider, {
      get(target, property, receiver) {
        if (property === 'decrypt') return async (ciphertext: Buffer, keyRef: string) => {
          decryptCalls++;
          if (decryptCalls === 2) throw new Error('injected re-index decrypt failure');
          return target.decrypt(ciphertext, keyRef);
        };
        const value = Reflect.get(target, property, receiver) as unknown;
        return typeof value === 'function' ? value.bind(target) : value;
      },
    });
    const failingReindexRepository = new PostgresIdentifierRepository(app, failingReindexProvider, {
      active: { version: 'test-index-v2', secret: nextIndexKey },
      supported: [
        { version: 'test-index-v1', secret: Buffer.from('separate-test-pepper') },
        { version: 'test-index-v2', secret: nextIndexKey },
      ],
    });
    await expect(failingReindexRepository.reindexTenant(tenantId, 2)).rejects.toThrow('injected re-index decrypt failure');
    const versionsAfterFailure = await admin.query<{ version: string; count: number }>(
      `SELECT blind_index_key_version AS version, count(*)::int AS count
         FROM symphony.person_identifiers i JOIN symphony.persons p ON p.id=i.person_id
        WHERE p.tenant_id=$1 GROUP BY blind_index_key_version`, [tenantId],
    );
    expect(versionsAfterFailure.rows).toEqual([{ version: 'test-index-v1', count: 2 }]);
    expect(await rotatingRepository.reindexTenant(tenantId, 1)).toBe(1);
    expect(await rotatingRepository.canRetireBlindIndexVersion(tenantId, 'test-index-v1')).toBe(false);
    await expect(rotatingRepository.recordRotationCompletionAudit(tenantId, 'test-index-v1', 2, 1))
      .rejects.toMatchObject({ code: 'ROTATION_INCOMPLETE' });
    expect(await rotatingRepository.reindexTenant(tenantId, 1)).toBe(1);
    expect(await rotatingRepository.reindexTenant(tenantId, 1)).toBe(0);
    expect(await rotatingRepository.canRetireBlindIndexVersion(tenantId, 'test-index-v1')).toBe(true);
    const rotationAuditId = await rotatingRepository.recordRotationCompletionAudit(tenantId, 'test-index-v1', 2, 2);
    const rotationAudit = await admin.query<{
      tenant_id: string; retiring_key_version: string; active_key_version: string;
      rows_reindexed: number; batch_count: number; executing_db_role: string;
    }>(
      `SELECT tenant_id,retiring_key_version,active_key_version,rows_reindexed,batch_count,executing_db_role
         FROM symphony.identifier_index_rotation_audit WHERE id=$1`, [rotationAuditId],
    );
    expect(rotationAudit.rows[0]).toMatchObject({
      tenant_id: tenantId, retiring_key_version: 'test-index-v1', active_key_version: 'test-index-v2',
      rows_reindexed: 2, batch_count: 2, executing_db_role: 'symphony_app',
    });
    const appAuditClient = await app.connect();
    try {
      await appAuditClient.query('BEGIN');
      await appAuditClient.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
      await expect(appAuditClient.query('SELECT id FROM symphony.identifier_index_rotation_audit WHERE id=$1', [rotationAuditId]))
        .rejects.toMatchObject({ code: '42501' });
      await appAuditClient.query('ROLLBACK');
    } finally { appAuditClient.release(); }
    const versionCounts = await admin.query<{ version: string; count: number }>(
      `SELECT blind_index_key_version AS version, count(*)::int AS count
         FROM symphony.person_identifiers i JOIN symphony.persons p ON p.id=i.person_id
        WHERE p.tenant_id=$1 GROUP BY blind_index_key_version`, [tenantId],
    );
    expect(versionCounts.rows).toEqual([{ version: 'test-index-v2', count: 2 }]);
    expect(await rotatingRepository.review(input)).toEqual([{ personId: secondPersonId, identifierId: second.identifierId }]);

    const legacyId = randomUUID();
    const legacyCiphertext = await keyProvider.encrypt(Buffer.from('legacy-unindexed-token'), legacyId);
    await admin.query(
      `INSERT INTO symphony.person_identifiers
        (id,person_id,identifier_type,identifier_encrypted,blind_index,encryption_key_version,blind_index_key_version)
       VALUES ($1,$2,'community_attested',$3,$4,$5,NULL)`,
      [legacyId, secondPersonId, legacyCiphertext, Buffer.alloc(32, 7), keyProvider.metadata.key_version],
    );
    expect(await rotatingRepository.reindexTenant(tenantId, 1)).toBe(0);
    expect(await rotatingRepository.canRetireBlindIndexVersion(tenantId, 'test-index-v1')).toBe(true);
    await admin.query('DELETE FROM symphony.person_identifiers WHERE id=$1', [legacyId]);

    const unknownIndexId = randomUUID();
    await admin.query(
      `INSERT INTO symphony.person_identifiers
        (id,person_id,identifier_type,identifier_encrypted,blind_index,encryption_key_version,blind_index_key_version)
       VALUES ($1,$2,'nrc',$3,$4,'local-dev-aes-256-gcm-v1','unknown-version')`,
      [unknownIndexId, secondPersonId, Buffer.from('opaque-test-ciphertext'), Buffer.alloc(32, 1)],
    );
    await expect(rotatingRepository.review({ ...input, personId: secondPersonId })).rejects.toMatchObject({ code: 'KEY_UNAVAILABLE' });
    await expect(rotatingRepository.reindexTenant(tenantId, 1)).rejects.toMatchObject({ code: 'KEY_UNAVAILABLE' });
    await admin.query('DELETE FROM symphony.person_identifiers WHERE id=$1', [unknownIndexId]);

    const failingEncryption = new Proxy(keyProvider, {
      get(target, property, receiver) {
        if (property === 'encrypt') return async () => { throw new Error('injected encryption failure'); };
        const value = Reflect.get(target, property, receiver) as unknown;
        return typeof value === 'function' ? value.bind(target) : value;
      },
    });
    const failingRepository = new PostgresIdentifierRepository(app, failingEncryption, {
      active: { version: 'test-index-v2', secret: nextIndexKey },
      supported: [
        { version: 'test-index-v1', secret: Buffer.from('separate-test-pepper') },
        { version: 'test-index-v2', secret: nextIndexKey },
      ],
    });
    const identifiersBeforeFailure = await admin.query<{ count: number }>('SELECT count(*)::int AS count FROM symphony.person_identifiers WHERE person_id=ANY($1::uuid[])', [[personId, secondPersonId]]);
    const auditBeforeFailure = await admin.query<{ count: number }>("SELECT count(*)::int AS count FROM symphony.auth_attempt_events WHERE dimension='identifier_review'");
    await expect(failingRepository.add({ ...input, personId: secondPersonId, value: 'TS0002/02/2' })).rejects.toThrow('injected encryption failure');
    const identifiersAfterFailure = await admin.query<{ count: number }>('SELECT count(*)::int AS count FROM symphony.person_identifiers WHERE person_id=ANY($1::uuid[])', [[personId, secondPersonId]]);
    const auditAfterFailure = await admin.query<{ count: number }>("SELECT count(*)::int AS count FROM symphony.auth_attempt_events WHERE dimension='identifier_review'");
    expect(identifiersAfterFailure.rows[0]?.count).toBe(identifiersBeforeFailure.rows[0]?.count);
    expect(auditAfterFailure.rows[0]?.count).toBe(auditBeforeFailure.rows[0]?.count);

    for (let i = 0; i < 17; i++) await rotatingRepository.review(input);
    await expect(rotatingRepository.review(input)).rejects.toMatchObject({ code: 'REVIEW_RATE_LIMITED' });
  });
});
