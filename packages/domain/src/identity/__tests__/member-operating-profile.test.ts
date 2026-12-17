import { describe, expect, it } from 'vitest';
import { assessBankAccountVerification, createAuthorityDelegation, delegationAllows, disputeClaim, enrollCooperativeMember, internallyVerifyClaim, legalPersonForForm, linkPersonToEnterprise, registerLegalEnterprise, registrarForLegalForm, requestClaimReview, revokeAuthorityDelegation, selfAttestClaim } from '../member-operating-profile.js';

describe('WP-V5-01 person and membership identity', () => {
  it('keeps person identity, cooperative membership, and operating profile distinct', () => {
    const enrolled = enrollCooperativeMember({
      tenantId: 'tenant-1', organizationId: 'cooperative-1', personId: 'person-1',
      membershipId: 'membership-1', memberProfileId: 'profile-1', evidenceRef: 'evidence-1',
    });
    expect(enrolled.person.id).toBe('person-1');
    expect(enrolled.membership.id).toBe('membership-1');
    expect(enrolled.memberProfile).toMatchObject({ registrationStatus: 'unregistered', legalEnterpriseId: null, formalisationRequired: false });
    expect(enrolled.sideEffects).toEqual({ projectIds: [], siteIds: [], areaIds: [], assignmentIds: [] });
  });

  it('starts claims self-attested, preserves that assertion, and labels cooperative verification accurately', () => {
    const claim = selfAttestClaim({ id: 'claim-1', kind: 'livestock_count', value: 4, actorId: 'person-1', source: 'member_app', recordedAt: '2026-12-16T10:00:00Z' });
    expect(claim.assurance).toBe('self_attested');
    expect(claim.verifiedAt).toBeNull();
    const verified = internallyVerifyClaim(claim, { verifierId: 'field-officer-1', verifiedAt: '2026-12-16T11:00:00Z', method: 'physical_check', evidenceRef: 'visit-1' });
    expect(verified.assurance).toBe('cooperative_internal_verified');
    expect(verified.history).toHaveLength(1);
    expect(claim.state).toBe('asserted');
  });

  it('rejects self-verification', () => {
    const claim = selfAttestClaim({ id: 'claim-1', kind: 'asset', value: 'pump', actorId: 'person-1', source: 'assisted', recordedAt: '2026-12-16T10:00:00Z' });
    expect(() => internallyVerifyClaim(claim, { verifierId: 'person-1', verifiedAt: '2026-12-16T11:00:00Z', method: 'check', evidenceRef: 'visit-1' })).toThrow('SELF_VERIFICATION');
  });

  it('selects registrar requirements by legal form without treating a business name as a body corporate', () => {
    expect(registrarForLegalForm('business_name_sole_proprietor')).toBe('PACRA');
    expect(legalPersonForForm('business_name_sole_proprietor')).toBe(false);
    expect(registrarForLegalForm('ngo')).toBe('competent_non_profit_registrar');
    expect(registrarForLegalForm('cooperative')).toBe('competent_cooperative_registrar');
  });

  it('requires competent evidence and preserves independent representative authority for onboarding', () => {
    expect(() => registerLegalEnterprise({
      id: 'enterprise-1', tenantId: 'tenant-1', legalForm: 'ngo', registrar: 'PACRA',
      registrationEvidenceRef: 'doc-1', authorisedRepresentatives: [],
    })).toThrow('REGISTRAR_FORM_MISMATCH');
    const enterprise = registerLegalEnterprise({
      id: 'enterprise-1', tenantId: 'tenant-1', legalForm: 'business_name_sole_proprietor',
      registrar: 'PACRA', registrationEvidenceRef: 'business-name-cert-1', authorisedRepresentatives: [],
    });
    expect(enterprise.legalPerson).toBe(false);
  });

  it('links a distinct person to an enterprise only with sourced authority', () => {
    const relationship = linkPersonToEnterprise({
      id: 'relationship-1', tenantId: 'tenant-1', personId: 'person-1', enterpriseId: 'enterprise-1',
      authority: 'director', authoritySource: 'board-resolution-1', projectOwnerId: 'operating-profile-1',
    });
    expect(relationship.personId).not.toBe(relationship.enterpriseId);
    expect(() => linkPersonToEnterprise({ ...relationship, enterpriseId: 'person-1' })).toThrow('PERSON_ENTERPRISE_IDENTITY_COLLISION');
  });

  it('applies delegation scope and revocation at the requested instant', () => {
    const delegation = createAuthorityDelegation({
      id: 'delegation-1', tenantId: 'tenant-1', delegatorId: 'owner-1', delegateeId: 'delegate-1',
      scope: { actions: ['submit_claim'], resourceId: 'profile-1' }, effectiveFrom: '2026-12-01T00:00:00Z', effectiveUntil: '2027-01-01T00:00:00Z',
    });
    expect(delegationAllows(delegation, { actorId: 'delegate-1', tenantId: 'tenant-1', at: '2026-12-16T00:00:00Z', action: 'submit_claim', resourceId: 'profile-1' })).toBe(true);
    const revoked = revokeAuthorityDelegation(delegation, '2026-12-15T00:00:00Z');
    expect(revoked.version).toBe(2);
    expect(delegationAllows(revoked, { actorId: 'delegate-1', tenantId: 'tenant-1', at: '2026-12-16T00:00:00Z', action: 'submit_claim', resourceId: 'profile-1' })).toBe(false);
  });

  it('tracks claim review and disputes without overwriting prior assertion', () => {
    const assertion = selfAttestClaim({ id: 'claim-2', kind: 'household_size', value: 4, actorId: 'person-1', source: 'field_visit', recordedAt: '2026-12-16T10:00:00Z' });
    const pending = requestClaimReview(assertion);
    const disputed = disputeClaim(pending, 'Evidence does not match the submitted value');
    expect(disputed.state).toBe('disputed');
    expect(disputed.history).toHaveLength(2);
    expect(assertion.value).toBe(4);
    expect(assertion.state).toBe('asserted');
  });

  it('does not initiate a bureau check on mismatch or consent scope mismatch', () => {
    const requestedScope = { recipient: 'lender-1', product: 'working-capital', purpose: 'credit-assessment' };
    expect(assessBankAccountVerification({ accountHolderMatchesEntity: false, requestedScope }).bureauCheckInitiated).toBe(false);
    expect(assessBankAccountVerification({
      accountHolderMatchesEntity: true, requestedScope,
      consent: { recipient: 'lender-2', product: 'working-capital', purpose: 'credit-assessment', active: true },
    }).bureauCheckInitiated).toBe(false);
  });
});
