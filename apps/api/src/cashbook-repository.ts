import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';

export class CashbookNotFound extends Error { constructor(){super('NOT_FOUND');this.name='CashbookNotFound';} }
export class CashbookConflict extends Error { constructor(){super('CONFLICT');this.name='CashbookConflict';} }
export interface CashbookEntryInput { tenantId:string;actorUserId:string;accountId:string;entryType:'opening'|'income'|'expense'|'adjustment';direction:'credit'|'debit';amount:string;currency:string;sourceReference:string;occurredAt:string }
function uniqueViolation(error:unknown):boolean{return typeof error==='object'&&error!==null&&'code' in error&&(error as {code?:string}).code==='23505';}
function minorUnits(value:string):bigint{const match=/^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(value);if(!match)throw new CashbookConflict();const cents=BigInt(match[2]!)*100n+BigInt((match[3]??'').padEnd(2,'0'));return match[1]==='-'?-cents:cents;}
function formatMinorUnits(value:bigint):string{const negative=value<0n;const absolute=negative?-value:value;return`${negative?'-':''}${absolute/100n}.${String(absolute%100n).padStart(2,'0')}`;}
async function appendEvent(client:PoolClient,tenantId:string,aggregateId:string,eventType:string,payload:Record<string,unknown>){
  const id=randomUUID();
  await client.query(`INSERT INTO symphony.domain_events(id,tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
    VALUES($1::uuid,$2::uuid,$3::uuid,'cashbook',$4,$5::jsonb,transaction_timestamp(),1)`,[id,tenantId,aggregateId,eventType,JSON.stringify(payload)]);
  await client.query('SELECT symphony.enqueue_command_outbox_message($1::uuid,$2::uuid)',[randomUUID(),id]);
}
export class PostgresCashbookRepository {
  constructor(private readonly pool:Pool){}
  async createAccount(input:{tenantId:string;actorUserId:string;accountReference:string;currency:string}):Promise<Record<string,unknown>>{
    const client=await this.pool.connect();const id=randomUUID();
    try{await client.query('BEGIN');await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      await client.query('INSERT INTO symphony.cashbook_accounts(id,tenant_id,account_reference,currency,created_by_user_id) VALUES($1::uuid,$2::uuid,$3,$4,$5::uuid)',[id,input.tenantId,input.accountReference,input.currency,input.actorUserId]);
      await appendEvent(client,input.tenantId,id,'CashbookAccount.Recorded',{accountReference:input.accountReference,currency:input.currency});await client.query('COMMIT');
      return{id,accountReference:input.accountReference,currency:input.currency};
    }catch(error){await client.query('ROLLBACK');if(uniqueViolation(error))throw new CashbookConflict();throw error;}finally{client.release();}
  }
  async recordEntry(input:CashbookEntryInput):Promise<Record<string,unknown>>{
    const client=await this.pool.connect();const id=randomUUID();
    try{await client.query('BEGIN');await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      const account=await client.query<{currency:string}>('SELECT currency FROM symphony.cashbook_accounts WHERE tenant_id=$1::uuid AND id=$2::uuid',[input.tenantId,input.accountId]);
      if(!account.rowCount)throw new CashbookNotFound();if(account.rows[0]!.currency.trim()!==input.currency)throw new CashbookConflict();
      await client.query(`INSERT INTO symphony.cashbook_entries(id,tenant_id,account_id,entry_type,direction,amount,currency,source_reference,occurred_at,recorded_by_user_id)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6::numeric,$7,$8,$9::timestamptz,$10::uuid)`,[id,input.tenantId,input.accountId,input.entryType,input.direction,input.amount,input.currency,input.sourceReference,input.occurredAt,input.actorUserId]);
      await appendEvent(client,input.tenantId,id,`CashbookEntry.${input.entryType==='opening'?'Opened':input.entryType==='income'?'IncomeRecorded':input.entryType==='expense'?'ExpenseRecorded':'AdjustmentRecorded'}`,{accountId:input.accountId,direction:input.direction,amount:input.amount,currency:input.currency,sourceReference:input.sourceReference,occurredAt:input.occurredAt});
      await client.query('COMMIT');return{id,accountId:input.accountId,entryType:input.entryType,direction:input.direction,amount:input.amount,currency:input.currency,sourceReference:input.sourceReference};
    }catch(error){await client.query('ROLLBACK');if(uniqueViolation(error))throw new CashbookConflict();throw error;}finally{client.release();}
  }
  async transfer(input:{tenantId:string;actorUserId:string;fromAccountId:string;toAccountId:string;amount:string;currency:string;sourceReference:string;occurredAt:string}):Promise<Record<string,unknown>>{
    const client=await this.pool.connect();const groupId=randomUUID();
    try{await client.query('BEGIN');await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      if(input.fromAccountId===input.toAccountId)throw new CashbookConflict();
      const accounts=await client.query<{id:string;currency:string}>('SELECT id,currency FROM symphony.cashbook_accounts WHERE tenant_id=$1::uuid AND id=ANY($2::uuid[])',[input.tenantId,[input.fromAccountId,input.toAccountId]]);
      if(accounts.rowCount!==2)throw new CashbookNotFound();if(accounts.rows.some((row)=>row.currency.trim()!==input.currency))throw new CashbookConflict();
      const entries=[];
      for(const side of [{accountId:input.fromAccountId,direction:'debit' as const},{accountId:input.toAccountId,direction:'credit' as const}]){
        const id=randomUUID();await client.query(`INSERT INTO symphony.cashbook_entries(id,tenant_id,account_id,entry_type,direction,amount,currency,source_reference,transfer_group_id,occurred_at,recorded_by_user_id)
          VALUES($1::uuid,$2::uuid,$3::uuid,'transfer',$4,$5::numeric,$6,$7,$8::uuid,$9::timestamptz,$10::uuid)`,[id,input.tenantId,side.accountId,side.direction,input.amount,input.currency,input.sourceReference,groupId,input.occurredAt,input.actorUserId]);
        await appendEvent(client,input.tenantId,id,'CashbookEntry.TransferRecorded',{transferGroupId:groupId,accountId:side.accountId,direction:side.direction,amount:input.amount,currency:input.currency});entries.push({id,accountId:side.accountId,direction:side.direction});
      }
      await client.query('COMMIT');return{transferGroupId:groupId,entries};
    }catch(error){await client.query('ROLLBACK');if(uniqueViolation(error))throw new CashbookConflict();throw error;}finally{client.release();}
  }
  async reverse(input:{tenantId:string;actorUserId:string;entryId:string;sourceReference:string;occurredAt:string}):Promise<Record<string,unknown>>{
    const client=await this.pool.connect();const id=randomUUID();
    try{await client.query('BEGIN');await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      const original=await client.query<{account_id:string;entry_type:string;direction:'credit'|'debit';amount:string;currency:string}>('SELECT account_id,entry_type,direction,amount::text,currency FROM symphony.cashbook_entries WHERE tenant_id=$1::uuid AND id=$2::uuid',[input.tenantId,input.entryId]);
      if(!original.rowCount)throw new CashbookNotFound();if(original.rows[0]!.entry_type==='reversal'||original.rows[0]!.entry_type==='transfer')throw new CashbookConflict();
      const item=original.rows[0]!;const direction=item.direction==='credit'?'debit':'credit';
      await client.query(`INSERT INTO symphony.cashbook_entries(id,tenant_id,account_id,entry_type,direction,amount,currency,source_reference,reverses_entry_id,occurred_at,recorded_by_user_id)
        VALUES($1::uuid,$2::uuid,$3::uuid,'reversal',$4,$5::numeric,$6,$7,$8::uuid,$9::timestamptz,$10::uuid)`,[id,input.tenantId,item.account_id,direction,item.amount,item.currency,input.sourceReference,input.entryId,input.occurredAt,input.actorUserId]);
      await appendEvent(client,input.tenantId,id,'CashbookEntry.Reversed',{accountId:item.account_id,reversesEntryId:input.entryId,direction,amount:item.amount,currency:item.currency,sourceReference:input.sourceReference});
      await client.query('COMMIT');return{id,accountId:item.account_id,entryType:'reversal',reversesEntryId:input.entryId,direction,amount:item.amount,currency:item.currency};
    }catch(error){await client.query('ROLLBACK');if(uniqueViolation(error))throw new CashbookConflict();throw error;}finally{client.release();}
  }
  async reconcile(input:{tenantId:string;actorUserId:string;accountId:string;statementClosingBalance:string}):Promise<Record<string,unknown>>{
    const client=await this.pool.connect();const id=randomUUID();
    try{await client.query('BEGIN');await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      const account=await client.query<{id:string}>('SELECT id FROM symphony.cashbook_accounts WHERE tenant_id=$1::uuid AND id=$2::uuid',[input.tenantId,input.accountId]);if(!account.rowCount)throw new CashbookNotFound();
      const total=await client.query<{balance:string}>(`SELECT COALESCE(sum(CASE WHEN direction='credit' THEN amount ELSE -amount END),0)::numeric(18,2)::text AS balance
        FROM symphony.cashbook_entries WHERE tenant_id=$1::uuid AND account_id=$2::uuid`,[input.tenantId,input.accountId]);
      const calculated=total.rows[0]!.balance;const difference=formatMinorUnits(minorUnits(input.statementClosingBalance)-minorUnits(calculated));const matched=minorUnits(difference)===0n;
      await client.query(`INSERT INTO symphony.cashbook_reconciliations(id,tenant_id,account_id,statement_closing_balance,calculated_closing_balance,difference,matched,reconciled_by_user_id)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4::numeric,$5::numeric,$6::numeric,$7,$8::uuid)`,[id,input.tenantId,input.accountId,input.statementClosingBalance,calculated,difference,matched,input.actorUserId]);
      await appendEvent(client,input.tenantId,id,'CashbookReconciliation.Recorded',{accountId:input.accountId,statementClosingBalance:input.statementClosingBalance,calculatedClosingBalance:calculated,difference,matched});
      await client.query('COMMIT');return{id,accountId:input.accountId,statementClosingBalance:input.statementClosingBalance,calculatedClosingBalance:calculated,difference,matched};
    }catch(error){await client.query('ROLLBACK');throw error;}finally{client.release();}
  }
}
