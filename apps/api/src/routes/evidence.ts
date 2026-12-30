import type { FastifyPluginAsync, FastifyReply } from 'fastify';
import { z } from 'zod';
import { EvidenceProvenanceError, type PostgresEvidenceProvenanceRepository } from '../evidence-provenance-repository.js';
import type { EvidenceObjectStore } from '../evidence-object-store.js';

const uuid = z.string().uuid();
const exportBody = z.object({ versionIds: z.array(uuid).min(1).max(100), recipient: z.string().trim().min(1).max(300) })
  .strict().superRefine((body, context) => {
    if (new Set(body.versionIds).size !== body.versionIds.length) context.addIssue({ code: 'custom', path: ['versionIds'], message: 'Evidence versions must be unique.' });
  });
const acquisitionBody = z.object({ evidenceType:z.string().trim().min(1).max(120),claimRef:z.string().trim().min(1).max(300),
  sourceChannel:z.enum(['offline_capture','online_upload','assisted_capture']),captureMethod:z.literal('chunked_upload'),
  purpose:z.string().trim().min(1).max(120),contentLength:z.number().int().min(0).max(104857600),sha256:z.string().regex(/^[0-9a-f]{64}$/) }).strict();
const authorityEvaluationBody=z.object({evidenceVersionId:uuid,action:z.string().trim().min(1).max(100),purpose:z.string().trim().min(1).max(120),mandateId:uuid}).strict();
const acquisitionChunkBody=z.object({chunkNumber:z.number().int().min(0).max(999),chunkBase64:z.string().min(4).max(1398104)}).strict();
const attestationBody = z.object({ signerCapacityGrantId: uuid, statementKind: z.string().trim().min(1).max(120),
  statement: z.string().trim().min(1).max(4000), authorityRef: z.string().trim().min(1).max(500),
  authorityProof: z.record(z.string(), z.unknown()) }).strict();
const retentionControlBody = z.object({ policyRef:z.string().trim().min(1).max(300),policyVersion:z.string().trim().min(1).max(120),
  retentionUntil:z.string().datetime({offset:true}),disposition:z.enum(['retain','delete_object']),legalHold:z.boolean().default(false),
  legalHoldRef:z.string().trim().min(1).max(500).optional(),authorityRef:z.string().trim().min(1).max(500) }).strict().superRefine((body,context)=>{
    if(body.legalHold&&!body.legalHoldRef) context.addIssue({code:'custom',path:['legalHoldRef'],message:'A legal hold requires its authority reference.'});
    if(!body.legalHold&&body.legalHoldRef) context.addIssue({code:'custom',path:['legalHoldRef'],message:'A hold reference requires an active hold.'});
  });
const derivationBody = z.object({
  sourceVersionId: uuid.optional(),
  sourceVersionIds: z.array(uuid).min(1).max(100).optional(),
  outputVersionId: uuid,
  activity: z.string().trim().min(1).max(200),
  responsibleActorId: uuid,
  tool: z.string().trim().min(1).max(200),
  toolVersion: z.string().trim().min(1).max(100),
  occurredAt: z.string().datetime({ offset: true }),
}).strict().superRefine((body, context) => {
  if (!body.sourceVersionId && !body.sourceVersionIds?.length) {
    context.addIssue({ code: 'custom', path: ['sourceVersionIds'], message: 'At least one source version is required.' });
  }
  if (body.sourceVersionId && body.sourceVersionIds) {
    context.addIssue({ code: 'custom', path: ['sourceVersionIds'], message: 'Use either sourceVersionId or sourceVersionIds.' });
  }
  if (body.sourceVersionIds && new Set(body.sourceVersionIds).size !== body.sourceVersionIds.length) {
    context.addIssue({ code: 'custom', path: ['sourceVersionIds'], message: 'Source versions must be unique.' });
  }
});
const correctionBody = z.object({ priorVersionId: uuid, newVersionId: uuid, reason: z.string().trim().min(1).max(2000), payload: z.unknown() }).strict();
const disputeBody = z.object({ evidenceVersionId: uuid, reason: z.string().trim().min(1).max(2000) }).strict();
const discrepancyBody = z.object({
  memberVersionId: uuid, verifierVersionId: uuid,
  verifierKind: z.enum(['cooperative_internal', 'institution_independent', 'vvb_external']), verifierMandateId: uuid.optional(),
  scope: z.string().trim().min(1).max(500), summary: z.string().trim().min(1).max(2000),
}).strict().superRefine((body, context) => {
  if (body.verifierKind !== 'cooperative_internal' && !body.verifierMandateId) context.addIssue({ code: 'custom', path: ['verifierMandateId'], message: 'An independent-verifier engagement mandate is required.' });
  if (body.verifierKind === 'cooperative_internal' && body.verifierMandateId) context.addIssue({ code: 'custom', path: ['verifierMandateId'], message: 'Internal cooperative verification does not use a VVB mandate.' });
});
const discrepancyEventBody = z.object({
  actorKind: z.enum(['member', 'cooperative_internal', 'institution_independent', 'vvb_external']), mandateId: uuid.optional(),
  status: z.enum(['investigating', 'partially_resolved', 'resolved', 'unresolved']),
  outcome: z.enum(['member_supported', 'verifier_supported', 'partially_supported', 'inconclusive']).optional(),
  rationale: z.string().trim().min(1).max(4000), resolutionAuthorityRef: z.string().trim().min(1).max(500).optional(),
  evidenceVersionIds: z.array(uuid).max(2).default([]),
}).strict().superRefine((body, context) => {
  if (['institution_independent', 'vvb_external'].includes(body.actorKind) && !body.mandateId) context.addIssue({ code: 'custom', path: ['mandateId'], message: 'An independent-verifier engagement mandate is required.' });
  if (!['institution_independent', 'vvb_external'].includes(body.actorKind) && body.mandateId) context.addIssue({ code: 'custom', path: ['mandateId'], message: 'Only an independent-verifier action carries this mandate.' });
  const resolution = body.status !== 'investigating';
  if (resolution && (!body.outcome || !body.resolutionAuthorityRef)) context.addIssue({ code: 'custom', path: ['outcome'], message: 'A resolution requires an outcome and authority reference.' });
  if (!resolution && (body.outcome || body.resolutionAuthorityRef)) context.addIssue({ code: 'custom', path: ['outcome'], message: 'Investigation events cannot state a resolution.' });
});

export function createEvidenceRoutes(repository: PostgresEvidenceProvenanceRepository, objectStore?: EvidenceObjectStore): FastifyPluginAsync {
  return async (fastify) => {
    fastify.post<{Params:{evidenceId:string};Body:unknown}>('/evidence/:evidenceId/acquisitions',async(request,reply)=>{
      reply.header('Cache-Control','no-store, private');
      const session=request.authSession;
      if(!session) return reply.status(401).send({code:'UNAUTHENTICATED'});
      if(!uuid.safeParse(request.params.evidenceId).success) return reply.status(400).send({code:'INVALID_REQUEST'});
      const parsed=acquisitionBody.safeParse(request.body);
      const key=request.headers['idempotency-key'];
      if(!parsed.success||typeof key!=='string'||key.trim().length<1||key.length>200) return reply.status(400).send({code:'INVALID_REQUEST'});
      try { return reply.status(201).send(await repository.openAcquisitionSession({tenantId:session.tenantId,evidenceItemId:request.params.evidenceId,
        actorUserId:session.userId,idempotencyKey:key.trim(),...parsed.data})); }
      catch(error) { return respondEvidenceError(reply,error); }
    });

    fastify.post<{Params:{evidenceId:string};Body:unknown}>('/evidence/:evidenceId/authority-evaluations',async(request,reply)=>{
      reply.header('Cache-Control','no-store, private');
      const session=request.authSession;
      if(!session) return reply.status(401).send({code:'UNAUTHENTICATED'});
      if(!uuid.safeParse(request.params.evidenceId).success) return reply.status(400).send({code:'INVALID_REQUEST'});
      const parsed=authorityEvaluationBody.safeParse(request.body);
      if(!parsed.success) return reply.status(400).send({code:'INVALID_REQUEST'});
      try { return reply.status(200).send(await repository.evaluateEvidenceAuthority({tenantId:session.tenantId,evidenceItemId:request.params.evidenceId,
        actorUserId:session.userId,...parsed.data})); }
      catch(error) { request.log.error({err:error},'Evidence authority evaluation failed'); return respondEvidenceError(reply,error); }
    });

    fastify.put<{Params:{sessionId:string};Body:unknown}>('/evidence/acquisitions/:sessionId/chunks',async(request,reply)=>{
      reply.header('Cache-Control','no-store, private'); const session=request.authSession;
      if(!session) return reply.status(401).send({code:'UNAUTHENTICATED'});
      if(!uuid.safeParse(request.params.sessionId).success) return reply.status(400).send({code:'INVALID_REQUEST'});
      const parsed=acquisitionChunkBody.safeParse(request.body);
      if(!parsed.success) return reply.status(400).send({code:'INVALID_REQUEST'});
      const bytes=Buffer.from(parsed.data.chunkBase64,'base64');
      if(bytes.byteLength>1024*1024||bytes.toString('base64')!==parsed.data.chunkBase64) return reply.status(400).send({code:'INVALID_REQUEST'});
      try { return reply.status(200).send(await repository.appendAcquisitionChunk({tenantId:session.tenantId,sessionId:request.params.sessionId,actorUserId:session.userId,chunkNumber:parsed.data.chunkNumber,bytes})); }
      catch(error) { return respondEvidenceError(reply,error); }
    });

    fastify.post<{Params:{sessionId:string}}>('/evidence/acquisitions/:sessionId/finalizations',async(request,reply)=>{
      reply.header('Cache-Control','no-store, private'); const session=request.authSession;
      if(!session) return reply.status(401).send({code:'UNAUTHENTICATED'});
      if(!uuid.safeParse(request.params.sessionId).success) return reply.status(400).send({code:'INVALID_REQUEST'});
      if(!objectStore) return reply.status(503).send({code:'EVIDENCE_STORE_UNAVAILABLE'});
      try { return reply.status(201).send(await repository.finalizeAcquisition({tenantId:session.tenantId,sessionId:request.params.sessionId,actorUserId:session.userId,objectStore})); }
      catch(error) { request.log.error({err:error},'Evidence acquisition finalization failed'); return respondEvidenceError(reply,error); }
    });

    fastify.post<{Params:{evidenceId:string};Body:unknown}>('/evidence/:evidenceId/retention-controls',async(request,reply)=>{
      reply.header('Cache-Control','no-store, private');
      const session=request.authSession;
      if(!session) return reply.status(401).send({code:'UNAUTHENTICATED'});
      if(!uuid.safeParse(request.params.evidenceId).success) return reply.status(400).send({code:'INVALID_REQUEST'});
      const parsed=retentionControlBody.safeParse(request.body);
      if(!parsed.success) return reply.status(400).send({code:'INVALID_REQUEST'});
      try {
        return reply.status(201).send(await repository.recordRetentionControl({tenantId:session.tenantId,evidenceItemId:request.params.evidenceId,
          actorUserId:session.userId,policyRef:parsed.data.policyRef,policyVersion:parsed.data.policyVersion,
          retentionUntil:parsed.data.retentionUntil,disposition:parsed.data.disposition,legalHold:parsed.data.legalHold,
          authorityRef:parsed.data.authorityRef,...(parsed.data.legalHoldRef?{legalHoldRef:parsed.data.legalHoldRef}:{})}));
      } catch(error) { return respondEvidenceError(reply,error); }
    });

    fastify.post<{ Params: { evidenceId: string; versionId: string }; Body: unknown }>(
      '/evidence/:evidenceId/versions/:versionId/attestations', async (request, reply) => {
        reply.header('Cache-Control', 'no-store, private');
        const session = request.authSession;
        if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
        if (!uuid.safeParse(request.params.evidenceId).success || !uuid.safeParse(request.params.versionId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
        const parsed = attestationBody.safeParse(request.body);
        if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
        try {
          return reply.status(201).send(await repository.recordAttestation({ tenantId: session.tenantId,
            evidenceItemId: request.params.evidenceId, evidenceVersionId: request.params.versionId,
            actorUserId: session.userId, ...parsed.data }));
        } catch (error) { return respondEvidenceError(reply, error); }
      });

    fastify.post<{ Params: { controlId: string } }>('/evidence/retention-controls/:controlId/evaluations', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const session = request.authSession;
      if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.controlId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      if (!objectStore) return reply.status(503).send({ code: 'EVIDENCE_STORE_UNAVAILABLE' });
      try {
        return reply.status(200).send(await repository.evaluateEvidenceRetention({ tenantId: session.tenantId,
          controlId: request.params.controlId, actorUserId: session.userId, objectStore }));
      } catch (error) { return respondEvidenceError(reply, error); }
    });

    fastify.post<{ Params: { evidenceId: string; versionId: string } }>('/evidence/:evidenceId/versions/:versionId/integrity-checks', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const session = request.authSession;
      if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!objectStore) return reply.status(503).send({ code: 'EVIDENCE_STORE_UNAVAILABLE' });
      if (!uuid.safeParse(request.params.evidenceId).success || !uuid.safeParse(request.params.versionId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        const result = await repository.verifyStoredObject({ tenantId: session.tenantId, evidenceItemId: request.params.evidenceId,
          evidenceVersionId: request.params.versionId, actorUserId: session.userId, objectStore });
        return reply.status(200).send(result);
      } catch (error) { return respondEvidenceError(reply, error); }
    });

    fastify.post<{ Body: unknown }>('/evidence/exports', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const session = request.authSession;
      if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      const parsed = exportBody.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(200).send(await repository.exportVersions({ tenantId: session.tenantId, ...parsed.data,
          ...(objectStore ? { objectStore } : {}) }));
      } catch (error) { return respondEvidenceError(reply, error); }
    });

    fastify.post<{ Params: { evidenceId: string }; Body: unknown }>('/evidence/:evidenceId/derivations', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const session = request.authSession;
      if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.evidenceId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const parsed = derivationBody.safeParse(request.body);
      if (!parsed.success || parsed.data.responsibleActorId !== session.userId) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        const { sourceVersionId, sourceVersionIds, ...derivationFields } = parsed.data;
        const recorded = await repository.recordDerivation({
          tenantId: session.tenantId, actorUserId: session.userId, outputEvidenceItemId: request.params.evidenceId,
          ...derivationFields,
          sourceVersionIds: sourceVersionIds ?? [sourceVersionId!],
        });
        return reply.status(201).send(recorded);
      } catch (error) {
        return respondEvidenceError(reply, error);
      }
    });

    fastify.get<{ Params: { evidenceId: string } }>('/evidence/:evidenceId/provenance', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const session = request.authSession;
      if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.evidenceId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(200).send(await repository.readProvenance({ tenantId: session.tenantId, evidenceItemId: request.params.evidenceId }));
      } catch (error) {
        return respondEvidenceError(reply, error);
      }
    });

    fastify.post<{ Params: { evidenceId: string }; Body: unknown }>('/evidence/:evidenceId/corrections', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const session = request.authSession;
      if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.evidenceId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const parsed = correctionBody.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(201).send(await repository.correctVersion({ tenantId: session.tenantId, actorUserId: session.userId,
          evidenceItemId: request.params.evidenceId, ...parsed.data }));
      } catch (error) { return respondEvidenceError(reply, error); }
    });

    fastify.post<{ Params: { evidenceId: string }; Body: unknown }>('/evidence/:evidenceId/disputes', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const session = request.authSession;
      if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.evidenceId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const parsed = disputeBody.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(201).send(await repository.openDispute({ tenantId: session.tenantId, actorUserId: session.userId,
          evidenceItemId: request.params.evidenceId, ...parsed.data }));
      } catch (error) { return respondEvidenceError(reply, error); }
    });

    fastify.post<{ Params: { evidenceId: string }; Body: unknown }>('/evidence/:evidenceId/discrepancies', async (request, reply) => {
      reply.header('Cache-Control', 'no-store, private');
      const session = request.authSession;
      if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
      if (!uuid.safeParse(request.params.evidenceId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      const parsed = discrepancyBody.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
      try {
        return reply.status(201).send(await repository.openDiscrepancy({ tenantId: session.tenantId, actorUserId: session.userId,
          evidenceItemId: request.params.evidenceId, memberVersionId: parsed.data.memberVersionId,
          verifierVersionId: parsed.data.verifierVersionId, verifierKind: parsed.data.verifierKind,
          ...(parsed.data.verifierMandateId ? { verifierMandateId: parsed.data.verifierMandateId } : {}),
          scope: parsed.data.scope, summary: parsed.data.summary }));
      } catch (error) { return respondEvidenceError(reply, error); }
    });

    fastify.post<{ Params: { evidenceId: string; discrepancyId: string }; Body: unknown }>(
      '/evidence/:evidenceId/discrepancies/:discrepancyId/events', async (request, reply) => {
        reply.header('Cache-Control', 'no-store, private');
        const session = request.authSession;
        if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
        if (!uuid.safeParse(request.params.evidenceId).success || !uuid.safeParse(request.params.discrepancyId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
        const parsed = discrepancyEventBody.safeParse(request.body);
        if (!parsed.success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
        try {
          return reply.status(201).send(await repository.appendDiscrepancyEvent({ tenantId: session.tenantId, actorUserId: session.userId,
            evidenceItemId: request.params.evidenceId, discrepancyId: request.params.discrepancyId,
            actorKind: parsed.data.actorKind, status: parsed.data.status, rationale: parsed.data.rationale,
            evidenceVersionIds: parsed.data.evidenceVersionIds,
            ...(parsed.data.mandateId ? { mandateId: parsed.data.mandateId } : {}),
            ...(parsed.data.outcome ? { outcome: parsed.data.outcome } : {}),
            ...(parsed.data.resolutionAuthorityRef ? { resolutionAuthorityRef: parsed.data.resolutionAuthorityRef } : {}) }));
        } catch (error) { return respondEvidenceError(reply, error); }
      });

    fastify.get<{ Params: { evidenceId: string; discrepancyId: string } }>(
      '/evidence/:evidenceId/discrepancies/:discrepancyId', async (request, reply) => {
        reply.header('Cache-Control', 'no-store, private');
        const session = request.authSession;
        if (!session) return reply.status(401).send({ code: 'UNAUTHENTICATED' });
        if (!uuid.safeParse(request.params.evidenceId).success || !uuid.safeParse(request.params.discrepancyId).success) return reply.status(400).send({ code: 'INVALID_REQUEST' });
        try {
          return reply.status(200).send(await repository.readDiscrepancy({ tenantId: session.tenantId,
            evidenceItemId: request.params.evidenceId, discrepancyId: request.params.discrepancyId }));
        } catch (error) { return respondEvidenceError(reply, error); }
      });
  };
}

function respondEvidenceError(reply: FastifyReply, error: unknown) {
  if (error instanceof EvidenceProvenanceError) {
    if (error.code === 'NOT_FOUND') return reply.status(404).send({ code: 'NOT_FOUND' });
    if (error.code === 'CONFLICT') return reply.status(409).send({ code: 'CONFLICT' });
    if (error.code === 'AUTHORITY') return reply.status(403).send({ code: 'SIGNER_AUTHORITY_REQUIRED' });
    return reply.status(422).send({ code: 'INVALID_REQUEST' });
  }
  return reply.status(500).send({ code: 'INTERNAL_ERROR' });
}
