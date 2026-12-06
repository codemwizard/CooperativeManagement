import type { FastifyPluginAsync } from 'fastify';
import { DataModeGuard } from '@symphony/domain';
import { z } from 'zod';

const addMemberSchema = z.object({
  organizationId: z.string().guid(),
  personId: z.string().guid(),
  name: z.string().trim().min(1).max(240),
  identifierType: z.enum(['nrc', 'community_attested']),
  identifier: z.string().trim().min(1).max(256),
}).strict();

const editMemberSchema = z.object({
  organizationId: z.string().guid(),
  name: z.string().trim().min(1).max(240),
}).strict();

export interface MemberMutationContext {
  readonly tenantId: string;
  readonly actorUserId: string;
  readonly organizationId: string;
  readonly personId: string;
}

export interface MemberMutationRepository {
  list(input: { readonly tenantId: string; readonly organizationId: string }): Promise<readonly {
    readonly membershipId: string; readonly memberReference: string; readonly identifierDisplay: string;
  }[]>;
  add(input: MemberMutationContext & {
    readonly name: string;
    readonly identifierType: 'nrc' | 'community_attested';
    readonly identifier: string;
  }): Promise<{ readonly membershipId: string; readonly personId: string }>;
  edit(input: MemberMutationContext & { readonly name: string }): Promise<void>;
}

/** D-24's minimal authenticated member add/edit API. Membership verification is read-only integration evidence. */
export function createMemberRoutes(
  repository: MemberMutationRepository,
  contextRepository: { resolve(userId: string, tenantId: string): Promise<{ facts: readonly {
    kind: string; authority: string; organizationId: string | null;
  }[] } | undefined> },
  options: { readonly dataMode: 'test' | 'real' },
): FastifyPluginAsync {
  const dataModeGuard = new DataModeGuard({ mode: options.dataMode });
  return async (fastify) => {
    fastify.get<{ Querystring: { organizationId?: string } }>('/privacy/members', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const session = request.authSession;
      if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const organizationId = z.string().uuid().safeParse(request.query.organizationId);
      if (!organizationId.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const context = await contextRepository.resolve(session.userId, session.tenantId);
      const authorized = context?.facts.some((fact) => fact.organizationId === organizationId.data
        && ((fact.kind === 'appointment' && fact.authority === 'secretary')
          || (fact.kind === 'capacity' && fact.authority === 'internal_verifier')));
      // Institutions, Union TA and actors from another cooperative never get
      // member-level data, even when another read scope is available.
      const data = authorized ? await repository.list({ tenantId: session.tenantId, organizationId: organizationId.data }) : [];
      return { data };
    });

    fastify.post<{ Body: unknown }>('/privacy/members', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const session = request.authSession;
      if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const parsed = addMemberSchema.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const identifierValidation = dataModeGuard.validateIdentifier(parsed.data.identifier, parsed.data.identifierType);
      if (!identifierValidation.ok) return reply.status(422).send({ code: identifierValidation.code });
      try {
        const result = await repository.add({
          tenantId: session.tenantId,
          actorUserId: session.userId,
          ...parsed.data,
        });
        return reply.status(201).send({ membershipId: result.membershipId, personId: result.personId });
      } catch (error) {
        return memberError(reply, error);
      }
    });

    fastify.patch<{ Params: { personId: string }; Body: unknown }>('/privacy/members/:personId', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const session = request.authSession;
      if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const personId = z.string().guid().safeParse(request.params.personId);
      const parsed = editMemberSchema.safeParse(request.body);
      if (!personId.success) return reply.status(400).send({ code: 'INVALID_PERSON_ID' });
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        await repository.edit({
          tenantId: session.tenantId,
          actorUserId: session.userId,
          personId: personId.data,
          ...parsed.data,
        });
        return reply.status(200).send({ ok: true });
      } catch (error) {
        return memberError(reply, error);
      }
    });
  };
}

function memberError(reply: import('fastify').FastifyReply, error: unknown) {
  const code = typeof error === 'object' && error !== null && 'code' in error
    ? (error as { code: unknown }).code : undefined;
  if (code === 'ACTOR_UNAUTHORIZED') return reply.status(403).send({ code: 'NOT_AUTHORIZED' });
  if (code === 'SUBJECT_UNAVAILABLE') return reply.status(404).send({ code: 'NOT_FOUND' });
  if (code === 'CONSENT_REQUIRED') return reply.status(409).send({ code: 'CONSENT_REQUIRED' });
  if (code === 'IDENTIFIER_INVALID') return reply.status(422).send({ code: 'IDENTIFIER_INVALID' });
  if (code === 'MEMBERSHIP_EXISTS') return reply.status(409).send({ code: 'ALREADY_EXISTS' });
  if (code === 'KEY_UNAVAILABLE') return reply.status(503).send({ code: 'PRIVACY_SERVICE_UNAVAILABLE' });
  return reply.status(500).send({ code: 'INTERNAL_ERROR' });
}
