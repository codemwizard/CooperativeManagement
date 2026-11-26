import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { PostgresTransactionEvidenceRepository, TransactionEvidenceError } from '../repositories/postgres-transaction-evidence-repository.js';

const adminUrl = process.env.PHASE1_TEST_ADMIN_DATABASE_URL;
const appUrl = process.env.PHASE1_TEST_APP_DATABASE_URL;
const suite = describe.skipIf(!adminUrl || !appUrl);

suite('WP3.4 persisted transaction evidence', () => {
  const admin = new pg.Pool({ connectionString: adminUrl, max: 1 });
  const app = new pg.Pool({ connectionString: appUrl, max: 1 });
  const repository = new PostgresTransactionEvidenceRepository(app);
  const tenantId = randomUUID();
  const orgId = randomUUID();
  const actorId = randomUUID();
  const otherTenant = randomUUID();
  const otherOrg = randomUUID();
  const otherActor = randomUUID();
  const created: string[] = [];

  beforeAll(async () => {
    await admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2),($3,$4)', [tenantId,`wp34-${tenantId}`,otherTenant,`wp34-${otherTenant}`]);
    await admin.query(
      `INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status)
       VALUES($1,$2,$3,$3,'active'),($4,$5,$6,$6,'active')`,
      [actorId,tenantId,`wp34-${actorId}@example.invalid`,otherActor,otherTenant,`wp34-${otherActor}@example.invalid`],
    );
    await admin.query(
      `INSERT INTO symphony.organizations(id,tenant_id,name,organization_kind)
       VALUES($1,$2,'WP3.4 cooperative A','cooperative'),($3,$4,'WP3.4 cooperative B','cooperative')`, [orgId,tenantId,otherOrg,otherTenant],
    );
    await admin.query(
      `INSERT INTO symphony.enrolment_sessions(id,tenant_id,enroller_user_id,organization_id,started_at)
       VALUES($1,$2,$3,$4,transaction_timestamp()),($5,$6,$7,$8,transaction_timestamp())`,
      [randomUUID(),tenantId,actorId,orgId,randomUUID(),otherTenant,otherActor,otherOrg],
    );
  });

  afterAll(async () => {
    if (created.length) await admin.query('DELETE FROM symphony.cooperative_transaction_evidence WHERE id=ANY($1::uuid[])', [created]);
    await admin.query('DELETE FROM symphony.enrolment_sessions WHERE tenant_id=ANY($1::uuid[])', [[tenantId,otherTenant]]);
    await admin.query('DELETE FROM symphony.organizations WHERE id=ANY($1::uuid[])', [[orgId,otherOrg]]);
    await admin.query('DELETE FROM symphony.users WHERE id=ANY($1::uuid[])', [[actorId,otherActor]]);
    await admin.query('DELETE FROM symphony.tenants WHERE id=ANY($1::uuid[])', [[tenantId,otherTenant]]);
    await Promise.all([admin.end(),app.end()]);
  });

  it('persists tenant-authorized evidence, prevents early/held disposition, and retains facts after identity-key disposition', async () => {
    const now = new Date();
    const id = await repository.create({
      tenantId, organizationId: orgId, actorUserId: actorId, subjectRef: randomUUID(),
      transactionType: 'contribution', occurredAt: now, amount: '1250.00', currency: 'ZMW',
      sourceReference: 'cooperative-ledger-entry-42', evidenceVersion: 'source-v1', evidenceHash: Buffer.alloc(32, 7),
      encryptedIdentityLink: Buffer.from('synthetic encrypted link'), identityKeyRef:randomUUID(), retentionBasis: 'controller-approved:test',
      retentionStartAt: new Date(now.getTime()-86400000), retentionUntil: new Date(now.getTime()-1000),
    });
    created.push(id);
    const firstRead = await repository.get(tenantId,id,actorId);
    expect(firstRead).toMatchObject({ disposition:'retained', transaction_type:'contribution', amount:'1250.00' });
    expect(firstRead.encrypted_identity_link).toEqual(Buffer.from('synthetic encrypted link'));

    await repository.setLegalHold(tenantId,id,actorId,true);
    await expect(repository.markEligible(tenantId,id,actorId,new Date())).rejects.toMatchObject({ code:'LEGAL_HOLD_ACTIVE' });
    await repository.setLegalHold(tenantId,id,actorId,false);
    await repository.markEligible(tenantId,id,actorId,new Date());
    await repository.recordShred(tenantId,id,actorId,new Date());
    const retainedFact = await repository.get(tenantId,id,actorId);
    expect(retainedFact).toMatchObject({ disposition:'shredded', transaction_type:'contribution', amount:'1250.00', encrypted_identity_link:null, retention_conflict_review_required:true });

    await expect(repository.get(otherTenant,id,otherActor)).rejects.toMatchObject({ code:'NOT_FOUND' });
    await expect(repository.create({
      tenantId,organizationId:otherOrg,actorUserId:actorId,subjectRef:randomUUID(),transactionType:'transfer',occurredAt:now,
      amount:null,currency:null,sourceReference:'cross-tenant',evidenceVersion:'source-v1',evidenceHash:Buffer.alloc(32),
      encryptedIdentityLink:Buffer.from('secret'),identityKeyRef:randomUUID(),retentionBasis:'controller-approved:test',retentionStartAt:now,retentionUntil:now,
    })).rejects.toBeInstanceOf(TransactionEvidenceError);
    const audit = await admin.query<{ count: string }>(
      'SELECT count(*)::text AS count FROM symphony.transaction_evidence_lifecycle_audit WHERE evidence_id=$1::uuid', [id],
    );
    expect(Number(audit.rows[0]!.count)).toBe(5);
  });
});
