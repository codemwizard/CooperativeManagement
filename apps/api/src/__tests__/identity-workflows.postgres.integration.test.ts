import { afterAll, describe, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { PostgresIdentityWorkflowRepository } from '../identity-workflow-repository.js';

const appUrl = process.env.PHASE1_TEST_APP_DATABASE_URL;
const adminUrl = process.env.PHASE1_TEST_ADMIN_DATABASE_URL;

describe.skipIf(!appUrl || !adminUrl)('WP-V5-01 identity workflows with PostgreSQL', () => {
  const tenantId = randomUUID(); const userId = randomUUID(); const verifierUserId = randomUUID(); const personId = randomUUID();
  const organizationId = randomUUID(); const memberProfileId = randomUUID();
  const admin = new pg.Pool({ connectionString: adminUrl ?? '', max: 1 });
  const app = new pg.Pool({ connectionString: appUrl ?? '', max: 2 });
  const repository = new PostgresIdentityWorkflowRepository(app, {
    async encrypt(plaintext) { return Buffer.concat([Buffer.from('synthetic:'), plaintext]); },
    async decrypt(ciphertext) { return ciphertext.subarray('synthetic:'.length); },
  }, () => new Date('2026-12-16T12:00:00.000Z'), {
    async verify() { return { accountHolderMatchesEntity: false }; },
  });
  let businessWorkspace: string | undefined;
  let cooperativeWorkspace: string | undefined;

  afterAll(async () => {
    await admin.query("SELECT set_config('app.tenant_id',$1,false)", [tenantId]);
    await admin.query('DELETE FROM symphony.person_enterprise_relationships WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.enterprise_profiles WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.member_profile_claims WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.member_operating_profiles WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.identity_onboarding_cases WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.bank_account_verification_assessments WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.capacity_grants WHERE user_id=$1', [verifierUserId]);
    await admin.query('DELETE FROM symphony.user_person_links WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.organization_memberships WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.persons WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.users WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.organizations WHERE tenant_id=$1', [tenantId]);
    if (businessWorkspace) await admin.query('DELETE FROM symphony.tenants WHERE id=$1', [businessWorkspace]);
    if (cooperativeWorkspace) await admin.query('DELETE FROM symphony.tenants WHERE id=$1', [cooperativeWorkspace]);
    // Append-only domain events intentionally retain this synthetic tenant as their audit owner.
    await Promise.all([admin.end(), app.end()]);
  });

  it('provisions separately scoped workspaces only for registered identities and records bank verification decisions', async () => {
    await admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)', [tenantId, `wp501-identity-${tenantId}`]);
    await admin.query("SELECT set_config('app.tenant_id',$1,false)", [tenantId]);
    await admin.query(`INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,'Synthetic cooperative','active','cooperative')`, [organizationId,tenantId]);
    await admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$2,$3,$3,'active')`,
      [userId,tenantId,`${userId}@example.invalid`]);
    await admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$2,$3,$3,'active')`,
      [verifierUserId,tenantId,`${verifierUserId}@example.invalid`]);
    await admin.query('INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3)', [personId,tenantId,`person-${personId}`]);
    await admin.query(`INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id)
      VALUES($1,$2,$3,'synthetic-identity-workflow',$2)`, [tenantId,userId,personId]);
    await admin.query(`INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref)
      VALUES($1,$2,$3,'active',clock_timestamp(),'synthetic-identity-workflow')`, [tenantId,organizationId,personId]);
    await admin.query(`INSERT INTO symphony.member_operating_profiles(id,tenant_id,person_id,organization_id,identity_evidence_ref)
      VALUES($1,$2,$3,$4,'SYN-PROFILE-023')`, [memberProfileId,tenantId,personId,organizationId]);

    const enterprise = await repository.registerEnterprise({ tenantId, actorUserId: userId, personId,
      legalForm: 'business_name_sole_proprietor', registrar: 'PACRA', registrationEvidenceRef: 'SYN-BN-003' });
    expect(enterprise).toMatchObject({ legalPerson: false, separateWorkspace: true });
    businessWorkspace = String(enterprise['workspaceTenantId']);
    expect(businessWorkspace).not.toBe(tenantId);

    const onboarding = await repository.createOnboardingCase({ tenantId, actorUserId: userId, legalForm: 'cooperative',
      registrar: 'competent_cooperative_registrar', registrationEvidenceRef: 'SYN-COOP-081',
      representatives: [{ personId, authoritySource: 'SYN-BOARD-RESOLUTION-081' }],
      requiredDocuments: ['registration_certificate'], governanceProfile: { initialAuthority: 'cooperative_board' } });
    expect(onboarding).toMatchObject({ tenantProvisioned: true, requiredChecksComplete: true });
    cooperativeWorkspace = String(onboarding['provisionedTenantId']);
    expect(cooperativeWorkspace).not.toBe(tenantId);
    const unauthorized = await repository.createOnboardingCase({ tenantId, actorUserId: userId, legalForm: 'cooperative',
      registrar: 'competent_cooperative_registrar', registrationEvidenceRef: 'SYN-COOP-UNAUTHORIZED-081',
      representatives: [{ personId: randomUUID(), authoritySource: 'SYN-UNRELATED-RESOLUTION' }],
      governanceProfile: { initialAuthority: 'cooperative_board' } });
    expect(unauthorized).toMatchObject({ tenantProvisioned: false, requiredChecksComplete: true });

    const bank = await repository.assessBankAccountVerification({ tenantId, actorUserId: userId,
      verificationEvidenceRef: 'SYN-VERIFIER-EVIDENCE-047',
      requestedScope: { recipient: 'synthetic-lender', product: 'seasonal-loan', purpose: 'credit-assessment' } });
    expect(bank).toMatchObject({ matchStatus: 'mismatch', bureauCheckInitiated: false });
    const stored = await admin.query<{ match_status: string; bureau_check_initiated: boolean }>(
      `SELECT match_status,bureau_check_initiated FROM symphony.bank_account_verification_assessments WHERE tenant_id=$1`, [tenantId]);
    expect(stored.rows).toEqual([{ match_status: 'mismatch', bureau_check_initiated: false }]);

    const claim = await repository.addSelfAttestedClaim({ tenantId, actorUserId: userId, profileId: memberProfileId,
      kind: 'livestock_count', value: 14, source: 'synthetic_field_app', evidenceRef: 'SYN-CLAIM-023' });
    await admin.query(`INSERT INTO symphony.capacity_grants(user_id,organization_id,capacity_type,granted_by_user_id,active_from,source_ref)
      VALUES($1,$2,'internal_verifier',$3,clock_timestamp(),'SYN-VERIFIER-CAPACITY')`, [verifierUserId,organizationId,userId]);
    const pending = await repository.requestClaimReview({ tenantId, actorUserId: verifierUserId, profileId: memberProfileId, claimId: claim.id });
    const disputed = await repository.disputeClaim({ tenantId, actorUserId: verifierUserId, profileId: memberProfileId,
      claimId: String(pending['claimId']), reason: 'synthetic count differs from field evidence' });
    expect(disputed).toMatchObject({ state: 'disputed', disputeReason: 'synthetic count differs from field evidence', originalAssertionPreserved: true });
    const claimHistory = await admin.query<{ state: string; dispute_reason: string | null }>(
      `SELECT state,dispute_reason FROM symphony.member_profile_claims WHERE tenant_id=$1 AND member_profile_id=$2 ORDER BY claim_version`,
      [tenantId,memberProfileId]);
    expect(claimHistory.rows.map((row) => row.state)).toEqual(['asserted','pending_review','disputed']);
    expect(claimHistory.rows[2]?.dispute_reason).toBe('synthetic count differs from field evidence');

    const verifiedClaim = await repository.addSelfAttestedClaim({ tenantId, actorUserId: userId, profileId: memberProfileId,
      kind: 'asset_count', value: 3, source: 'synthetic_field_app', evidenceRef: 'SYN-CLAIM-015' });
    const verificationPending = await repository.requestClaimReview({ tenantId, actorUserId: verifierUserId, profileId: memberProfileId, claimId: verifiedClaim.id });
    const verification = await repository.verifyClaim({ tenantId, actorUserId: verifierUserId, profileId: memberProfileId,
      claimId: String(verificationPending['claimId']), method: 'synthetic_field_visit', evidenceRef: 'SYN-CHECK-015' });
    expect(verification).toMatchObject({ assurance: 'cooperative_internal_verified', independentVerification: false, originalAssertionPreserved: true });
  });
});
