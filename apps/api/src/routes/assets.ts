import type { FastifyPluginAsync, FastifyReply } from 'fastify';
import { z } from 'zod';
import { AssetConflict, AssetNotFound, type PostgresAssetRepository } from '../asset-repository.js';

const reference=z.string().trim().min(1).max(200);
function sendFailure(reply:FastifyReply,error:unknown){
  if(error instanceof AssetNotFound)return reply.status(404).send({code:'NOT_FOUND'});
  if(error instanceof AssetConflict)return reply.status(409).send({code:'CONFLICT'});
  return reply.status(500).send({code:'INTERNAL_ERROR'});
}

export function createAssetRoutes(repository:PostgresAssetRepository):FastifyPluginAsync{
  return async(fastify)=>{
    fastify.post<{Body:unknown}>('/assets',async(request,reply)=>{
      const actor=request.authSession;if(!actor)return reply.status(401).send({code:'UNAUTHENTICATED'});
      const body=z.object({assetReference:reference,assetClass:reference,legalOwnerReference:reference,custodianReference:reference,projectReference:reference,locationReference:reference}).strict().safeParse(request.body);
      if(!body.success)return reply.status(400).send({code:'INVALID_REQUEST'});
      try{return reply.status(201).send(await repository.register({tenantId:actor.tenantId,actorUserId:actor.userId,...body.data}));}
      catch(error){return sendFailure(reply,error);}
    });
    fastify.post<{Params:{assetId:string};Body:unknown}>('/assets/:assetId/commission',async(request,reply)=>{
      const actor=request.authSession;if(!actor)return reply.status(401).send({code:'UNAUTHENTICATED'});
      if(!z.string().uuid().safeParse(request.params.assetId).success)return reply.status(400).send({code:'INVALID_REQUEST'});
      const body=z.object({evidenceReference:reference.max(500)}).strict().safeParse(request.body);
      if(!body.success)return reply.status(400).send({code:'INVALID_REQUEST'});
      try{return reply.status(201).send(await repository.commission({tenantId:actor.tenantId,actorUserId:actor.userId,assetId:request.params.assetId,...body.data}));}
      catch(error){return sendFailure(reply,error);}
    });
  };
}
