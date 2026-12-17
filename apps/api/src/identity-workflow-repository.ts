import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import type { OpenBaoIdentifierKeyProvider } from '@symphony/domain';
import {
  createAuthorityDelegation,
  disputeClaim,
  assessBankAccountVerification,
  internallyVerifyClaim,
  linkPersonToEnterprise,
  registerLegalEnterprise,
  revokeAuthorityDelegation,
  registrarForLegalForm,
  requestClaimReview,
  selfAttestClaim,
  type LegalForm,
  type MemberClaim,
} from '@symphony/domain';

export class IdentityWorkflowError extends Error {
  constructor(readonly code: 'NOT_FOUND' | 'NOT_AUTHORIZED' | 'CONFLICT' | 'INVALID') {
    super(code);
    this.name = 'IdentityWorkflowError';
  }
}

export interface BankAccountVerificationSource {
  verify(input: { tenantId: string; actorUserId: string; verificationEvidenceRef: string }): Promise<{
    accountHolderMatchesEntity: boolean;
    consent?: { recipient: string; product: string; purpose: string; active: boolean };
  }>;
}

/** PostgreSQL adapter for legal identity and onboarding records. All inputs are tenant scoped. */
export class PostgresIdentityWorkflowRepository {
  constructor(
    private readonly pool: Pool,
    private readonly claimCipher: Pick<OpenBaoIdentifierKeyProvider, 'encrypt' | 'decrypt'>,
    private readonly now: () => Date = () => new Date(),
    private readonly bankVerificationSource?: BankAccountVerificationSource,
  ) {}

  async assessBankAccountVerification(input: { tenantId: string; actorUserId: string; verificationEvidenceRef: string;
    requestedScope: { recipient: string; product: string; purpose: string } }): Promise<Record<string, unknown>> {
    if (!this.bankVerificationSource) throw new Error('BANK_VERIFICATION_SOURCE_UNAVAILABLE');
    const evidence = await this.bankVerificationSource.verify({ tenantId: input.tenantId,
      actorUserId: input.actorUserId, verificationEvidenceRef: input.verificationEvidenceRef });
    const result = assessBankAccountVerification({ accountHolderMatchesEntity: evidence.accountHolderMatchesEntity,
      requestedScope: input.requestedScope, ...(evidence.consent ? { consent: evidence.consent } : {}) });
    const consentMatches = evidence.consent?.active === true
      && evidence.consent.recipient === input.requestedScope.recipient
      && evidence.consent.product === input.requestedScope.product
      && evidence.consent.purpose === input.requestedScope.purpose;
    return this.transaction(input.tenantId, async (client) => {
      const id = randomUUID();
      await client.query(
        `INSERT INTO symphony.bank_account_verification_assessments
          (id,tenant_id,actor_user_id,verification_evidence_ref,requested_recipient,requested_product,requested_purpose,match_status,bureau_check_initiated,consent_scope,assessed_at)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::timestamptz)`,
        [id,input.tenantId,input.actorUserId,input.verificationEvidenceRef,input.requestedScope.recipient,input.requestedScope.product,
          input.requestedScope.purpose,result.matchStatus,result.bureauCheckInitiated,
          consentMatches ? JSON.stringify({ recipient:evidence.consent!.recipient,product:evidence.consent!.product,purpose:evidence.consent!.purpose }) : null,
          this.now().toISOString()],
      );
      await this.event(client,input.tenantId,id,'bank_account_verification','BankAccountVerificationAssessed',{
        actorId:input.actorUserId,verificationEvidenceRef:input.verificationEvidenceRef,matchStatus:result.matchStatus,
        bureauCheckInitiated:result.bureauCheckInitiated,recipient:input.requestedScope.recipient,
        product:input.requestedScope.product,purpose:input.requestedScope.purpose,
      });
      return { ...result, assessmentId:id, consentScope: consentMatches ? {
        recipient:evidence.consent!.recipient,product:evidence.consent!.product,purpose:evidence.consent!.purpose,
      } : null };
    });
  }

  async createOnboardingCase(input: {
    tenantId: string; actorUserId: string; legalForm: LegalForm; registrar: string;
    registrationEvidenceRef?: string; representatives?: readonly { personId: string; authoritySource: string }[];
    requiredDocuments?: readonly string[]; governanceProfile?: Readonly<Record<string, unknown>>;
  }): Promise<Record<string, unknown>> {
    const caseId = randomUUID();
    return this.transaction(input.tenantId, async (client) => {
      if (input.registrar !== registrarForLegalForm(input.legalForm)) throw new IdentityWorkflowError('INVALID');
      const requiredDocuments = input.requiredDocuments ?? [];
      const representatives = input.representatives ?? [];
      const governanceProfile = input.governanceProfile ?? {};
      const checksComplete = Boolean(input.registrationEvidenceRef && representatives.length > 0
        && (input.legalForm !== 'cooperative' || typeof governanceProfile['initialAuthority'] === 'string'));
      const status = !input.registrationEvidenceRef ? 'draft' : checksComplete ? 'ready_to_provision' : 'checks_pending';
      await client.query(
        `INSERT INTO symphony.identity_onboarding_cases
          (id,tenant_id,legal_form,competent_registrar,status,required_documents,authorised_representatives,governance_profile,registration_evidence_ref)
         VALUES ($1::uuid,$2::uuid,$3,$4,$5,$6::jsonb,$7::jsonb,$8::jsonb,$9)`,
        [caseId, input.tenantId, input.legalForm, input.registrar, status,
          JSON.stringify(requiredDocuments), JSON.stringify(representatives), JSON.stringify(governanceProfile), input.registrationEvidenceRef ?? null],
      );
      await this.event(client, input.tenantId, caseId, 'identity_onboarding_case', 'OnboardingCaseStarted', { actorId: input.actorUserId, legalForm: input.legalForm, status });
      let provisionedTenantId: string | null = null;
      if (input.legalForm === 'cooperative' && checksComplete) {
        try {
          const provisioned = await client.query<{ tenant_id: string }>(
            `SELECT symphony.provision_cooperative_onboarding_tenant($1::uuid,$2::uuid,$3::uuid) AS tenant_id`,
            [input.tenantId,caseId,input.actorUserId],
          );
          provisionedTenantId = provisioned.rows[0]?.tenant_id ?? null;
          if (provisionedTenantId) await this.event(client,input.tenantId,caseId,'identity_onboarding_case','CooperativeTenantProvisioned',{
            actorId:input.actorUserId,provisionedTenantId,representatives,
          });
        } catch (error) {
          const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : '';
          if (code !== '42501') throw error;
        }
      }
      return { caseId, legalForm: input.legalForm, competentRegistrar: input.registrar,
        authorisedRepresentatives: representatives, governanceProfile,
        membershipCreated: false, requiredDocuments, projectCount: 0, siteCount: 0, assignmentCount: 0,
        tenantProvisioned: provisionedTenantId !== null, provisionedTenantId, requiredChecksComplete: checksComplete };
    });
  }

  async registerEnterprise(input: {
    tenantId: string; actorUserId: string; personId: string; legalForm: LegalForm; registrar: string;
    registrationEvidenceRef: string; representatives?: readonly { personId: string; authoritySource: string }[];
    governanceProfile?: Readonly<Record<string, unknown>>;
  }): Promise<Record<string, unknown>> {
    const enterpriseId = randomUUID();
    return this.transaction(input.tenantId, async (client) => {
      const enterprise = registerLegalEnterprise({ id: enterpriseId, tenantId: input.tenantId,
        legalForm: input.legalForm, registrar: input.registrar, registrationEvidenceRef: input.registrationEvidenceRef,
        authorisedRepresentatives: input.representatives ?? [], ...(input.governanceProfile ? { governanceProfile: input.governanceProfile } : {}) });
      await client.query(
        `INSERT INTO symphony.enterprise_profiles
          (id,tenant_id,legal_form,legal_person,competent_registrar,registration_evidence_ref,governance_profile)
         VALUES ($1::uuid,$2::uuid,$3,$4,$5,$6,$7::jsonb)`,
        [enterpriseId, input.tenantId, enterprise.legalForm, enterprise.legalPerson, enterprise.competentRegistrar,
          enterprise.registrationEvidenceRef, JSON.stringify(enterprise.governanceProfile)],
      );
      const person = await client.query('SELECT 1 FROM symphony.persons WHERE id=$1::uuid AND tenant_id=$2::uuid', [input.personId, input.tenantId]);
      if (person.rowCount !== 1) throw new IdentityWorkflowError('NOT_FOUND');
      const applicant = await client.query(
        `SELECT 1 FROM symphony.user_person_links WHERE tenant_id=$1::uuid AND user_id=$2::uuid AND person_id=$3::uuid AND unlinked_at IS NULL`,
        [input.tenantId,input.actorUserId,input.personId],
      );
      if (!applicant.rowCount) throw new IdentityWorkflowError('NOT_AUTHORIZED');
      let workspaceTenantId: string | null = null;
      if (input.legalForm === 'business_name_sole_proprietor') {
        const workspace = await client.query<{ workspace_tenant_id: string }>(
          `SELECT symphony.provision_business_name_workspace($1::uuid,$2::uuid) AS workspace_tenant_id`,
          [input.tenantId,enterpriseId],
        );
        workspaceTenantId = workspace.rows[0]?.workspace_tenant_id ?? null;
      }
      await client.query(
        `INSERT INTO symphony.person_enterprise_relationships
          (tenant_id,person_id,enterprise_id,authority,authority_source)
         VALUES ($1::uuid,$2::uuid,$3::uuid,'owner','business-registration-evidence:' || $4)`,
        [input.tenantId, input.personId, enterpriseId, enterprise.registrationEvidenceRef],
      );
      await this.event(client, input.tenantId, enterpriseId, 'enterprise_profile', 'EnterpriseProfileRegistered', {
        actorId: input.actorUserId, legalForm: enterprise.legalForm, legalPerson: enterprise.legalPerson, workspaceTenantId,
      });
      return { personId: input.personId, enterpriseId, legalForm: enterprise.legalForm, legalPerson: enterprise.legalPerson,
        tenantId: input.tenantId, workspaceTenantId, separateWorkspace: workspaceTenantId !== null };
    });
  }

  async linkPerson(input: {
    tenantId: string; actorUserId: string; personId: string; enterpriseId: string; authority: string;
    authoritySource: string; projectOwnerId?: string | null;
  }): Promise<Record<string, unknown>> {
    const relationshipId = randomUUID();
    return this.transaction(input.tenantId, async (client) => {
      const relationship = linkPersonToEnterprise({ id: relationshipId, tenantId: input.tenantId,
        personId: input.personId, enterpriseId: input.enterpriseId, authority: input.authority,
        authoritySource: input.authoritySource, projectOwnerId: input.projectOwnerId ?? null });
      const inserted = await client.query(
        `INSERT INTO symphony.person_enterprise_relationships
          (id,tenant_id,person_id,enterprise_id,authority,authority_source,project_owner_id)
         SELECT $1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6,$7::uuid
          WHERE EXISTS (SELECT 1 FROM symphony.enterprise_profiles WHERE id=$4::uuid AND tenant_id=$2::uuid)
         RETURNING id`,
        [relationship.id, relationship.tenantId, relationship.personId, relationship.enterpriseId,
          relationship.authority, relationship.authoritySource, relationship.projectOwnerId],
      );
      if (inserted.rowCount !== 1) throw new IdentityWorkflowError('NOT_FOUND');
      await this.event(client, input.tenantId, relationshipId, 'person_enterprise_relationship', 'PersonEnterpriseRelationshipRecorded', { actorId: input.actorUserId, personId: input.personId, enterpriseId: input.enterpriseId, authority: input.authority });
      return { relationshipId, tenantId: input.tenantId, authority: input.authority,
        personId: input.personId, enterpriseId: input.enterpriseId, projectOwnerId: input.projectOwnerId ?? null,
        cooperativeOwnership: false };
    });
  }

  async recordCompanyGovernance(input: {
    tenantId: string; actorUserId: string; enterpriseId: string; authorityVocabulary: readonly string[];
    governanceProfile: Readonly<Record<string, unknown>>; evidenceRef: string;
  }): Promise<Record<string, unknown>> {
    return this.transaction(input.tenantId, async (client) => {
      const authorized = await client.query(
        `SELECT 1 FROM symphony.user_person_links l
          JOIN symphony.person_enterprise_relationships r ON r.person_id=l.person_id AND r.tenant_id=l.tenant_id
          JOIN symphony.enterprise_profiles e ON e.id=r.enterprise_id AND e.tenant_id=r.tenant_id
         WHERE l.tenant_id=$1::uuid AND l.user_id=$2::uuid AND l.unlinked_at IS NULL
           AND e.id=$3::uuid AND e.legal_form='limited_company'
           AND r.authority IN ('director','company_secretary','authorised_representative')
         LIMIT 1`,
        [input.tenantId, input.actorUserId, input.enterpriseId],
      );
      if (authorized.rowCount !== 1) throw new IdentityWorkflowError('NOT_AUTHORIZED');
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`${input.tenantId}:company-governance:${input.enterpriseId}`]);
      const current = await client.query<{ version: number; id: string }>(
        `SELECT profile_version AS version,id FROM symphony.company_governance_profiles
          WHERE tenant_id=$1::uuid AND enterprise_id=$2::uuid
          ORDER BY profile_version DESC LIMIT 1`,
        [input.tenantId, input.enterpriseId],
      );
      const id = randomUUID();
      const version = (current.rows[0]?.version ?? 0) + 1;
      await client.query(
        `INSERT INTO symphony.company_governance_profiles
          (id,tenant_id,enterprise_id,profile_version,authority_vocabulary,governance_profile,evidence_ref,supersedes,supersedes_tenant_id)
         VALUES ($1::uuid,$2::uuid,$3::uuid,$4,$5::jsonb,$6::jsonb,$7,$8::uuid,$9::uuid)`,
        [id, input.tenantId, input.enterpriseId, version, JSON.stringify(input.authorityVocabulary),
          JSON.stringify(input.governanceProfile), input.evidenceRef, current.rows[0]?.id ?? null, current.rows[0] ? input.tenantId : null],
      );
      await this.event(client, input.tenantId, id, 'company_governance_profile', 'CompanyGovernanceProfileRecorded', {
        actorId: input.actorUserId, enterpriseId: input.enterpriseId, profileVersion: version, evidenceRef: input.evidenceRef,
      });
      return { legalForm: 'limited_company', authorityVocabulary: input.authorityVocabulary,
        governanceProfile: input.governanceProfile, profileVersion: version };
    });
  }

  async addSelfAttestedClaim(input: {
    tenantId: string; actorUserId: string; profileId: string; kind: string; value: unknown; source: string;
    evidenceRef?: string;
  }): Promise<MemberClaim> {
    const claim = selfAttestClaim({ id: randomUUID(), kind: input.kind, value: input.value,
      actorId: input.actorUserId, source: input.source, recordedAt: this.now().toISOString() });
    const serializedValue = JSON.stringify(input.value);
    if (serializedValue === undefined) throw new IdentityWorkflowError('INVALID');
    const valueCiphertext = await this.claimCipher.encrypt(Buffer.from(serializedValue, 'utf8'), input.profileId);
    await this.transaction(input.tenantId, async (client) => {
      await client.query(
        `INSERT INTO symphony.member_profile_claims
          (id,tenant_id,member_profile_id,claim_kind,claim_version,value_ciphertext,state,assurance,submitter_id,source_channel,evidence_ref,recorded_at)
         VALUES ($1::uuid,$2::uuid,$3::uuid,$4,1,$5,'asserted','self_attested',$6::uuid,$7,$8,$9::timestamptz)`,
        [claim.id, input.tenantId, input.profileId, claim.kind, valueCiphertext, input.actorUserId, input.source, input.evidenceRef ?? null, claim.provenance.recordedAt],
      );
      await this.event(client, input.tenantId, claim.id, 'member_profile_claim', 'MemberProfileClaimSelfAttested', { actorId: input.actorUserId, profileId: input.profileId, kind: claim.kind, source: input.source });
    });
    return claim;
  }

  async requestClaimReview(input: { tenantId: string; actorUserId: string; profileId: string; claimId: string }): Promise<Record<string, unknown>> {
    return this.transaction(input.tenantId, async (client) => {
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`${input.tenantId}:claim:${input.profileId}:${input.claimId}`]);
      const current = await client.query<{ id: string; claim_kind: string; claim_version: number; value_ciphertext: Buffer; state: MemberClaim['state']; assurance: MemberClaim['assurance']; submitter_id: string; source_channel: string; recorded_at: Date; verifier_id: string | null; evidence_ref: string | null; dispute_reason: string | null }>(
        `SELECT * FROM symphony.member_profile_claims WHERE tenant_id=$1::uuid AND member_profile_id=$2::uuid AND id=$3::uuid`,
        [input.tenantId, input.profileId, input.claimId],
      );
      const row = current.rows[0];
      if (!row) throw new IdentityWorkflowError('NOT_FOUND');
      if (row.submitter_id === input.actorUserId) throw new IdentityWorkflowError('NOT_AUTHORIZED');
      const authority = await client.query(
        `SELECT 1 FROM symphony.capacity_grants cg
         WHERE cg.user_id=$1::uuid AND cg.organization_id=(SELECT organization_id FROM symphony.member_operating_profiles WHERE tenant_id=$2::uuid AND id=$3::uuid)
           AND cg.capacity_type='internal_verifier' AND cg.revoked_at IS NULL LIMIT 1`,
        [input.actorUserId,input.tenantId,input.profileId],
      );
      if (authority.rowCount !== 1) throw new IdentityWorkflowError('NOT_AUTHORIZED');
      const next = requestClaimReview({ id: row.id, kind: row.claim_kind, value: null, state: row.state,
        assurance: row.assurance, provenance: { submitterId: row.submitter_id, source: row.source_channel,
          recordedAt: row.recorded_at.toISOString(), evidenceVersion: row.claim_version }, verifiedAt: null,
        verifiedBy: row.verifier_id, history: [], ...(row.dispute_reason ? { disputeReason: row.dispute_reason } : {}) });
      const nextId = randomUUID();
      await client.query(
        `INSERT INTO symphony.member_profile_claims
          (id,tenant_id,member_profile_id,claim_kind,claim_version,value_ciphertext,state,assurance,submitter_id,source_channel,evidence_ref,recorded_at,supersedes,supersedes_tenant_id)
         VALUES ($1::uuid,$2::uuid,$3::uuid,$4,$5,$6,$7,$8,$9::uuid,$10,$11,$12::timestamptz,$13::uuid,$2::uuid)`,
        [nextId, input.tenantId, input.profileId, row.claim_kind, row.claim_version + 1, row.value_ciphertext, next.state,
          next.assurance, row.submitter_id, row.source_channel, row.evidence_ref, this.now().toISOString(), row.id],
      );
      await this.event(client, input.tenantId, nextId, 'member_profile_claim', 'MemberProfileClaimReviewRequested', { actorId: input.actorUserId, priorClaimId: row.id });
      return { claimId: nextId, state: next.state, history: [{ state: row.state, assurance: row.assurance }], originalAssertionPreserved: true, disputeReason: row.dispute_reason };
    });
  }

  async disputeClaim(input: { tenantId: string; actorUserId: string; profileId: string; claimId: string; reason: string }): Promise<Record<string, unknown>> {
    return this.transaction(input.tenantId, async (client) => {
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`${input.tenantId}:claim:${input.profileId}:${input.claimId}`]);
      const result = await client.query<{ id: string; claim_kind: string; claim_version: number; value_ciphertext: Buffer; state: MemberClaim['state']; assurance: MemberClaim['assurance']; submitter_id: string; source_channel: string; recorded_at: Date; verifier_id: string | null; evidence_ref: string | null; dispute_reason: string | null }>(
        `SELECT * FROM symphony.member_profile_claims WHERE tenant_id=$1::uuid AND member_profile_id=$2::uuid AND id=$3::uuid`,
        [input.tenantId, input.profileId, input.claimId],
      );
      const row = result.rows[0];
      if (!row) throw new IdentityWorkflowError('NOT_FOUND');
      if (row.submitter_id === input.actorUserId) throw new IdentityWorkflowError('NOT_AUTHORIZED');
      const authority = await client.query(
        `SELECT 1 FROM symphony.capacity_grants cg
         WHERE cg.user_id=$1::uuid AND cg.organization_id=(SELECT organization_id FROM symphony.member_operating_profiles WHERE tenant_id=$2::uuid AND id=$3::uuid)
           AND cg.capacity_type='internal_verifier' AND cg.revoked_at IS NULL LIMIT 1`,
        [input.actorUserId,input.tenantId,input.profileId],
      );
      if (!authority.rowCount) throw new IdentityWorkflowError('NOT_AUTHORIZED');
      const claim = disputeClaim({ id: row.id, kind: row.claim_kind, value: null, state: row.state, assurance: row.assurance,
        provenance: { submitterId: row.submitter_id, source: row.source_channel, recordedAt: row.recorded_at.toISOString(), evidenceVersion: row.claim_version },
        verifiedAt: null, verifiedBy: row.verifier_id, history: [], ...(row.dispute_reason ? { disputeReason: row.dispute_reason } : {}) }, input.reason);
      const nextId = randomUUID();
      await client.query(
        `INSERT INTO symphony.member_profile_claims
         (id,tenant_id,member_profile_id,claim_kind,claim_version,value_ciphertext,state,assurance,submitter_id,source_channel,evidence_ref,recorded_at,dispute_reason,supersedes,supersedes_tenant_id)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6,'disputed',$7,$8::uuid,$9,$10,$11::timestamptz,$12,$13::uuid,$2::uuid)`,
        [nextId,input.tenantId,input.profileId,row.claim_kind,row.claim_version+1,row.value_ciphertext,row.assurance,row.submitter_id,row.source_channel,row.evidence_ref,this.now().toISOString(),claim.disputeReason,row.id],
      );
      await this.event(client,input.tenantId,nextId,'member_profile_claim','MemberProfileClaimDisputed',{actorId:input.actorUserId,priorClaimId:row.id,reason:claim.disputeReason});
      return { claimId: nextId, state: 'disputed', disputeReason: claim.disputeReason, history: [{ claimId: row.id, state: row.state, assurance: row.assurance }], originalAssertionPreserved: true };
    });
  }

  async verifyClaim(input: {
    tenantId: string; actorUserId: string; profileId: string; claimId: string;
    method: string; evidenceRef: string;
  }): Promise<Record<string, unknown>> {
    return this.transaction(input.tenantId, async (client) => {
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`${input.tenantId}:claim:${input.profileId}:${input.claimId}`]);
      const result = await client.query<{
        id: string; member_profile_id: string; claim_kind: string; claim_version: number; value_ciphertext: Buffer;
        state: MemberClaim['state']; assurance: MemberClaim['assurance']; submitter_id: string;
        source_channel: string; recorded_at: Date; verifier_id: string | null; evidence_ref: string | null;
        dispute_reason: string | null; organization_id: string;
      }>(
        `SELECT c.*,p.organization_id FROM symphony.member_profile_claims c
           JOIN symphony.member_operating_profiles p ON p.id=c.member_profile_id AND p.tenant_id=c.tenant_id
          WHERE c.tenant_id=$1::uuid AND c.member_profile_id=$2::uuid AND c.id=$3::uuid`,
        [input.tenantId, input.profileId, input.claimId],
      );
      const row = result.rows[0];
      if (!row) throw new IdentityWorkflowError('NOT_FOUND');
      if (row.submitter_id === input.actorUserId) throw new IdentityWorkflowError('NOT_AUTHORIZED');
      const authority = await client.query(
        `SELECT 1 FROM symphony.capacity_grants cg
          JOIN symphony.organizations o ON o.id=cg.organization_id AND o.tenant_id=$1::uuid
          JOIN symphony.users u ON u.id=cg.user_id AND u.tenant_id=$1::uuid
         WHERE cg.user_id=$2::uuid AND cg.organization_id=$3::uuid
           AND cg.capacity_type='internal_verifier' AND cg.revoked_at IS NULL LIMIT 1`,
        [input.tenantId, input.actorUserId, row.organization_id],
      );
      if (authority.rowCount !== 1) throw new IdentityWorkflowError('NOT_AUTHORIZED');
      const previous: MemberClaim = {
        id: row.id, kind: row.claim_kind, value: null, state: row.state, assurance: row.assurance,
        provenance: { submitterId: row.submitter_id, source: row.source_channel,
          recordedAt: row.recorded_at.toISOString(), evidenceVersion: row.claim_version },
        verifiedAt: null, verifiedBy: row.verifier_id, history: [],
        ...(row.dispute_reason ? { disputeReason: row.dispute_reason } : {}),
      };
      const verified = internallyVerifyClaim(previous, {
        verifierId: input.actorUserId, verifiedAt: this.now().toISOString(), method: input.method, evidenceRef: input.evidenceRef,
      });
      const nextId = randomUUID();
      await client.query(
        `INSERT INTO symphony.member_profile_claims
          (id,tenant_id,member_profile_id,claim_kind,claim_version,value_ciphertext,state,assurance,submitter_id,source_channel,evidence_ref,verifier_id,verification_method,recorded_at,supersedes,supersedes_tenant_id)
         VALUES ($1::uuid,$2::uuid,$3::uuid,$4,$5,$6,'verified',$7,$8::uuid,$9,$10,$11::uuid,$12,$13::timestamptz,$14::uuid,$2::uuid)`,
        [nextId, input.tenantId, input.profileId, row.claim_kind, row.claim_version + 1, row.value_ciphertext,
          verified.assurance, row.submitter_id, row.source_channel, input.evidenceRef, input.actorUserId,
          input.method, verified.verifiedAt, row.id],
      );
      await this.event(client, input.tenantId, nextId, 'member_profile_claim', 'MemberProfileClaimInternallyVerified', {
        actorId: input.actorUserId, originalClaimId: row.id, assurance: verified.assurance,
        independentVerification: false, evidenceRef: input.evidenceRef, method: input.method,
      });
      return { claimId: nextId, assurance: verified.assurance, verifiedBy: input.actorUserId,
        independentVerification: false, originalAssertionPreserved: true };
    });
  }

  async recordDelegation(input: {
    tenantId: string; actorUserId: string; delegatorPersonId: string; delegateePersonId: string;
    scope: Readonly<Record<string, unknown>>; effectiveFrom: string; effectiveUntil: string; authoritySource: string;
  }): Promise<Record<string, unknown>> {
    const delegationId = randomUUID();
    const delegation = createAuthorityDelegation({ id: delegationId, tenantId: input.tenantId,
      delegatorId: input.delegatorPersonId, delegateeId: input.delegateePersonId, scope: input.scope,
      effectiveFrom: input.effectiveFrom, effectiveUntil: input.effectiveUntil });
    return this.transaction(input.tenantId, async (client) => {
      await this.assertDelegatorAuthority(client, input.tenantId, input.actorUserId, input.delegatorPersonId);
      await client.query(
        `INSERT INTO symphony.identity_delegations
          (id,delegation_id,tenant_id,delegator_person_id,delegatee_person_id,scope,effective_from,effective_until,delegation_version,authority_source)
         VALUES ($1::uuid,$1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::jsonb,$6::timestamptz,$7::timestamptz,1,$8)`,
        [delegationId, input.tenantId, input.delegatorPersonId, input.delegateePersonId, JSON.stringify(delegation.scope),
          delegation.effectiveFrom, delegation.effectiveUntil, input.authoritySource],
      );
      await this.event(client, input.tenantId, delegationId, 'identity_delegation', 'AuthorityDelegationRecorded', {
        actorId: input.actorUserId, delegatorPersonId: input.delegatorPersonId, delegateePersonId: input.delegateePersonId,
        scope: input.scope, effectiveFrom: input.effectiveFrom, effectiveUntil: input.effectiveUntil, authoritySource: input.authoritySource,
      });
      return { delegationId, scope: delegation.scope, effectiveFrom: delegation.effectiveFrom,
        effectiveUntil: delegation.effectiveUntil, revokedAt: null, delegationVersion: 1 };
    });
  }

  async revokeDelegation(input: { tenantId: string; actorUserId: string; delegationId: string; authoritySource: string }): Promise<Record<string, unknown>> {
    return this.transaction(input.tenantId, async (client) => {
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`${input.tenantId}:delegation:${input.delegationId}`]);
      const latest = await client.query<{
        id: string; delegation_id: string; delegator_person_id: string; delegatee_person_id: string;
        scope: Readonly<Record<string, unknown>>; effective_from: Date; effective_until: Date;
        revoked_at: Date | null; delegation_version: number; authority_source: string;
      }>(
        `SELECT * FROM symphony.identity_delegations WHERE tenant_id=$1::uuid AND delegation_id=$2::uuid
          ORDER BY delegation_version DESC LIMIT 1`, [input.tenantId, input.delegationId],
      );
      const row = latest.rows[0];
      if (!row) throw new IdentityWorkflowError('NOT_FOUND');
      await this.assertDelegatorAuthority(client, input.tenantId, input.actorUserId, row.delegator_person_id);
      const revokedAt = this.now().toISOString();
      const next = revokeAuthorityDelegation({
        id: row.delegation_id, tenantId: input.tenantId, delegatorId: row.delegator_person_id,
        delegateeId: row.delegatee_person_id, scope: row.scope, effectiveFrom: row.effective_from.toISOString(),
        effectiveUntil: row.effective_until.toISOString(), revokedAt: row.revoked_at?.toISOString() ?? null,
        version: row.delegation_version,
      }, revokedAt);
      const nextId = randomUUID();
      await client.query(
        `INSERT INTO symphony.identity_delegations
          (id,delegation_id,tenant_id,delegator_person_id,delegatee_person_id,scope,effective_from,effective_until,
           revoked_at,delegation_version,authority_source,supersedes,supersedes_tenant_id)
         VALUES ($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::uuid,$6::jsonb,$7::timestamptz,$8::timestamptz,
           $9::timestamptz,$10,$11,$12::uuid,$3::uuid)`,
        [nextId, row.delegation_id, input.tenantId, row.delegator_person_id, row.delegatee_person_id,
          JSON.stringify(row.scope), row.effective_from, row.effective_until, next.revokedAt,
          next.version, input.authoritySource, row.id],
      );
      await this.event(client, input.tenantId, nextId, 'identity_delegation', 'AuthorityDelegationRevoked', {
        actorId: input.actorUserId, delegationId: row.delegation_id, priorVersion: row.delegation_version,
        version: next.version, revokedAt: next.revokedAt, authoritySource: input.authoritySource,
      });
      return { delegationId: row.delegation_id, revokedAt: next.revokedAt,
        delegationVersion: next.version, activeAfterRevocation: false, historicalActionsRetained: true };
    });
  }

  private async assertDelegatorAuthority(client: PoolClient, tenantId: string, actorUserId: string, delegatorPersonId: string): Promise<void> {
    const result = await client.query(
      `SELECT 1 FROM symphony.user_person_links l
        JOIN symphony.person_enterprise_relationships r
          ON r.person_id=l.person_id AND r.tenant_id=l.tenant_id AND r.authority='owner'
        JOIN symphony.users u ON u.id=l.user_id AND u.tenant_id=l.tenant_id
       WHERE l.tenant_id=$1::uuid AND l.user_id=$2::uuid AND l.person_id=$3::uuid
         AND l.unlinked_at IS NULL LIMIT 1`,
      [tenantId, actorUserId, delegatorPersonId],
    );
    if (result.rowCount !== 1) throw new IdentityWorkflowError('NOT_AUTHORIZED');
  }

  private async event(client: PoolClient, tenantId: string, aggregateId: string, aggregateType: string, eventType: string, payload: Record<string, unknown>): Promise<void> {
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`${tenantId}:domain-event:${aggregateId}`]);
    const sequence = await client.query<{ next_sequence: number }>(
      `SELECT COALESCE(MAX(sequence),0)+1 AS next_sequence FROM symphony.domain_events WHERE tenant_id=$1::uuid AND aggregate_id=$2::uuid`,
      [tenantId,aggregateId],
    );
    await client.query(
      `INSERT INTO symphony.domain_events (tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
       VALUES ($1::uuid,$2::uuid,$3,$4,$5::jsonb,transaction_timestamp(),$6)`,
      [tenantId, aggregateId, aggregateType, eventType, JSON.stringify(payload),sequence.rows[0]?.next_sequence ?? 1],
    );
  }

  private async transaction<T>(tenantId: string, run: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [tenantId]);
      const result = await run(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof IdentityWorkflowError) throw error;
      const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : '';
      if (code === '23503') throw new IdentityWorkflowError('NOT_FOUND');
      if (code === '23505') throw new IdentityWorkflowError('CONFLICT');
      throw error;
    } finally { client.release(); }
  }
}
