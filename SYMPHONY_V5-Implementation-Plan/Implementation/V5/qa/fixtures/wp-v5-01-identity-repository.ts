import { randomUUID } from 'node:crypto';
import {
  assessBankAccountVerification, createAuthorityDelegation, disputeClaim, internallyVerifyClaim,
  linkPersonToEnterprise, registerLegalEnterprise, requestClaimReview,
  revokeAuthorityDelegation, selfAttestClaim,
  type AuthorityDelegation, type LegalForm, type MemberClaim,
} from '@symphony/domain';
import type { IdentityWorkflowInput, IdentityWorkflowPort } from '../../../../../apps/api/src/routes/identity-workflows.js';
import { evaluatePersonEnterpriseAuthority, type PersonEnterpriseAuthorityVersion } from '../../../../../packages/domain/src/identity/person-enterprise-authority.js';

/** Scenario-local synthetic state. HTTP/API acceptance uses real route and domain behavior;
 * PostgreSQL/RLS behavior is verified separately by repository integration tests. */
export class SyntheticIdentityWorkflowRepository implements IdentityWorkflowPort {
  readonly people = new Set<string>();
  readonly enterprises = new Map<string, { legalForm: LegalForm; legalPerson: boolean }>();
  readonly relationships = new Map<string, { personId: string; enterpriseId: string; authority: string }>();
  readonly claims = new Map<string, MemberClaim>();
  readonly delegations = new Map<string, AuthorityDelegation>();
  readonly authorityVersions: PersonEnterpriseAuthorityVersion[] = [];
  readonly bindings = new Map<string, { bindingId: string; memberProfileId: string; bindingVersion: number; active: boolean }>();

  async evaluatePersonEnterpriseAuthority(input: IdentityWorkflowInput['evaluatePersonEnterpriseAuthority']) {
    return evaluatePersonEnterpriseAuthority({ authority: input.authority, evaluatedAt: input.evaluatedAt, versions: this.authorityVersions });
  }

  async bindExistingMemberProfile(input: IdentityWorkflowInput['bindExistingMemberProfile']) {
    const existing = this.bindings.get(input.actorUserId);
    if (existing?.active && existing.memberProfileId !== input.memberProfileId) throw Object.assign(new Error('CONFLICT'), { code: 'CONFLICT' });
    const binding = existing?.active ? existing : { bindingId: randomUUID(),
      memberProfileId: input.memberProfileId, bindingVersion: (existing?.bindingVersion ?? 0) + 1, active: true };
    this.bindings.set(input.actorUserId, binding);
    return { bindingId: binding.bindingId, bindingVersion: binding.bindingVersion, tenantId: input.tenantId,
      userId: input.actorUserId, personId: '00000000-0000-4000-8000-000000000301', memberProfileId: binding.memberProfileId,
      reusedExistingProfile: true, idempotent: Boolean(existing?.active) };
  }

  async revokeMemberAccountBinding(input: IdentityWorkflowInput['revokeMemberAccountBinding']) {
    const entry = [...this.bindings.entries()].find(([, binding]) => binding.bindingId === input.bindingId);
    if (!entry) throw Object.assign(new Error('NOT_FOUND'), { code: 'NOT_FOUND' });
    const [userId, binding] = entry;
    if (userId !== input.actorUserId) throw Object.assign(new Error('NOT_AUTHORIZED'), { code: 'NOT_AUTHORIZED' });
    if (binding.active) this.bindings.set(userId, { ...binding, active: false, bindingVersion: binding.bindingVersion + 1 });
    return { bindingId: binding.bindingId, bindingVersion: binding.bindingVersion + (binding.active ? 1 : 0), active: false, historyRetained: true };
  }

  async createOnboardingCase(input: IdentityWorkflowInput['createOnboardingCase']) {
    const ready = Boolean(input.registrationEvidenceRef && input.representatives?.length);
    return {
      caseId: randomUUID(), legalForm: input.legalForm, competentRegistrar: input.registrar,
      authorisedRepresentatives: input.representatives ?? [], governanceProfile: input.governanceProfile ?? {},
      requiredDocuments: input.requiredDocuments ?? [], membershipCreated: false,
      projectCount: 0, siteCount: 0, assignmentCount: 0,
      tenantProvisioned: ready, requiredChecksComplete: ready,
      pacraRequired: input.registrar === 'PACRA',
    };
  }

  async registerEnterprise(input: IdentityWorkflowInput['registerEnterprise']) {
    this.people.add(input.personId);
    const enterpriseId = randomUUID();
    const enterprise = registerLegalEnterprise({
      id: enterpriseId, tenantId: input.tenantId, legalForm: input.legalForm,
      registrar: input.registrar, registrationEvidenceRef: input.registrationEvidenceRef,
      authorisedRepresentatives: input.representatives ?? [],
    });
    this.enterprises.set(enterpriseId, { legalForm: enterprise.legalForm, legalPerson: enterprise.legalPerson });
    const relationshipId = randomUUID();
    this.relationships.set(relationshipId, { personId: input.personId, enterpriseId, authority: 'owner' });
    return { personId: input.personId, enterpriseId, legalForm: enterprise.legalForm, legalPerson: enterprise.legalPerson,
      tenantId: input.tenantId, workspaceTenantId: `00000000-0000-4000-8000-000000000320`, separateWorkspace: true };
  }

  async linkPerson(input: IdentityWorkflowInput['linkPerson']) {
    this.people.add(input.personId);
    if (!this.enterprises.has(input.enterpriseId)) this.enterprises.set(input.enterpriseId, { legalForm: 'business_name_sole_proprietor', legalPerson: false });
    const relationship = linkPersonToEnterprise({
      id: randomUUID(), tenantId: input.tenantId, personId: input.personId,
      enterpriseId: input.enterpriseId, authority: input.authority,
      authoritySource: input.authoritySource, projectOwnerId: input.projectOwnerId ?? null,
    });
    this.relationships.set(relationship.id, { personId: relationship.personId, enterpriseId: relationship.enterpriseId, authority: relationship.authority });
    return { relationshipId: relationship.id, tenantId: input.tenantId, authority: relationship.authority,
      personId: relationship.personId, enterpriseId: relationship.enterpriseId,
      projectOwnerId: relationship.projectOwnerId, cooperativeOwnership: false };
  }

  async recordCompanyGovernance(input: IdentityWorkflowInput['recordCompanyGovernance']) {
    const enterprise = this.enterprises.get(input.enterpriseId);
    if (enterprise?.legalForm !== 'limited_company') throw Object.assign(new Error('NOT_FOUND'), { code: 'NOT_FOUND' });
    return { legalForm: enterprise.legalForm, authorityVocabulary: input.authorityVocabulary,
      governanceProfile: input.governanceProfile, profileVersion: 1 };
  }

  async recordDelegation(input: IdentityWorkflowInput['recordDelegation']) {
    const owner = [...this.relationships.values()].some((relationship) =>
      relationship.personId === input.delegatorPersonId && relationship.authority === 'owner');
    if (!owner) throw Object.assign(new Error('NOT_AUTHORIZED'), { code: 'NOT_AUTHORIZED' });
    const delegation = createAuthorityDelegation({ id: randomUUID(), tenantId: input.tenantId,
      delegatorId: input.delegatorPersonId, delegateeId: input.delegateePersonId,
      scope: input.scope, effectiveFrom: input.effectiveFrom, effectiveUntil: input.effectiveUntil });
    this.delegations.set(delegation.id, delegation);
    return { delegationId: delegation.id, scope: delegation.scope, effectiveFrom: delegation.effectiveFrom,
      effectiveUntil: delegation.effectiveUntil, revokedAt: null, delegationVersion: delegation.version };
  }

  async revokeDelegation(input: IdentityWorkflowInput['revokeDelegation']) {
    const existing = this.delegations.get(input.delegationId);
    if (!existing) throw Object.assign(new Error('NOT_FOUND'), { code: 'NOT_FOUND' });
    const delegation = revokeAuthorityDelegation(existing, new Date().toISOString());
    this.delegations.set(delegation.id, delegation);
    return { delegationId: delegation.id, scope: delegation.scope, effectiveFrom: delegation.effectiveFrom,
      effectiveUntil: delegation.effectiveUntil, revokedAt: delegation.revokedAt,
      delegationVersion: delegation.version, activeAfterRevocation: false, historicalActionsRetained: true };
  }

  async addSelfAttestedClaim(input: IdentityWorkflowInput['addSelfAttestedClaim']) {
    const claim = selfAttestClaim({ id: randomUUID(), kind: input.kind, value: input.value,
      actorId: input.actorUserId, source: input.source, recordedAt: new Date().toISOString() });
    this.claims.set(claim.id, claim);
    return claim;
  }

  async requestClaimReview(input: IdentityWorkflowInput['requestClaimReview']) {
    const claim = this.claims.get(input.claimId);
    if (!claim) throw Object.assign(new Error('NOT_FOUND'), { code: 'NOT_FOUND' });
    const reviewed = requestClaimReview(claim);
    this.claims.set(reviewed.id, reviewed);
    return { claimId: reviewed.id, state: reviewed.state, history: reviewed.history,
      originalAssertionPreserved: true, disputeReason: reviewed.disputeReason ?? null };
  }

  async disputeClaim(input: { tenantId: string; actorUserId: string; profileId: string; claimId: string; reason: string }) {
    const claim = this.claims.get(input.claimId);
    if (!claim) throw Object.assign(new Error('NOT_FOUND'), { code: 'NOT_FOUND' });
    const disputed = disputeClaim(claim, input.reason);
    this.claims.set(disputed.id, disputed);
    return { claimId: disputed.id, state: disputed.state, disputeReason: disputed.disputeReason,
      history: disputed.history, originalAssertionPreserved: true };
  }

  async verifyClaim(input: IdentityWorkflowInput['verifyClaim']) {
    const claim = this.claims.get(input.claimId);
    if (!claim) throw Object.assign(new Error('NOT_FOUND'), { code: 'NOT_FOUND' });
    const verified = internallyVerifyClaim(claim, { verifierId: input.actorUserId,
      verifiedAt: new Date().toISOString(), method: input.method, evidenceRef: input.evidenceRef });
    this.claims.set(verified.id, verified);
    return { claimId: verified.id, assurance: verified.assurance, verifiedBy: input.actorUserId,
      independentVerification: false, originalAssertionPreserved: true };
  }

  async assessBankAccountVerification(input: Parameters<NonNullable<IdentityWorkflowPort['assessBankAccountVerification']>>[0]) {
    const syntheticMatches = new Map([['SYN-BANK-VERIFY-MISMATCH-047', false]]);
    const match = syntheticMatches.get(input.verificationEvidenceRef);
    if (match === undefined) throw Object.assign(new Error('NOT_FOUND'), { code: 'NOT_FOUND' });
    return assessBankAccountVerification({ accountHolderMatchesEntity: match, requestedScope: input.requestedScope,
      ...(input.consent ? { consent: input.consent } : {}) });
  }
}
