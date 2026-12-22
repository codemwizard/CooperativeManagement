import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { ActivityRecordError, type PostgresActivityRecordRepository } from '../activity-repository.js';

const uuid = z.string().uuid();
const quantity = z.string().regex(/^\d+(\.\d{1,3})?$/);
const evidenceRef = z.string().trim().min(1).max(200);
const activityBodySchema = z.object({
  projectId: uuid, activityClass: z.string().trim().min(1).max(100), recordType: z.string().trim().min(1).max(100),
  agreementBasis: z.string().trim().min(1).max(100), locationId: uuid, occurredAt: z.string().datetime({ offset: true }),
  quantity, unit: z.string().trim().min(1).max(50), evidenceRef,
  locations: z.array(z.object({ locationId: uuid, quantity, unit: z.string().trim().min(1).max(50), evidenceRef }).strict()).min(1).max(100).optional(),
  participants: z.array(z.object({ personId: uuid, role: z.string().trim().min(1).max(100),
    contributionType: z.string().trim().min(1).max(100), evidenceRef }).strict()).min(1).max(100).optional(),
  contributions: z.array(z.object({ personId: uuid, locationId: uuid, measureCode: z.string().trim().min(1).max(100),
    quantity, unit: z.string().trim().min(1).max(50), evidenceRef }).strict()).min(1).max(500).optional(),
}).strict().superRefine((body, context) => {
  if (body.locations && new Set(body.locations.map((location) => location.locationId)).size !== body.locations.length) {
    context.addIssue({ code: 'custom', path: ['locations'], message: 'Activity locations must be unique.' });
  }
  if (body.participants && (!body.contributions || body.contributions.length === 0)) {
    context.addIssue({ code: 'custom', path: ['contributions'], message: 'Each activity participant needs an attributable contribution.' });
  }
  if (body.participants && new Set(body.participants.map((participant) => participant.personId)).size !== body.participants.length) {
    context.addIssue({ code: 'custom', path: ['participants'], message: 'Activity participants must be unique by person.' });
  }
  if (body.contributions && body.participants) {
    const participantTypes = new Map(body.participants.map((participant) => [participant.personId, participant.contributionType]));
    for (const [index, contribution] of body.contributions.entries()) {
      if (participantTypes.get(contribution.personId) !== contribution.measureCode) {
        context.addIssue({ code: 'custom', path: ['contributions', index], message: 'Contribution must match an activity participant and contribution type.' });
      }
      if (body.locations && !body.locations.some((location) => location.locationId === contribution.locationId)) {
        context.addIssue({ code: 'custom', path: ['contributions', index, 'locationId'], message: 'Contribution location must be linked to the activity.' });
      }
    }
  }
});
export function createActivityRoutes(repository: PostgresActivityRecordRepository): FastifyPluginAsync {
  return async (fastify) => {
    fastify.get<{ Params: { activityId: string } }>('/activities/:activityId', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.activityId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(200).send(await repository.read({ tenantId: actor.tenantId, actorUserId: actor.userId, activityId: request.params.activityId })); }
      catch (error) { return sendActivityError(reply,error); }
    });

    fastify.post<{ Body: unknown }>('/activities', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const body = activityBodySchema.safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        const { locations, participants, contributions, ...activity } = body.data;
        return reply.status(201).send(await repository.record({ tenantId: actor.tenantId, actorUserId: actor.userId, ...activity,
          ...(locations ? { locations } : {}), ...(participants ? { participants } : {}), ...(contributions ? { contributions } : {}) }));
      }
      catch (error) {
        return sendActivityError(reply,error);
      }
    });

    fastify.post<{ Body: unknown }>('/activities/offline-sync', async (request, reply) => {
      const actor=request.authSession;
      if(!actor) return reply.status(401).send({code:'UNAUTHENTICATED'});
      const body=z.object({commandId:uuid,activity:activityBodySchema}).strict().safeParse(request.body);
      if(!body.success) return reply.status(400).send({code:'INVALID_REQUEST'});
      try {
        const {locations,participants,contributions,...activity}=body.data.activity;
        return reply.status(200).send(await repository.syncOfflineCommand({tenantId:actor.tenantId,actorUserId:actor.userId,commandId:body.data.commandId,
          activity:{tenantId:actor.tenantId,actorUserId:actor.userId,...activity,...(locations?{locations}:{}),...(participants?{participants}:{}),...(contributions?{contributions}:{})}}));
      } catch(error) { return sendActivityError(reply,error); }
    });

    fastify.patch<{ Params: { activityId: string }; Body: unknown }>('/activities/:activityId', async (request, reply) => {
      const actor=request.authSession;
      if(!actor) return reply.status(401).send({code:'UNAUTHENTICATED'});
      if(!uuid.safeParse(request.params.activityId).success) return reply.status(400).send({code:'INVALID_REQUEST'});
      const body=z.object({expectedRevision:z.number().int().positive(),quantity,evidenceRef,reason:z.string().trim().min(1).max(500)}).strict().safeParse(request.body);
      if(!body.success) return reply.status(400).send({code:'INVALID_REQUEST'});
      try{return reply.status(200).send(await repository.revise({tenantId:actor.tenantId,actorUserId:actor.userId,activityId:request.params.activityId,...body.data}));}
      catch(error){return sendActivityError(reply,error);}
    });
  };
}

function sendActivityError(reply:import('fastify').FastifyReply,error:unknown){
  const code=(error as Partial<ActivityRecordError>).code;
  if(code==='NOT_FOUND') return reply.status(404).send({code:'NOT_FOUND'});
  if(code==='NOT_AUTHORIZED') return reply.status(403).send({code:'NOT_AUTHORIZED'});
  if(code==='INVALID') return reply.status(422).send({code:'INVALID_REQUEST'});
  if(code==='CONFLICT') return reply.status(409).send({code:'CONFLICT'});
  return reply.status(500).send({code:'INTERNAL_ERROR'});
}
