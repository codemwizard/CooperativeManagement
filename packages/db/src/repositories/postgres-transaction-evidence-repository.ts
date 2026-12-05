import type { Pool, PoolClient } from 'pg';
import { randomUUID } from 'node:crypto';

export interface CreateTransactionEvidenceInput {
  readonly tenantId: string;
  readonly organizationId: string;
  readonly actorUserId: string;
  readonly subjectRef: string;
  readonly transactionType: string;
  readonly occurredAt: Date;
  readonly amount: string | null;
  readonly currency: string | null;
  readonly sourceReference: string;
  readonly evidenceVersion: string;
  readonly evidenceHash: Buffer;
  readonly encryptedIdentityLink: Buffer;
  readonly identityKeyRef: string;
  readonly retentionBasis: string;
  readonly retentionStartAt: Date;
  readonly retentionUntil: Date;
}

export interface TransactionEvidenceRow {
  readonly id: string;
  readonly tenant_id: string;
  readonly organization_id: string;
  readonly subject_ref: string;
  readonly transaction_type: string;
  readonly occurred_at: Date;
  readonly amount: string | null;
  readonly currency: string | null;
  readonly source_reference: string;
  readonly evidence_version: string;
  readonly evidence_hash: Buffer;
  readonly encrypted_identity_link: Buffer | null;
  readonly identity_key_ref: string;
  readonly retention_basis: string;
  readonly retention_start_at: Date;
  readonly retention_until: Date;
  readonly legal_hold: boolean;
  readonly retention_conflict_review_required: boolean;
  readonly disposition: 'retained' | 'eligible' | 'shredded';
  readonly shredded_at: Date | null;
}

export class TransactionEvidenceError extends Error {
  constructor(readonly code: 'INVALID_INPUT' | 'ACTOR_UNAUTHORIZED' | 'NOT_FOUND' | 'RETENTION_NOT_ELIGIBLE' | 'LEGAL_HOLD_ACTIVE') {
    super(code);
    this.name = 'TransactionEvidenceError';
  }
}

/** Tenant-scoped evidentiary copy repository. OpenBao is called by the lifecycle service, never here. */
export class PostgresTransactionEvidenceRepository {
  constructor(private readonly pool: Pool) {}

  async create(input: CreateTransactionEvidenceInput): Promise<string> {
    if (!input.tenantId || !input.organizationId || !input.actorUserId || !input.subjectRef
      || !input.transactionType.trim() || !input.sourceReference.trim() || !input.evidenceVersion.trim()
      || input.evidenceHash.length !== 32 || !input.encryptedIdentityLink.length
      || !input.identityKeyRef
      || input.retentionUntil < input.retentionStartAt) throw new TransactionEvidenceError('INVALID_INPUT');
    const id = randomUUID();
    await this.inTenantTransaction(input.tenantId, async (client) => {
      const authority = await client.query(
        `SELECT 1 FROM symphony.enrolment_sessions e
          JOIN symphony.organizations o ON o.id=e.organization_id AND o.tenant_id=$1::uuid
         WHERE e.tenant_id=$1::uuid AND e.organization_id=$2::uuid AND e.enroller_user_id=$3::uuid
           AND e.started_at<=transaction_timestamp() AND e.closed_at IS NULL
           AND o.organization_kind='cooperative' LIMIT 1`,
        [input.tenantId, input.organizationId, input.actorUserId],
      );
      if (authority.rowCount !== 1) throw new TransactionEvidenceError('ACTOR_UNAUTHORIZED');
      await client.query(
        `INSERT INTO symphony.cooperative_transaction_evidence
          (id,tenant_id,organization_id,subject_ref,transaction_type,occurred_at,amount,currency,
           source_reference,evidence_version,evidence_hash,encrypted_identity_link,identity_key_ref,
           retention_basis,retention_start_at,retention_until,created_by)
         VALUES ($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6,$7,$8,$9,$10,$11,$12,$13::uuid,$14,$15,$16,$17::uuid)`,
        [id,input.tenantId,input.organizationId,input.subjectRef,input.transactionType,input.occurredAt,input.amount,input.currency,
          input.sourceReference,input.evidenceVersion,input.evidenceHash,input.encryptedIdentityLink,input.identityKeyRef,input.retentionBasis,
          input.retentionStartAt,input.retentionUntil,input.actorUserId],
      );
      await this.audit(client,input.tenantId,id,'created','succeeded',input.actorUserId,'CONTROLLER_APPROVED_RECORD');
    });
    return id;
  }

  async get(tenantId: string, id: string, actorUserId: string): Promise<TransactionEvidenceRow> {
    return this.inTenantTransaction(tenantId, async (client) => {
      const result = await client.query<TransactionEvidenceRow>(
        'SELECT * FROM symphony.cooperative_transaction_evidence WHERE tenant_id=$1::uuid AND id=$2::uuid', [tenantId,id],
      );
      const row = result.rows[0];
      if (!row) throw new TransactionEvidenceError('NOT_FOUND');
      await this.assertCooperativeActor(client,tenantId,row.organization_id,actorUserId);
      return row;
    });
  }

  async setLegalHold(tenantId: string, id: string, actorUserId: string, active: boolean): Promise<void> {
    await this.inTenantTransaction(tenantId, async (client) => {
      await this.assertEvidenceActor(client,tenantId,id,actorUserId);
      const result = await client.query(
        `UPDATE symphony.cooperative_transaction_evidence SET legal_hold=$3
          WHERE tenant_id=$1::uuid AND id=$2::uuid AND disposition<>'shredded' RETURNING id`, [tenantId,id,active],
      );
      if (result.rowCount !== 1) throw new TransactionEvidenceError('NOT_FOUND');
      await this.audit(client,tenantId,id,active?'hold_set':'hold_released','succeeded',actorUserId,active?'LEGAL_HOLD_ACTIVE':'LEGAL_HOLD_RELEASED');
    });
  }

  async markEligible(tenantId: string, id: string, actorUserId: string, evaluatedAt: Date): Promise<void> {
    await this.inTenantTransaction(tenantId, async (client) => {
      await this.assertEvidenceActor(client,tenantId,id,actorUserId);
      const result = await client.query(
        `UPDATE symphony.cooperative_transaction_evidence SET disposition='eligible'
          WHERE tenant_id=$1::uuid AND id=$2::uuid AND disposition='retained'
            AND legal_hold=FALSE AND retention_until<=$3 RETURNING id`, [tenantId,id,evaluatedAt],
      );
      if (result.rowCount !== 1) {
        const row = await client.query<{ legal_hold: boolean }>(
          'SELECT legal_hold FROM symphony.cooperative_transaction_evidence WHERE tenant_id=$1::uuid AND id=$2::uuid', [tenantId,id],
        );
        if (!row.rowCount) throw new TransactionEvidenceError('NOT_FOUND');
        if (row.rows[0]!.legal_hold) throw new TransactionEvidenceError('LEGAL_HOLD_ACTIVE');
        throw new TransactionEvidenceError('RETENTION_NOT_ELIGIBLE');
      }
      await this.audit(client,tenantId,id,'eligible','succeeded',actorUserId,'CONTROLLER_APPROVED_EXPIRY_REACHED');
    });
  }

  async recordShred(tenantId: string, id: string, actorUserId: string, shreddedAt: Date): Promise<void> {
    await this.inTenantTransaction(tenantId, async (client) => {
      await this.assertEvidenceActor(client,tenantId,id,actorUserId);
      const result = await client.query(
        `UPDATE symphony.cooperative_transaction_evidence
            SET encrypted_identity_link=NULL, disposition='shredded', shredded_at=$3,
                retention_conflict_review_required=TRUE
          WHERE tenant_id=$1::uuid AND id=$2::uuid
            AND disposition='eligible' AND legal_hold=FALSE RETURNING id`, [tenantId,id,shreddedAt],
      );
      if (result.rowCount !== 1) throw new TransactionEvidenceError('RETENTION_NOT_ELIGIBLE');
      await this.audit(client,tenantId,id,'shred_succeeded','succeeded',actorUserId,'OPENBAO_RETENTION_KEY_DESTROYED');
    });
  }

  private async audit(client: PoolClient, tenantId: string, id: string, event: string, outcome: string, actor: string | null, detail: string): Promise<void> {
    await client.query(
      `INSERT INTO symphony.transaction_evidence_lifecycle_audit
        (id,tenant_id,evidence_id,event_type,outcome,actor_user_id,detail_code)
       VALUES ($1::uuid,$2::uuid,$3::uuid,$4,$5,$6::uuid,$7)`, [randomUUID(),tenantId,id,event,outcome,actor,detail],
    );
  }

  private async assertCooperativeActor(client: PoolClient, tenantId: string, organizationId: string, actorUserId: string): Promise<void> {
    const result = await client.query(
      `SELECT 1 FROM symphony.enrolment_sessions e JOIN symphony.organizations o
         ON o.id=e.organization_id AND o.tenant_id=e.tenant_id
        WHERE e.tenant_id=$1::uuid AND e.enroller_user_id=$2::uuid
          AND ($3::uuid IS NULL OR e.organization_id=$3::uuid)
          AND e.started_at<=transaction_timestamp() AND e.closed_at IS NULL
          AND o.organization_kind='cooperative' LIMIT 1`,
      [tenantId,actorUserId,organizationId || null],
    );
    if (result.rowCount !== 1) throw new TransactionEvidenceError('ACTOR_UNAUTHORIZED');
  }

  private async assertEvidenceActor(client: PoolClient, tenantId: string, evidenceId: string, actorUserId: string): Promise<void> {
    const record = await client.query<{ organization_id: string }>(
      'SELECT organization_id FROM symphony.cooperative_transaction_evidence WHERE tenant_id=$1::uuid AND id=$2::uuid', [tenantId,evidenceId],
    );
    if (!record.rowCount) throw new TransactionEvidenceError('NOT_FOUND');
    await this.assertCooperativeActor(client,tenantId,record.rows[0]!.organization_id,actorUserId);
  }

  private async inTenantTransaction<T>(tenantId: string, work: (client: PoolClient) => Promise<T>): Promise<T> {
    if (!tenantId) throw new TransactionEvidenceError('INVALID_INPUT');
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [tenantId]);
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally { client.release(); }
  }
}
