import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { GovernanceWorkflowError, type PostgresGovernanceRepository } from '../governance-repository.js';

function actor(request: FastifyRequest): { tenantId: string; userId: string } | null {
  const session = request.authSession as { tenantId?: unknown; userId?: unknown } | null;
  return typeof session?.tenantId === 'string' && typeof session.userId === 'string'
    ? { tenantId: session.tenantId, userId: session.userId }
    : null;
}

function error(reply: FastifyReply, failure: unknown) {
  if (!(failure instanceof GovernanceWorkflowError)) throw failure;
  if (failure.code === 'INVALID') return reply.status(400).send({ code: 'INVALID_REQUEST' });
  if (failure.code === 'NOT_FOUND') return reply.status(404).send({ code: 'NOT_FOUND' });
  if (failure.code === 'NOT_AUTHORIZED') return reply.status(403).send({ code: 'NOT_AUTHORIZED' });
  return reply.status(409).send({ code: 'CONFLICT' });
}

const candidateSchema = z.object({
  enterpriseId: z.string().uuid(),
  policyKey: z.string().trim().min(1).max(160),
  sourceMeetingRef: z.string().trim().min(1).max(500),
  decisionContent: z.record(z.string(), z.unknown()),
  scope: z.record(z.string(), z.unknown()),
  effectiveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  precedence: z.number().int().min(0),
}).strict();

export function createGovernanceRoutes(repository: PostgresGovernanceRepository): FastifyPluginAsync {
  return async (fastify) => {
    fastify.post<{ Body: unknown }>('/governance/decisions', async (request, reply) => {
      const current = actor(request);
      if (!current) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const parsed = candidateSchema.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(201).send(await repository.recordCandidate({ ...parsed.data, tenantId: current.tenantId, actorUserId: current.userId }));
      } catch (failure) { return error(reply, failure); }
    });

    fastify.post<{ Params: { decisionId: string }; Body: unknown }>('/governance/decisions/:decisionId/approve', async (request, reply) => {
      const current = actor(request);
      if (!current) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const parsed = z.object({ rationale: z.string().trim().min(1).max(2000) }).strict().safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(200).send(await repository.approveCandidate({ ...parsed.data, tenantId: current.tenantId, actorUserId: current.userId, decisionId: request.params.decisionId }));
      } catch (failure) { return error(reply, failure); }
    });

    fastify.post<{ Params: { policyKey: string }; Body: unknown }>('/policies/:policyKey/activate', async (request, reply) => {
      const current = actor(request);
      if (!current) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const parsed = z.object({ decisionId: z.string().uuid() }).strict().safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(201).send(await repository.activatePolicy({ ...parsed.data, tenantId: current.tenantId, actorUserId: current.userId, policyKey: request.params.policyKey }));
      } catch (failure) { return error(reply, failure); }
    });

    fastify.get<{ Params: { policyKey: string } }>('/policies/:policyKey/versions', async (request, reply) => {
      const current = actor(request);
      if (!current) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      try {
        return { versions: await repository.listPolicyVersions({ tenantId: current.tenantId, actorUserId: current.userId, policyKey: request.params.policyKey }) };
      } catch (failure) { return error(reply, failure); }
    });

    fastify.post<{ Body:unknown }>('/company-authority/signing-mandates',async(request,reply)=>{
      const current=actor(request); if(!current) return reply.status(401).send({code:'UNAUTHENTICATED'});
      const parsed=z.object({enterpriseId:z.string().uuid(),mandateKey:z.string().trim().min(1).max(160),signerUserId:z.string().uuid(),
        subjectScope:z.record(z.string(),z.unknown()),amountLimit:z.number().finite().min(0).optional(),currencyCode:z.string().regex(/^[A-Z]{3}$/).optional(),
        effectiveFrom:z.string().datetime(),expiresAt:z.string().datetime(),sourceEvidenceVersionId:z.string().uuid()}).strict().safeParse(request.body);
      if(!parsed.success) return reply.status(400).send({code:'INVALID_REQUEST'});
      try{return reply.status(201).send(await repository.recordSigningMandate({tenantId:current.tenantId,actorUserId:current.userId,
        enterpriseId:parsed.data.enterpriseId,mandateKey:parsed.data.mandateKey,signerUserId:parsed.data.signerUserId,subjectScope:parsed.data.subjectScope,
        ...(parsed.data.amountLimit!==undefined?{amountLimit:parsed.data.amountLimit}:{}),...(parsed.data.currencyCode!==undefined?{currencyCode:parsed.data.currencyCode}:{}),
        effectiveFrom:parsed.data.effectiveFrom,expiresAt:parsed.data.expiresAt,sourceEvidenceVersionId:parsed.data.sourceEvidenceVersionId}));}
      catch(failure){return error(reply,failure);}
    });

    fastify.post<{Params:{mandateVersionId:string};Body:unknown}>('/company-authority/signing-mandates/:mandateVersionId/authorize',async(request,reply)=>{
      const current=actor(request); if(!current) return reply.status(401).send({code:'UNAUTHENTICATED'});
      const parsed=z.object({subject:z.record(z.string(),z.unknown()),amount:z.number().finite().min(0).optional(),currencyCode:z.string().regex(/^[A-Z]{3}$/).optional()}).strict().safeParse(request.body);
      if(!parsed.success) return reply.status(400).send({code:'INVALID_REQUEST'});
      try{return reply.status(200).send(await repository.authorizeSignature({tenantId:current.tenantId,actorUserId:current.userId,mandateVersionId:request.params.mandateVersionId,
        subject:parsed.data.subject,...(parsed.data.amount!==undefined?{amount:parsed.data.amount}:{}),...(parsed.data.currencyCode!==undefined?{currencyCode:parsed.data.currencyCode}:{})}));}
      catch(failure){return error(reply,failure);}
    });

    fastify.post<{Body:unknown}>('/company-authority/beneficial-owners',async(request,reply)=>{
      const current=actor(request); if(!current) return reply.status(401).send({code:'UNAUTHENTICATED'});
      const parsed=z.object({enterpriseId:z.string().uuid(),ownerPersonId:z.string().uuid(),ownershipPercentage:z.number().finite().positive().max(100),
        sourceEvidenceVersionId:z.string().uuid(),ownerProfile:z.record(z.string(),z.unknown())}).strict().safeParse(request.body);
      if(!parsed.success) return reply.status(400).send({code:'INVALID_REQUEST'});
      try{return reply.status(201).send(await repository.recordBeneficialOwner({...parsed.data,tenantId:current.tenantId,actorUserId:current.userId}));}
      catch(failure){return error(reply,failure);}
    });

    fastify.post<{Body:unknown}>('/company-authority/beneficial-owner-visibility-grants',async(request,reply)=>{
      const current=actor(request); if(!current) return reply.status(401).send({code:'UNAUTHENTICATED'});
      const parsed=z.object({enterpriseId:z.string().uuid(),viewerUserId:z.string().uuid(),purpose:z.string().trim().min(1).max(120),
        allowedFields:z.array(z.enum(['ownerPersonId','ownershipPercentage','ownerProfile'])).min(1),sourceRef:z.string().trim().min(1).max(500),
        activeFrom:z.string().datetime(),expiresAt:z.string().datetime().optional()}).strict().safeParse(request.body);
      if(!parsed.success) return reply.status(400).send({code:'INVALID_REQUEST'});
      try{return reply.status(201).send(await repository.grantBeneficialOwnerAccess({tenantId:current.tenantId,actorUserId:current.userId,enterpriseId:parsed.data.enterpriseId,viewerUserId:parsed.data.viewerUserId,purpose:parsed.data.purpose,allowedFields:parsed.data.allowedFields,sourceRef:parsed.data.sourceRef,activeFrom:parsed.data.activeFrom,...(parsed.data.expiresAt?{expiresAt:parsed.data.expiresAt}:{})}));}
      catch(failure){return error(reply,failure);}
    });

    fastify.post<{Params:{enterpriseId:string};Body:unknown}>('/enterprise-profiles/:enterpriseId/beneficial-owners/view',async(request,reply)=>{
      const current=actor(request); if(!current) return reply.status(401).send({code:'UNAUTHENTICATED'});
      const parsed=z.object({purpose:z.string().trim().min(1).max(120)}).strict().safeParse(request.body);
      if(!parsed.success) return reply.status(400).send({code:'INVALID_REQUEST'});
      try{const owners=await repository.viewBeneficialOwners({tenantId:current.tenantId,actorUserId:current.userId,enterpriseId:request.params.enterpriseId,purpose:parsed.data.purpose});
        if(owners.length===0)return reply.status(403).send({code:'NOT_AUTHORIZED'}); return {owners};}
      catch(failure){return error(reply,failure);}
    });
  };
}
