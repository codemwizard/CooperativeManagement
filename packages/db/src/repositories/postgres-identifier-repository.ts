import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import { createIdentifierBlindIndex, trimApprovedIdentifierEdgeWhitespace, type BlindIndexKey, type IdentifierCryptoProvider, type IndexedIdentifierType } from '@symphony/domain';

export class IdentifierPersistenceError extends Error {
  constructor(readonly code: 'CONSENT_REQUIRED' | 'ACTOR_UNAUTHORIZED' | 'SUBJECT_UNAVAILABLE' | 'KEY_UNAVAILABLE' | 'REVIEW_RATE_LIMITED' | 'ROTATION_INCOMPLETE') {
    super(code);
    this.name = 'IdentifierPersistenceError';
  }
}

export interface IdentifierKeyRing {
  readonly active: BlindIndexKey;
  readonly supported: readonly BlindIndexKey[];
}

export interface IdentifierInput {
  readonly tenantId: string;
  readonly personId: string;
  readonly organizationId: string;
  readonly actorUserId: string;
  readonly purpose: 'cooperative_record_keeping';
  readonly type: IndexedIdentifierType;
  readonly value: string;
}

export interface DuplicateCandidate {
  readonly personId: string;
  readonly identifierId: string;
}

/** Tenant scoped encrypted identifier persistence and advisory duplicate review. */
export class PostgresIdentifierRepository {
  constructor(
    private readonly pool: Pool,
    private readonly encryption: IdentifierCryptoProvider,
    private readonly indexKeys: IdentifierKeyRing,
  ) {
    const versions = new Set(indexKeys.supported.map((key) => key.version));
    if (!versions.has(indexKeys.active.version) || versions.size !== indexKeys.supported.length || indexKeys.supported.length < 1 || indexKeys.supported.length > 2) {
      throw new TypeError('Supported blind-index key ring is invalid');
    }
    for (const key of indexKeys.supported) {
      if ((!key.secret || key.secret.length === 0) && !encryption.hmacWithVersion) throw new TypeError('Blind-index key is unavailable');
    }
  }

  async add(input: IdentifierInput): Promise<{ identifierId: string; candidates: readonly DuplicateCandidate[] }> {
    return this.inTenantTransaction(input.tenantId, (client) => this.addInTransaction(client, input));
  }

  /** Add an identifier within a caller-owned tenant transaction. */
  async addInTransaction(client: PoolClient, input: IdentifierInput): Promise<{ identifierId: string; candidates: readonly DuplicateCandidate[] }> {
    await this.assertAuthorityAndConsent(client, input);
    const audit = await this.beginReviewAudit(client, input.tenantId, input.actorUserId);
    if (audit.limited) throw new IdentifierPersistenceError('REVIEW_RATE_LIMITED');
    const identifierId = randomUUID();
    const blindIndex = await createIdentifierBlindIndex(this.encryption, {
      tenantId: input.tenantId, type: input.type, value: input.value, key: this.indexKeys.active,
    });
    const candidates = await this.findCandidatesInTransaction(client, input.tenantId, input.type, input.value, input.personId);
    const encrypted = await this.encryption.encrypt(Buffer.from(trimApprovedIdentifierEdgeWhitespace(input.value), 'utf8'), identifierId);
    await client.query(
      `INSERT INTO symphony.person_identifiers
        (id, person_id, identifier_type, identifier_encrypted, blind_index, encryption_key_version, blind_index_key_version)
       VALUES ($1::uuid,$2::uuid,$3,$4,$5,$6,$7)`,
      [identifierId, input.personId, input.type, encrypted, blindIndex.value, this.encryption.ciphertextKeyVersion?.(encrypted) ?? this.encryption.metadata.key_version, blindIndex.keyVersion],
    );
    await this.finishReviewAudit(client, audit.attemptId, 'reviewed');
    return { identifierId, candidates };
  }

  async review(input: Pick<IdentifierInput, 'tenantId' | 'personId' | 'organizationId' | 'actorUserId' | 'purpose' | 'type' | 'value'>): Promise<readonly DuplicateCandidate[]> {
    const outcome = await this.inTenantTransaction(input.tenantId, async (client) => {
      await this.assertAuthorityAndConsent(client, input);
      const audit = await this.beginReviewAudit(client, input.tenantId, input.actorUserId);
      if (audit.limited) return { limited: true as const };
      const candidates = await this.findCandidatesInTransaction(client, input.tenantId, input.type, input.value, input.personId);
      await this.finishReviewAudit(client, audit.attemptId, 'reviewed');
      return { limited: false as const, candidates };
    });
    if (outcome.limited) throw new IdentifierPersistenceError('REVIEW_RATE_LIMITED');
    return outcome.candidates;
  }

  /** Re-index at most maxRows for one tenant; repeat until canRetireBlindIndexVersion is true. */
  async reindexTenant(tenantId: string, maxRows = 100): Promise<number> {
    if (!Number.isInteger(maxRows) || maxRows < 1 || maxRows > 500) {
      throw new RangeError('Identifier re-index batch must be between 1 and 500 rows');
    }
    return this.inTenantTransaction(tenantId, async (client) => {
      const supported = new Set(this.indexKeys.supported.map((key) => key.version));
      const versions = await client.query<{ blind_index_key_version: string }>(
        `SELECT DISTINCT i.blind_index_key_version
           FROM symphony.person_identifiers i
           JOIN symphony.persons p ON p.id=i.person_id
          WHERE p.tenant_id=$1::uuid AND i.blind_index_key_version IS NOT NULL`,
        [tenantId],
      );
      if (versions.rows.some((row) => !supported.has(row.blind_index_key_version))) {
        throw new IdentifierPersistenceError('KEY_UNAVAILABLE');
      }
      const priorVersions = this.indexKeys.supported
        .map((key) => key.version)
        .filter((version) => version !== this.indexKeys.active.version);
      if (priorVersions.length === 0) return 0;
      const result = await client.query<{
        id: string;
        identifier_type: IndexedIdentifierType;
        identifier_encrypted: Buffer;
        blind_index_key_version: string | null;
      }>(
        `SELECT i.id, i.identifier_type, i.identifier_encrypted, i.blind_index_key_version
           FROM symphony.person_identifiers i
           JOIN symphony.persons p ON p.id=i.person_id
          WHERE p.tenant_id=$1::uuid
            AND i.blind_index_key_version = ANY($2::text[])
          ORDER BY i.id
          LIMIT $3
          FOR UPDATE OF i`,
        [tenantId, priorVersions, maxRows],
      );
      for (const row of result.rows) {
        if (!row.blind_index_key_version || !supported.has(row.blind_index_key_version)) {
          throw new IdentifierPersistenceError('KEY_UNAVAILABLE');
        }
        const plaintext = await this.encryption.decrypt(row.identifier_encrypted, row.id);
        const blindIndex = await createIdentifierBlindIndex(this.encryption, {
          tenantId,
          type: row.identifier_type,
          value: plaintext.toString('utf8'),
          key: this.indexKeys.active,
        });
        await client.query(
          `UPDATE symphony.person_identifiers
              SET blind_index=$2, blind_index_key_version=$3
            WHERE id=$1::uuid AND blind_index_key_version=$4`,
          [row.id, blindIndex.value, this.indexKeys.active.version, row.blind_index_key_version],
        );
      }
      return result.rowCount ?? 0;
    });
  }

  /** True only when a supported non-active version has no rows left for this tenant. */
  async canRetireBlindIndexVersion(tenantId: string, version: string): Promise<boolean> {
    if (version === this.indexKeys.active.version || !this.indexKeys.supported.some((key) => key.version === version)) {
      throw new TypeError('Retiring blind-index version must be supported and non-active');
    }
    return this.inTenantTransaction(tenantId, async (client) => {
      const result = await client.query(
        `SELECT 1 FROM symphony.person_identifiers i
           JOIN symphony.persons p ON p.id=i.person_id
          WHERE p.tenant_id=$1::uuid AND i.blind_index_key_version=$2
          LIMIT 1`,
        [tenantId, version],
      );
      return result.rowCount === 0;
    });
  }

  /** Persist an append-only completion record only after a tenant-scoped zero-row proof. */
  async recordRotationCompletionAudit(tenantId: string, retiringVersion: string, rowsReindexed: number, batchCount: number): Promise<string> {
    if (retiringVersion === this.indexKeys.active.version || !this.indexKeys.supported.some((key) => key.version === retiringVersion)) {
      throw new TypeError('Retiring blind-index version must be supported and non-active');
    }
    if (!Number.isSafeInteger(rowsReindexed) || rowsReindexed < 0 || !Number.isSafeInteger(batchCount) || batchCount < 1) {
      throw new RangeError('Rotation audit row and batch counts are invalid');
    }
    return this.inTenantTransaction(tenantId, async (client) => {
      const remaining = await client.query(
        `SELECT 1 FROM symphony.person_identifiers i
           JOIN symphony.persons p ON p.id=i.person_id
          WHERE p.tenant_id=$1::uuid AND i.blind_index_key_version=$2
          LIMIT 1`,
        [tenantId, retiringVersion],
      );
      if (remaining.rowCount !== 0) throw new IdentifierPersistenceError('ROTATION_INCOMPLETE');
      const auditId = randomUUID();
      await client.query(
        `INSERT INTO symphony.identifier_index_rotation_audit
          (id,tenant_id,tenant_fk,retiring_key_version,active_key_version,rows_reindexed,batch_count)
         VALUES ($1::uuid,$2::uuid,$2::uuid,$3,$4,$5,$6)`,
        [auditId, tenantId, retiringVersion, this.indexKeys.active.version, rowsReindexed, batchCount],
      );
      return auditId;
    });
  }

  private async beginReviewAudit(client: PoolClient, tenantId: string, actorUserId: string): Promise<{ attemptId: string; limited: boolean }> {
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [`identifier-review:${tenantId}:${actorUserId}`]);
    await client.query(
      `WITH expired AS (
         SELECT ctid FROM symphony.auth_attempt_events
          WHERE occurred_at <= clock_timestamp()-INTERVAL '15 minutes' LIMIT 500
       ) DELETE FROM symphony.auth_attempt_events e USING expired WHERE e.ctid=expired.ctid`,
    );
    const actorBytes = Buffer.from(actorUserId.replaceAll('-', ''), 'hex');
    const tenantBytes = Buffer.from(tenantId.replaceAll('-', ''), 'hex');
    const message = Buffer.concat([Buffer.from('phase1-identifier-review-actor-v1\0', 'ascii'), tenantBytes, actorBytes]);
    const actorHashes = await Promise.all(this.indexKeys.supported.map(async (key) => {
      const digest = this.encryption.hmacWithVersion
        ? await this.encryption.hmacWithVersion(message, key.version)
        : key.secret ? await this.encryption.hmac(message, key.secret) : undefined;
      if (!digest || digest.length !== 32) throw new IdentifierPersistenceError('KEY_UNAVAILABLE');
      return digest;
    }));
    const count = await client.query<{ total: number }>(
      `SELECT count(DISTINCT attempt_id)::int AS total FROM symphony.auth_attempt_events
        WHERE dimension='identifier_review' AND occurred_at > clock_timestamp()-INTERVAL '5 minutes'
          AND identity_hmac = ANY($1::bytea[])`,
      [actorHashes],
    );
    const attemptId = randomUUID();
    const limited = (count.rows[0]?.total ?? 0) >= 20;
    await client.query(
      `INSERT INTO symphony.auth_attempt_events (attempt_id,dimension,identity_hmac,state)
       SELECT $1::uuid,'identifier_review',hash,$3 FROM unnest($2::bytea[]) AS hash`,
      [attemptId, actorHashes, limited ? 'rate_limited' : 'reserved'],
    );
    return { attemptId, limited };
  }

  private async finishReviewAudit(client: PoolClient, attemptId: string, state: 'reviewed'): Promise<void> {
    await client.query(
      `UPDATE symphony.auth_attempt_events SET state=$2
        WHERE attempt_id=$1::uuid AND dimension='identifier_review' AND state='reserved'`,
      [attemptId, state],
    );
  }

  private async assertAuthorityAndConsent(client: PoolClient, input: IdentifierInput): Promise<void> {
    const authority = await client.query(
      `SELECT 1 FROM symphony.enrolment_sessions
        WHERE tenant_id=$1::uuid AND organization_id=$2::uuid AND enroller_user_id=$3::uuid
          AND started_at <= transaction_timestamp() AND closed_at IS NULL LIMIT 1`,
      [input.tenantId, input.organizationId, input.actorUserId],
    );
    if (authority.rowCount !== 1) throw new IdentifierPersistenceError('ACTOR_UNAUTHORIZED');
    const subject = await client.query('SELECT 1 FROM symphony.persons WHERE id=$1::uuid AND tenant_id=$2::uuid', [input.personId, input.tenantId]);
    if (subject.rowCount !== 1) throw new IdentifierPersistenceError('SUBJECT_UNAVAILABLE');
    const consent = await client.query(
      `SELECT 1 FROM symphony.consent_records c JOIN symphony.persons p ON p.id=c.person_id
        WHERE c.person_id=$1::uuid AND p.tenant_id=$2::uuid AND c.purpose=$3
          AND c.lawful_basis='consent' AND c.withdrawn_at IS NULL LIMIT 1`,
      [input.personId, input.tenantId, input.purpose],
    );
    if (consent.rowCount !== 1) throw new IdentifierPersistenceError('CONSENT_REQUIRED');
  }

  private async findCandidatesInTransaction(client: PoolClient, tenantId: string, type: IndexedIdentifierType, value: string, excludePersonId: string): Promise<readonly DuplicateCandidate[]> {
    const versions = await client.query<{ blind_index_key_version: string }>(
      `SELECT DISTINCT i.blind_index_key_version FROM symphony.person_identifiers i
        JOIN symphony.persons p ON p.id=i.person_id
       WHERE p.tenant_id=$1::uuid AND i.identifier_type=$2 AND i.blind_index_key_version IS NOT NULL`,
      [tenantId, type],
    );
    const supported = new Set(this.indexKeys.supported.map((key) => key.version));
    if (versions.rows.some((row) => !supported.has(row.blind_index_key_version))) {
      throw new IdentifierPersistenceError('KEY_UNAVAILABLE');
    }
    const digests = await Promise.all(this.indexKeys.supported.map(async (key) => ({
      keyVersion: key.version,
      digest: (await createIdentifierBlindIndex(this.encryption, { tenantId, type, value, key })).value,
    })));
    const results: DuplicateCandidate[] = [];
    for (const entry of digests) {
      const rows = await client.query<{ person_id: string; id: string }>(
        `SELECT i.person_id, i.id FROM symphony.person_identifiers i
          JOIN symphony.persons p ON p.id=i.person_id
         WHERE p.tenant_id=$1::uuid AND i.identifier_type=$2 AND i.blind_index_key_version=$3
           AND i.blind_index=$4 AND i.person_id<>$5::uuid
         ORDER BY i.id`,
        [tenantId, type, entry.keyVersion, entry.digest, excludePersonId],
      );
      for (const row of rows.rows) results.push({ personId: row.person_id, identifierId: row.id });
    }
    return [...new Map(results.map((candidate) => [candidate.identifierId, candidate])).values()];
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
    } finally { client.release(); }
  }
}
