import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';

export class RequirementCatalogueNotFound extends Error { constructor(){super('NOT_FOUND');this.name='RequirementCatalogueNotFound';} }
export class RequirementCatalogueConflict extends Error { constructor(){super('CONFLICT');this.name='RequirementCatalogueConflict';} }
export interface ApplicabilityRuleInput { legalForm:string;applicability:'applicable'|'not_applicable'|'review_required';rationale:string }
function uniqueViolation(error:unknown):boolean{return typeof error==='object'&&error!==null&&'code' in error&&(error as {code?:string}).code==='23505';}
async function appendEvent(client:PoolClient,tenantId:string,aggregateId:string,eventType:string,payload:Record<string,unknown>){
  const id=randomUUID();await client.query(`INSERT INTO symphony.domain_events(id,tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
    VALUES($1::uuid,$2::uuid,$3::uuid,'requirement_catalogue',$4,$5::jsonb,transaction_timestamp(),1)`,[id,tenantId,aggregateId,eventType,JSON.stringify(payload)]);
  await client.query('SELECT symphony.enqueue_command_outbox_message($1::uuid,$2::uuid)',[randomUUID(),id]);
}
export class PostgresRequirementCatalogueRepository {
  constructor(private readonly pool:Pool){}
  async publish(input:{tenantId:string;actorUserId:string;requirementKey:string;sourceType:'statutory'|'lender'|'buyer'|'sponsor';sourceName:string;sourceReference:string;authorityName:string;effectiveFrom:string;effectiveUntil?:string|undefined;category:string;description:string;recordStatus:'active'|'inactive';rules:readonly ApplicabilityRuleInput[]}):Promise<Record<string,unknown>>{
    const client=await this.pool.connect();const id=randomUUID();
    try{await client.query('BEGIN');await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',[`${input.tenantId}:${input.requirementKey}`]);
      const versionResult=await client.query<{version:number}>('SELECT COALESCE(MAX(version),0)+1 AS version FROM symphony.requirement_catalogue_entries WHERE tenant_id=$1::uuid AND requirement_key=$2',[input.tenantId,input.requirementKey]);
      const version=Number(versionResult.rows[0]!.version);
      await client.query(`INSERT INTO symphony.requirement_catalogue_entries(id,tenant_id,requirement_key,version,source_type,source_name,source_reference,authority_name,effective_from,effective_until,category,description,record_status,published_by_user_id)
        VALUES($1::uuid,$2::uuid,$3,$4,$5,$6,$7,$8,$9::date,$10::date,$11,$12,$13,$14::uuid)`,[id,input.tenantId,input.requirementKey,version,input.sourceType,input.sourceName,input.sourceReference,input.authorityName,input.effectiveFrom,input.effectiveUntil??null,input.category,input.description,input.recordStatus,input.actorUserId]);
      const rules=[];
      for(const rule of input.rules){const ruleId=randomUUID();await client.query(`INSERT INTO symphony.requirement_applicability_rules(id,tenant_id,requirement_entry_id,legal_form,applicability,rationale,recorded_by_user_id)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6,$7::uuid)`,[ruleId,input.tenantId,id,rule.legalForm,rule.applicability,rule.rationale,input.actorUserId]);rules.push({id:ruleId,...rule});}
      await appendEvent(client,input.tenantId,id,'RequirementCatalogueEntry.Published',{requirementKey:input.requirementKey,version,sourceType:input.sourceType,sourceName:input.sourceName,sourceReference:input.sourceReference,authorityName:input.authorityName,effectiveFrom:input.effectiveFrom,effectiveUntil:input.effectiveUntil??null,category:input.category,recordStatus:input.recordStatus,legalValidationStatus:'needs_legal_validation',rules});
      await client.query('COMMIT');return{id,requirementKey:input.requirementKey,version,sourceType:input.sourceType,sourceName:input.sourceName,sourceReference:input.sourceReference,authorityName:input.authorityName,effectiveFrom:input.effectiveFrom,effectiveUntil:input.effectiveUntil??null,category:input.category,description:input.description,recordStatus:input.recordStatus,legalValidationStatus:'needs_legal_validation',rules};
    }catch(error){await client.query('ROLLBACK');if(uniqueViolation(error))throw new RequirementCatalogueConflict();throw error;}finally{client.release();}
  }
  async evaluate(input:{tenantId:string;actorUserId:string;legalForm:string;asOfDate:string}):Promise<Record<string,unknown>>{
    const client=await this.pool.connect();const id=randomUUID();
    try{await client.query('BEGIN');await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      const catalogue=await client.query<{id:string;requirement_key:string;version:number;source_type:string;source_name:string;source_reference:string;authority_name:string;effective_from:string;effective_until:string|null;category:string;description:string;record_status:string;legal_validation_status:string;applicability:string|null;rationale:string|null}>(
        `WITH latest AS (
           SELECT DISTINCT ON (requirement_key) id,tenant_id,requirement_key,version,source_type,source_name,source_reference,authority_name,to_char(effective_from,'YYYY-MM-DD') AS effective_from,to_char(effective_until,'YYYY-MM-DD') AS effective_until,category,description,record_status,legal_validation_status
             FROM symphony.requirement_catalogue_entries WHERE tenant_id=$1::uuid ORDER BY requirement_key,version DESC
         )
         SELECT e.*,r.applicability,r.rationale FROM latest e
         LEFT JOIN symphony.requirement_applicability_rules r ON r.tenant_id=e.tenant_id AND r.requirement_entry_id=e.id AND r.legal_form=$2
         WHERE e.record_status='active' AND e.effective_from::date<=$3::date AND (e.effective_until IS NULL OR e.effective_until::date>=$3::date)
         ORDER BY e.source_type,e.requirement_key`,[input.tenantId,input.legalForm,input.asOfDate]);
      const results=catalogue.rows.map((row)=>({requirementKey:row.requirement_key,version:row.version,sourceType:row.source_type,sourceName:row.source_name,sourceReference:row.source_reference,authorityName:row.authority_name,effectiveFrom:row.effective_from,effectiveUntil:row.effective_until,category:row.category,description:row.description,recordStatus:row.record_status,legalValidationStatus:row.legal_validation_status,applicability:row.applicability??'review_required',applicabilityRationale:row.rationale??'No configured applicability rule; specialist review is required.'}));
      const contextSnapshot={legalForm:input.legalForm,asOfDate:input.asOfDate};
      await client.query(`INSERT INTO symphony.requirement_applicability_evaluations(id,tenant_id,legal_form,as_of_date,evaluation_status,context_snapshot,result_snapshot,evaluated_by_user_id)
        VALUES($1::uuid,$2::uuid,$3,$4::date,'evaluated',$5::jsonb,$6::jsonb,$7::uuid)`,[id,input.tenantId,input.legalForm,input.asOfDate,JSON.stringify(contextSnapshot),JSON.stringify(results),input.actorUserId]);
      await appendEvent(client,input.tenantId,id,'RequirementApplicability.Evaluated',{...contextSnapshot,resultCount:results.length});
      await client.query('COMMIT');return{id,evaluationStatus:'evaluated',...contextSnapshot,results};
    }catch(error){await client.query('ROLLBACK');throw error;}finally{client.release();}
  }
}
