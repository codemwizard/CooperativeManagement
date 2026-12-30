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
    await admin.query('DELETE FROM symphony.person_enterprise_authority_versions WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.person_enterprise_relationships WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.company_governance_profiles WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.identity_delegations WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.enterprise_profiles WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.member_profile_claims WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.identity_member_account_bindings WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.member_operating_profiles WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.identity_onboarding_cases WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.bank_account_verification_assessments WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.capacity_grants WHERE user_id=$1', [verifierUserId]);
    await admin.query('DELETE FROM symphony.user_person_links WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.organization_memberships WHERE tenant_id=$1', [tenantId]);
    await admin.query('DELETE FROM symphony.persons WHERE tenant_id=$1', [tenantId]);
    // The exact authority evidence version and its supplier remain in the synthetic test DB;
    // immutable evidence history prevents deleting those two evidence-owner rows here.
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

    const profileBinding = await repository.bindExistingMemberProfile({ tenantId, actorUserId: userId, memberProfileId });
    const profileBindingRetry = await repository.bindExistingMemberProfile({ tenantId, actorUserId: userId, memberProfileId });
    expect(profileBindingRetry).toMatchObject({ bindingId: profileBinding['bindingId'], idempotent: true, reusedExistingProfile: true });
    const revokedProfileBinding = await repository.revokeMemberAccountBinding({ tenantId, actorUserId: userId,
      bindingId: String(profileBinding['bindingId']) });
    expect(revokedProfileBinding).toMatchObject({ active: false, historyRetained: true, bindingVersion: 2 });
    const bindingHistory = await admin.query<{ binding_version: number; binding_state: string }>(
      `SELECT binding_version,binding_state FROM symphony.identity_member_account_bindings WHERE tenant_id=$1 AND binding_id=$2 ORDER BY binding_version`,
      [tenantId, profileBinding['bindingId']],
    );
    expect(bindingHistory.rows).toEqual([{ binding_version: 1, binding_state: 'active' }, { binding_version: 2, binding_state: 'revoked' }]);
    const revokedLink = await admin.query<{ unlinked_at: Date | null }>(
      'SELECT unlinked_at FROM symphony.user_person_links WHERE tenant_id=$1 AND user_id=$2 ORDER BY linked_at DESC LIMIT 1', [tenantId,userId],
    );
    expect(revokedLink.rows[0]?.unlinked_at).not.toBeNull();
    await expect(repository.bindExistingMemberProfile({ tenantId, actorUserId: userId, memberProfileId })).rejects.toMatchObject({ code: 'NOT_AUTHORIZED' });
    await expect(repository.registerEnterprise({ tenantId, actorUserId: userId, personId, legalForm: 'business_name_sole_proprietor',
      registrar: 'PACRA', registrationEvidenceRef: 'SYN-REVOKED-BINDING-084' })).rejects.toMatchObject({ code: 'NOT_AUTHORIZED' });
    await admin.query(`INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id)
      VALUES($1,$2,$3,'synthetic-account-rebind-after-revocation',$2)`, [tenantId,userId,personId]);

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

    const companyOnboarding = await repository.createOnboardingCase({ tenantId, actorUserId: userId,
      legalForm: 'limited_company', registrar: 'PACRA', registrationEvidenceRef: 'SYN-COMPANY-ONBOARD-021',
      representatives: [{ personId, authoritySource: 'SYN-COMPANY-BOARD-021' }],
      requiredDocuments: ['certificate_of_incorporation', 'board_resolution'] });
    expect(companyOnboarding).toMatchObject({ membershipCreated: false, legalForm: 'limited_company',
      requiredDocuments: ['certificate_of_incorporation', 'board_resolution'], requiredChecksComplete: true });
    const ngoOnboarding = await repository.createOnboardingCase({ tenantId, actorUserId: userId,
      legalForm: 'ngo', registrar: 'competent_non_profit_registrar',
      registrationEvidenceRef: 'SYN-NGO-REGISTRATION-058', representatives: [{ personId, authoritySource: 'SYN-NGO-TRUSTEES-058' }],
      requiredDocuments: ['certificate_of_registration', 'constitution'] });
    expect(ngoOnboarding).toMatchObject({ membershipCreated: false, legalForm: 'ngo',
      competentRegistrar: 'competent_non_profit_registrar', requiredChecksComplete: true });
    const businessNameDraft = await repository.createOnboardingCase({ tenantId, actorUserId: userId,
      legalForm: 'business_name_sole_proprietor', registrar: 'PACRA', requiredDocuments: ['business_name_certificate'] });
    expect(businessNameDraft).toMatchObject({ membershipCreated: false, projectCount: 0, siteCount: 0, assignmentCount: 0,
      requiredDocuments: ['business_name_certificate'], requiredChecksComplete: false });
    const onboardingRows = await admin.query<{ legal_form: string; status: string }>(
      `SELECT legal_form,status FROM symphony.identity_onboarding_cases WHERE tenant_id=$1 AND id=ANY($2::uuid[]) ORDER BY legal_form`,
      [tenantId, [companyOnboarding['caseId'], ngoOnboarding['caseId'], businessNameDraft['caseId']]],
    );
    expect(onboardingRows.rows).toHaveLength(3);
    expect(onboardingRows.rows.find((row) => row.legal_form === 'business_name_sole_proprietor')?.status).toBe('draft');

    const company = await repository.registerEnterprise({ tenantId, actorUserId: userId, personId,
      legalForm: 'limited_company', registrar: 'PACRA', registrationEvidenceRef: 'SYN-COMPANY-REG-049' });
    const companyId = String(company['enterpriseId']);
    const ownerRelationship = await admin.query<{ id: string }>(
      `SELECT id FROM symphony.person_enterprise_relationships WHERE tenant_id=$1 AND person_id=$2 AND enterprise_id=$3 AND authority='owner'`,
      [tenantId, personId, companyId],
    );
    const ownerEvidenceItemId = randomUUID(); const ownerEvidenceVersionId = randomUUID();
    await admin.query(`INSERT INTO symphony.evidence_items(id,organization_id,track,evidence_type) VALUES($1,$2,'C','company_registration')`, [ownerEvidenceItemId,organizationId]);
    await admin.query(`INSERT INTO symphony.evidence_versions(id,evidence_item_id,version_number,supplier_user_id,origin,stage,payload,submission_status)
      VALUES($1,$2,1,$3,'synthetic_source','accepted','{}'::jsonb,'pending')`, [ownerEvidenceVersionId,ownerEvidenceItemId,userId]);
    await admin.query(`INSERT INTO symphony.evidence_admissions(evidence_version_id,admitted_by_user_id,admission_kind)
      VALUES($1,$2,'claim_admission')`, [ownerEvidenceVersionId,userId]);
    await repository.recordPersonEnterpriseAuthorityVersion({ tenantId, actorUserId: userId,
      relationshipId: ownerRelationship.rows[0]!.id, authority: 'owner', effectiveFrom: '2026-01-01T00:00:00.000Z',
      effectiveUntil: '2027-01-01T00:00:00.000Z', evidenceVersionId: ownerEvidenceVersionId,
      authoritySource: 'SYN-COMPANY-REG-049' });
    const directorRelationship = await repository.linkPerson({ tenantId, actorUserId: userId, personId,
      enterpriseId: companyId, authority: 'director', authoritySource: 'SYN-COMPANY-APPOINTMENT-049' });
    expect(directorRelationship).toMatchObject({ authority: 'director', cooperativeOwnership: false });
    const evidenceItemId = randomUUID(); const evidenceVersionId = randomUUID();
    await admin.query(`INSERT INTO symphony.evidence_items(id,organization_id,track,evidence_type) VALUES($1,$2,'C','company_authority')`, [evidenceItemId,organizationId]);
    await admin.query(`INSERT INTO symphony.evidence_versions(id,evidence_item_id,version_number,supplier_user_id,origin,stage,payload,submission_status)
      VALUES($1,$2,1,$3,'synthetic_source','accepted','{}'::jsonb,'pending')`, [evidenceVersionId,evidenceItemId,userId]);
    await admin.query(`INSERT INTO symphony.evidence_admissions(evidence_version_id,admitted_by_user_id,admission_kind)
      VALUES($1,$2,'claim_admission')`, [evidenceVersionId,userId]);
    const authorityVersion = await repository.recordPersonEnterpriseAuthorityVersion({ tenantId, actorUserId: userId,
      relationshipId: String(directorRelationship['relationshipId']), authority: 'director',
      effectiveFrom: '2026-01-01T00:00:00.000Z', effectiveUntil: '2027-01-01T00:00:00.000Z',
      evidenceVersionId, authoritySource: 'SYN-COMPANY-APPOINTMENT-049' });
    expect(authorityVersion).toMatchObject({ authorityVersion: 1, evidenceVersionId, versionState: 'active' });
    expect(await repository.evaluatePersonEnterpriseAuthority({ tenantId, personId, enterpriseId: companyId,
      authority: 'director', evaluatedAt: '2026-12-16T12:00:00.000Z' })).toMatchObject({
      authorized: true, evidenceVersionId, reason: 'effective_supported_authority',
    });
    expect(await repository.evaluatePersonEnterpriseAuthority({ tenantId, personId, enterpriseId: companyId,
      authority: 'director', evaluatedAt: '2027-01-01T00:00:00.000Z' })).toMatchObject({
      authorized: false, reason: 'no_effective_authority',
    });
    const governance = await repository.recordCompanyGovernance({ tenantId, actorUserId: userId, enterpriseId: companyId,
      authorityVocabulary: ['director', 'company_secretary', 'shareholder'],
      governanceProfile: { boardDecisionRule: 'majority', status: 'synthetic_pending_validation' },
      evidenceRef: 'SYN-GOVERNANCE-RECORD-049' });
    expect(governance).toMatchObject({ legalForm: 'limited_company', profileVersion: 1,
      governanceProfile: { status: 'synthetic_pending_validation' } });
    const governanceRows = await admin.query<{ profile_version: number; evidence_ref: string }>(
      `SELECT profile_version,evidence_ref FROM symphony.company_governance_profiles WHERE tenant_id=$1 AND enterprise_id=$2`,
      [tenantId, companyId],
    );
    expect(governanceRows.rows).toEqual([{ profile_version: 1, evidence_ref: 'SYN-GOVERNANCE-RECORD-049' }]);

    const delegateePersonId = randomUUID();
    await admin.query('INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3)',
      [delegateePersonId, tenantId, `person-${delegateePersonId}`]);
    const relationship = await repository.linkPerson({ tenantId, actorUserId: userId, personId: delegateePersonId,
      enterpriseId: String(enterprise['enterpriseId']), authority: 'authorised_representative',
      authoritySource: 'SYN-PACRA-REPRESENTATIVE-056' });
    expect(relationship).toMatchObject({ personId: delegateePersonId, authority: 'authorised_representative' });
    const relationshipRows = await admin.query<{ authority: string; authority_source: string }>(
      `SELECT authority,authority_source FROM symphony.person_enterprise_relationships WHERE tenant_id=$1 AND id=$2`,
      [tenantId, relationship['relationshipId']],
    );
    expect(relationshipRows.rows).toEqual([{ authority: 'authorised_representative', authority_source: 'SYN-PACRA-REPRESENTATIVE-056' }]);

    const delegation = await repository.recordDelegation({ tenantId, actorUserId: userId, delegatorPersonId: personId,
      delegateePersonId, scope: { actions: ['update_profile'], resourceId: String(enterprise['enterpriseId']) },
      effectiveFrom: '2026-01-01T00:00:00.000Z', effectiveUntil: '2027-01-01T00:00:00.000Z',
      authoritySource: 'SYN-OWNER-INSTRUCTION-050' });
    const revokedDelegation = await repository.revokeDelegation({ tenantId, actorUserId: userId,
      delegationId: String(delegation['delegationId']), authoritySource: 'SYN-OWNER-REVOCATION-050' });
    expect(revokedDelegation).toMatchObject({ activeAfterRevocation: false, historicalActionsRetained: true, delegationVersion: 2 });
    const delegationRows = await admin.query<{ delegation_version: number; revoked_at: Date | null }>(
      `SELECT delegation_version,revoked_at FROM symphony.identity_delegations WHERE tenant_id=$1 AND delegation_id=$2 ORDER BY delegation_version`,
      [tenantId, delegation['delegationId']],
    );
    expect(delegationRows.rows.map((row) => row.delegation_version)).toEqual([1, 2]);
    expect(delegationRows.rows[0]?.revoked_at).toBeNull();
    expect(delegationRows.rows[1]?.revoked_at).not.toBeNull();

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
