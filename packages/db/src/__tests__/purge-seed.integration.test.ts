import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { purgeAndReseed, WP4_2_FIXTURE } from '../purge-seed.js';

const adminUrl = process.env['PHASE1_PURGE_TEST_ADMIN_DATABASE_URL'];
const purgerUrl = process.env['PHASE1_PURGE_TEST_ROLE_DATABASE_URL'];
const targetTenantId = 'a1000000-0000-4000-8000-000000000001';
const otherTenantId = 'a1000000-0000-4000-8000-000000000002';
const targetOrganizationId = 'a2000000-0000-4000-8000-000000000001';
const otherOrganizationId = 'a2000000-0000-4000-8000-000000000002';
const targetUserId = 'a3000000-0000-4000-8000-000000000001';
const otherUserId = 'a3000000-0000-4000-8000-000000000002';
const targetSessionTokenHash = Buffer.alloc(32, 1);
const targetSessionCsrfHash = Buffer.alloc(32, 2);
const otherSessionTokenHash = Buffer.alloc(32, 3);
const otherSessionCsrfHash = Buffer.alloc(32, 4);

describe.skipIf(!adminUrl || !purgerUrl)('WP4.2 transactional purge and deterministic reseed', () => {
  let admin: pg.Client;
  let purger: pg.Pool;

  function runPurge(options: { actorIdentity: string; injectFailureAfterAudit?: boolean }) {
    const url = new URL(purgerUrl!);
    return purgeAndReseed(purger, {
      ...options,
      connectionString: purgerUrl!,
      expectedHost: url.hostname,
      expectedPort: Number(url.port),
      environment: { RUNTIME_PROFILE: 'test', DATA_MODE: 'test', SYNTHETIC_ONLY: 'true' },
    });
  }

  beforeAll(async () => {
    if (!adminUrl || !purgerUrl) throw new Error('WP4.2 tests require verifier-provisioned isolated PostgreSQL credentials.');
    admin = new pg.Client({ connectionString: adminUrl });
    purger = new pg.Pool({ connectionString: purgerUrl, max: 1 });
    await admin.connect();
    const identity = await admin.query<{ database_name: string; marker: string | null }>(
      `SELECT current_database() AS database_name,
              (SELECT shobj_description(d.oid, 'pg_database') FROM pg_database d WHERE d.datname=current_database()) AS marker`,
    );
    expect(identity.rows[0]).toMatchObject({ database_name: 'symphony_phase1_test', marker: 'symphony-disposable-test:v1' });
    const role = await purger.query<{ role_name: string; can_delete_aggregate_states: boolean; can_update_auth_sessions: boolean; can_execute_session_unlink: boolean }>(
      `SELECT current_user AS role_name,
              has_table_privilege(current_user, 'symphony.aggregate_states', 'DELETE') AS can_delete_aggregate_states,
              has_table_privilege(current_user, 'symphony.auth_sessions', 'UPDATE') AS can_update_auth_sessions,
              has_function_privilege(current_user, 'symphony.revoke_unlink_test_tenant_sessions()', 'EXECUTE') AS can_execute_session_unlink`,
    );
    expect(role.rows[0]).toEqual({
      role_name: 'symphony_phase1_purger',
      can_delete_aggregate_states: true,
      can_update_auth_sessions: false,
      can_execute_session_unlink: true,
    });
  }, 30_000);

  afterAll(async () => {
    await purger?.end();
    await admin?.end();
  });

  async function installPrePurgeState(): Promise<void> {
    await admin.query('BEGIN');
    try {
      await admin.query('DELETE FROM symphony.auth_sessions WHERE token_hash = $1 OR token_hash = $2', [targetSessionTokenHash, otherSessionTokenHash]);
      await admin.query('DELETE FROM symphony.aggregate_states WHERE tenant_id = ANY($1::uuid[])', [[targetTenantId, otherTenantId]]);
      await admin.query('DELETE FROM symphony.auth_sessions WHERE tenant_id = ANY($1::uuid[])', [[targetTenantId, otherTenantId]]);
      await admin.query('DELETE FROM symphony.users WHERE tenant_id = ANY($1::uuid[])', [[targetTenantId, otherTenantId]]);
      await admin.query('DELETE FROM symphony.organizations WHERE tenant_id = ANY($1::uuid[])', [[targetTenantId, otherTenantId]]);
      await admin.query('DELETE FROM symphony.tenants WHERE id = ANY($1::uuid[])', [[targetTenantId, otherTenantId]]);
      await admin.query(
        `INSERT INTO symphony.tenants (id, name) VALUES ($1, $3), ($2, 'Unrelated fixture')`,
        [targetTenantId, otherTenantId, WP4_2_FIXTURE.tenantName],
      );
      await admin.query(
        `INSERT INTO symphony.organizations (id, tenant_id, name)
         VALUES ($1, $3, 'Disposable cooperative'),
                ($2, $4, 'Unrelated cooperative')`,
        [targetOrganizationId, otherOrganizationId, targetTenantId, otherTenantId],
      );
      await admin.query(
        `INSERT INTO symphony.users (id, tenant_id, email, email_normalized, status)
         VALUES ($1, $3, 'wp42-target@example.test', 'wp42-target@example.test', 'active'),
                ($2, $4, 'wp42-other@example.test', 'wp42-other@example.test', 'active')`,
        [targetUserId, otherUserId, targetTenantId, otherTenantId],
      );
      await admin.query(
        `INSERT INTO symphony.auth_sessions
           (token_hash, csrf_hash, tenant_id, user_id, device_id, issued_at, absolute_expires_at)
         VALUES ($1, $2, $3, $4, 'wp4.2-target', transaction_timestamp(), transaction_timestamp() + interval '12 hours'),
                ($5, $6, $7, $8, 'wp4.2-other', transaction_timestamp(), transaction_timestamp() + interval '12 hours')`,
        [targetSessionTokenHash, targetSessionCsrfHash, targetTenantId, targetUserId,
          otherSessionTokenHash, otherSessionCsrfHash, otherTenantId, otherUserId],
      );
      await admin.query(
        `INSERT INTO symphony.aggregate_states (id, tenant_id, aggregate_type, version, state)
         VALUES ($2, $1, 'test', 1, '{}'::jsonb), ($4, $3, 'test', 1, '{}'::jsonb)`,
        [targetTenantId, 'a4000000-0000-4000-8000-000000000001', otherTenantId, 'a4000000-0000-4000-8000-000000000002'],
      );
    } finally {
      await admin.query('COMMIT');
    }
  }

  async function tenantSnapshot(tenantId: string): Promise<Record<string, number>> {
    const tables = ['tenants', 'organizations', 'users', 'aggregate_states', 'auth_sessions'];
    const snapshot: Record<string, number> = {};
    for (const table of tables) {
      const query = table === 'tenants'
        ? `SELECT count(*)::int AS count FROM symphony.tenants WHERE id=$1::uuid`
        : `SELECT count(*)::int AS count FROM symphony.${table} WHERE tenant_id=$1::uuid`;
      const result = await admin.query<{ count: number }>(query, [tenantId]);
      snapshot[table] = result.rows[0]!.count;
    }
    return snapshot;
  }

  it('deletes only the fixed synthetic tenant, restores its deterministic baseline, preserves unrelated rows and catalogues, and audits success', async () => {
    await installPrePurgeState();
    const sessionBefore = await admin.query(
      `SELECT token_hash, csrf_hash, issued_at, absolute_expires_at
         FROM symphony.auth_sessions WHERE token_hash=$1`, [targetSessionTokenHash],
    );
    const catalogBefore = await admin.query(`SELECT module_code, status FROM symphony.capability_registry ORDER BY module_code`);
    const unrelatedBefore = await tenantSnapshot(otherTenantId);
    const result = await runPurge({ actorIdentity: 'wp4.2-integration-test' });

    expect(result.targetTenantId).toBe(targetTenantId);
    expect(await tenantSnapshot(targetTenantId)).toEqual({ tenants: 1, organizations: 1, users: 0, aggregate_states: 0, auth_sessions: 0 });
    expect(await tenantSnapshot(otherTenantId)).toEqual(unrelatedBefore);
    const sessionHistory = await admin.query<{
      token_hash: Buffer; csrf_hash: Buffer; tenant_id: string | null; user_id: string | null; device_id: string | null;
      temporary_credential_id: string | null; forced_change_required: boolean; revoked_at: Date | null;
      issued_at: Date; absolute_expires_at: Date;
    }>(`SELECT token_hash, csrf_hash, tenant_id, user_id, device_id, temporary_credential_id, forced_change_required, revoked_at,
              issued_at, absolute_expires_at
          FROM symphony.auth_sessions WHERE token_hash=$1`, [targetSessionTokenHash]);
    expect(sessionHistory.rows).toHaveLength(1);
    expect(sessionHistory.rows[0]).toMatchObject(sessionBefore.rows[0]);
    expect(sessionHistory.rows[0]).toMatchObject({
      token_hash: targetSessionTokenHash,
      csrf_hash: targetSessionCsrfHash,
      tenant_id: null,
      user_id: null,
      device_id: null,
      temporary_credential_id: null,
      forced_change_required: false,
    });
    expect(sessionHistory.rows[0]?.revoked_at).toBeInstanceOf(Date);
    await expect(purger.query(`UPDATE symphony.auth_sessions SET revoked_at=transaction_timestamp()`))
      .rejects.toMatchObject({ code: '42501' });
    const otherSession = await admin.query<{ tenant_id: string; user_id: string; device_id: string; revoked_at: Date | null }>(
      `SELECT tenant_id, user_id, device_id, revoked_at FROM symphony.auth_sessions WHERE token_hash=$1`, [otherSessionTokenHash],
    );
    expect(otherSession.rows).toMatchObject([{ tenant_id: otherTenantId, user_id: otherUserId, device_id: 'wp4.2-other', revoked_at: null }]);
    expect(await admin.query(`SELECT module_code, status FROM symphony.capability_registry ORDER BY module_code`)).toEqual(catalogBefore);
    const audit = await admin.query<{ actor_identity: string; target_database: string; target_schema: string; operation_version: string; table_counts: object }>(
      `SELECT actor_identity, target_database, target_schema, operation_version, table_counts
         FROM symphony.purge_audit ORDER BY recorded_at DESC, id DESC LIMIT 1`,
    );
    expect(audit.rows[0]).toMatchObject({
      actor_identity: 'wp4.2-integration-test',
      target_database: 'symphony_phase1_test',
      target_schema: 'symphony',
      operation_version: 'phase1-purge-seed-v1',
    });
    expect(Object.keys(audit.rows[0]!.table_counts).length).toBeGreaterThan(0);
  }, 30_000);

  it('rolls back deletion, deterministic reseed, and success audit together after injected failure', async () => {
    await installPrePurgeState();
    const targetBefore = await tenantSnapshot(targetTenantId);
    const sessionBefore = await admin.query(
      `SELECT token_hash, csrf_hash, tenant_id, user_id, device_id, revoked_at, issued_at, absolute_expires_at
         FROM symphony.auth_sessions WHERE token_hash=$1`, [targetSessionTokenHash],
    );
    const auditBefore = await admin.query<{ count: number }>('SELECT count(*)::int AS count FROM symphony.purge_audit');

    await expect(runPurge({
      actorIdentity: 'wp4.2-integration-test',
      injectFailureAfterAudit: true,
    })).rejects.toThrow('injected WP4.2 failure');

    expect(await tenantSnapshot(targetTenantId)).toEqual(targetBefore);
    expect(await admin.query(
      `SELECT token_hash, csrf_hash, tenant_id, user_id, device_id, revoked_at, issued_at, absolute_expires_at
         FROM symphony.auth_sessions WHERE token_hash=$1`, [targetSessionTokenHash],
    )).toEqual(sessionBefore);
    expect(await admin.query('SELECT count(*)::int AS count FROM symphony.purge_audit')).toEqual(auditBefore);
  }, 30_000);

  it('is repeatable: a second run leaves one deterministic fixture and commits a second audit record', async () => {
    await installPrePurgeState();
    await runPurge({ actorIdentity: 'wp4.2-integration-test' });
    const first = await tenantSnapshot(targetTenantId);
    await runPurge({ actorIdentity: 'wp4.2-integration-test' });

    expect(await tenantSnapshot(targetTenantId)).toEqual(first);
    const auditCount = await admin.query<{ count: number }>(
      `SELECT count(*)::int AS count FROM symphony.purge_audit WHERE actor_identity='wp4.2-integration-test'`,
    );
    expect(auditCount.rows[0]?.count).toBeGreaterThanOrEqual(2);
  }, 30_000);

  it('refuses a conflicting tenant anchor before deleting data or writing success audit', async () => {
    await installPrePurgeState();
    const targetBefore = await tenantSnapshot(targetTenantId);
    const auditBefore = await admin.query<{ count: number }>('SELECT count(*)::int AS count FROM symphony.purge_audit');
    await admin.query('UPDATE symphony.tenants SET name=$2 WHERE id=$1::uuid', [targetTenantId, 'unexpected tenant anchor']);

    await expect(runPurge({ actorIdentity: 'wp4.2-integration-test' }))
      .rejects.toThrow('Fixed synthetic tenant anchor has an unexpected name');

    expect(await tenantSnapshot(targetTenantId)).toEqual(targetBefore);
    expect(await admin.query('SELECT count(*)::int AS count FROM symphony.purge_audit')).toEqual(auditBefore);
  }, 30_000);

  it('cannot mutate or erase the successful purge audit ledger', async () => {
    await expect(purger.query(`UPDATE symphony.purge_audit SET actor_identity='tampered'`)).rejects.toMatchObject({ code: '42501' });
    await expect(purger.query(`DELETE FROM symphony.purge_audit`)).rejects.toMatchObject({ code: '42501' });
  });

  it('fails closed for unset or mismatched tenant context at the database policy boundary', async () => {
    await installPrePurgeState();
    const client = await purger.connect();
    try {
      await client.query('BEGIN');
      await client.query('RESET app.tenant_id');
      const unset = await client.query('DELETE FROM symphony.aggregate_states WHERE true RETURNING id');
      expect(unset.rowCount).toBe(0);
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [otherTenantId]);
      const mismatch = await client.query('DELETE FROM symphony.aggregate_states WHERE true RETURNING id');
      expect(mismatch.rowCount).toBe(0);
      await client.query('SAVEPOINT wrong_tenant_unlink_call');
      await expect(client.query('SELECT symphony.revoke_unlink_test_tenant_sessions()'))
        .rejects.toMatchObject({ code: '42501' });
      await client.query('ROLLBACK TO SAVEPOINT wrong_tenant_unlink_call');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [targetTenantId]);
      const target = await client.query('DELETE FROM symphony.aggregate_states WHERE true RETURNING id');
      expect(target.rowCount).toBe(1);
      expect(target.rows[0]?.id).toBe('a4000000-0000-4000-8000-000000000001');
      await client.query('ROLLBACK');
    } finally {
      client.release();
    }
  });
});
