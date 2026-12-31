import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';

export class ProjectFinanceNotFound extends Error { constructor(){super('NOT_FOUND');this.name='ProjectFinanceNotFound';} }
export class ProjectFinanceConflict extends Error { constructor(){super('CONFLICT');this.name='ProjectFinanceConflict';} }
export interface ProjectBudgetLineInput { categoryCode:string;description:string;amount:string }
function uniqueViolation(error:unknown):boolean{return typeof error==='object'&&error!==null&&'code' in error&&(error as {code?:string}).code==='23505';}
function minorUnits(value:string):bigint{const match=/^(\d+)(?:\.(\d{1,2}))?$/.exec(value);if(!match)throw new ProjectFinanceConflict();return BigInt(match[1]!)*100n+BigInt((match[2]??'').padEnd(2,'0'));}
function formatMinorUnits(value:bigint):string{return`${value/100n}.${String(value%100n).padStart(2,'0')}`;}
async function appendEvent(client:PoolClient,tenantId:string,aggregateId:string,eventType:string,payload:Record<string,unknown>){
  const id=randomUUID();await client.query(`INSERT INTO symphony.domain_events(id,tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
    VALUES($1::uuid,$2::uuid,$3::uuid,'project_finance',$4,$5::jsonb,transaction_timestamp(),1)`,[id,tenantId,aggregateId,eventType,JSON.stringify(payload)]);
  await client.query('SELECT symphony.enqueue_command_outbox_message($1::uuid,$2::uuid)',[randomUUID(),id]);
}
export class PostgresProjectFinanceRepository {
  constructor(private readonly pool:Pool){}
  async createBudget(input:{tenantId:string;actorUserId:string;projectId:string;budgetPeriod:string;currency:string;lines:readonly ProjectBudgetLineInput[]}):Promise<Record<string,unknown>>{
    const client=await this.pool.connect();const id=randomUUID();
    try{await client.query('BEGIN');await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      const project=await client.query('SELECT id FROM symphony.projects WHERE tenant_id=$1::uuid AND id=$2::uuid',[input.tenantId,input.projectId]);if(!project.rowCount)throw new ProjectFinanceNotFound();
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',[`${input.tenantId}:${input.projectId}:${input.budgetPeriod}`]);
      const versionResult=await client.query<{version:number}>('SELECT COALESCE(MAX(version),0)+1 AS version FROM symphony.project_budgets WHERE tenant_id=$1::uuid AND project_id=$2::uuid AND budget_period=$3',[input.tenantId,input.projectId,input.budgetPeriod]);
      const totalMinor=input.lines.reduce((sum,line)=>sum+minorUnits(line.amount),0n);if(totalMinor<=0n)throw new ProjectFinanceConflict();const total=formatMinorUnits(totalMinor);const version=Number(versionResult.rows[0]!.version);
      await client.query(`INSERT INTO symphony.project_budgets(id,tenant_id,project_id,budget_period,version,currency,total_amount,recorded_by_user_id)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6,$7::numeric,$8::uuid)`,[id,input.tenantId,input.projectId,input.budgetPeriod,version,input.currency,total,input.actorUserId]);
      const lines=[];
      for(const line of input.lines){const lineId=randomUUID();await client.query(`INSERT INTO symphony.project_budget_lines(id,tenant_id,project_id,budget_id,category_code,description,amount)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6,$7::numeric)`,[lineId,input.tenantId,input.projectId,id,line.categoryCode,line.description,line.amount]);lines.push({id:lineId,...line});}
      await appendEvent(client,input.tenantId,id,'ProjectBudget.VersionCreated',{projectId:input.projectId,budgetPeriod:input.budgetPeriod,version,currency:input.currency,totalAmount:total,lines});
      await client.query('COMMIT');return{id,projectId:input.projectId,budgetPeriod:input.budgetPeriod,version,currency:input.currency,totalAmount:total,lines};
    }catch(error){await client.query('ROLLBACK');if(uniqueViolation(error))throw new ProjectFinanceConflict();throw error;}finally{client.release();}
  }
  async recordObligation(input:{tenantId:string;actorUserId:string;projectId:string;fundingArrangementId?:string|undefined;obligationReference:string;obligationType:string;amount:string;currency:string;dueOn?:string|undefined}):Promise<Record<string,unknown>>{
    const client=await this.pool.connect();const id=randomUUID();
    try{await client.query('BEGIN');await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      const project=await client.query('SELECT id FROM symphony.projects WHERE tenant_id=$1::uuid AND id=$2::uuid',[input.tenantId,input.projectId]);if(!project.rowCount)throw new ProjectFinanceNotFound();
      if(input.fundingArrangementId){const funding=await client.query('SELECT id FROM symphony.project_funding_arrangements WHERE tenant_id=$1::uuid AND project_id=$2::uuid AND id=$3::uuid',[input.tenantId,input.projectId,input.fundingArrangementId]);if(!funding.rowCount)throw new ProjectFinanceNotFound();}
      await client.query(`INSERT INTO symphony.project_financial_obligations(id,tenant_id,project_id,funding_arrangement_id,obligation_reference,obligation_type,amount,currency,due_on,recorded_by_user_id)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6,$7::numeric,$8,$9::date,$10::uuid)`,[id,input.tenantId,input.projectId,input.fundingArrangementId??null,input.obligationReference,input.obligationType,input.amount,input.currency,input.dueOn??null,input.actorUserId]);
      await appendEvent(client,input.tenantId,id,'ProjectFinancialObligation.Recorded',{projectId:input.projectId,fundingArrangementId:input.fundingArrangementId??null,obligationReference:input.obligationReference,obligationType:input.obligationType,amount:input.amount,currency:input.currency,dueOn:input.dueOn??null});
      await client.query('COMMIT');return{id,projectId:input.projectId,fundingArrangementId:input.fundingArrangementId??null,obligationReference:input.obligationReference,obligationType:input.obligationType,amount:input.amount,currency:input.currency,dueOn:input.dueOn??null};
    }catch(error){await client.query('ROLLBACK');if(uniqueViolation(error))throw new ProjectFinanceConflict();throw error;}finally{client.release();}
  }
  async recordActual(input:{tenantId:string;actorUserId:string;projectId:string;budgetLineId?:string|undefined;cashbookAccountId:string;actualReference:string;amount:string;currency:string;occurredAt:string}):Promise<Record<string,unknown>>{
    const client=await this.pool.connect();const id=randomUUID();const entryId=randomUUID();
    try{await client.query('BEGIN');await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      const project=await client.query('SELECT id FROM symphony.projects WHERE tenant_id=$1::uuid AND id=$2::uuid',[input.tenantId,input.projectId]);if(!project.rowCount)throw new ProjectFinanceNotFound();
      const account=await client.query<{currency:string}>('SELECT currency FROM symphony.cashbook_accounts WHERE tenant_id=$1::uuid AND id=$2::uuid',[input.tenantId,input.cashbookAccountId]);if(!account.rowCount)throw new ProjectFinanceNotFound();if(account.rows[0]!.currency.trim()!==input.currency)throw new ProjectFinanceConflict();
      if(input.budgetLineId){const line=await client.query<{currency:string}>('SELECT b.currency FROM symphony.project_budget_lines l JOIN symphony.project_budgets b ON b.id=l.budget_id AND b.tenant_id=l.tenant_id WHERE l.tenant_id=$1::uuid AND l.project_id=$2::uuid AND l.id=$3::uuid',[input.tenantId,input.projectId,input.budgetLineId]);if(!line.rowCount)throw new ProjectFinanceNotFound();if(line.rows[0]!.currency.trim()!==input.currency)throw new ProjectFinanceConflict();}
      await client.query(`INSERT INTO symphony.cashbook_entries(id,tenant_id,account_id,project_id,entry_type,direction,amount,currency,source_reference,occurred_at,recorded_by_user_id)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,'expense','debit',$5::numeric,$6,$7,$8::timestamptz,$9::uuid)`,[entryId,input.tenantId,input.cashbookAccountId,input.projectId,input.amount,input.currency,input.actualReference,input.occurredAt,input.actorUserId]);
      await client.query(`INSERT INTO symphony.project_financial_actuals(id,tenant_id,project_id,budget_line_id,cashbook_entry_id,actual_reference,amount,currency,recorded_by_user_id)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::uuid,$6,$7::numeric,$8,$9::uuid)`,[id,input.tenantId,input.projectId,input.budgetLineId??null,entryId,input.actualReference,input.amount,input.currency,input.actorUserId]);
      await appendEvent(client,input.tenantId,entryId,'ProjectCostActual.Recorded',{projectId:input.projectId,budgetLineId:input.budgetLineId??null,cashbookAccountId:input.cashbookAccountId,actualReference:input.actualReference,amount:input.amount,currency:input.currency,occurredAt:input.occurredAt});
      await client.query('COMMIT');return{id,projectId:input.projectId,budgetLineId:input.budgetLineId??null,cashbookEntryId:entryId,actualReference:input.actualReference,amount:input.amount,currency:input.currency};
    }catch(error){await client.query('ROLLBACK');if(uniqueViolation(error))throw new ProjectFinanceConflict();throw error;}finally{client.release();}
  }
}
