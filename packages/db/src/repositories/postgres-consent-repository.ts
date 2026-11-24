import type { Pool, PoolClient } from 'pg';

export type PersistedLawfulBasis = 'consent' | 'legal_obligation' | 'contract';

export interface ConsentGrantInput {
  readonly tenantId: string;
  readonly actorUserId: string;
  readonly organizationId: string;
  readonly personId: string;
  readonly purpose: string;
  readonly lawfulBasis: PersistedLawfulBasis;
  readonly grantedAt: Date;
  readonly evidenceRef: string | null;
}

export interface ConsentScope {
  readonly tenantId: string;
  readonly personId: string;
  readonly purpose: string;
}

export interface ConsentWithdrawalInput extends ConsentScope {
  readonly actorUserId: string;
  readonly withdrawnAt: Date;
}

export class ConsentTransitionError extends Error {
  constructor(readonly code: 'ACTOR_UNAUTHORIZED' | 'SUBJECT_UNAVAILABLE' | 'CONSENT_NOT_ACTIVE' | 'CONSENT_REGRANT_REQUIRES_NEW_FLOW' | 'CONSENT_BASIS_CONFLICT' | 'CANNOT_WITHDRAW_LEGAL_OBLIGATION') {
    super(code);
    this.name = 'ConsentTransitionError';
  }
}

/** PostgreSQL source of truth for the minimum consent facts required by PRV-001. */
export class PostgresConsentRepository {
  constructor(private readonly pool: Pool) {}

  async record(input: ConsentGrantInput): Promise<void> {
    if (!input.tenantId || !input.actorUserId || !input.organizationId || !input.personId || !input.purpose.trim() || !Number.isFinite(input.grantedAt.getTime())) {
      throw new TypeError('Consent grant is invalid');
    }
    await this.inTenantTransaction(input.tenantId, async (client) => {
      const authority = await client.query(
        `SELECT 1 FROM symphony.enrolment_sessions
          WHERE tenant_id = $1::uuid AND enroller_user_id = $2::uuid AND organization_id = $3::uuid
            AND started_at <= transaction_timestamp() AND closed_at IS NULL
          LIMIT 1`,
        [input.tenantId, input.actorUserId, input.organizationId],
      );
      if (authority.rowCount !== 1) throw new ConsentTransitionError('ACTOR_UNAUTHORIZED');
      const person = await client.query(
        'SELECT 1 FROM symphony.persons WHERE id = $1::uuid AND tenant_id = $2::uuid',
        [input.personId, input.tenantId],
      );
      if (person.rowCount !== 1) throw new ConsentTransitionError('SUBJECT_UNAVAILABLE');
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [
        `${input.tenantId}:${input.personId}:${input.purpose}`,
      ]);
      const current = await client.query<{ lawful_basis: string; evidence_ref: string | null; withdrawn_at: Date | null }>(
        `SELECT lawful_basis, evidence_ref, withdrawn_at FROM symphony.consent_records
          WHERE person_id = $1::uuid AND purpose = $2
          ORDER BY granted_at DESC, id DESC LIMIT 1 FOR UPDATE`,
        [input.personId, input.purpose],
      );
      const previous = current.rows[0];
      if (previous) {
        if (previous.lawful_basis !== input.lawfulBasis || previous.evidence_ref !== input.evidenceRef) {
          throw new ConsentTransitionError('CONSENT_BASIS_CONFLICT');
        }
        if (previous.withdrawn_at !== null) throw new ConsentTransitionError('CONSENT_REGRANT_REQUIRES_NEW_FLOW');
        return;
      }
      await client.query(
        `INSERT INTO symphony.consent_records (person_id, purpose, lawful_basis, granted_at, evidence_ref)
         VALUES ($1::uuid, $2, $3, $4, $5)`,
        [input.personId, input.purpose, input.lawfulBasis, input.grantedAt, input.evidenceRef],
      );
    });
  }

  async hasActive(scope: ConsentScope): Promise<boolean> {
    return this.withTenantTransaction(scope.tenantId, (client) => this.hasActiveInTransaction(client, scope));
  }

  /** Use inside the same transaction as consent-dependent personal-data writes. */
  async hasActiveInTransaction(client: PoolClient, scope: ConsentScope): Promise<boolean> {
    const result = await client.query<{ lawful_basis: string; withdrawn_at: Date | null }>(
      `SELECT c.lawful_basis, c.withdrawn_at
         FROM symphony.consent_records c
         JOIN symphony.persons p ON p.id = c.person_id
        WHERE c.person_id = $1::uuid AND p.tenant_id = $2::uuid AND c.purpose = $3
        ORDER BY c.granted_at DESC, c.id DESC
        LIMIT 1`,
      [scope.personId, scope.tenantId, scope.purpose],
    );
    return result.rows[0]?.lawful_basis !== undefined && result.rows[0]?.withdrawn_at === null;
  }

  /** Transaction boundary for a service that must check consent and write PII atomically. */
  async withTenantTransaction<T>(tenantId: string, work: (client: PoolClient) => Promise<T>): Promise<T> {
    return this.inTenantTransaction(tenantId, work);
  }

  async withdraw(input: ConsentWithdrawalInput): Promise<void> {
    if (!Number.isFinite(input.withdrawnAt.getTime())) throw new TypeError('Consent withdrawal is invalid');
    await this.inTenantTransaction(input.tenantId, async (client) => {
      const currentLink = await client.query(
        `SELECT 1 FROM symphony.user_person_links
          WHERE tenant_id = $1::uuid AND user_id = $2::uuid AND person_id = $3::uuid AND unlinked_at IS NULL
          LIMIT 1`,
        [input.tenantId, input.actorUserId, input.personId],
      );
      if (currentLink.rowCount !== 1) throw new ConsentTransitionError('ACTOR_UNAUTHORIZED');
      const current = await client.query<{ id: string; lawful_basis: string; withdrawn_at: Date | null }>(
        `SELECT c.id, c.lawful_basis, c.withdrawn_at
           FROM symphony.consent_records c
           JOIN symphony.persons p ON p.id = c.person_id
          WHERE c.person_id = $1::uuid AND p.tenant_id = $2::uuid AND c.purpose = $3
          ORDER BY c.granted_at DESC, c.id DESC
          LIMIT 1
          FOR UPDATE OF c`,
        [input.personId, input.tenantId, input.purpose],
      );
      const row = current.rows[0];
      if (!row || row.withdrawn_at) throw new ConsentTransitionError('CONSENT_NOT_ACTIVE');
      if (row.lawful_basis !== 'consent') throw new ConsentTransitionError('CANNOT_WITHDRAW_LEGAL_OBLIGATION');
      await client.query('UPDATE symphony.consent_records SET withdrawn_at = $2 WHERE id = $1::uuid', [row.id, input.withdrawnAt]);
    });
  }

  private async inTenantTransaction<T>(tenantId: string, work: (client: PoolClient) => Promise<T>): Promise<T> {
    if (!tenantId) throw new TypeError('Tenant context is required');
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }
}
