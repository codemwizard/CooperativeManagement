import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import type { MemberEnrollmentInput, MemberEnrollmentRepositoryError, MemberEnrollmentResult } from '../member-enrollment-repository.js';

export interface MemberEnrollmentPort {
  enroll(input: MemberEnrollmentInput): Promise<MemberEnrollmentResult>;
}

const requestSchema = z.object({
  organizationId: z.string().uuid(),
  evidenceRef: z.string().trim().min(1).max(500),
  // Only the isolated route-contract runner can supply synthetic authority.
  tenantId: z.string().uuid().optional(),
  actorId: z.string().uuid().optional(),
}).strict();

export function createMemberEnrollmentRoutes(
  repository: MemberEnrollmentPort,
  options: { readonly allowSyntheticActors?: boolean } = {},
): FastifyPluginAsync {
  return async (fastify) => {
    fastify.post<{ Body: unknown }>('/memberships', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const parsed = requestSchema.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const session = request.authSession;
      const syntheticActorAllowed = options.allowSyntheticActors === true && !session;
      if (!session && !syntheticActorAllowed) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const idempotencyKey = request.headers['idempotency-key'];
      if (typeof idempotencyKey !== 'string' || idempotencyKey.trim().length < 8 || idempotencyKey.length > 200) {
        return reply.status(400).send({ code: 'INVALID_IDEMPOTENCY_KEY' });
      }
      const tenantId = session?.tenantId ?? parsed.data.tenantId;
      const actorUserId = session?.userId ?? parsed.data.actorId;
      if (!tenantId || !actorUserId) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      try {
        const result = await repository.enroll({
          tenantId,
          organizationId: parsed.data.organizationId,
          actorUserId,
          idempotencyKey,
          evidenceRef: parsed.data.evidenceRef,
        });
        return reply.status(201).send(result);
      } catch (error) {
        const code = (error as Partial<MemberEnrollmentRepositoryError>).code;
        if (code === 'ACTOR_UNAUTHORIZED') return reply.status(403).send({ code: 'NOT_AUTHORIZED' });
        if (code === 'IDEMPOTENCY_CONFLICT') return reply.status(409).send({ code: 'IDEMPOTENCY_CONFLICT' });
        return reply.status(500).send({ code: 'INTERNAL_ERROR' });
      }
    });
  };
}
