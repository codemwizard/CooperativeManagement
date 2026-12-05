import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { ConsentTransitionError, type PostgresConsentRepository } from '@symphony/db';

const recordSchema = z.object({
  action: z.literal('record'),
  organizationId: z.string().uuid(),
  personId: z.string().uuid(),
  purpose: z.enum(['cooperative_record_keeping', 'statutory_register']),
  lawfulBasis: z.enum(['consent', 'legal_obligation']),
  evidenceRef: z.string().trim().regex(/^[A-Za-z0-9][A-Za-z0-9._:-]{0,239}$/),
}).strict().superRefine((value, context) => {
  if ((value.purpose === 'cooperative_record_keeping' && value.lawfulBasis !== 'consent')
    || (value.purpose === 'statutory_register' && value.lawfulBasis !== 'legal_obligation')) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: 'Purpose and lawful basis do not match' });
  }
});

const withdrawSchema = z.object({
  action: z.literal('withdraw'),
  personId: z.string().uuid(),
  purpose: z.enum(['cooperative_record_keeping', 'statutory_register']),
}).strict();

const consentActionSchema = z.union([recordSchema, withdrawSchema]);

/** Consent mutation endpoint; tenant and actor are always supplied by persisted session context. */
export function createConsentRoutes(
  repository: PostgresConsentRepository,
  options: { readonly now?: () => Date } = {},
): FastifyPluginAsync {
  return async (fastify) => {
    fastify.post<{ Body: unknown }>('/privacy/consents', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const session = request.authSession;
      if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });

      const parsed = consentActionSchema.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const occurredAt = (options.now ?? (() => new Date()))();

      try {
        if (parsed.data.action === 'record') {
          await repository.record({
            tenantId: session.tenantId,
            actorUserId: session.userId,
            organizationId: parsed.data.organizationId,
            personId: parsed.data.personId,
            purpose: parsed.data.purpose,
            lawfulBasis: parsed.data.lawfulBasis,
            grantedAt: occurredAt,
            evidenceRef: parsed.data.evidenceRef,
          });
          return reply.status(201).send({ ok: true });
        }
        await repository.withdraw({
          tenantId: session.tenantId,
          actorUserId: session.userId,
          personId: parsed.data.personId,
          purpose: parsed.data.purpose,
          withdrawnAt: occurredAt,
        });
        return reply.status(200).send({ state: 'consent_withdrawn', retentionStartedAt: occurredAt.toISOString() });
      } catch (error) {
        if (error instanceof ConsentTransitionError) {
          if (error.code === 'ACTOR_UNAUTHORIZED') return reply.status(403).send({ code: 'NOT_AUTHORIZED' });
          if (error.code === 'SUBJECT_UNAVAILABLE') return reply.status(404).send({ code: 'NOT_FOUND' });
          return reply.status(409).send({ code: error.code });
        }
        return reply.status(500).send({ code: 'INTERNAL_ERROR' });
      }
    });
  };
}
