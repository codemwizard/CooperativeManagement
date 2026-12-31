import type { FastifyPluginAsync, FastifyReply } from 'fastify';
import { z } from 'zod';
import { InventoryGenealogyConflict, InventoryGenealogyForbidden, InventoryGenealogyNotFound, type PostgresInventoryGenealogyRepository } from '../inventory-genealogy-repository.js';

const uuid = z.string().uuid();
const reference = z.string().trim().min(1).max(300);
const quantity = z.string().regex(/^\d+(\.\d{1,3})?$/);
const occurredAt = z.string().datetime({ offset: true });
function failure(reply: FastifyReply, error: unknown) {
  if (error instanceof InventoryGenealogyNotFound) return reply.status(404).send({ code: 'NOT_FOUND' });
  if (error instanceof InventoryGenealogyForbidden) return reply.status(403).send({ code: 'NOT_AUTHORIZED' });
  if (error instanceof InventoryGenealogyConflict) return reply.status(409).send({ code: 'CONFLICT' });
  return reply.status(500).send({ code: 'INTERNAL_ERROR' });
}

export function createInventoryGenealogyRoutes(repository: PostgresInventoryGenealogyRepository): FastifyPluginAsync {
  return async (fastify) => {
    fastify.post('/inventory/items', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const body = z.object({ itemReference: reference, itemType: z.enum(['input', 'produce']), itemName: reference.max(200), unit: z.string().trim().min(1).max(50) }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.createItem({ tenantId: actor.tenantId, actorUserId: actor.userId, ...body.data })); }
      catch (error) { return failure(reply, error); }
    });
    fastify.post('/production-cycles', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const body = z.object({ projectId: uuid, projectSiteId: uuid, siteAreaId: uuid, cycleReference: reference.max(200), cropReference: reference.max(160), startedAt: occurredAt }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.createCycle({ tenantId: actor.tenantId, actorUserId: actor.userId, ...body.data })); }
      catch (error) { return failure(reply, error); }
    });
    fastify.post('/inventory/receipts', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const body = z.object({ projectId: uuid, itemId: uuid, lotReference: reference.max(200), sourceReference: reference, quantity, unit: z.string().trim().min(1).max(50), occurredAt }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.receive({ tenantId: actor.tenantId, actorUserId: actor.userId, ...body.data })); }
      catch (error) { return failure(reply, error); }
    });
    fastify.post('/inventory/member-issues', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const body = z.object({ projectId: uuid, inventoryLotId: uuid, productionCycleId: uuid, projectSiteId: uuid, siteAreaId: uuid, memberPersonId: uuid, issueReference: reference.max(200), quantity, unit: z.string().trim().min(1).max(50), occurredAt }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.issue({ tenantId: actor.tenantId, actorUserId: actor.userId, ...body.data })); }
      catch (error) { return failure(reply, error); }
    });
    fastify.post('/inventory/input-applications', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const body = z.object({ inputIssueId: uuid, fieldActivityId: uuid, fieldActivityRevision: z.number().int().positive(), applicationReference: reference.max(200), quantity, unit: z.string().trim().min(1).max(50), evidenceReference: reference, evidenceVersionId: uuid, treatedArea: quantity, treatedAreaUnit: z.string().trim().min(1).max(40), occurredAt }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.apply({ tenantId: actor.tenantId, actorUserId: actor.userId, ...body.data })); }
      catch (error) { return failure(reply, error); }
    });
    fastify.post('/inventory/input-applications/:applicationId/reversals', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const params = z.object({ applicationId: uuid }).safeParse(request.params);
      const body = z.object({ reason: z.string().trim().min(1).max(500), occurredAt }).strict().safeParse(request.body);
      if (!params.success || !body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.reverseApplication({ tenantId: actor.tenantId, actorUserId: actor.userId, applicationId: params.data.applicationId, ...body.data })); }
      catch (error) { return failure(reply, error); }
    });
    fastify.post('/inventory/harvest-lots', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const body = z.object({ productionCycleId: uuid, produceItemId: uuid, lotReference: reference.max(200), sourceReference: reference, quantity, unit: z.string().trim().min(1).max(50), occurredAt, inputApplicationIds: z.array(uuid).min(1).max(500) }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.harvest({ tenantId: actor.tenantId, actorUserId: actor.userId, ...body.data })); }
      catch (error) { return failure(reply, error); }
    });
    fastify.post('/inventory/processes', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const body = z.object({ sourceLotId: uuid, processType: z.enum(['grading', 'drying', 'storage', 'delivery']), eventReference: reference.max(200), outputLotReference: reference.max(200).optional(), inputQuantity: quantity, outputQuantity: quantity, lossQuantity: quantity, occurredAt }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.process({ tenantId: actor.tenantId, actorUserId: actor.userId, ...body.data })); }
      catch (error) { return failure(reply, error); }
    });
    fastify.get('/inventory/lots/:lotId/genealogy', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const params = z.object({ lotId: uuid }).safeParse(request.params);
      if (!params.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(200).send(await repository.genealogy({ tenantId: actor.tenantId, actorUserId: actor.userId, lotId: params.data.lotId })); }
      catch (error) { return failure(reply, error); }
    });
  };
}
