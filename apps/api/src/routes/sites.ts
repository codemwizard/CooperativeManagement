import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import type { SiteRepositoryPort } from '../site-repository.js';

const uuid = z.string().uuid();
const polygon = z.object({ type: z.literal('Polygon'), coordinates: z.array(z.array(z.tuple([z.number(), z.number()])).min(4)).min(1) }).strict();
const siteInput = z.object({
  creatorProfileId: uuid, description: z.string().trim().min(1).max(500), geometry: polygon,
  areaHectares: z.number().positive(), use: z.string().trim().min(1).max(80),
  source: z.string().trim().min(1).max(120), effectiveFrom: z.string().date(),
  areas: z.array(z.object({ areaId: uuid, name: z.string().trim().min(1).max(200), areaHectares: z.number().positive(), use: z.string().trim().min(1).max(80), geometry: polygon.optional(),
    source:z.string().trim().min(1).max(120).optional(),effectiveFrom:z.string().date().optional(),effectiveUntil:z.string().date().optional() }).strict()).min(1),
  authorities: z.array(z.object({ holderId: uuid, grantor: z.string().trim().min(1).max(200), coveredArea: uuid,
    evidenceType: z.string().trim().min(1).max(80), evidenceRef: z.string().trim().min(1).max(500), effectiveFrom: z.string().date().optional(),
    effectiveUntil: z.string().date().optional(),
    permittedUse:z.string().trim().min(1).max(120).optional(),conditions:z.array(z.string().trim().min(1).max(500)).optional(),
    validationStatus: z.literal('pending_review') }).strict()),
  waterSources:z.array(z.object({areaId:uuid.optional(),sourceKind:z.string().trim().min(1).max(80),description:z.string().trim().min(1).max(500),
    provenanceRef:z.string().trim().min(1).max(500),effectiveFrom:z.string().date(),effectiveUntil:z.string().date().optional()}).strict()).optional(),
  responsibleParties:z.array(z.object({areaId:uuid.optional(),personId:uuid,evidenceRef:z.string().trim().min(1).max(500),
    effectiveFrom:z.string().date(),effectiveUntil:z.string().date().optional()}).strict()).optional(),
}).strict();
const authorityInput = z.object({ siteId: uuid, areaId: uuid.optional(), holderId: uuid, grantor: z.string().trim().min(1).max(200),
  coveredArea: polygon, effectiveFrom: z.string().date(), evidenceType: z.string().trim().min(1).max(80),
  evidenceRef: z.string().trim().min(1).max(500), effectiveUntil: z.string().date().optional(),
  permittedUse:z.string().trim().min(1).max(120).optional(),conditions:z.array(z.string().trim().min(1).max(500)).optional() }).strict();
const projectSiteInput = z.object({ siteId: uuid, authorityId: uuid,
  siteUseRole: z.enum(['core','activity_hub','both']) }).strict();
const fundingInput = z.object({ fundingSource: z.string().trim().min(1).max(200),
  amount: z.number().positive(), currency: z.string().regex(/^[A-Z]{3}$/) }).strict();
const lifecycleInput = z.object({ transition: z.enum(['activate','pause','resume','complete','close','cancel']),
  reason: z.string().trim().min(1).max(500), eligibilityAssessmentId: uuid.optional() }).strict();
const overlapReviewInput = z.object({ leftProjectId: uuid, rightProjectId: uuid }).strict();
const eligibilityInput = z.object({ projectId: uuid, thresholdPolicyId: z.string().trim().min(1).max(120).optional(),
  thresholdPolicyVersion:z.number().int().positive().optional() }).strict();

export function createSiteRoutes(repository: SiteRepositoryPort): FastifyPluginAsync {
  return async (fastify) => {
    fastify.post<{Params:{authorityId:string};Body:unknown}>('/land-use-authorities/:authorityId/holder-attestations',async(request,reply)=>{
      const actor=request.authSession;
      if(!actor)return reply.status(401).send({code:'UNAUTHENTICATED'});
      if(!uuid.safeParse(request.params.authorityId).success)return reply.status(400).send({code:'INVALID_REQUEST'});
      const parsed=z.object({decision:z.enum(['holder_confirmed','holder_withdrawn']),reason:z.string().trim().min(1).max(500)}).strict().safeParse(request.body);
      if(!parsed.success)return reply.status(400).send({code:'INVALID_REQUEST'});
      try{return reply.status(201).send(await repository.attestAuthority({tenantId:actor.tenantId,actorUserId:actor.userId,
        authorityId:request.params.authorityId,...parsed.data}));}
      catch(error){
        const statusCode=typeof error==='object'&&error!==null&&'statusCode'in error?(error as {statusCode:number}).statusCode:0;
        if([403,404,422].includes(statusCode))return reply.status(statusCode).send({code:statusCode===403?'NOT_AUTHORIZED':statusCode===404?'NOT_FOUND':'INVALID_REQUEST'});
        return reply.status(500).send({code:'INTERNAL_ERROR'});
      }
    });

    fastify.patch<{ Params: { areaId: string }; Body: unknown }>('/site-areas/:areaId/boundary', async (request, reply) => {
      const actor=request.authSession;
      if(!actor)return reply.status(401).send({code:'UNAUTHENTICATED'});
      if(!uuid.safeParse(request.params.areaId).success)return reply.status(400).send({code:'INVALID_REQUEST'});
      const parsed=z.object({geometry:polygon,reason:z.string().trim().min(1).max(500)}).strict().safeParse(request.body);
      if(!parsed.success)return reply.status(400).send({code:'INVALID_REQUEST'});
      try {
        return reply.status(201).send(await repository.changeAreaBoundary({tenantId:actor.tenantId,
          actorUserId:actor.userId,areaId:request.params.areaId,...parsed.data}));
      } catch(error) {
        const statusCode=typeof error==='object'&&error!==null&&'statusCode'in error?(error as {statusCode:number}).statusCode:0;
        if([403,404].includes(statusCode))return reply.status(statusCode).send({code:statusCode===403?'NOT_AUTHORIZED':'NOT_FOUND'});
        return reply.status(500).send({code:'INTERNAL_ERROR'});
      }
    });

    fastify.get<{ Params: { areaId: string } }>('/site-areas/:areaId/boundaries', async (request,reply)=>{
      const actor=request.authSession;
      if(!actor)return reply.status(401).send({code:'UNAUTHENTICATED'});
      if(!uuid.safeParse(request.params.areaId).success)return reply.status(400).send({code:'INVALID_REQUEST'});
      try { return reply.status(200).send({data:await repository.areaBoundaryHistory({tenantId:actor.tenantId,
        actorUserId:actor.userId,areaId:request.params.areaId})}); }
      catch(error) {
        const statusCode=typeof error==='object'&&error!==null&&'statusCode'in error?(error as {statusCode:number}).statusCode:0;
        if([403,404].includes(statusCode))return reply.status(statusCode).send({code:statusCode===403?'NOT_AUTHORIZED':'NOT_FOUND'});
        return reply.status(500).send({code:'INTERNAL_ERROR'});
      }
    });

    fastify.post<{ Body: unknown }>('/land-eligibility/overlap-reviews', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const parsed = overlapReviewInput.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(201).send(await repository.reviewOverlaps({ tenantId: actor.tenantId,
          actorUserId: actor.userId, ...parsed.data }));
      } catch (error) {
        const statusCode = typeof error === 'object' && error !== null && 'statusCode' in error ? (error as { statusCode: number }).statusCode : 0;
        if ([403,404,422].includes(statusCode)) return reply.status(statusCode).send({ code: statusCode === 403 ? 'NOT_AUTHORIZED' : statusCode === 404 ? 'NOT_FOUND' : 'INVALID_REQUEST' });
        return reply.status(500).send({ code: 'INTERNAL_ERROR' });
      }
    });

    fastify.post<{ Body: unknown }>('/land-eligibility/assessments', async (request,reply)=>{
      const actor=request.authSession;
      if(!actor)return reply.status(401).send({code:'UNAUTHENTICATED'});
      const parsed=eligibilityInput.safeParse(request.body);
      if(!parsed.success)return reply.status(400).send({code:'INVALID_REQUEST'});
      try{return reply.status(201).send(await repository.assessEligibility({tenantId:actor.tenantId,
        actorUserId:actor.userId,...parsed.data}));}
      catch(error){
        const statusCode=typeof error==='object'&&error!==null&&'statusCode'in error?(error as {statusCode:number}).statusCode:0;
        if([403,404,422].includes(statusCode))return reply.status(statusCode).send({code:statusCode===403?'NOT_AUTHORIZED':statusCode===404?'NOT_FOUND':'INVALID_REQUEST'});
        return reply.status(500).send({code:'INTERNAL_ERROR'});
      }
    });

    fastify.post<{ Params: { projectId: string }; Body: unknown }>('/projects/:projectId/activate', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.projectId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const parsed = z.object({ eligibilityAssessmentId: uuid }).strict().safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(200).send(await repository.transitionProject({ tenantId: actor.tenantId,
          actorUserId: actor.userId, projectId: request.params.projectId, transition: 'activate',
          eligibilityAssessmentId: parsed.data.eligibilityAssessmentId, reason: 'Project activation' }));
      } catch (error) {
        const statusCode = typeof error === 'object' && error !== null && 'statusCode' in error ? (error as { statusCode: number }).statusCode : 0;
        if ([403,404,409,422].includes(statusCode)) return reply.status(statusCode).send({ code: statusCode === 403 ? 'NOT_AUTHORIZED' : statusCode === 404 ? 'NOT_FOUND' : statusCode === 409 ? 'CONFLICT' : 'INVALID_REQUEST' });
        return reply.status(500).send({ code: 'INTERNAL_ERROR' });
      }
    });

    fastify.post<{ Params: { projectId: string }; Body: unknown }>('/projects/:projectId/lifecycle', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.projectId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const parsed = lifecycleInput.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(200).send(await repository.transitionProject({ tenantId: actor.tenantId,
          actorUserId: actor.userId, projectId: request.params.projectId, ...parsed.data }));
      } catch (error) {
        const statusCode = typeof error === 'object' && error !== null && 'statusCode' in error ? (error as { statusCode: number }).statusCode : 0;
        if ([403,404,409,422].includes(statusCode)) return reply.status(statusCode).send({ code: statusCode === 403 ? 'NOT_AUTHORIZED' : statusCode === 404 ? 'NOT_FOUND' : statusCode === 409 ? 'CONFLICT' : 'INVALID_REQUEST' });
        return reply.status(500).send({ code: 'INTERNAL_ERROR' });
      }
    });

    fastify.post<{ Params: { projectId: string }; Body: unknown }>('/projects/:projectId/funding', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.projectId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const parsed = fundingInput.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(201).send(await repository.recordFunding({ tenantId: actor.tenantId,
          actorUserId: actor.userId, projectId: request.params.projectId, ...parsed.data }));
      } catch (error) {
        const statusCode = typeof error === 'object' && error !== null && 'statusCode' in error ? (error as { statusCode: number }).statusCode : 0;
        if ([403,404,422].includes(statusCode)) return reply.status(statusCode).send({ code: statusCode === 403 ? 'NOT_AUTHORIZED' : statusCode === 404 ? 'NOT_FOUND' : 'INVALID_REQUEST' });
        return reply.status(500).send({ code: 'INTERNAL_ERROR' });
      }
    });

    fastify.post<{ Params: { projectId: string }; Body: unknown }>('/projects/:projectId/sites', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.projectId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const parsed = projectSiteInput.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(201).send(await repository.linkProjectSite({ tenantId: actor.tenantId,
          actorUserId: actor.userId, projectId: request.params.projectId, ...parsed.data }));
      } catch (error) {
        const statusCode = typeof error === 'object' && error !== null && 'statusCode' in error ? (error as { statusCode: number }).statusCode : 0;
        if ([403,404,409,422].includes(statusCode)) return reply.status(statusCode).send({ code: statusCode === 403 ? 'NOT_AUTHORIZED' : statusCode === 404 ? 'NOT_FOUND' : statusCode === 409 ? 'CONFLICT' : 'INVALID_REQUEST' });
        return reply.status(500).send({ code: 'INTERNAL_ERROR' });
      }
    });

    fastify.post<{ Body: unknown }>('/land-use-authorities', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const parsed = authorityInput.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(201).send(await repository.recordAuthority({ tenantId: actor.tenantId,
          actorUserId: actor.userId, siteId: parsed.data.siteId, ...(parsed.data.areaId ? { areaId: parsed.data.areaId } : {}),
          holderId: parsed.data.holderId, grantor: parsed.data.grantor, coveredGeometry: parsed.data.coveredArea,
          effectiveFrom: parsed.data.effectiveFrom, ...(parsed.data.effectiveUntil?{effectiveUntil:parsed.data.effectiveUntil}:{}),
          evidenceType: parsed.data.evidenceType, evidenceRef: parsed.data.evidenceRef,
          ...(parsed.data.permittedUse?{permittedUse:parsed.data.permittedUse}:{}),...(parsed.data.conditions?{conditions:parsed.data.conditions}:{}) }));
      } catch (error) {
        if (typeof error === 'object' && error !== null && 'statusCode' in error && (error as { statusCode: number }).statusCode === 403)
          return reply.status(403).send({ code: 'NOT_AUTHORIZED' });
        if (typeof error === 'object' && error !== null && 'statusCode' in error && (error as { statusCode: number }).statusCode === 422)
          return reply.status(422).send({code:'INVALID_REQUEST'});
        const databaseCode = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : '';
        if (['23503','23514','22P02'].includes(databaseCode)) return reply.status(422).send({ code: 'INVALID_REQUEST' });
        return reply.status(500).send({ code: 'INTERNAL_ERROR' });
      }
    });

    fastify.post<{ Body: unknown }>('/sites', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const parsed = siteInput.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      if (parsed.data.authorities.some((authority) => !parsed.data.areas.some((area) => area.areaId === authority.coveredArea)))
        return reply.status(422).send({ code: 'INVALID_REQUEST' });
      try {
        const input = { tenantId: actor.tenantId, actorUserId: actor.userId, ...parsed.data,
          authorities: parsed.data.authorities.map((authority) => ({ ...authority,
            ...(authority.effectiveFrom === undefined ? {} : { effectiveFrom: authority.effectiveFrom }) })) };
        return reply.status(201).send(await repository.create(input));
      } catch (error) {
        if (typeof error === 'object' && error !== null && 'statusCode' in error && (error as { statusCode: number }).statusCode === 403)
          return reply.status(403).send({ code: 'NOT_AUTHORIZED' });
        if (typeof error === 'object' && error !== null && 'statusCode' in error && (error as { statusCode: number }).statusCode === 422)
          return reply.status(422).send({code:'INVALID_REQUEST'});
        const databaseCode = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : '';
        if (['23503','23514','22P02'].includes(databaseCode)) return reply.status(422).send({ code: 'INVALID_REQUEST' });
        return reply.status(500).send({ code: 'INTERNAL_ERROR' });
      }
    });
  };
}
