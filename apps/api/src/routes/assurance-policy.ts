import type { FastifyPluginAsync, FastifyReply } from 'fastify';
import { z } from 'zod';
import { AssurancePolicyError, type PostgresAssurancePolicyRepository } from '../assurance-policy-repository.js';

const uuid = z.string().uuid();
const profileBody = z.object({
  jurisdiction: z.string().trim().regex(/^[A-Za-z]{2}$/),
  jurisdictionBasisRef: z.string().trim().min(1).max(500),
  activityType: z.string().trim().min(1).max(120),
  activityBasisRef: z.string().trim().min(1).max(500),
  projectCategory: z.string().trim().min(1).max(120),
  instrumentType: z.string().trim().min(1).max(120),
  assuranceFrameworks: z.array(z.string().trim().min(1).max(200)).max(50).default([]),
  sameVerifierReuseMode: z.enum(['record_only', 'warn', 'block']).default('record_only'),
  configuredRuleRef: z.string().trim().min(1).max(300).optional(),
  configuredRuleVersion: z.string().trim().min(1).max(120).optional(),
  effectiveFrom: z.string().datetime({ offset: true }).optional(),
  effectiveUntil: z.string().datetime({ offset: true }).optional(),
}).strict();
const jsonObject = z.record(z.string(), z.unknown());
const engagementBody = z.object({
  activityRef: z.string().trim().min(1).max(300),
  engagementType: z.enum(['validation', 'verification']),
  verifierBodyRef: z.string().trim().min(1).max(300),
  providerTenantRef: z.string().trim().min(1).max(300).optional(),
  providerAssignmentRef: z.string().trim().min(1).max(300).optional(),
  teamRoles: z.array(jsonObject).max(100).default([]),
  registrationAccreditation: jsonObject.default({}),
  competenceScope: z.array(z.unknown()).max(100).default([]),
  conflictDeclaration: jsonObject.default({}),
  independentReview: jsonObject.default({}),
}).strict().superRefine((body, context) => {
  if (Boolean(body.providerTenantRef) !== Boolean(body.providerAssignmentRef)) {
    context.addIssue({ code: 'custom', path: ['providerAssignmentRef'], message: 'Provider tenant and assignment references must be supplied together.' });
  }
});

export function createAssurancePolicyRoutes(repository: PostgresAssurancePolicyRepository): FastifyPluginAsync {
  return async (fastify) => {
    fastify.post<{ Params: { projectId: string }; Body: unknown }>(
      '/projects/:projectId/assurance-profiles', async (request, reply) => {
        reply.header('Cache-Control', 'no-store, private');
        const session = request.authSession;
        if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
        if (!uuid.safeParse(request.params.projectId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
        const parsed = profileBody.safeParse(request.body);
        if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
        try {
          return reply.status(201).send(await repository.createProfile({
            tenantId: session.tenantId, projectId: request.params.projectId, actorUserId: session.userId,
            jurisdiction: parsed.data.jurisdiction, jurisdictionBasisRef: parsed.data.jurisdictionBasisRef,
            activityType: parsed.data.activityType, activityBasisRef: parsed.data.activityBasisRef,
            projectCategory: parsed.data.projectCategory, instrumentType: parsed.data.instrumentType,
            assuranceFrameworks: parsed.data.assuranceFrameworks, sameVerifierReuseMode: parsed.data.sameVerifierReuseMode,
            ...(parsed.data.configuredRuleRef ? { configuredRuleRef: parsed.data.configuredRuleRef } : {}),
            ...(parsed.data.configuredRuleVersion ? { configuredRuleVersion: parsed.data.configuredRuleVersion } : {}),
            ...(parsed.data.effectiveFrom ? { effectiveFrom: parsed.data.effectiveFrom } : {}),
            ...(parsed.data.effectiveUntil ? { effectiveUntil: parsed.data.effectiveUntil } : {}),
          }));
        } catch (error) { fastify.log.error({ err: error }, 'Assurance profile creation failed'); return respondPolicyError(reply, error); }
      },
    );

    fastify.get<{ Params: { projectId: string } }>(
      '/projects/:projectId/assurance-profiles/current', async (request, reply) => {
        reply.header('Cache-Control', 'no-store, private');
        const session = request.authSession;
        if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
        if (!uuid.safeParse(request.params.projectId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
        try {
          return reply.status(200).send({ projectId: request.params.projectId,
            profile: await repository.readLatestProfile({ tenantId: session.tenantId, projectId: request.params.projectId }) });
        } catch (error) { return respondPolicyError(reply, error); }
      },
    );

    fastify.post<{ Params: { projectId: string }; Body: unknown }>(
      '/projects/:projectId/verifier-engagements', async (request, reply) => {
        reply.header('Cache-Control', 'no-store, private');
        const session = request.authSession;
        if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
        if (!uuid.safeParse(request.params.projectId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
        const parsed = engagementBody.safeParse(request.body);
        if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
        try {
          const result = await repository.recordEngagement({ tenantId: session.tenantId,
            projectId: request.params.projectId, actorUserId: session.userId,
            activityRef: parsed.data.activityRef, engagementType: parsed.data.engagementType,
            verifierBodyRef: parsed.data.verifierBodyRef, teamRoles: parsed.data.teamRoles,
            registrationAccreditation: parsed.data.registrationAccreditation,
            competenceScope: parsed.data.competenceScope, conflictDeclaration: parsed.data.conflictDeclaration,
            independentReview: parsed.data.independentReview,
            ...(parsed.data.providerTenantRef ? { providerTenantRef: parsed.data.providerTenantRef } : {}),
            ...(parsed.data.providerAssignmentRef ? { providerAssignmentRef: parsed.data.providerAssignmentRef } : {}),
          });
          return reply.status(result.accepted ? 201 : 409).send(result);
        } catch (error) { fastify.log.error({ err: error }, 'Verifier engagement recording failed'); return respondPolicyError(reply, error); }
      },
    );

    fastify.get<{ Params: { projectId: string } }>(
      '/projects/:projectId/verifier-engagements', async (request, reply) => {
        reply.header('Cache-Control', 'no-store, private');
        const session = request.authSession;
        if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
        if (!uuid.safeParse(request.params.projectId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
        try {
          return reply.status(200).send(await repository.readEngagementHistory({
            tenantId: session.tenantId, projectId: request.params.projectId,
          }));
        } catch (error) { return respondPolicyError(reply, error); }
      },
    );
  };
}

function respondPolicyError(reply: FastifyReply, error: unknown) {
  if (error instanceof AssurancePolicyError) {
    if (error.code === 'NOT_FOUND') return reply.status(404).send({ code: 'NOT_FOUND' });
    if (error.code === 'CONFLICT') return reply.status(409).send({ code: 'CONFLICT' });
    return reply.status(422).send({ code: 'INVALID_REQUEST' });
  }
  return reply.status(500).send({ code: 'INTERNAL_ERROR' });
}
