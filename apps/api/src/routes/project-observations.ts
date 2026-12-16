import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';

export interface ProjectObservationPort {
  issue(input: { tenantId: string; actorUserId: string; projectId: string; recipientOrganizationId: string;
    recipientTenantId: string;
    sourceAuthorizationEvidenceRef: string; selectedFields: readonly ['ownershipClass'] }): Promise<Record<string, unknown>>;
  list(input: { tenantId: string; actorUserId: string; organizationId: string }): Promise<readonly Record<string, unknown>[]>;
}

const uuid = z.string().uuid();
export function createProjectObservationRoutes(repository: ProjectObservationPort): FastifyPluginAsync {
  return async (fastify) => {
    fastify.post<{ Params: { projectId: string }; Body: unknown }>('/projects/:projectId/projections', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.projectId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const body = z.object({ recipientTenantId: uuid, recipientOrganizationId: uuid, sourceAuthorizationEvidenceRef: z.string().trim().min(1).max(500),
        selectedFields: z.array(z.literal('ownershipClass')).min(1).max(1) }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.issue({ tenantId: actor.tenantId, actorUserId: actor.userId,
        projectId: request.params.projectId, ...body.data, selectedFields: ['ownershipClass'] })); }
      catch (error) {
        const code = (error as { code?: string }).code;
        if (code === 'NOT_FOUND') return reply.status(404).send({ code });
        if (code === 'NOT_AUTHORIZED') return reply.status(403).send({ code });
        if (code === 'INVALID') return reply.status(422).send({ code: 'INVALID_REQUEST' });
        return reply.status(500).send({ code: 'INTERNAL_ERROR' });
      }
    });
    fastify.get<{ Querystring: { organizationId?: string } }>('/cooperative/project-observations', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.query.organizationId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(200).send({ observations: await repository.list({ tenantId: actor.tenantId,
        actorUserId: actor.userId, organizationId: request.query.organizationId! }) }); }
      catch (error) {
        const code = (error as { code?: string }).code;
        if (code === 'NOT_FOUND') return reply.status(404).send({ code });
        if (code === 'NOT_AUTHORIZED') return reply.status(403).send({ code });
        return reply.status(500).send({ code: 'INTERNAL_ERROR' });
      }
    });
  };
}
