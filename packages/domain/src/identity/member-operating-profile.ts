/** Identity and membership rules owned by WP-V5-01. PII stays outside this model. */
export type LegalForm =
  | 'cooperative'
  | 'business_name_sole_proprietor'
  | 'limited_company'
  | 'ngo'
  | 'non_profit'
  | 'association'
  | 'spv'
  | 'other';

export type ClaimAssurance = 'self_attested' | 'cooperative_internal_verified';

export interface ClaimProvenance {
  readonly submitterId: string;
  readonly source: string;
  readonly recordedAt: string;
  readonly evidenceVersion: number;
}

export interface MemberClaim {
  readonly id: string;
  readonly kind: string;
  readonly value: unknown;
  readonly assurance: ClaimAssurance;
  readonly provenance: ClaimProvenance;
  readonly verifiedAt: string | null;
  readonly verifiedBy: string | null;
  readonly history: readonly Readonly<Record<string, unknown>>[];
  readonly state: 'asserted' | 'pending_review' | 'verified' | 'disputed' | 'rejected';
  readonly disputeReason?: string;
}

export interface MemberOperatingProfile {
  readonly id: string;
  readonly tenantId: string;
  readonly personId: string;
  readonly registrationStatus: 'unregistered' | 'registered';
  readonly legalEnterpriseId: string | null;
  readonly formalisationRequired: false;
  readonly claims: readonly MemberClaim[];
}

export interface PersonIdentity {
  readonly id: string;
  readonly tenantId: string;
  readonly identityType: 'natural_person';
  readonly evidenceRef: string;
}

export interface MembershipEnrollment {
  readonly person: PersonIdentity;
  readonly membership: { readonly id: string; readonly tenantId: string; readonly organizationId: string };
  readonly memberProfile: MemberOperatingProfile;
  readonly sideEffects: { readonly projectIds: readonly string[]; readonly siteIds: readonly string[]; readonly areaIds: readonly string[]; readonly assignmentIds: readonly string[] };
}

export interface EnrollmentInput {
  readonly tenantId: string;
  readonly organizationId: string;
  readonly personId: string;
  readonly membershipId: string;
  readonly memberProfileId: string;
  readonly evidenceRef: string;
}

/** Produces a tenant-local membership without conflating the person with a legal enterprise. */
export function enrollCooperativeMember(input: EnrollmentInput): MembershipEnrollment {
  for (const [field, value] of Object.entries(input)) {
    if (!value.trim()) throw new TypeError(`${field} is required`);
  }
  return {
    person: { id: input.personId, tenantId: input.tenantId, identityType: 'natural_person', evidenceRef: input.evidenceRef },
    membership: { id: input.membershipId, tenantId: input.tenantId, organizationId: input.organizationId },
    memberProfile: {
      id: input.memberProfileId,
      tenantId: input.tenantId,
      personId: input.personId,
      registrationStatus: 'unregistered',
      legalEnterpriseId: null,
      formalisationRequired: false,
      claims: [],
    },
    sideEffects: { projectIds: [], siteIds: [], areaIds: [], assignmentIds: [] },
  };
}

/** A claim is only self-attested when submitted. It never starts as verified. */
export function selfAttestClaim(input: {
  readonly id: string;
  readonly kind: string;
  readonly value: unknown;
  readonly actorId: string;
  readonly source: string;
  readonly recordedAt: string;
}): MemberClaim {
  if (!input.id || !input.kind || !input.actorId || !input.source || !Number.isFinite(Date.parse(input.recordedAt))) {
    throw new TypeError('A claim requires an id, kind, actor, source, and valid timestamp');
  }
  return {
    id: input.id,
    kind: input.kind,
    value: input.value,
    assurance: 'self_attested',
    provenance: { submitterId: input.actorId, source: input.source, recordedAt: input.recordedAt, evidenceVersion: 1 },
    verifiedAt: null,
    verifiedBy: null,
    history: [],
    state: 'asserted',
  };
}

/** Cooperative verification is explicitly internal and preserves the original assertion. */
export function internallyVerifyClaim(
  claim: MemberClaim,
  input: { readonly verifierId: string; readonly verifiedAt: string; readonly method: string; readonly evidenceRef: string },
): MemberClaim {
  if (claim.provenance.submitterId === input.verifierId) throw new Error('SELF_VERIFICATION');
  if (!input.verifierId || !input.method || !input.evidenceRef || !Number.isFinite(Date.parse(input.verifiedAt))) {
    throw new TypeError('Verification requires an independent verifier, method, evidence, and valid timestamp');
  }
  return {
    ...claim,
    assurance: 'cooperative_internal_verified',
    verifiedAt: input.verifiedAt,
    verifiedBy: input.verifierId,
    state: 'verified',
    history: [...claim.history, { assurance: claim.assurance, state: claim.state, provenance: claim.provenance }],
  };
}

/** Registrar requirements are keyed by actual legal form; PACRA is never universal. */
export function registrarForLegalForm(form: LegalForm): string {
  switch (form) {
    case 'business_name_sole_proprietor':
    case 'limited_company':
      return 'PACRA';
    case 'cooperative':
      return 'competent_cooperative_registrar';
    case 'ngo':
    case 'non_profit':
      return 'competent_non_profit_registrar';
    case 'association':
      return 'competent_association_registrar';
    case 'spv':
    case 'other':
      return 'applicant_declared_competent_registrar';
  }
}

export function legalPersonForForm(form: LegalForm): boolean {
  return form !== 'business_name_sole_proprietor';
}

export interface LegalEnterpriseProfile {
  readonly id: string;
  readonly tenantId: string;
  readonly legalForm: LegalForm;
  readonly legalPerson: boolean;
  readonly competentRegistrar: string;
  readonly registrationEvidenceRef: string;
  readonly authorisedRepresentatives: readonly { readonly personId: string; readonly authoritySource: string }[];
  readonly governanceProfile: Readonly<Record<string, unknown>>;
}

/** Builds an onboarding profile only from evidence and authority supplied for the selected form. */
export function registerLegalEnterprise(input: {
  readonly id: string;
  readonly tenantId: string;
  readonly legalForm: LegalForm;
  readonly registrar: string;
  readonly registrationEvidenceRef: string;
  readonly authorisedRepresentatives: readonly { readonly personId: string; readonly authoritySource: string }[];
  readonly governanceProfile?: Readonly<Record<string, unknown>>;
}): LegalEnterpriseProfile {
  if (!input.id.trim() || !input.tenantId.trim() || !input.registrar.trim() || !input.registrationEvidenceRef.trim()) {
    throw new TypeError('Legal-form onboarding requires tenant, profile, registrar, and registration evidence');
  }
  if (input.registrar !== registrarForLegalForm(input.legalForm)) {
    throw new Error('REGISTRAR_FORM_MISMATCH');
  }
  if (input.authorisedRepresentatives.some((rep) => !rep.personId.trim() || !rep.authoritySource.trim())) {
    throw new TypeError('Each representative requires a person identity and authority source');
  }
  if (input.legalForm === 'cooperative' && input.authorisedRepresentatives.length === 0) {
    throw new Error('COOPERATIVE_AUTHORITY_REQUIRED');
  }
  return {
    id: input.id,
    tenantId: input.tenantId,
    legalForm: input.legalForm,
    legalPerson: legalPersonForForm(input.legalForm),
    competentRegistrar: input.registrar,
    registrationEvidenceRef: input.registrationEvidenceRef,
    authorisedRepresentatives: input.authorisedRepresentatives.map((rep) => ({ ...rep })),
    governanceProfile: { ...(input.governanceProfile ?? {}) },
  };
}

export interface PersonEnterpriseRelationship {
  readonly id: string;
  readonly tenantId: string;
  readonly personId: string;
  readonly enterpriseId: string;
  readonly authority: string;
  readonly authoritySource: string;
  readonly projectOwnerId: string | null;
}

/** Identity and enterprise ids remain separate; relationship creation needs evidence of authority. */
export function linkPersonToEnterprise(input: PersonEnterpriseRelationship): PersonEnterpriseRelationship {
  if (!input.id.trim() || !input.tenantId.trim() || !input.personId.trim() || !input.enterpriseId.trim()
      || !input.authority.trim() || !input.authoritySource.trim()) {
    throw new TypeError('An identity relationship requires scoped identities and an authority source');
  }
  if (input.personId === input.enterpriseId) throw new Error('PERSON_ENTERPRISE_IDENTITY_COLLISION');
  return { ...input };
}

export interface AuthorityDelegation {
  readonly id: string;
  readonly tenantId: string;
  readonly delegatorId: string;
  readonly delegateeId: string;
  readonly scope: Readonly<Record<string, unknown>>;
  readonly effectiveFrom: string;
  readonly effectiveUntil: string;
  readonly revokedAt: string | null;
  readonly version: number;
}

export function createAuthorityDelegation(input: Omit<AuthorityDelegation, 'revokedAt' | 'version'>): AuthorityDelegation {
  const from = Date.parse(input.effectiveFrom);
  const until = Date.parse(input.effectiveUntil);
  if (!input.id.trim() || !input.tenantId.trim() || !input.delegatorId.trim() || !input.delegateeId.trim()
      || input.delegatorId === input.delegateeId || !Number.isFinite(from) || !Number.isFinite(until) || until <= from
      || Object.keys(input.scope).length === 0) {
    throw new TypeError('Delegation requires distinct actors, a non-empty scope, and a valid half-open interval');
  }
  return { ...input, scope: { ...input.scope }, revokedAt: null, version: 1 };
}

export function revokeAuthorityDelegation(delegation: AuthorityDelegation, revokedAt: string): AuthorityDelegation {
  const revoked = Date.parse(revokedAt);
  if (delegation.revokedAt || !Number.isFinite(revoked) || revoked < Date.parse(delegation.effectiveFrom)) {
    throw new Error('DELEGATION_NOT_REVOCABLE');
  }
  return { ...delegation, revokedAt, version: delegation.version + 1 };
}

export function delegationAllows(
  delegation: AuthorityDelegation,
  input: { readonly actorId: string; readonly tenantId: string; readonly at: string; readonly action: string; readonly resourceId?: string },
): boolean {
  const at = Date.parse(input.at);
  return delegation.tenantId === input.tenantId && delegation.delegateeId === input.actorId
    && Number.isFinite(at) && at >= Date.parse(delegation.effectiveFrom) && at < Date.parse(delegation.effectiveUntil)
    && (delegation.revokedAt === null || at < Date.parse(delegation.revokedAt))
    && Array.isArray(delegation.scope['actions']) && (delegation.scope['actions'] as unknown[]).includes(input.action)
    && (delegation.scope['resourceId'] === undefined || delegation.scope['resourceId'] === input.resourceId);
}

export function requestClaimReview(claim: MemberClaim): MemberClaim {
  if (claim.state !== 'asserted') throw new Error('CLAIM_REVIEW_REQUIRES_ASSERTION');
  return { ...claim, state: 'pending_review', history: [...claim.history, { state: claim.state, assurance: claim.assurance }] };
}

export function disputeClaim(claim: MemberClaim, reason: string): MemberClaim {
  if (!reason.trim()) throw new TypeError('A dispute reason is required');
  return { ...claim, state: 'disputed', disputeReason: reason.trim(), history: [...claim.history, { state: claim.state, assurance: claim.assurance }] };
}

/** A bank-account mismatch or missing scoped consent prevents bureau checks. */
export function assessBankAccountVerification(input: {
  readonly accountHolderMatchesEntity: boolean;
  readonly consent?: { readonly recipient: string; readonly product: string; readonly purpose: string; readonly active: boolean };
  readonly requestedScope: { readonly recipient: string; readonly product: string; readonly purpose: string };
}): { readonly matchStatus: 'match' | 'mismatch'; readonly bureauCheckInitiated: boolean; readonly reason: string } {
  const matchStatus = input.accountHolderMatchesEntity ? 'match' : 'mismatch';
  const consentMatches = input.consent?.active === true
    && input.consent.recipient === input.requestedScope.recipient
    && input.consent.product === input.requestedScope.product
    && input.consent.purpose === input.requestedScope.purpose;
  return {
    matchStatus,
    bureauCheckInitiated: matchStatus === 'match' && consentMatches,
    reason: matchStatus === 'mismatch' ? 'account_holder_mismatch' : consentMatches ? 'eligible_with_scoped_consent' : 'recipient_product_purpose_consent_required',
  };
}
