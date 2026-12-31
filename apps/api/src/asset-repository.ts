import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';

export class AssetConflict extends Error { constructor() { super('CONFLICT'); this.name = 'AssetConflict'; } }
export class AssetNotFound extends Error { constructor() { super('NOT_FOUND'); this.name = 'AssetNotFound'; } }
function uniqueViolation(error: unknown): boolean { return typeof error === 'object' && error !== null && 'code' in error && (error as {code?:string}).code === '23505'; }

export class PostgresAssetRepository {
  constructor(private readonly pool: Pool) {}

  async register(input: {tenantId:string;actorUserId:string;assetReference:string;assetClass:string;legalOwnerReference:string;custodianReference:string;projectReference:string;locationReference:string}): Promise<Record<string,unknown>> {
    const client=await this.pool.connect(); const id=randomUUID();
    try {
      await client.query('BEGIN'); await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      await client.query(`INSERT INTO symphony.assets(id,tenant_id,asset_reference,asset_class,legal_owner_reference,custodian_reference,project_reference,location_reference,registered_by_user_id)
        VALUES($1::uuid,$2::uuid,$3,$4,$5,$6,$7,$8,$9::uuid)`,[id,input.tenantId,input.assetReference,input.assetClass,input.legalOwnerReference,input.custodianReference,input.projectReference,input.locationReference,input.actorUserId]);
      const eventId=randomUUID();
      await client.query(`INSERT INTO symphony.domain_events(id,tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
        VALUES($1::uuid,$2::uuid,$3::uuid,'asset','Asset.Registered',$4::jsonb,transaction_timestamp(),1)`,[eventId,input.tenantId,id,JSON.stringify({assetReference:input.assetReference,assetClass:input.assetClass,legalOwnerReference:input.legalOwnerReference,custodianReference:input.custodianReference,projectReference:input.projectReference,locationReference:input.locationReference})]);
      await client.query('SELECT symphony.enqueue_command_outbox_message($1::uuid,$2::uuid)',[randomUUID(),eventId]);
      await client.query('COMMIT');
      return {id,assetReference:input.assetReference,assetClass:input.assetClass,legalOwnerReference:input.legalOwnerReference,custodianReference:input.custodianReference,projectReference:input.projectReference,locationReference:input.locationReference};
    } catch(error) { await client.query('ROLLBACK'); if(uniqueViolation(error)) throw new AssetConflict(); throw error; }
    finally { client.release(); }
  }

  async commission(input:{tenantId:string;actorUserId:string;assetId:string;evidenceReference:string}):Promise<Record<string,unknown>> {
    const client=await this.pool.connect(); const id=randomUUID();
    try {
      await client.query('BEGIN'); await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      const exists=await client.query('SELECT id FROM symphony.assets WHERE tenant_id=$1::uuid AND id=$2::uuid',[input.tenantId,input.assetId]);
      if(!exists.rowCount) throw new AssetNotFound();
      await client.query(`INSERT INTO symphony.asset_lifecycle_events(id,tenant_id,asset_id,event_type,evidence_reference,recorded_by_user_id)
        VALUES($1::uuid,$2::uuid,$3::uuid,'commissioned',$4,$5::uuid)`,[id,input.tenantId,input.assetId,input.evidenceReference,input.actorUserId]);
      const eventId=randomUUID();
      await client.query(`INSERT INTO symphony.domain_events(id,tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
        VALUES($1::uuid,$2::uuid,$3::uuid,'asset','Asset.Commissioned',$4::jsonb,transaction_timestamp(),2)`,[eventId,input.tenantId,input.assetId,JSON.stringify({lifecycleEventId:id,evidenceReference:input.evidenceReference})]);
      await client.query('SELECT symphony.enqueue_command_outbox_message($1::uuid,$2::uuid)',[randomUUID(),eventId]);
      await client.query('COMMIT');
      return {id,assetId:input.assetId,eventType:'commissioned',evidenceReference:input.evidenceReference};
    } catch(error) { await client.query('ROLLBACK'); if(uniqueViolation(error)) throw new AssetConflict(); throw error; }
    finally { client.release(); }
  }
}
