import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import type { ProjectAssignmentError, ProjectAssignmentPort } from '../project-assignment-repository.js';

const uuid = z.string().uuid();
const scopeSchema = z.object({
  projectId: uuid,
  activityClasses: z.array(z.string().trim().min(1)).min(1),
  recordTypes: z.array(z.string().trim().min(1)).min(1),
  operations: z.array(z.string().trim().min(1)).min(1),
  locationIds: z.array(z.string().trim().min(1)).min(1),
  agreementBases: z.array(z.string().trim().min(1)).min(1),
  effectiveFrom: z.string().datetime({ offset: true }),
  effectiveUntil: z.string().datetime({ offset: true }).nullable(),
  restrictions: z.array(z.string().trim().min(1)),
}).strict();

export function createProjectAssignmentRoutes(repository: ProjectAssignmentPort): FastifyPluginAsync {
  return async (fastify) => {
    fastify.post<{ Params: { projectId: string }; Body: unknown }>('/projects/:projectId/assignments', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.projectId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const body = z.object({ personId: uuid, role: z.string().trim().min(1).max(100), scope: scopeSchema }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.assign({ tenantId: actor.tenantId, actorUserId: actor.userId,
        projectId: request.params.projectId, ...body.data })); }
      catch (error) { return projectAssignmentError(reply, error); }
    });

    fastify.patch<{ Params: { projectId: string; assignmentId: string }; Body: unknown }>('/projects/:projectId/assignments/:assignmentId/scope', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.projectId).success || !uuid.safeParse(request.params.assignmentId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const body = z.object({ scope: scopeSchema, reason: z.string().trim().min(1).max(500) }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(200).send(await repository.updateScope({ tenantId: actor.tenantId, actorUserId: actor.userId,
        projectId: request.params.projectId, assignmentId: request.params.assignmentId,
        scope: body.data.scope, reason: body.data.reason })); }
      catch (error) { return projectAssignmentError(reply, error); }
    });

    fastify.post<{ Params: { projectId: string; assignmentId: string }; Body: unknown }>('/projects/:projectId/assignments/:assignmentId/ends', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.projectId).success || !uuid.safeParse(request.params.assignmentId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const body = z.object({ reason: z.string().trim().min(1).max(500) }).strict().safeParse(request.body);
      if (!body.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(201).send(await repository.end({ tenantId: actor.tenantId, actorUserId: actor.userId,
        projectId: request.params.projectId, assignmentId: request.params.assignmentId, reason: body.data.reason })); }
      catch (error) { return projectAssignmentError(reply, error); }
    });

    fastify.get<{ Params: { projectId: string } }>('/projects/:projectId/workspace', async (request, reply) => {
      const actor = request.authSession;
      if (!actor) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.projectId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try { return reply.status(200).send(await repository.workspace({ tenantId: actor.tenantId,
        actorUserId: actor.userId, projectId: request.params.projectId })); }
      catch (error) { return projectAssignmentError(reply, error); }
    });
  };
}

function projectAssignmentError(reply: import('fastify').FastifyReply, error: unknown) {
  const code = (error as Partial<ProjectAssignmentError>).code;
  if (code === 'NOT_FOUND') return reply.status(404).send({ code: 'NOT_FOUND' });
  if (code === 'NOT_AUTHORIZED') return reply.status(403).send({ code: 'NOT_AUTHORIZED' });
  if (code === 'CONFLICT') return reply.status(409).send({ code: 'CONFLICT' });
  if (code === 'INVALID') return reply.status(422).send({ code: 'INVALID_REQUEST' });
  return reply.status(500).send({ code: 'INTERNAL_ERROR' });
}
