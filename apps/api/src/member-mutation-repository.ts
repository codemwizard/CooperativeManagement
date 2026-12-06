import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import type { KeyProvider, IndexedIdentifierType } from '@symphony/domain';
import type { PostgresIdentifierRepository } from '@symphony/db';
import type { MemberMutationRepository } from './routes/members.js';

export class MemberMutationPersistenceError extends Error {
  constructor(readonly code: 'ACTOR_UNAUTHORIZED' | 'SUBJECT_UNAVAILABLE' | 'CONSENT_REQUIRED' | 'MEMBERSHIP_EXISTS' | 'KEY_UNAVAILABLE' | 'IDENTIFIER_INVALID') {
    super(code);
    this.name = 'MemberMutationPersistenceError';
  }
}

/** D-24 member add/edit adapter; writes a pending membership, never a verification transition. */
export class PostgresMemberMutationRepository implements MemberMutationRepository {
  constructor(
    private readonly pool: Pool,
    private readonly keys: Pick<KeyProvider, 'encrypt'>,
    private readonly identifiers: PostgresIdentifierRepository,
  ) {}

  async list(input: { tenantId: string; organizationId: string }): Promise<readonly {
    membershipId: string; memberReference: string; identifierDisplay: string;
  }[]> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [input.tenantId]);
      const result = await client.query<{
        membership_id: string; pseudonym_id: string; has_nrc: boolean;
      }>(
        `SELECT m.id AS membership_id,p.pseudonym_id,
                EXISTS(SELECT 1 FROM symphony.person_identifiers i
                        WHERE i.person_id=p.id AND i.identifier_type='nrc') AS has_nrc
           FROM symphony.organization_memberships m
           JOIN symphony.persons p ON p.id=m.person_id AND p.tenant_id=m.tenant_id
          WHERE m.tenant_id=$1::uuid AND m.organization_id=$2::uuid
            AND m.status IN ('pending','active') AND m.ended_at IS NULL
          ORDER BY p.pseudonym_id COLLATE "C",m.id`, [input.tenantId,input.organizationId],
      );
      await client.query('COMMIT');
      return result.rows.map((row) => ({
        membershipId: row.membership_id,
        memberReference: row.pseudonym_id,
        identifierDisplay: row.has_nrc ? 'masked, reveal on need' : 'not recorded',
      }));
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally { client.release(); }
  }

  async add(input: Parameters<MemberMutationRepository['add']>[0]): Promise<{ membershipId: string; personId: string }> {
    return this.transaction(input.tenantId, async (client) => {
      await this.assertWriteAuthority(client, input);
      const person = await client.query<{ pseudonym_id: string }>(
        `SELECT p.pseudonym_id FROM symphony.persons p
          JOIN symphony.organizations o ON o.id=$3::uuid AND o.tenant_id=p.tenant_id
         WHERE p.id=$1::uuid AND p.tenant_id=$2::uuid AND o.organization_kind='cooperative'`,
        [input.personId, input.tenantId, input.organizationId],
      );
      const pseudonymId = person.rows[0]?.pseudonym_id;
      if (!pseudonymId) throw new MemberMutationPersistenceError('SUBJECT_UNAVAILABLE');
      await this.assertConsent(client, input.tenantId, input.personId);
      const membershipId = randomUUID();
      await client.query(
        'SELECT symphony.create_pending_member_membership($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::uuid)',
        [membershipId, input.tenantId, input.organizationId, input.personId, input.actorUserId],
      );
      await this.writeName(client, input.personId, input.name);
      await this.identifiers.addInTransaction(client, {
        tenantId: input.tenantId, actorUserId: input.actorUserId, organizationId: input.organizationId,
        personId: input.personId, purpose: 'cooperative_record_keeping',
        type: input.identifierType as IndexedIdentifierType, value: input.identifier,
      });
      await this.writeEvent(client, input.tenantId, membershipId, 'MemberAdded', pseudonymId);
      return { membershipId, personId: input.personId };
    });
  }

  async edit(input: Parameters<MemberMutationRepository['edit']>[0]): Promise<void> {
    await this.transaction(input.tenantId, async (client) => {
      await this.assertWriteAuthority(client, input);
      const membership = await client.query<{ id: string; pseudonym_id: string }>(
        `SELECT m.id,p.pseudonym_id FROM symphony.organization_memberships m
          JOIN symphony.persons p ON p.id=m.person_id AND p.tenant_id=m.tenant_id
         WHERE m.tenant_id=$1::uuid AND m.organization_id=$2::uuid AND m.person_id=$3::uuid
           AND m.status IN ('pending','active') AND m.ended_at IS NULL LIMIT 1`,
        [input.tenantId, input.organizationId, input.personId],
      );
      const row = membership.rows[0];
      if (!row) throw new MemberMutationPersistenceError('SUBJECT_UNAVAILABLE');
      await this.assertConsent(client, input.tenantId, input.personId);
      await this.writeName(client, input.personId, input.name);
      await this.writeEvent(client, input.tenantId, row.id, 'MemberEdited', row.pseudonym_id);
    });
  }

  private async assertWriteAuthority(client: PoolClient, input: { tenantId: string; actorUserId: string; organizationId: string }): Promise<void> {
    const result = await client.query(
      `SELECT 1 FROM symphony.enrolment_sessions
        WHERE tenant_id=$1::uuid AND enroller_user_id=$2::uuid AND organization_id=$3::uuid
          AND started_at<=transaction_timestamp() AND closed_at IS NULL LIMIT 1`,
      [input.tenantId, input.actorUserId, input.organizationId],
    );
    if (result.rowCount !== 1) throw new MemberMutationPersistenceError('ACTOR_UNAUTHORIZED');
  }

  private async assertConsent(client: PoolClient, tenantId: string, personId: string): Promise<void> {
    const result = await client.query(
      `SELECT 1 FROM symphony.consent_records c JOIN symphony.persons p ON p.id=c.person_id
        WHERE p.tenant_id=$1::uuid AND c.person_id=$2::uuid AND c.purpose='cooperative_record_keeping'
          AND c.lawful_basis='consent' AND c.withdrawn_at IS NULL LIMIT 1`,
      [tenantId, personId],
    );
    if (result.rowCount !== 1) throw new MemberMutationPersistenceError('CONSENT_REQUIRED');
  }

  private async writeName(client: PoolClient, personId: string, name: string): Promise<void> {
    const ciphertext = await this.keys.encrypt(Buffer.from(name, 'utf8'), personId);
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [`person-name:${personId}`]);
    const updated = await client.query(
      `UPDATE symphony.person_pii_vault SET encrypted_value=$2,key_ref=$3,created_at=transaction_timestamp()
        WHERE person_id=$1::uuid AND field_name='name'`,
      [personId, ciphertext, personId],
    );
    if (updated.rowCount === 0) {
      await client.query(
        `INSERT INTO symphony.person_pii_vault (person_id,field_name,encrypted_value,key_ref)
         VALUES ($1::uuid,'name',$2,$3)`,
        [personId, ciphertext, personId],
      );
    }
  }

  private async writeEvent(client: PoolClient, tenantId: string, membershipId: string, eventType: string, pseudonymId: string): Promise<void> {
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [`member-event:${membershipId}`]);
    const sequence = await client.query<{ next_sequence: string }>(
      `SELECT (COALESCE(MAX(sequence),0)+1)::text AS next_sequence
         FROM symphony.domain_events WHERE tenant_id=$1::uuid AND aggregate_id=$2::uuid`,
      [tenantId, membershipId],
    );
    const eventId = randomUUID();
    await client.query(
      `INSERT INTO symphony.domain_events
        (id,tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
       VALUES ($1::uuid,$2::uuid,$3::uuid,'organization_membership',$4,$5::jsonb,transaction_timestamp(),$6::bigint)`,
      [eventId, tenantId, membershipId, eventType, JSON.stringify({ personId: pseudonymId }), sequence.rows[0]!.next_sequence],
    );
    await client.query('SELECT symphony.enqueue_command_outbox_message($1::uuid,$2::uuid)', [randomUUID(), eventId]);
  }

  private async transaction<T>(tenantId: string, run: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [tenantId]);
      const result = await run(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof MemberMutationPersistenceError) throw error;
      if (typeof error === 'object' && error !== null && 'code' in error
        && ['KEY_UNAVAILABLE', 'KEY_NOT_FOUND', 'KEY_DELETED'].includes(String((error as {code:string}).code))) {
        throw new MemberMutationPersistenceError('KEY_UNAVAILABLE');
      }
      if (typeof error === 'object' && error !== null && 'code' in error && (error as {code:string}).code === '23505') {
        throw new MemberMutationPersistenceError('MEMBERSHIP_EXISTS');
      }
      throw error;
    } finally { client.release(); }
  }
}
