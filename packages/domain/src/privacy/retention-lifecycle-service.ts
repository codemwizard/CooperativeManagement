export interface RetentionLifecycleRecord {
  readonly id: string;
  readonly identity_key_ref: string;
  readonly disposition: 'retained' | 'eligible' | 'shredded';
  readonly legal_hold: boolean;
}

export interface RetentionLifecycleRepository {
  get(tenantId: string, id: string, actorUserId: string): Promise<RetentionLifecycleRecord>;
  recordShred(tenantId: string, id: string, actorUserId: string, shreddedAt: Date): Promise<void>;
}

export interface RetentionKeyDeletionPort { deleteKey(keyRef: string): Promise<void> | void; }

export class RetentionLifecycleError extends Error {
  constructor(readonly code: 'LEGAL_HOLD_ACTIVE' | 'RETENTION_NOT_ELIGIBLE') {
    super(code);
    this.name = 'RetentionLifecycleError';
  }
}

/** Coordinates external key destruction before the database records successful erasure. */
export class RetentionLifecycleService {
  constructor(private readonly keys: RetentionKeyDeletionPort, private readonly repository: RetentionLifecycleRepository) {}

  async shred(tenantId: string, evidenceId: string, actorUserId: string, shreddedAt: Date): Promise<void> {
    const record = await this.repository.get(tenantId,evidenceId,actorUserId);
    if (record.disposition === 'shredded') return;
    if (record.legal_hold) throw new RetentionLifecycleError('LEGAL_HOLD_ACTIVE');
    if (record.disposition !== 'eligible') throw new RetentionLifecycleError('RETENTION_NOT_ELIGIBLE');
    await this.keys.deleteKey(record.identity_key_ref);
    await this.repository.recordShred(tenantId,evidenceId,actorUserId,shreddedAt);
  }
}
