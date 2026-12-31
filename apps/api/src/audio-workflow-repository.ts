import { createHash, randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import type { S3EvidenceObjectStore } from './evidence-object-store.js';

export class AudioWorkflowError extends Error {
  constructor(readonly code:'INVALID'|'NOT_FOUND'|'NOT_AUTHORIZED'|'CONFLICT'|'OBJECT_STORE_UNAVAILABLE'|'PROCESSING_FAILED'){super(code);this.name='AudioWorkflowError';}
}
export interface ServerAudioProcessor {
  readonly providerKey:string; readonly model:string; readonly version:string; readonly configurationState:'synthetic_test_adapter'|'provider_unselected'|'provider_approved';
  process(input:{originalBytes:Uint8Array;sourceLanguage:string}):Promise<{transcript:string;translation?:string}>;
}

export class PostgresAudioWorkflowRepository {
  constructor(private readonly pool:Pool,private readonly store:Pick<S3EvidenceObjectStore,'putObject'|'getObject'>,private readonly processor:ServerAudioProcessor){}

  async uploadOriginal(input:{tenantId:string;actorUserId:string;enterpriseId:string;meetingRef:string;sourceLanguage:string;mediaType:string;capturedOffline:boolean;bytes:Uint8Array}):Promise<Record<string,unknown>>{
    const allowed=['audio/wav','audio/mpeg','audio/mp4','audio/ogg','audio/webm'];
    if(!input.bytes.byteLength||!allowed.includes(input.mediaType)||!input.meetingRef.trim()||!input.sourceLanguage.trim())throw new AudioWorkflowError('INVALID');
    const audioId=randomUUID();const digest=createHash('sha256').update(input.bytes).digest('hex');const objectKey=`v5/${input.tenantId}/meeting-audio/${audioId}/original`;
    try{await this.store.putObject(objectKey,input.bytes);}catch{throw new AudioWorkflowError('OBJECT_STORE_UNAVAILABLE');}
    return this.transaction(input.tenantId,async(client)=>{
      await client.query(`INSERT INTO symphony.meeting_audio_records(id,tenant_id,enterprise_id,meeting_ref,original_object_key,original_sha256,media_type,bytes,source_language,captured_offline,recorded_by_user_id)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6,$7,$8,$9,$10,$11::uuid)`,[audioId,input.tenantId,input.enterpriseId,input.meetingRef,objectKey,digest,input.mediaType,input.bytes.byteLength,input.sourceLanguage,input.capturedOffline,input.actorUserId]);
      const jobId=randomUUID();
      await client.query(`INSERT INTO symphony.audio_processing_jobs(id,tenant_id,meeting_audio_id,job_version,status,provider_key,provider_model,provider_version,configuration_state,requested_by_user_id)
        VALUES($1::uuid,$2::uuid,$3::uuid,1,'queued',$4,$5,$6,$7,$8::uuid)`,[jobId,input.tenantId,audioId,this.processor.providerKey,this.processor.model,this.processor.version,this.processor.configurationState,input.actorUserId]);
      return {audioId,jobId,originalSha256:digest,objectKey,status:'queued',configurationState:this.processor.configurationState,clientTranscriptAccepted:false};
    });
  }

  async processJob(input:{tenantId:string;actorUserId:string;jobId:string}):Promise<Record<string,unknown>>{
    const source=await this.transaction(input.tenantId,async(client)=>{
      const job=await client.query<{audio_id:string;object_key:string;source_language:string;status:string}>(
        `SELECT j.meeting_audio_id AS audio_id,a.original_object_key AS object_key,a.source_language,j.status
           FROM symphony.audio_processing_jobs j JOIN symphony.meeting_audio_records a ON a.id=j.meeting_audio_id AND a.tenant_id=j.tenant_id
          WHERE j.tenant_id=$1::uuid AND j.id=$2::uuid`,[input.tenantId,input.jobId]);
      const row=job.rows[0];if(!row)throw new AudioWorkflowError('NOT_FOUND');if(row.status!=='queued')throw new AudioWorkflowError('CONFLICT');
      const claimed=await client.query(`UPDATE symphony.audio_processing_jobs SET status='processing',started_at=transaction_timestamp() WHERE tenant_id=$1::uuid AND id=$2::uuid AND status='queued'`,[input.tenantId,input.jobId]);
      if(claimed.rowCount!==1)throw new AudioWorkflowError('CONFLICT');
      return row;
    });
    let original:Uint8Array;
    try{original=await this.store.getObject(source.object_key);}catch{await this.markJobFailed(input.tenantId,input.jobId,'OBJECT_STORE_UNAVAILABLE');throw new AudioWorkflowError('OBJECT_STORE_UNAVAILABLE');}
    let processed:{transcript:string;translation?:string};
    try{processed=await this.processor.process({originalBytes:original,sourceLanguage:source.source_language});}
    catch{await this.markJobFailed(input.tenantId,input.jobId,'PROCESSOR_FAILED');throw new AudioWorkflowError('PROCESSING_FAILED');}
    if(!processed.transcript.trim()){await this.markJobFailed(input.tenantId,input.jobId,'EMPTY_TRANSCRIPT');throw new AudioWorkflowError('PROCESSING_FAILED');}
    return this.transaction(input.tenantId,async(client)=>{
      const transcriptId=randomUUID();const transcriptHash=createHash('sha256').update(processed.transcript).digest('hex');
      await client.query(`INSERT INTO symphony.transcript_versions(id,tenant_id,meeting_audio_id,job_id,transcript_version,content_kind,language_code,content,content_sha256,producer_kind)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,1,'transcript',$5,$6,$7,'server_processor')`,[transcriptId,input.tenantId,source.audio_id,input.jobId,source.source_language,processed.transcript,transcriptHash]);
      const translationId=processed.translation?randomUUID():undefined;
      if(translationId)await client.query(`INSERT INTO symphony.transcript_versions(id,tenant_id,meeting_audio_id,job_id,transcript_version,content_kind,language_code,content,content_sha256,producer_kind)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,1,'translation','en',$5,$6,'server_processor')`,[translationId,input.tenantId,source.audio_id,input.jobId,processed.translation!,createHash('sha256').update(processed.translation!).digest('hex')]);
      await client.query(`UPDATE symphony.audio_processing_jobs SET status='completed',completed_at=transaction_timestamp() WHERE tenant_id=$1::uuid AND id=$2::uuid`,[input.tenantId,input.jobId]);
      return {transcriptVersionId:transcriptId,...(translationId?{translationVersionId:translationId}:{}),status:'completed',provider:this.processor.providerKey,model:this.processor.model,providerVersion:this.processor.version};
    });
  }

  async reviewTranscript(input:{tenantId:string;actorUserId:string;transcriptVersionId:string;decision:'approved'|'changes_requested'|'rejected';rationale:string}):Promise<Record<string,unknown>>{
    if(!input.rationale.trim())throw new AudioWorkflowError('INVALID');
    return this.transaction(input.tenantId,async(client)=>{
      const transcript=await client.query<{enterprise_id:string}>(`SELECT a.enterprise_id FROM symphony.transcript_versions t JOIN symphony.meeting_audio_records a ON a.id=t.meeting_audio_id AND a.tenant_id=t.tenant_id WHERE t.tenant_id=$1::uuid AND t.id=$2::uuid`,[input.tenantId,input.transcriptVersionId]);
      if(!transcript.rows[0])throw new AudioWorkflowError('NOT_FOUND');
      const authority=await client.query(`SELECT 1 FROM symphony.user_person_links l JOIN symphony.person_enterprise_relationships r ON r.tenant_id=l.tenant_id AND r.person_id=l.person_id
        JOIN LATERAL(SELECT authority,effective_from,effective_until,version_state,evidence_version_id FROM symphony.person_enterprise_authority_versions v WHERE v.tenant_id=r.tenant_id AND v.relationship_id=r.id ORDER BY authority_version DESC LIMIT 1) av ON true
        WHERE l.tenant_id=$1::uuid AND l.user_id=$2::uuid AND l.unlinked_at IS NULL AND r.enterprise_id=$3::uuid AND av.authority IN('director','company_secretary','authorised_representative') AND av.version_state='active'
          AND av.effective_from<=transaction_timestamp() AND (av.effective_until IS NULL OR transaction_timestamp()<av.effective_until)
          AND EXISTS(SELECT 1 FROM symphony.evidence_admissions e WHERE e.evidence_version_id=av.evidence_version_id)`,[input.tenantId,input.actorUserId,transcript.rows[0].enterprise_id]);
      if(authority.rowCount!==1)throw new AudioWorkflowError('NOT_AUTHORIZED');
      const id=randomUUID();await client.query(`INSERT INTO symphony.transcript_review_events(id,tenant_id,transcript_version_id,reviewer_user_id,decision,rationale) VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6)`,[id,input.tenantId,input.transcriptVersionId,input.actorUserId,input.decision,input.rationale]);
      return {reviewEventId:id,transcriptVersionId:input.transcriptVersionId,decision:input.decision};
    });
  }

  async createCandidateDecision(input:{tenantId:string;actorUserId:string;meetingAudioId:string;transcriptVersionId:string;decisionContent:Record<string,unknown>}):Promise<Record<string,unknown>>{
    return this.transaction(input.tenantId,async(client)=>{
      const source=await client.query(`SELECT 1 FROM symphony.transcript_versions t JOIN symphony.transcript_review_events r ON r.tenant_id=t.tenant_id AND r.transcript_version_id=t.id AND r.decision='approved'
        WHERE t.tenant_id=$1::uuid AND t.id=$2::uuid AND t.meeting_audio_id=$3::uuid`,[input.tenantId,input.transcriptVersionId,input.meetingAudioId]);
      if(source.rowCount!==1)throw new AudioWorkflowError('NOT_AUTHORIZED');
      const id=randomUUID();await client.query(`INSERT INTO symphony.governance_candidate_decisions(id,tenant_id,meeting_audio_id,transcript_version_id,decision_content,proposal_state) VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::jsonb,'candidate')`,[id,input.tenantId,input.meetingAudioId,input.transcriptVersionId,JSON.stringify(input.decisionContent)]);
      return {candidateDecisionId:id,proposalState:'candidate',policyActivated:false};
    });
  }

  private async markJobFailed(tenantId:string,jobId:string,failureCode:string):Promise<void>{
    await this.transaction(tenantId,async(client)=>{await client.query(`UPDATE symphony.audio_processing_jobs SET status='failed',failure_code=$3 WHERE tenant_id=$1::uuid AND id=$2::uuid AND status='processing'`,[tenantId,jobId,failureCode]);});
  }

  private async transaction<T>(tenantId:string,work:(client:PoolClient)=>Promise<T>):Promise<T>{const client=await this.pool.connect();try{await client.query('BEGIN');await client.query("SELECT set_config('app.tenant_id',$1,true)",[tenantId]);const result=await work(client);await client.query('COMMIT');return result;}catch(error){await client.query('ROLLBACK').catch(()=>undefined);if(error instanceof AudioWorkflowError)throw error;const code=typeof error==='object'&&error!==null&&'code'in error?String((error as {code:unknown}).code):'';if(code==='23503')throw new AudioWorkflowError('NOT_FOUND');if(code==='23505')throw new AudioWorkflowError('CONFLICT');throw error;}finally{client.release();}}
}
