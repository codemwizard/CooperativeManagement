import type { FastifyPluginAsync } from 'fastify';
import { DataModeGuard } from '@symphony/domain';
import { IdentifierPersistenceError, type PostgresIdentifierRepository } from '@symphony/db';
import { z } from 'zod';

const identifierInputSchema = z.object({
  organizationId: z.string().uuid(),
  personId: z.string().uuid(),
  type: z.enum(['nrc', 'community_attested']),
  value: z.string().min(1).max(256),
}).strict();

/** Minimal authenticated identifier write boundary used for advisory duplicate review. */
export function createIdentifierRoutes(
  repository: Pick<PostgresIdentifierRepository, 'add'>,
  options: { readonly dataMode: 'test' | 'real' },
): FastifyPluginAsync {
  const guard = new DataModeGuard({ mode: options.dataMode });
  return async (fastify) => {
    fastify.post<{ Body: unknown }>('/privacy/identifiers', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const session = request.authSession;
      if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const parsed = identifierInputSchema.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const validation = guard.validateIdentifier(parsed.data.value, parsed.data.type);
      if (!validation.ok) return reply.status(422).send({ code: validation.code });
      try {
        const result = await repository.add({
          tenantId: session.tenantId,
          actorUserId: session.userId,
          organizationId: parsed.data.organizationId,
          personId: parsed.data.personId,
          purpose: 'cooperative_record_keeping',
          type: parsed.data.type,
          value: parsed.data.value,
        });
        return reply.status(201).send({ identifierId: result.identifierId, duplicateCandidates: result.candidates });
      } catch (error) {
        if (error instanceof IdentifierPersistenceError) {
          if (error.code === 'ACTOR_UNAUTHORIZED') return reply.status(403).send({ code: 'NOT_AUTHORIZED' });
          if (error.code === 'SUBJECT_UNAVAILABLE') return reply.status(404).send({ code: 'NOT_FOUND' });
          if (error.code === 'CONSENT_REQUIRED') return reply.status(409).send({ code: 'CONSENT_REQUIRED' });
          if (error.code === 'REVIEW_RATE_LIMITED') return reply.status(429).send({ code: 'RATE_LIMITED' });
          return reply.status(503).send({ code: 'PRIVACY_KEY_UNAVAILABLE' });
        }
        return reply.status(500).send({ code: 'INTERNAL_ERROR' });
      }
    });
  };
}
