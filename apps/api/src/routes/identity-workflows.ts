import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import type { IdentityWorkflowError } from '../identity-workflow-repository.js';
import type { MemberClaim, LegalForm } from '@symphony/domain';

export interface IdentityWorkflowInput {
  createOnboardingCase: { tenantId: string; actorUserId: string; legalForm: LegalForm; registrar: string; registrationEvidenceRef?: string; representatives?: readonly { personId: string; authoritySource: string }[]; requiredDocuments?: readonly string[]; governanceProfile?: Readonly<Record<string, unknown>> };
  registerEnterprise: { tenantId: string; actorUserId: string; personId: string; legalForm: LegalForm; registrar: string; registrationEvidenceRef: string; representatives?: readonly { personId: string; authoritySource: string }[]; governanceProfile?: Readonly<Record<string, unknown>> };
  linkPerson: { tenantId: string; actorUserId: string; personId: string; enterpriseId: string; authority: string; authoritySource: string; projectOwnerId?: string | null };
  evaluatePersonEnterpriseAuthority: { tenantId: string; personId: string; enterpriseId: string; authority: string; evaluatedAt: string };
  recordPersonEnterpriseAuthorityVersion: { tenantId: string; actorUserId: string; relationshipId: string; authority: string; effectiveFrom: string; effectiveUntil?: string | null; evidenceVersionId: string; authoritySource: string; versionState?: 'active' | 'revoked' };
  bindExistingMemberProfile: { tenantId: string; actorUserId: string; memberProfileId: string };
  revokeMemberAccountBinding: { tenantId: string; actorUserId: string; bindingId: string };
  recordCompanyGovernance: { tenantId: string; actorUserId: string; enterpriseId: string; authorityVocabulary: readonly string[]; governanceProfile: Readonly<Record<string, unknown>>; evidenceRef: string };
  recordDelegation: { tenantId: string; actorUserId: string; delegatorPersonId: string; delegateePersonId: string; scope: Readonly<Record<string, unknown>>; effectiveFrom: string; effectiveUntil: string; authoritySource: string };
  revokeDelegation: { tenantId: string; actorUserId: string; delegationId: string; authoritySource: string };
  addSelfAttestedClaim: { tenantId: string; actorUserId: string; profileId: string; kind: string; value: unknown; source: string; evidenceRef?: string };
  requestClaimReview: { tenantId: string; actorUserId: string; profileId: string; claimId: string };
  verifyClaim: { tenantId: string; actorUserId: string; profileId: string; claimId: string; method: string; evidenceRef: string };
}

const legalForm = z.enum(['cooperative', 'business_name_sole_proprietor', 'limited_company', 'ngo', 'non_profit', 'association', 'spv', 'other']);
const personId = z.string().uuid();
const onboardingSchema = z.object({
  legalForm,
  registrar: z.string().trim().min(2).max(120),
  registrationEvidenceRef: z.string().trim().min(1).max(500).optional(),
  representatives: z.array(z.object({ personId, authoritySource: z.string().trim().min(1).max(500) }).strict()).max(100).optional(),
  requiredDocuments: z.array(z.string().trim().min(1).max(120)).max(100).optional(),
  governanceProfile: z.record(z.string(), z.unknown()).optional(),
}).strict();
const enterpriseSchema = z.object({
  personId,
  legalForm,
  registrar: z.string().trim().min(2).max(120),
  registrationEvidenceRef: z.string().trim().min(1).max(500),
  representatives: z.array(z.object({ personId, authoritySource: z.string().trim().min(1).max(500) }).strict()).max(100).optional(),
  governanceProfile: z.record(z.string(), z.unknown()).optional(),
}).strict();
const relationshipSchema = z.object({
  personId,
  enterpriseId: z.string().uuid(),
  authority: z.string().trim().min(1).max(100),
  authoritySource: z.string().trim().min(1).max(500),
  projectOwnerId: z.string().uuid().nullable().optional(),
}).strict();
const authorityEvaluationSchema = z.object({
  personId,
  enterpriseId: z.string().uuid(),
  authority: z.string().trim().min(1).max(100),
  evaluatedAt: z.string().datetime({ offset: true }),
}).strict();
const memberAccountBindingSchema = z.object({ memberProfileId: z.string().uuid() }).strict();
const personEnterpriseAuthorityVersionSchema = z.object({
  authority: z.string().trim().min(1).max(100),
  effectiveFrom: z.string().datetime({ offset: true }),
  effectiveUntil: z.string().datetime({ offset: true }).nullable().optional(),
  evidenceVersionId: z.string().uuid(),
  authoritySource: z.string().trim().min(1).max(500),
  versionState: z.enum(['active', 'revoked']).optional(),
}).strict();
const claimSchema = z.object({
  profileId: z.string().uuid(), kind: z.string().trim().min(1).max(120),
  value: z.unknown(), source: z.string().trim().min(1).max(120), evidenceRef: z.string().trim().max(500).optional(),
}).strict();
const delegationSchema = z.object({
  delegatorPersonId: z.string().uuid(), delegateePersonId: z.string().uuid(),
  scope: z.record(z.string(), z.unknown()).refine((value) => Object.keys(value).length > 0),
  effectiveFrom: z.string().datetime({ offset: true }), effectiveUntil: z.string().datetime({ offset: true }),
  authoritySource: z.string().trim().min(1).max(500),
}).strict();

export interface IdentityWorkflowPort {
  createOnboardingCase(input: IdentityWorkflowInput['createOnboardingCase']): Promise<Record<string, unknown>>;
  registerEnterprise(input: IdentityWorkflowInput['registerEnterprise']): Promise<Record<string, unknown>>;
  linkPerson(input: IdentityWorkflowInput['linkPerson']): Promise<Record<string, unknown>>;
  evaluatePersonEnterpriseAuthority(input: IdentityWorkflowInput['evaluatePersonEnterpriseAuthority']): Promise<Record<string, unknown>>;
  recordPersonEnterpriseAuthorityVersion(input: IdentityWorkflowInput['recordPersonEnterpriseAuthorityVersion']): Promise<Record<string, unknown>>;
  bindExistingMemberProfile(input: IdentityWorkflowInput['bindExistingMemberProfile']): Promise<Record<string, unknown>>;
  revokeMemberAccountBinding(input: IdentityWorkflowInput['revokeMemberAccountBinding']): Promise<Record<string, unknown>>;
  recordCompanyGovernance(input: IdentityWorkflowInput['recordCompanyGovernance']): Promise<Record<string, unknown>>;
  recordDelegation(input: IdentityWorkflowInput['recordDelegation']): Promise<Record<string, unknown>>;
  revokeDelegation(input: IdentityWorkflowInput['revokeDelegation']): Promise<Record<string, unknown>>;
  addSelfAttestedClaim(input: IdentityWorkflowInput['addSelfAttestedClaim']): Promise<MemberClaim>;
  requestClaimReview(input: IdentityWorkflowInput['requestClaimReview']): Promise<Record<string, unknown>>;
  disputeClaim?(input: { tenantId: string; actorUserId: string; profileId: string; claimId: string; reason: string }): Promise<Record<string, unknown>>;
  verifyClaim(input: IdentityWorkflowInput['verifyClaim']): Promise<Record<string, unknown>>;
  assessBankAccountVerification?(input: {
    tenantId: string; actorUserId: string; verificationEvidenceRef: string;
    requestedScope: { recipient: string; product: string; purpose: string };
  }): Promise<Record<string, unknown>>;
}

export function createIdentityWorkflowRoutes(repository: IdentityWorkflowPort): FastifyPluginAsync {
  return async (fastify) => {
    fastify.post<{ Body: unknown }>('/onboarding/cases', async (request, reply) => {
      const actor = identityActor(request);
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const parsed = onboardingSchema.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.createOnboardingCase({
        tenantId: actor.tenantId, actorUserId: actor.userId, legalForm: parsed.data.legalForm, registrar: parsed.data.registrar,
        ...(parsed.data.registrationEvidenceRef ? { registrationEvidenceRef: parsed.data.registrationEvidenceRef } : {}),
        ...(parsed.data.representatives ? { representatives: parsed.data.representatives } : {}),
        ...(parsed.data.requiredDocuments ? { requiredDocuments: parsed.data.requiredDocuments } : {}),
        ...(parsed.data.governanceProfile ? { governanceProfile: parsed.data.governanceProfile } : {}),
      })); }
      catch (error) { return workflowError(reply, error); }
    });

    fastify.post<{ Body: unknown }>('/onboarding/bank-account-verifications', async (request, reply) => {
      const actor = identityActor(request);
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const body = z.object({
        verificationEvidenceRef: z.string().trim().min(1).max(500),
        requestedScope: z.object({ recipient: z.string().trim().min(1), product: z.string().trim().min(1), purpose: z.string().trim().min(1) }).strict(),
      }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        const verificationInput = {
          tenantId: actor.tenantId, actorUserId: actor.userId,
          verificationEvidenceRef: body.data.verificationEvidenceRef,
          requestedScope: body.data.requestedScope,
        };
        if (!repository.assessBankAccountVerification) throw new Error('BANK_VERIFICATION_SOURCE_UNAVAILABLE');
        const result = await repository.assessBankAccountVerification(verificationInput);
        return reply.status(201).send({ ...result,
          consentScope: result['consentScope'] ?? null,
          requiredConsentScope: body.data.requestedScope,
        });
      } catch (error) { return workflowError(reply, error); }
    });

    fastify.post<{ Body: unknown }>('/enterprise-profiles', async (request, reply) => {
      const actor = identityActor(request);
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const parsed = enterpriseSchema.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.registerEnterprise({
        tenantId: actor.tenantId, actorUserId: actor.userId, personId: parsed.data.personId,
        legalForm: parsed.data.legalForm, registrar: parsed.data.registrar,
        registrationEvidenceRef: parsed.data.registrationEvidenceRef,
        ...(parsed.data.representatives ? { representatives: parsed.data.representatives } : {}),
        ...(parsed.data.governanceProfile ? { governanceProfile: parsed.data.governanceProfile } : {}),
      })); }
      catch (error) { return workflowError(reply, error); }
    });

    fastify.post<{ Params: { enterpriseId: string }; Body: unknown }>('/enterprise-profiles/:enterpriseId/governance', async (request, reply) => {
      const actor = identityActor(request);
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!z.string().uuid().safeParse(request.params.enterpriseId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const body = z.object({
        authorityVocabulary: z.array(z.string().trim().min(1).max(100)).min(1).max(100),
        governanceProfile: z.record(z.string(), z.unknown()), evidenceRef: z.string().trim().min(1).max(500),
      }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(201).send(await repository.recordCompanyGovernance({
          tenantId: actor.tenantId, actorUserId: actor.userId, enterpriseId: request.params.enterpriseId,
          authorityVocabulary: body.data.authorityVocabulary, governanceProfile: body.data.governanceProfile,
          evidenceRef: body.data.evidenceRef,
        }));
      } catch (error) { return workflowError(reply, error); }
    });

    fastify.post<{ Body: unknown }>('/identity/relationships', async (request, reply) => {
      const actor = identityActor(request);
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const parsed = relationshipSchema.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.linkPerson({
        tenantId: actor.tenantId, actorUserId: actor.userId, personId: parsed.data.personId,
        enterpriseId: parsed.data.enterpriseId, authority: parsed.data.authority, authoritySource: parsed.data.authoritySource,
        ...(parsed.data.projectOwnerId !== undefined ? { projectOwnerId: parsed.data.projectOwnerId } : {}),
      })); }
      catch (error) { return workflowError(reply, error); }
    });

    fastify.post<{ Body: unknown }>('/identity/relationships/authority-evaluations', async (request, reply) => {
      const actor = identityActor(request);
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const parsed = authorityEvaluationSchema.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(200).send(await repository.evaluatePersonEnterpriseAuthority({
          tenantId: actor.tenantId, personId: parsed.data.personId, enterpriseId: parsed.data.enterpriseId,
          authority: parsed.data.authority, evaluatedAt: parsed.data.evaluatedAt,
        }));
      } catch (error) { return workflowError(reply, error); }
    });

    fastify.post<{ Params: { relationshipId: string }; Body: unknown }>('/identity/relationships/:relationshipId/authority-versions', async (request, reply) => {
      const actor = identityActor(request);
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!z.string().uuid().safeParse(request.params.relationshipId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const parsed = personEnterpriseAuthorityVersionSchema.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.recordPersonEnterpriseAuthorityVersion({
        tenantId: actor.tenantId, actorUserId: actor.userId, relationshipId: request.params.relationshipId,
        authority: parsed.data.authority, effectiveFrom: parsed.data.effectiveFrom,
        ...(parsed.data.effectiveUntil !== undefined ? { effectiveUntil: parsed.data.effectiveUntil } : {}),
        evidenceVersionId: parsed.data.evidenceVersionId, authoritySource: parsed.data.authoritySource,
        ...(parsed.data.versionState !== undefined ? { versionState: parsed.data.versionState } : {}),
      })); } catch (error) { return workflowError(reply, error); }
    });

    fastify.post<{ Body: unknown }>('/identity/account-bindings', async (request, reply) => {
      const actor = identityActor(request);
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const parsed = memberAccountBindingSchema.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.bindExistingMemberProfile({
        tenantId: actor.tenantId, actorUserId: actor.userId, memberProfileId: parsed.data.memberProfileId,
      })); } catch (error) { return workflowError(reply, error); }
    });

    fastify.post<{ Params: { bindingId: string }; Body: unknown }>('/identity/account-bindings/:bindingId/revocations', async (request, reply) => {
      const actor = identityActor(request);
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!z.string().uuid().safeParse(request.params.bindingId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      if (request.body && Object.keys(request.body as Record<string, unknown>).length > 0) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.revokeMemberAccountBinding({
        tenantId: actor.tenantId, actorUserId: actor.userId, bindingId: request.params.bindingId,
      })); } catch (error) { return workflowError(reply, error); }
    });

    fastify.post<{ Body: unknown }>('/identity/delegations', async (request, reply) => {
      const actor = identityActor(request);
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const parsed = delegationSchema.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.recordDelegation({ tenantId: actor.tenantId, actorUserId: actor.userId, ...parsed.data })); }
      catch (error) { return workflowError(reply, error); }
    });

    fastify.post<{ Params: { delegationId: string }; Body: unknown }>('/identity/delegations/:delegationId/revocations', async (request, reply) => {
      const actor = identityActor(request);
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!z.string().uuid().safeParse(request.params.delegationId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const body = z.object({ authoritySource: z.string().trim().min(1).max(500) }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.revokeDelegation({ tenantId: actor.tenantId, actorUserId: actor.userId, delegationId: request.params.delegationId, authoritySource: body.data.authoritySource })); }
      catch (error) { return workflowError(reply, error); }
    });

    fastify.post<{ Params: { personId: string }; Body: unknown }>('/memberships/:personId/claims', async (request, reply) => {
      const actor = identityActor(request);
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!personId.safeParse(request.params.personId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const parsed = claimSchema.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        const claim = await repository.addSelfAttestedClaim({
          tenantId: actor.tenantId, actorUserId: actor.userId, profileId: parsed.data.profileId,
          kind: parsed.data.kind, value: parsed.data.value, source: parsed.data.source,
          ...(parsed.data.evidenceRef ? { evidenceRef: parsed.data.evidenceRef } : {}),
        });
        return reply.status(201).send({ claimId: claim.id, assurance: claim.assurance, provenance: claim.provenance, verifiedAt: claim.verifiedAt });
      } catch (error) { return workflowError(reply, error); }
    });

    fastify.post<{ Params: { personId: string }; Body: unknown }>('/memberships/:personId/claims/reviews', async (request, reply) => {
      const actor = identityActor(request);
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!personId.safeParse(request.params.personId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const body = z.object({ profileId: z.string().uuid(), claimId: z.string().uuid() }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.requestClaimReview({ tenantId: actor.tenantId, actorUserId: actor.userId, ...body.data })); }
      catch (error) { return workflowError(reply, error); }
    });

    fastify.post<{ Params: { personId: string; claimId: string }; Body: unknown }>('/memberships/:personId/claims/:claimId/disputes', async (request, reply) => {
      const actor = identityActor(request);
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!personId.safeParse(request.params.personId).success || !personId.safeParse(request.params.claimId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const body = z.object({ profileId: z.string().uuid(), reason: z.string().trim().min(1).max(500) }).strict().safeParse(request.body);
      if (!body.success || !repository.disputeClaim) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.disputeClaim({ tenantId: actor.tenantId, actorUserId: actor.userId,
        profileId: body.data.profileId, claimId: request.params.claimId, reason: body.data.reason })); }
      catch (error) { return workflowError(reply, error); }
    });

    fastify.post<{ Params: { personId: string; claimId: string }; Body: unknown }>('/memberships/:personId/claims/:claimId/verifications', async (request, reply) => {
      const actor = identityActor(request);
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!personId.safeParse(request.params.personId).success || !personId.safeParse(request.params.claimId).success) {
        return reply.status(400).send({ code: 'INVALID_REQUEST' });
      }
      const body = z.object({ profileId: z.string().uuid(), method: z.string().trim().min(1).max(120), evidenceRef: z.string().trim().min(1).max(500) }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        const result = await repository.verifyClaim({ tenantId: actor.tenantId, actorUserId: actor.userId,
          profileId: body.data.profileId, claimId: request.params.claimId, method: body.data.method, evidenceRef: body.data.evidenceRef });
        return reply.status(201).send(result);
      } catch (error) { return workflowError(reply, error); }
    });
  };
}

function identityActor(request: import('fastify').FastifyRequest): { tenantId: string; userId: string } | undefined {
  const session = request.authSession;
  return session ? { tenantId: session.tenantId, userId: session.userId } : undefined;
}

function workflowError(reply: import('fastify').FastifyReply, error: unknown) {
  const code = (error as Partial<IdentityWorkflowError>).code;
  if (code === 'NOT_FOUND') return reply.status(404).send({ code: 'NOT_FOUND' });
  if (code === 'NOT_AUTHORIZED') return reply.status(403).send({ code: 'NOT_AUTHORIZED' });
  if (code === 'CONFLICT') return reply.status(409).send({ code: 'ALREADY_EXISTS' });
  if (code === 'INVALID') return reply.status(422).send({ code: 'INVALID_REQUEST' });
  if (error instanceof Error && error.message === 'BANK_VERIFICATION_SOURCE_UNAVAILABLE') return reply.status(503).send({ code: error.message });
  if (error instanceof Error && ['REGISTRAR_FORM_MISMATCH', 'COOPERATIVE_AUTHORITY_REQUIRED'].includes(error.message)) return reply.status(422).send({ code: error.message });
  return reply.status(500).send({ code: 'INTERNAL_ERROR' });
}

export type { MemberClaim };
