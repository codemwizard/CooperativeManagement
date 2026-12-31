import type {FastifyPluginAsync,FastifyReply} from 'fastify';
import {z} from 'zod';
import {RequirementCatalogueConflict,type PostgresRequirementCatalogueRepository} from '../requirement-catalogue-repository.js';
const reference=z.string().trim().min(1).max(300);
function sendFailure(reply:FastifyReply,error:unknown){if(error instanceof RequirementCatalogueConflict)return reply.status(409).send({code:'CONFLICT'});return reply.status(500).send({code:'INTERNAL_ERROR'});}
const rule=z.object({legalForm:z.string().trim().min(1).max(100),applicability:z.enum(['applicable','not_applicable','review_required']),rationale:z.string().trim().min(1).max(1000)}).strict();
export function createRequirementCatalogueRoutes(repository:PostgresRequirementCatalogueRepository):FastifyPluginAsync{return async(fastify)=>{
  fastify.post<{Body:unknown}>('/requirement-catalogue/entries',async(request,reply)=>{
    const actor=request.authSession;if(!actor)return reply.status(401).send({code:'UNAUTHENTICATED'});
    const body=z.object({requirementKey:z.string().trim().min(1).max(120),sourceType:z.enum(['statutory','lender','buyer','sponsor']),sourceName:z.string().trim().min(1).max(200),sourceReference:reference,authorityName:z.string().trim().min(1).max(200),effectiveFrom:z.string().date(),effectiveUntil:z.string().date().optional(),category:z.string().trim().min(1).max(100),description:z.string().trim().min(1).max(1000),recordStatus:z.enum(['active','inactive']),rules:z.array(rule).min(1).max(20)}).strict().superRefine((value,context)=>{if(value.effectiveUntil&&value.effectiveUntil<value.effectiveFrom)context.addIssue({code:'custom',path:['effectiveUntil'],message:'End date must not precede start date.'});if(new Set(value.rules.map((item)=>item.legalForm)).size!==value.rules.length)context.addIssue({code:'custom',path:['rules'],message:'Legal forms must be unique within one catalogue version.'});}).safeParse(request.body);
    if(!body.success)return reply.status(400).send({code:'INVALID_REQUEST'});
    try{return reply.status(201).send(await repository.publish({tenantId:actor.tenantId,actorUserId:actor.userId,...body.data}));}catch(error){return sendFailure(reply,error);}
  });
  fastify.post<{Body:unknown}>('/compliance/applicability/evaluations',async(request,reply)=>{
    const actor=request.authSession;if(!actor)return reply.status(401).send({code:'UNAUTHENTICATED'});
    const body=z.object({legalForm:z.string().trim().min(1).max(100),asOfDate:z.string().date()}).strict().safeParse(request.body);
    if(!body.success)return reply.status(400).send({code:'INVALID_REQUEST'});
    try{return reply.status(201).send(await repository.evaluate({tenantId:actor.tenantId,actorUserId:actor.userId,...body.data}));}catch(error){request.log.error({err:error},'Requirement applicability evaluation failed');return sendFailure(reply,error);}
  });
};}
