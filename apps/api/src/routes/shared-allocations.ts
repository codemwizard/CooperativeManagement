import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import type { SharedAllocationRepositoryPort } from '../shared-allocation-repository.js';

const uuid = z.string().uuid();
const allocationLines = z.array(z.object({ projectId: uuid, amount: z.string().regex(/^(?:0|[1-9]\d*)(?:\.\d+)?$/) }).strict()).min(2);

export function createSharedAllocationRoutes(repository: SharedAllocationRepositoryPort): FastifyPluginAsync {
  return async (fastify) => {
    fastify.post<{ Body: unknown }>('/shared-allocations', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const body = z.object({
        source: z.object({ sourceEventId: uuid, resourceId: uuid, occurredAt: z.string().datetime({ offset: true }) }).strict(),
        basis: z.object({ kind: z.string().trim().min(1), unit: z.string().trim().min(1), total: z.string().regex(/^(?:0|[1-9]\d*)(?:\.\d+)?$/) }).strict(),
        allocations: allocationLines,
      }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(201).send(await repository.create({
          tenantId: actor.tenantId, actorUserId: actor.userId,
          sourceEventId: body.data.source.sourceEventId, resourceId: body.data.source.resourceId,
          occurredAt: body.data.source.occurredAt, basis: body.data.basis, allocations: body.data.allocations,
        }));
      } catch (error) { return respondError(reply, error); }
    });

    fastify.patch<{ Params: { allocationId: string }; Body: unknown }>('/shared-allocations/:allocationId', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.allocationId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const body = z.object({ expectedVersion: z.number().int().positive(), reason: z.string().trim().min(1).max(500), allocations: allocationLines }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(200).send(await repository.adjust({ tenantId: actor.tenantId, actorUserId: actor.userId,
          allocationId: request.params.allocationId, ...body.data }));
      } catch (error) { return respondError(reply, error); }
    });
  };
}

function respondError(reply: import('fastify').FastifyReply, error: unknown) {
  const code = (error as { code?: string }).code;
  if (code === 'NOT_FOUND') return reply.status(404).send({ code });
  if (code === 'NOT_AUTHORIZED') return reply.status(403).send({ code });
  if (code === 'CONFLICT') return reply.status(409).send({ code });
  if (code === 'INVALID') {
    const reconciliation=(error as {reconciliation?:unknown}).reconciliation;
    if(reconciliation) return reply.status(422).send({code:'UNALLOCATED_RESIDUAL',reconciliation});
    return reply.status(422).send({ code: 'INVALID_REQUEST' });
  }
  return reply.status(500).send({ code: 'INTERNAL_ERROR' });
}
