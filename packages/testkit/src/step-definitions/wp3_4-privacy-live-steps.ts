import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { BeforeAll, Given, Then, When, setDefaultTimeout } from '@cucumber/cucumber';
import pg from 'pg';
import type { SymphonyWorld } from './world.js';
import { OpenBaoRetentionKeyProvider, RetentionLifecycleService } from '@symphony/domain';
import { PostgresTransactionEvidenceRepository } from '@symphony/db';

type SharedFixture = {
  readonly admin: pg.Pool;
  readonly appPool: pg.Pool;
  readonly tenantId: string;
  readonly organizationId: string;
  readonly actorId: string;
  readonly openBaoAddress: string;
  readonly openBaoToken: string;
  readonly transactionEvidenceIds: string[];
};
type EvidenceSnapshot = { readonly id: string; readonly ciphertext: Buffer; readonly keyRef: string; readonly subjectRef: string };
type RetentionWorld = SymphonyWorld & Record<string, unknown>;
const state = (world: SymphonyWorld): SharedFixture => {
  const value = (world as unknown as { _wp32?: SharedFixture })._wp32;
  assert.ok(value, 'WP3.4 requires the live PostgreSQL/OpenBao test fixture');
  return value;
};
setDefaultTimeout(120_000);
BeforeAll(async () => {
  const url = process.env.PHASE1_TEST_ADMIN_DATABASE_URL;
  assert.ok(process.env.DATA_MODE === 'test' && url, 'WP3.4 requires the isolated test database.');
  assert.ok(decodeURIComponent(new URL(url).pathname.replace(/^\//,'' )).endsWith('_test'), 'WP3.4 refuses databases without the _test suffix.');
  const admin = new pg.Pool({ connectionString:url, max:1 });
  try {
    const migration = await admin.query<{count:string}>(
      `SELECT count(*)::text AS count FROM symphony.schema_migrations
        WHERE name=ANY($1::text[])`, [[
          '0041_wp3_4_transaction_evidence_retention.sql','0042_wp3_4_policy_manifest_alignment.sql',
          '0043_wp3_4_scope_policy_names.sql','0044_wp3_4_retention_conflict_state.sql',
        ]],
    );
    assert.equal(Number(migration.rows[0]?.count),4,'WP3.4 migrations must be applied to the isolated test database.');
    const rls = await admin.query<{enabled:boolean;forced:boolean}>(
      `SELECT relrowsecurity AS enabled, relforcerowsecurity AS forced FROM pg_class
        WHERE oid='symphony.cooperative_transaction_evidence'::regclass`,
    );
    assert.deepEqual(rls.rows[0],{enabled:true,forced:true});
  } finally { await admin.end(); }
});

Given('a former member whose retention period has ended', async function (this: SymphonyWorld) {
  const fixture = state(this);
  const provider = new OpenBaoRetentionKeyProvider({
    address: fixture.openBaoAddress, token: fixture.openBaoToken, namespace: `wp34-${randomUUID()}`,
  });
  const repository = new PostgresTransactionEvidenceRepository(fixture.appPool);
  const now = new Date();
  const identityKeyRef = randomUUID();
  const subjectRef = randomUUID();
  const encryptedIdentity = await provider.encrypt(Buffer.from('Synthetic Former Member Identity'), identityKeyRef);
  const unrelatedKeyRef = randomUUID();
  const unrelatedCiphertext = await provider.encrypt(Buffer.from('Synthetic unrelated retention unit'), unrelatedKeyRef);
  const id = await repository.create({
    tenantId:fixture.tenantId, organizationId:fixture.organizationId, actorUserId:fixture.actorId,
    subjectRef, transactionType:'contribution', occurredAt:new Date(now.getTime()-3*365*86400000),
    amount:'1000.00',currency:'ZMW',sourceReference:`cooperative-source-${randomUUID()}`,
    evidenceVersion:'source-evidence-v1',evidenceHash:createHash('sha256').update('synthetic source evidence').digest(),
    encryptedIdentityLink:encryptedIdentity,identityKeyRef,retentionBasis:'controller-approved:test-schedule',
    retentionStartAt:new Date(now.getTime()-3*365*86400000),retentionUntil:new Date(now.getTime()-1000),
  });
  fixture.transactionEvidenceIds.push(id);
  const row = await repository.get(fixture.tenantId,id,fixture.actorId);
  const target = this as RetentionWorld;
  target['_wp34'] = { provider, repository, evidenceId:id, identityKeyRef, encryptedIdentity, subjectRef, unrelatedKeyRef, unrelatedCiphertext, retentionUntil:row.retention_until };
});

Given('a recorded contribution transaction for that member', async function (this: SymphonyWorld) {
  const w = this as RetentionWorld;
  const fixture = state(this);
  const current = w['_wp34'] as { evidenceId:string; identityKeyRef:string; encryptedIdentity:Buffer; subjectRef:string };
  const repository = new PostgresTransactionEvidenceRepository(fixture.appPool);
  const row = await repository.get(fixture.tenantId,current.evidenceId,fixture.actorId);
  assert.equal(row.subject_ref,current.subjectRef);
  w['_wp34Snapshot'] = { id:row.id,ciphertext:row.encrypted_identity_link!,keyRef:current.identityKeyRef,subjectRef:row.subject_ref } satisfies EvidenceSnapshot;
});

When('the retention job runs', async function (this: SymphonyWorld) {
  const fixture = state(this);
  const w = this as RetentionWorld;
  const current = w['_wp34'] as { provider:OpenBaoRetentionKeyProvider; repository:PostgresTransactionEvidenceRepository; evidenceId:string };
  const at = new Date();
  await current.repository.markEligible(fixture.tenantId,current.evidenceId,fixture.actorId,at);
  await new RetentionLifecycleService(current.provider,current.repository).shred(fixture.tenantId,current.evidenceId,fixture.actorId,at);
});

Then("the member's personal fields cannot be decrypted", async function (this: SymphonyWorld) {
  const w = this as RetentionWorld;
  const current = w['_wp34'] as { provider:OpenBaoRetentionKeyProvider; evidenceId:string; identityKeyRef:string; encryptedIdentity:Buffer };
  await assert.rejects(current.provider.decrypt(current.encryptedIdentity,current.identityKeyRef), { code:'KEY_DELETED' });
});

Then('the contribution transaction remains under the pseudonymous id', async function (this: SymphonyWorld) {
  const fixture = state(this);
  const w = this as RetentionWorld;
  const current = w['_wp34'] as { provider:OpenBaoRetentionKeyProvider; repository:PostgresTransactionEvidenceRepository; evidenceId:string; unrelatedKeyRef:string; unrelatedCiphertext:Buffer };
  const fact = await current.repository.get(fixture.tenantId,current.evidenceId,fixture.actorId);
  assert.equal(fact.subject_ref,(w['_wp34Snapshot'] as EvidenceSnapshot).subjectRef);
  assert.equal(fact.transaction_type,'contribution');
  assert.equal(fact.amount,'1000.00');
  assert.equal(fact.encrypted_identity_link,null);
  assert.equal(fact.disposition,'shredded');
  assert.equal(await current.provider.decrypt(current.unrelatedCiphertext,current.unrelatedKeyRef).then(x=>x.toString()),'Synthetic unrelated retention unit');
});

Then('restoring the pre-shred database backup does not restore decryption', async function (this: SymphonyWorld) {
  const fixture = state(this);
  const w = this as RetentionWorld;
  const current = w['_wp34'] as { provider:OpenBaoRetentionKeyProvider; repository:PostgresTransactionEvidenceRepository; evidenceId:string; identityKeyRef:string };
  const backup = w['_wp34Snapshot'] as EvidenceSnapshot;
  await fixture.admin.query(
    `UPDATE symphony.cooperative_transaction_evidence
        SET encrypted_identity_link=$2, disposition='eligible', shredded_at=NULL,
            retention_conflict_review_required=FALSE
      WHERE id=$1::uuid`, [backup.id,backup.ciphertext],
  );
  try {
    const restored = await current.repository.get(fixture.tenantId,current.evidenceId,fixture.actorId);
    await assert.rejects(current.provider.decrypt(restored.encrypted_identity_link!,current.identityKeyRef), { code:'KEY_DELETED' });
  } finally {
    await fixture.admin.query(
      `UPDATE symphony.cooperative_transaction_evidence
          SET encrypted_identity_link=NULL, disposition='shredded', shredded_at=transaction_timestamp(),
              retention_conflict_review_required=TRUE
        WHERE id=$1::uuid`, [backup.id],
    );
  }
});

Then('the policy shows {string}', async function (this: SymphonyWorld, expected: string) {
  const fixture = state(this);
  const w = this as RetentionWorld;
  const current = w['_wp34'] as { repository:PostgresTransactionEvidenceRepository; evidenceId:string };
  const row = await current.repository.get(fixture.tenantId,current.evidenceId,fixture.actorId);
  assert.equal(expected,'retention_conflict_review_required');
  assert.equal(row.retention_conflict_review_required,true);
  const audit = await fixture.admin.query<{count:string}>(
    `SELECT count(*)::text AS count FROM symphony.transaction_evidence_lifecycle_audit
      WHERE evidence_id=$1::uuid AND event_type='shred_succeeded' AND outcome='succeeded'`, [current.evidenceId],
  );
  assert.equal(Number(audit.rows[0]?.count),1,'A single successful shred audit is retained without payload or key material.');
});
