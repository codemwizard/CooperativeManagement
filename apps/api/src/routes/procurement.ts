import type { FastifyPluginAsync, FastifyReply } from 'fastify';
import { z } from 'zod';
import { ProcurementConflict, ProcurementNotFound, type PostgresProcurementRepository } from '../procurement-repository.js';

const uuid = z.string().uuid();
const amount = z.string().regex(/^\d+(\.\d{1,2})?$/);
const quantity = z.string().regex(/^\d+(\.\d{1,3})?$/);
const reference = z.string().trim().min(1).max(200);
const orderBody = z.object({ supplierReference: reference, orderReference: reference, projectReference: reference,
  lines: z.array(z.object({ itemReference: reference, quantity, unit: z.string().trim().min(1).max(50), unitPrice: amount }).strict()).min(1).max(100) }).strict();
const receiptBody = z.object({ purchaseOrderId: uuid, receivedReference: reference,
  lines: z.array(z.object({ itemReference: reference, receivedQuantity: quantity, unit: z.string().trim().min(1).max(50), discrepancyCode: z.string().trim().min(1).max(80).optional() }).strict()).min(1).max(100) }).strict();
const invoiceBody = z.object({ purchaseOrderId: uuid, invoiceReference: reference, amount, currency: z.string().regex(/^[A-Z]{3}$/) }).strict();

function sendFailure(reply: FastifyReply, error: unknown) {
  if (error instanceof ProcurementNotFound) return reply.status(404).send({ code: 'NOT_FOUND' });
  if (error instanceof ProcurementConflict) return reply.status(409).send({ code: 'CONFLICT' });
  return reply.status(500).send({ code: 'INTERNAL_ERROR' });
}

export function createProcurementRoutes(repository: PostgresProcurementRepository): FastifyPluginAsync {
  return async (fastify) => {
    fastify.post<{ Body: unknown }>('/procurement/purchase-orders', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const body = orderBody.safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.createPurchaseOrder({ tenantId: actor.tenantId, actorUserId: actor.userId, ...body.data })); }
      catch (error) { return sendFailure(reply, error); }
    });
    fastify.post<{ Body: unknown }>('/procurement/goods-receipts', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const body = receiptBody.safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.createGoodsReceipt({ tenantId: actor.tenantId, actorUserId: actor.userId, ...body.data })); }
      catch (error) { return sendFailure(reply, error); }
    });
    fastify.post<{ Body: unknown }>('/procurement/supplier-invoices', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const body = invoiceBody.safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.createSupplierInvoice({ tenantId: actor.tenantId, actorUserId: actor.userId, ...body.data })); }
      catch (error) { return sendFailure(reply, error); }
    });
  };
}
