import type pg from 'pg';
import { createHash, randomUUID } from 'node:crypto';
import type { EvidenceObjectStore } from './evidence-object-store.js';

export interface RecordEvidenceDerivationInput {
  readonly tenantId: string;
  readonly actorUserId: string;
  readonly outputEvidenceItemId: string;
  readonly outputVersionId: string;
  readonly sourceVersionIds: readonly string[];
  readonly activity: string;
  readonly tool: string;
  readonly toolVersion: string;
  readonly occurredAt: string;
}

export interface CorrectEvidenceVersionInput {
  readonly tenantId: string;
  readonly actorUserId: string;
  readonly evidenceItemId: string;
  readonly priorVersionId: string;
  readonly newVersionId: string;
  readonly reason: string;
  readonly payload: unknown;
}

export interface OpenEvidenceDiscrepancyInput {
  readonly tenantId: string;
  readonly actorUserId: string;
  readonly evidenceItemId: string;
  readonly memberVersionId: string;
  readonly verifierVersionId: string;
  readonly verifierKind: 'cooperative_internal' | 'institution_independent' | 'vvb_external';
  readonly verifierMandateId?: string;
  readonly scope: string;
  readonly summary: string;
}

export interface RecordEvidenceAttestationInput {
  readonly tenantId: string;
  readonly evidenceItemId: string;
  readonly evidenceVersionId: string;
  readonly actorUserId: string;
  readonly signerCapacityGrantId: string;
  readonly statementKind: string;
  readonly statement: string;
  readonly authorityRef: string;
  readonly authorityProof: Record<string, unknown>;
}

export class EvidenceProvenanceError extends Error {
  constructor(readonly code: 'NOT_FOUND' | 'CONFLICT' | 'INVALID' | 'AUTHORITY') {
    super(code);
    this.name = 'EvidenceProvenanceError';
  }
}

/** Persists tenant-scoped evidence derivations and immutable output versions. */
export class PostgresEvidenceProvenanceRepository {
  constructor(private readonly pool: pg.Pool) {}

  async openAcquisitionSession(input: { tenantId: string; evidenceItemId: string; actorUserId: string; idempotencyKey: string;
    evidenceType: string; claimRef: string; sourceChannel: 'offline_capture'|'online_upload'|'assisted_capture'; captureMethod: 'chunked_upload';
    purpose: string; contentLength: number; sha256: string }): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [input.tenantId]);
      const existing = await client.query<{id:string;staging_reference:string;evidence_type:string;claim_ref:string;source_channel:string;capture_method:string;purpose:string;content_length:string;expected_sha256:string}>(
        `SELECT id,staging_reference,evidence_type,claim_ref,source_channel,capture_method,purpose,content_length::text,expected_sha256
           FROM symphony.evidence_acquisition_sessions WHERE tenant_id=$1::uuid AND evidence_item_id=$2::uuid
             AND actor_user_id=$3::uuid AND idempotency_key=$4`,
        [input.tenantId,input.evidenceItemId,input.actorUserId,input.idempotencyKey]);
      let row = existing.rows[0];
      if (row) {
        if (row.evidence_type!==input.evidenceType || row.claim_ref!==input.claimRef || row.source_channel!==input.sourceChannel
          || row.capture_method!==input.captureMethod || row.purpose!==input.purpose || Number(row.content_length)!==input.contentLength
          || row.expected_sha256!==input.sha256) throw new EvidenceProvenanceError('CONFLICT');
      } else {
        const inserted=await client.query<{id:string;staging_reference:string;evidence_type:string;claim_ref:string;source_channel:string;capture_method:string;purpose:string;content_length:string;expected_sha256:string}>(
          `INSERT INTO symphony.evidence_acquisition_sessions
           (tenant_id,evidence_item_id,actor_user_id,idempotency_key,evidence_type,claim_ref,source_channel,capture_method,purpose,content_length,expected_sha256,staging_reference)
           VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6,$7,$8,$9,$10,$11,$12)
           RETURNING id,staging_reference,evidence_type,claim_ref,source_channel,capture_method,purpose,content_length::text,expected_sha256`,
          [input.tenantId,input.evidenceItemId,input.actorUserId,input.idempotencyKey,input.evidenceType,input.claimRef,input.sourceChannel,input.captureMethod,input.purpose,input.contentLength,input.sha256,`staging/${input.tenantId}/${randomUUID()}`]);
        row=inserted.rows[0];
      }
      await client.query('COMMIT');
      return { uploadSession:{ id:row!.id, stagingReference:row!.staging_reference, evidenceItemId:input.evidenceItemId, tenantId:input.tenantId, expectedSha256:input.sha256 } };
    } catch(error) {
      await client.query('ROLLBACK').catch(()=>undefined);
      if(error instanceof EvidenceProvenanceError) throw error;
      const code=(error as {code?:string}).code;
      if(code==='42501') throw new EvidenceProvenanceError('AUTHORITY');
      if(['23503','23514','22P02'].includes(code??'')) throw new EvidenceProvenanceError('INVALID');
      if(code==='23505') throw new EvidenceProvenanceError('CONFLICT');
      throw error;
    } finally { client.release(); }
  }

  async appendAcquisitionChunk(input:{tenantId:string;sessionId:string;actorUserId:string;chunkNumber:number;bytes:Uint8Array}):Promise<Record<string,unknown>> {
    const client=await this.pool.connect();
    const chunkHash=createHash('sha256').update(input.bytes).digest('hex');
    try {
      await client.query('BEGIN'); await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))',[input.sessionId]);
      const session=await client.query(`SELECT id FROM symphony.evidence_acquisition_sessions WHERE id=$1::uuid AND tenant_id=$2::uuid AND actor_user_id=$3::uuid`,[input.sessionId,input.tenantId,input.actorUserId]);
      if(!session.rowCount) throw new EvidenceProvenanceError('NOT_FOUND');
      const final=await client.query('SELECT 1 FROM symphony.evidence_acquisition_finalizations WHERE tenant_id=$1::uuid AND session_id=$2::uuid',[input.tenantId,input.sessionId]);
      if(final.rowCount) throw new EvidenceProvenanceError('CONFLICT');
      const existing=await client.query<{chunk_sha256:string}>(`SELECT chunk_sha256 FROM symphony.evidence_acquisition_chunks WHERE tenant_id=$1::uuid AND session_id=$2::uuid AND chunk_number=$3`,[input.tenantId,input.sessionId,input.chunkNumber]);
      if(existing.rowCount && existing.rows[0]!.chunk_sha256!==chunkHash) throw new EvidenceProvenanceError('CONFLICT');
      if(!existing.rowCount) await client.query(`INSERT INTO symphony.evidence_acquisition_chunks(tenant_id,session_id,chunk_number,chunk_sha256,chunk_bytes)
        VALUES($1::uuid,$2::uuid,$3,$4,$5)`,[input.tenantId,input.sessionId,input.chunkNumber,chunkHash,Buffer.from(input.bytes)]);
      await client.query('COMMIT'); return {sessionId:input.sessionId,chunkNumber:input.chunkNumber,chunkSha256:chunkHash,replayed:!!existing.rowCount};
    } catch(error) { await client.query('ROLLBACK').catch(()=>undefined); if(error instanceof EvidenceProvenanceError) throw error;
      const code=(error as {code?:string}).code; if(code==='42501') throw new EvidenceProvenanceError('AUTHORITY'); if(['23503','23514','22P02'].includes(code??'')) throw new EvidenceProvenanceError('INVALID'); throw error;
    } finally { client.release(); }
  }

  async finalizeAcquisition(input:{tenantId:string;sessionId:string;actorUserId:string;objectStore:EvidenceObjectStore}):Promise<Record<string,unknown>> {
    const client=await this.pool.connect(); let session:{id:string;evidence_item_id:string;expected_sha256:string;content_length:string;evidence_type:string;claim_ref:string;source_channel:string;purpose:string};
    let bytes:Buffer; let key:string;
    try {
      await client.query('BEGIN'); await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))',[input.sessionId]);
      const prior=await client.query<{evidence_version_id:string}>(`SELECT evidence_version_id FROM symphony.evidence_acquisition_finalizations WHERE tenant_id=$1::uuid AND session_id=$2::uuid`,[input.tenantId,input.sessionId]);
      if(prior.rowCount) { await client.query('COMMIT'); return {sessionId:input.sessionId,evidenceVersionId:prior.rows[0]!.evidence_version_id,replayed:true}; }
      const selected=await client.query<typeof session>(`SELECT id,evidence_item_id,expected_sha256,content_length::text,evidence_type,claim_ref,source_channel,purpose
        FROM symphony.evidence_acquisition_sessions WHERE id=$1::uuid AND tenant_id=$2::uuid AND actor_user_id=$3::uuid`,[input.sessionId,input.tenantId,input.actorUserId]);
      if(!selected.rowCount) throw new EvidenceProvenanceError('NOT_FOUND'); session=selected.rows[0]!;
      const chunks=await client.query<{chunk_number:number;chunk_bytes:Buffer}>(`SELECT chunk_number,chunk_bytes FROM symphony.evidence_acquisition_chunks
        WHERE tenant_id=$1::uuid AND session_id=$2::uuid ORDER BY chunk_number`,[input.tenantId,input.sessionId]);
      if(!chunks.rowCount || chunks.rows.some((chunk,index)=>chunk.chunk_number!==index)) throw new EvidenceProvenanceError('INVALID');
      bytes=Buffer.concat(chunks.rows.map((chunk)=>Buffer.from(chunk.chunk_bytes)));
      if(bytes.byteLength!==Number(session.content_length)) throw new EvidenceProvenanceError('INVALID');
      if(createHash('sha256').update(bytes).digest('hex')!==session.expected_sha256) {
        await client.query(`INSERT INTO symphony.evidence_acquisition_events(tenant_id,session_id,actor_user_id,event_kind,reason)
          VALUES($1::uuid,$2::uuid,$3::uuid,'quarantined','declared_digest_mismatch')`,[input.tenantId,input.sessionId,input.actorUserId]);
        await client.query('COMMIT'); throw new EvidenceProvenanceError('INVALID');
      }
      await client.query('COMMIT');
    } catch(error) { await client.query('ROLLBACK').catch(()=>undefined); if(error instanceof EvidenceProvenanceError) throw error; throw error; }
    finally { client.release(); }
    key=`evidence/${input.tenantId}/${session!.evidence_item_id}/${input.sessionId}`;
    await input.objectStore.putObject(key,bytes!);
    const write=await this.pool.connect();
    try {
      await write.query('BEGIN'); await write.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      const prior=await write.query<{evidence_version_id:string}>(`SELECT evidence_version_id FROM symphony.evidence_acquisition_finalizations WHERE tenant_id=$1::uuid AND session_id=$2::uuid`,[input.tenantId,input.sessionId]);
      if(prior.rowCount) { await write.query('COMMIT'); return {sessionId:input.sessionId,evidenceVersionId:prior.rows[0]!.evidence_version_id,replayed:true}; }
      await write.query('SELECT pg_advisory_xact_lock(hashtext($1))',[session!.evidence_item_id]);
      const versionNumber=await write.query<{next_number:number}>(`SELECT COALESCE(MAX(version_number),0)+1 AS next_number FROM symphony.evidence_versions WHERE evidence_item_id=$1::uuid`,[session!.evidence_item_id]);
      const versionId=randomUUID();
      await write.query(`INSERT INTO symphony.evidence_versions(id,evidence_item_id,version_number,supplier_user_id,collector_user_id,origin,stage,payload)
        VALUES($1::uuid,$2::uuid,$3,$4::uuid,$4::uuid,'resumable_upload','submitted',$5::jsonb)`,[versionId,session!.evidence_item_id,versionNumber.rows[0]!.next_number,input.actorUserId,
          JSON.stringify({evidenceType:session!.evidence_type,claimRef:session!.claim_ref,sourceChannel:session!.source_channel,purpose:session!.purpose,sha256:session!.expected_sha256,byteLength:bytes!.byteLength})]);
      const registry=await write.query<{id:string}>(`INSERT INTO symphony.evidence_object_registry(tenant_id,evidence_version_id,storage_provider,object_key,content_sha256,byte_length,registered_by)
        VALUES($1::uuid,$2::uuid,'seaweedfs',$3,$4,$5,$6::uuid) RETURNING id`,[input.tenantId,versionId,key,session!.expected_sha256,bytes!.byteLength,input.actorUserId]);
      const check=await write.query<{id:string}>(`INSERT INTO symphony.evidence_integrity_checks(tenant_id,evidence_version_id,object_registry_id,checked_by,result,expected_sha256,observed_sha256,expected_byte_length,observed_byte_length)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,'passed',$5,$5,$6,$6) RETURNING id`,[input.tenantId,versionId,registry.rows[0]!.id,input.actorUserId,session!.expected_sha256,bytes!.byteLength]);
      await write.query(`INSERT INTO symphony.evidence_custody_events(tenant_id,evidence_version_id,integrity_check_id,event_kind,result,actor_user_id)
        VALUES($1::uuid,$2::uuid,$3::uuid,'integrity_checked','passed',$4::uuid)`,[input.tenantId,versionId,check.rows[0]!.id,input.actorUserId]);
      await write.query(`INSERT INTO symphony.evidence_acquisition_finalizations(tenant_id,session_id,evidence_version_id,object_registry_id)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid)`,[input.tenantId,input.sessionId,versionId,registry.rows[0]!.id]);
      await write.query('COMMIT'); return {sessionId:input.sessionId,evidenceItemId:session!.evidence_item_id,evidenceVersionId:versionId,objectKey:key,sha256:session!.expected_sha256,byteLength:bytes!.byteLength,replayed:false};
    } catch(error) { await write.query('ROLLBACK').catch(()=>undefined); if(error instanceof EvidenceProvenanceError) throw error; const code=(error as {code?:string}).code;
      if(code==='42501') throw new EvidenceProvenanceError('AUTHORITY'); if(['23503','23514','22P02'].includes(code??'')) throw new EvidenceProvenanceError('INVALID'); throw error;
    } finally { write.release(); }
  }

  async evaluateEvidenceAuthority(input: { tenantId:string; evidenceItemId:string; evidenceVersionId:string; actorUserId:string;
    action:string; purpose:string; mandateId:string }): Promise<Record<string,unknown>> {
    const client=await this.pool.connect();
    try {
      await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ');
      await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      const result=await client.query<{seat_kind:string}>(`SELECT mandate.seat_kind FROM symphony.evidence_verifier_mandates mandate
        JOIN symphony.evidence_versions version ON version.id=$3::uuid AND version.evidence_item_id=$2::uuid
        JOIN symphony.evidence_items item ON item.id=version.evidence_item_id
        JOIN symphony.organizations organization ON organization.id=item.organization_id AND organization.tenant_id=$1::uuid
        WHERE mandate.id=$6::uuid AND mandate.tenant_id=$1::uuid AND mandate.verifier_user_id=$4::uuid
          AND mandate.independence_declared AND NOT mandate.conflict_declared
          AND mandate.granted_at<=clock_timestamp() AND (mandate.expires_at IS NULL OR mandate.expires_at>clock_timestamp())
          AND mandate.scope @> jsonb_build_object('evidenceItemId',$2::text,'evidenceVersionId',$3::text,'action',$5::text,'purpose',$7::text)
          AND NOT EXISTS(SELECT 1 FROM symphony.evidence_verifier_mandate_events event WHERE event.mandate_id=mandate.id AND event.event_kind='revoked')`,
        [input.tenantId,input.evidenceItemId,input.evidenceVersionId,input.actorUserId,input.action,input.mandateId,input.purpose]);
      const authorized=!!result.rowCount;
      await client.query(`INSERT INTO symphony.evidence_authority_evaluation_events
        (tenant_id,actor_user_id,evidence_item_id,evidence_version_id,mandate_id,action,purpose,authorized,decision_reason,assurance_role)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::uuid,$6,$7,$8,$9,$10)`,
        [input.tenantId,input.actorUserId,input.evidenceItemId,input.evidenceVersionId,input.mandateId,input.action,input.purpose,authorized,
          authorized?'matched_active_mandate':'no_matching_active_mandate',result.rows[0]?.seat_kind??null]);
      await client.query('COMMIT');
      return {authorized,assuranceRole:result.rows[0]?.seat_kind??null,evaluatedScope:{tenantId:input.tenantId,evidenceItemId:input.evidenceItemId,evidenceVersionId:input.evidenceVersionId,action:input.action,purpose:input.purpose,mandateId:input.mandateId}};
    } catch(error) { await client.query('ROLLBACK').catch(()=>undefined); throw error; }
    finally { client.release(); }
  }

  async recordAttestation(input: RecordEvidenceAttestationInput): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      const inserted = await client.query<{ id: string; attested_at: Date }>(
        `INSERT INTO symphony.evidence_attestations
          (tenant_id,evidence_item_id,evidence_version_id,attested_by_user_id,signer_capacity_grant_id,
           statement_kind,statement,authority_ref,authority_proof)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::uuid,$6,$7,$8,$9::jsonb)
         RETURNING id,attested_at`,
        [input.tenantId,input.evidenceItemId,input.evidenceVersionId,input.actorUserId,input.signerCapacityGrantId,
          input.statementKind,input.statement,input.authorityRef,JSON.stringify(input.authorityProof)],
      );
      await client.query('COMMIT');
      return { attestationId: inserted.rows[0]!.id, evidenceItemId: input.evidenceItemId,
        evidenceVersionId: input.evidenceVersionId, signerUserId: input.actorUserId,
        signerCapacityGrantId: input.signerCapacityGrantId, statementKind: input.statementKind,
        statement: input.statement, authorityRef: input.authorityRef, authorityProof: input.authorityProof,
        attestedAt: inserted.rows[0]!.attested_at.toISOString() };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      const code = (error as { code?: string }).code;
      if (code === '42501') throw new EvidenceProvenanceError('AUTHORITY');
      if (code === '23503' || code === '23514' || code === '22P02') throw new EvidenceProvenanceError('INVALID');
      throw error;
    } finally { client.release(); }
  }

  async evaluateEvidenceRetention(input: { tenantId: string; controlId: string; actorUserId: string; objectStore: EvidenceObjectStore }): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    let control: { id: string; evidence_item_id: string; policy_ref: string; policy_version: string; retention_until: Date; disposition: string; legal_hold: boolean; authority_ref: string };
    let evaluationId: string;
    let outcome: 'not_due' | 'legal_hold' | 'expired_retained' | 'disposition_pending';
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      const selected = await client.query<typeof control>(`SELECT control.id,control.evidence_item_id,control.policy_ref,control.policy_version,
          control.retention_until,control.disposition,control.legal_hold,control.authority_ref
        FROM symphony.evidence_retention_controls control
        JOIN symphony.evidence_items item ON item.id=control.evidence_item_id
        JOIN symphony.organizations organization ON organization.id=item.organization_id
        WHERE control.id=$1::uuid AND control.tenant_id=$2::uuid AND organization.tenant_id=$2::uuid`, [input.controlId,input.tenantId]);
      if (!selected.rowCount) throw new EvidenceProvenanceError('NOT_FOUND');
      control = selected.rows[0]!;
      const authority = await client.query(`SELECT 1 FROM symphony.capacity_grants capacity
        JOIN symphony.evidence_items item ON item.id=$2::uuid
        JOIN symphony.organizations organization ON organization.id=item.organization_id
        WHERE capacity.user_id=$1::uuid AND capacity.organization_id=organization.id
          AND capacity.capacity_type='evidence_retention_officer' AND capacity.source_ref=$3
          AND capacity.revoked_at IS NULL AND capacity.active_from<=clock_timestamp()
          AND (capacity.expires_at IS NULL OR capacity.expires_at>clock_timestamp())`,
      [input.actorUserId,control.evidence_item_id,control.authority_ref]);
      if (!authority.rowCount) throw new EvidenceProvenanceError('AUTHORITY');
      const now = new Date();
      outcome = control.legal_hold ? 'legal_hold'
        : control.retention_until > now ? 'not_due'
          : control.disposition === 'delete_object' ? 'disposition_pending' : 'expired_retained';
      const inserted = await client.query<{ id: string }>(`INSERT INTO symphony.evidence_retention_evaluations
        (tenant_id,control_id,evidence_item_id,evaluated_by,outcome,policy_ref,policy_version)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6,$7) RETURNING id`,
      [input.tenantId,control.id,control.evidence_item_id,input.actorUserId,outcome,control.policy_ref,control.policy_version]);
      evaluationId = inserted.rows[0]!.id;
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof EvidenceProvenanceError) throw error;
      const code = (error as { code?: string }).code;
      if (code === '42501' || code === '23503' || code === '23514' || code === '22P02') throw new EvidenceProvenanceError(code === '42501' ? 'AUTHORITY' : 'INVALID');
      throw error;
    } finally { client.release(); }

    const dispositionResults: Array<{ objectRegistryId: string; result: 'completed' | 'failed' }> = [];
    if (outcome === 'disposition_pending') {
      const registryClient = await this.pool.connect();
      let records: { id: string; object_key: string }[];
      try {
        await registryClient.query('BEGIN');
        await registryClient.query("SELECT set_config('app.tenant_id',$1,true)", [input.tenantId]);
        const selected = await registryClient.query<{ id: string; object_key: string }>(`SELECT registry.id,registry.object_key
          FROM symphony.evidence_object_registry registry JOIN symphony.evidence_versions version ON version.id=registry.evidence_version_id
          WHERE registry.tenant_id=$1::uuid AND version.evidence_item_id=$2::uuid ORDER BY registry.id`, [input.tenantId,control.evidence_item_id]);
        records = selected.rows;
        await registryClient.query('COMMIT');
      } catch (error) {
        await registryClient.query('ROLLBACK').catch(() => undefined);
        throw error;
      } finally { registryClient.release(); }
      for (const record of records) {
        let result: 'completed' | 'failed' = 'completed';
        try { await input.objectStore.deleteObject(record.object_key); } catch { result = 'failed'; }
        const eventClient = await this.pool.connect();
        try {
          await eventClient.query('BEGIN');
          await eventClient.query("SELECT set_config('app.tenant_id',$1,true)", [input.tenantId]);
          await eventClient.query(`INSERT INTO symphony.evidence_retention_disposition_events
            (tenant_id,evaluation_id,evidence_item_id,object_registry_id,action,result,actor_user_id)
            VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,'delete_object',$5,$6::uuid)`,
          [input.tenantId,evaluationId,control.evidence_item_id,record.id,result,input.actorUserId]);
          await eventClient.query('COMMIT');
        } catch (error) { await eventClient.query('ROLLBACK').catch(() => undefined); throw error; }
        finally { eventClient.release(); }
        dispositionResults.push({ objectRegistryId: record.id, result });
      }
      if (!records.length) dispositionResults.push({ objectRegistryId: '', result: 'failed' });
    }
    return { evaluationId, evidenceItemId: control.evidence_item_id, policyRef: control.policy_ref,
      policyVersion: control.policy_version, outcome, disposition: outcome === 'disposition_pending' ? 'delete_object' : control.disposition,
      legalHold: control.legal_hold, dispositionResults };
  }

  async recordRetentionControl(input: { tenantId: string; evidenceItemId: string; actorUserId: string; policyRef: string;
    policyVersion: string; retentionUntil: string; disposition: 'retain' | 'delete_object'; legalHold: boolean;
    legalHoldRef?: string; authorityRef: string }): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      const result = await client.query<{id:string;configured_at:Date}>(`INSERT INTO symphony.evidence_retention_controls
        (tenant_id,evidence_item_id,policy_ref,policy_version,retention_until,disposition,legal_hold,legal_hold_ref,authority_ref,configured_by)
        VALUES($1::uuid,$2::uuid,$3,$4,$5::timestamptz,$6,$7,$8,$9,$10::uuid) RETURNING id,configured_at`,
      [input.tenantId,input.evidenceItemId,input.policyRef,input.policyVersion,input.retentionUntil,input.disposition,
        input.legalHold,input.legalHoldRef ?? null,input.authorityRef,input.actorUserId]);
      await client.query('COMMIT');
      return { controlId:result.rows[0]!.id,evidenceItemId:input.evidenceItemId,policyRef:input.policyRef,
        policyVersion:input.policyVersion,retentionUntil:input.retentionUntil,disposition:input.disposition,
        legalHold:input.legalHold,legalHoldRef:input.legalHoldRef ?? null,authorityRef:input.authorityRef,
        configuredBy:input.actorUserId,configuredAt:result.rows[0]!.configured_at.toISOString() };
    } catch (error) {
      await client.query('ROLLBACK').catch(()=>undefined);
      if (error instanceof EvidenceProvenanceError) throw error;
      const code=(error as {code?:string}).code;
      if (code==='42501') throw new EvidenceProvenanceError('AUTHORITY');
      if (code==='23503'||code==='23514'||code==='22P02') throw new EvidenceProvenanceError('INVALID');
      throw error;
    } finally { client.release(); }
  }

  async verifyStoredObject(input: { tenantId: string; evidenceItemId: string; evidenceVersionId: string; actorUserId: string; objectStore: EvidenceObjectStore }): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      const registered = await client.query<{ id: string; object_key: string; content_sha256: string; byte_length: string }>(
        `SELECT registry.id, registry.object_key, registry.content_sha256, registry.byte_length::text
           FROM symphony.evidence_object_registry registry
           JOIN symphony.evidence_versions version ON version.id = registry.evidence_version_id
           JOIN symphony.evidence_items item ON item.id = version.evidence_item_id
           JOIN symphony.organizations organization ON organization.id = item.organization_id
          WHERE registry.tenant_id = $1::uuid AND registry.evidence_version_id = $2::uuid
            AND item.id = $3::uuid AND organization.tenant_id = $1::uuid`,
        [input.tenantId, input.evidenceVersionId, input.evidenceItemId],
      );
      if (!registered.rowCount) throw new EvidenceProvenanceError('NOT_FOUND');
      const actor = await client.query("SELECT 1 FROM symphony.users WHERE id=$1::uuid AND tenant_id=$2::uuid AND status='active'", [input.actorUserId, input.tenantId]);
      if (!actor.rowCount) throw new EvidenceProvenanceError('NOT_FOUND');
      const bytes = await input.objectStore.getObject(registered.rows[0]!.object_key);
      const observedSha256 = createHash('sha256').update(bytes).digest('hex');
      const expectedSha256 = registered.rows[0]!.content_sha256;
      const expectedByteLength = Number(registered.rows[0]!.byte_length);
      const result = observedSha256 === expectedSha256 && bytes.byteLength === expectedByteLength ? 'passed' : 'failed';
      const check = await client.query<{ id: string; checked_at: Date }>(
        `INSERT INTO symphony.evidence_integrity_checks
          (tenant_id,evidence_version_id,object_registry_id,checked_by,result,expected_sha256,observed_sha256,expected_byte_length,observed_byte_length)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6,$7,$8,$9) RETURNING id,checked_at`,
        [input.tenantId,input.evidenceVersionId,registered.rows[0]!.id,input.actorUserId,result,expectedSha256,observedSha256,expectedByteLength,bytes.byteLength],
      );
      await client.query(`INSERT INTO symphony.evidence_custody_events
        (tenant_id,evidence_version_id,integrity_check_id,event_kind,result,actor_user_id)
        VALUES($1::uuid,$2::uuid,$3::uuid,'integrity_checked',$4,$5::uuid)`,
        [input.tenantId,input.evidenceVersionId,check.rows[0]!.id,result,input.actorUserId]);
      await client.query('COMMIT');
      return { evidenceItemId: input.evidenceItemId, evidenceVersionId: input.evidenceVersionId,
        integrityCheckId: check.rows[0]!.id, result, expectedSha256, observedSha256,
        expectedByteLength, observedByteLength: bytes.byteLength, checkedAt: check.rows[0]!.checked_at.toISOString() };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof EvidenceProvenanceError) throw error;
      throw error;
    } finally { client.release(); }
  }

  async exportVersions(input: { tenantId: string; versionIds: readonly string[]; recipient: string; objectStore?: EvidenceObjectStore }): Promise<Record<string, unknown>> {
    if (input.versionIds.length < 1 || input.versionIds.length > 100 || new Set(input.versionIds).size !== input.versionIds.length) {
      throw new EvidenceProvenanceError('INVALID');
    }
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      const selected = await client.query<{
        id: string; evidence_item_id: string; version_number: number; origin: string; stage: string;
        payload: unknown; submitted_at: Date;
      }>(
        `SELECT version.id, version.evidence_item_id, version.version_number, version.origin,
                version.stage, version.payload, version.submitted_at
           FROM symphony.evidence_versions version
           JOIN symphony.evidence_items item ON item.id = version.evidence_item_id
           JOIN symphony.organizations organization ON organization.id = item.organization_id
          WHERE organization.tenant_id = $1::uuid AND version.id = ANY($2::uuid[])
          ORDER BY version.id`, [input.tenantId, input.versionIds],
      );
      if (selected.rowCount !== input.versionIds.length) throw new EvidenceProvenanceError('NOT_FOUND');
      const derivations = await client.query<{
        source_evidence_item_id: string; source_version_id: string; output_evidence_item_id: string;
        output_version_id: string; processing_activity: string; responsible_actor_id: string;
        tool_name: string; tool_version: string; occurred_at: Date;
      }>(
        `SELECT source_evidence_item_id, source_version_id, output_evidence_item_id, output_version_id,
                processing_activity, responsible_actor_id, tool_name, tool_version, occurred_at
           FROM symphony.evidence_derivations
          WHERE tenant_id = $1::uuid AND (source_version_id = ANY($2::uuid[]) OR output_version_id = ANY($2::uuid[]))
          ORDER BY recorded_at, id`, [input.tenantId, input.versionIds],
      );
      const records = selected.rows.map((row) => {
        const canonicalPayload = JSON.stringify(row.payload);
        return { evidenceVersionId: row.id, evidenceItemId: row.evidence_item_id, versionNumber: row.version_number,
          origin: row.origin, stage: row.stage, payload: row.payload, submittedAt: row.submitted_at.toISOString(),
          payloadSha256: createHash('sha256').update(canonicalPayload).digest('hex') };
      });
      const includedIds = new Set(input.versionIds);
      const provenance = derivations.rows.map((row) => ({ ...row,
        includedSource: includedIds.has(row.source_version_id), includedOutput: includedIds.has(row.output_version_id),
        occurred_at: row.occurred_at.toISOString() }));
      const registry = await client.query<{ id: string; evidence_version_id: string; object_key: string; content_sha256: string; byte_length: number }>(
        `SELECT id,evidence_version_id,object_key,content_sha256,byte_length::int AS byte_length FROM symphony.evidence_object_registry
          WHERE tenant_id=$1::uuid AND evidence_version_id=ANY($2::uuid[]) ORDER BY evidence_version_id,id`, [input.tenantId,input.versionIds]);
      const custody = await client.query(`SELECT evidence_version_id,event_kind,actor_user_id,integrity_check_id,result,recorded_at
        FROM symphony.evidence_custody_events WHERE tenant_id=$1::uuid AND evidence_version_id=ANY($2::uuid[]) ORDER BY recorded_at,id`, [input.tenantId,input.versionIds]);
      const integrityChecks = await client.query(`SELECT evidence_version_id,expected_sha256,observed_sha256,expected_byte_length,observed_byte_length,result,checked_at
        FROM symphony.evidence_integrity_checks WHERE tenant_id=$1::uuid AND evidence_version_id=ANY($2::uuid[]) ORDER BY checked_at,id`, [input.tenantId,input.versionIds]);
      const storageObjects: Array<Record<string, unknown>> = [];
      if (input.objectStore) for (const object of registry.rows) {
        const bytes = await input.objectStore.getObject(object.object_key);
        const observedSha256 = createHash('sha256').update(bytes).digest('hex');
        if (bytes.byteLength !== object.byte_length || observedSha256 !== object.content_sha256) throw new EvidenceProvenanceError('INVALID');
        storageObjects.push({ objectRegistryId: object.id, evidenceVersionId: object.evidence_version_id, objectKey: object.object_key,
          contentBase64: Buffer.from(bytes).toString('base64'), contentSha256: observedSha256, byteLength: bytes.byteLength });
      }
      const packageBody = { schemaVersion: 'symphony-evidence-export-v1', exportId: randomUUID(),
        tenantId: input.tenantId, recipient: input.recipient, generatedAt: new Date().toISOString(),
        selection: { requestedVersionIds: [...input.versionIds].sort(), recordCount: records.length }, records, provenance,
        custody: custody.rows, integrityChecks: integrityChecks.rows, storageObjects,
        scope: { selectedVersionIds: [...input.versionIds].sort(), limitations: ['Only selected records and registered storage objects are included.'] } };
      const manifestSha256 = createHash('sha256').update(JSON.stringify(packageBody)).digest('hex');
      await client.query('COMMIT');
      return { ...packageBody, integrity: { algorithm: 'SHA-256', manifestSha256, digestKind: 'serialized_payload_and_manifest_integrity' } };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally { client.release(); }
  }

  async recordDerivation(input: RecordEvidenceDerivationInput): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      const outputItem = await client.query<{ id: string }>(
        `SELECT item.id
           FROM symphony.evidence_items item
           JOIN symphony.organizations organization ON organization.id = item.organization_id
          WHERE organization.tenant_id = $1::uuid AND item.id = $2::uuid
          FOR UPDATE OF item`, [input.tenantId, input.outputEvidenceItemId],
      );
      if (!outputItem.rowCount) throw new EvidenceProvenanceError('NOT_FOUND');

      const sourceVersions = await client.query<{ id: string; evidence_item_id: string }>(
        `SELECT version.evidence_item_id
                , version.id
           FROM symphony.evidence_versions version
           JOIN symphony.evidence_items item ON item.id = version.evidence_item_id
           JOIN symphony.organizations organization ON organization.id = item.organization_id
          WHERE organization.tenant_id = $1::uuid AND version.id = ANY($2::uuid[])`,
        [input.tenantId, input.sourceVersionIds],
      );
      if (new Set(input.sourceVersionIds).size !== input.sourceVersionIds.length) throw new EvidenceProvenanceError('INVALID');
      if (sourceVersions.rowCount !== input.sourceVersionIds.length) throw new EvidenceProvenanceError('NOT_FOUND');
      const sourceItemByVersion = new Map(sourceVersions.rows.map((row) => [row.id, row.evidence_item_id]));

      const actor = await client.query(
        'SELECT 1 FROM symphony.users WHERE id = $1::uuid AND tenant_id = $2::uuid AND status = \'active\'',
        [input.actorUserId, input.tenantId],
      );
      if (!actor.rowCount) throw new EvidenceProvenanceError('NOT_FOUND');

      const outputVersionId = input.outputVersionId;
      const existingOutput = await client.query(
        'SELECT 1 FROM symphony.evidence_versions WHERE id = $1::uuid', [outputVersionId],
      );
      if (existingOutput.rowCount) throw new EvidenceProvenanceError('CONFLICT');
      const versionNumber = await client.query<{ next_version: number }>(
        `SELECT COALESCE(MAX(version_number), 0) + 1 AS next_version
           FROM symphony.evidence_versions WHERE evidence_item_id = $1::uuid`, [input.outputEvidenceItemId],
      );
      const provenance = {
        sourceVersionId: input.sourceVersionIds[0],
        outputVersionId,
        activity: input.activity,
        responsibleActorId: input.actorUserId,
        tool: input.tool,
        toolVersion: input.toolVersion,
        occurredAt: new Date(input.occurredAt).toISOString(),
      };
      await client.query(
        `INSERT INTO symphony.evidence_versions
           (id, evidence_item_id, version_number, supplier_user_id, origin, stage, payload)
         VALUES ($1::uuid, $2::uuid, $3, $4::uuid, 'derived', 'derived', $5::jsonb)`,
        [outputVersionId, input.outputEvidenceItemId, versionNumber.rows[0]!.next_version, input.actorUserId, JSON.stringify({ provenance })],
      );
      const derivations: Record<string, unknown>[] = [];
      for (const sourceVersionId of input.sourceVersionIds) {
        const derivationId = randomUUID();
        const inserted = await client.query<{ occurred_at: Date; recorded_at: Date }>(
          `INSERT INTO symphony.evidence_derivations
             (id, tenant_id, source_evidence_item_id, source_version_id, output_evidence_item_id,
              output_version_id, processing_activity, responsible_actor_id, tool_name, tool_version, occurred_at)
           VALUES ($1::uuid, $2::uuid, $3::uuid, $4::uuid, $5::uuid, $6::uuid, $7, $8::uuid, $9, $10, $11::timestamptz)
           RETURNING occurred_at, recorded_at`,
          [derivationId, input.tenantId, sourceItemByVersion.get(sourceVersionId), sourceVersionId,
            input.outputEvidenceItemId, outputVersionId, input.activity, input.actorUserId, input.tool, input.toolVersion, input.occurredAt],
        );
        derivations.push({
          derivationId,
          sourceEvidenceItemId: sourceItemByVersion.get(sourceVersionId),
          sourceVersionId,
          outputEvidenceItemId: input.outputEvidenceItemId,
          outputVersionId,
          activity: input.activity,
          responsibleActorId: input.actorUserId,
          tool: input.tool,
          toolVersion: input.toolVersion,
          occurredAt: inserted.rows[0]!.occurred_at.toISOString(),
          recordedAt: inserted.rows[0]!.recorded_at.toISOString(),
        });
      }
      await client.query('COMMIT');
      return { derivation: derivations[0]!, derivations };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof EvidenceProvenanceError) throw error;
      const code = (error as { code?: string }).code;
      if (code === '23505') throw new EvidenceProvenanceError('CONFLICT');
      if (code === '23503' || code === '23514' || code === '22P02') throw new EvidenceProvenanceError('INVALID');
      throw error;
    } finally {
      client.release();
    }
  }

  async readProvenance(input: { tenantId: string; evidenceItemId: string }): Promise<{ evidenceItemId: string; derivations: Record<string, unknown>[] }> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      const item = await client.query(
        `SELECT item.id FROM symphony.evidence_items item
          JOIN symphony.organizations organization ON organization.id = item.organization_id
         WHERE organization.tenant_id = $1::uuid AND item.id = $2::uuid`,
        [input.tenantId, input.evidenceItemId],
      );
      if (!item.rowCount) throw new EvidenceProvenanceError('NOT_FOUND');
      const rows = await client.query<{
        id: string; source_evidence_item_id: string; source_version_id: string; output_evidence_item_id: string;
        output_version_id: string; processing_activity: string; responsible_actor_id: string;
        tool_name: string; tool_version: string; occurred_at: Date; recorded_at: Date;
      }>(
        `SELECT id, source_evidence_item_id, source_version_id, output_evidence_item_id, output_version_id,
                processing_activity, responsible_actor_id, tool_name, tool_version, occurred_at, recorded_at
           FROM symphony.evidence_derivations
          WHERE tenant_id = $1::uuid AND output_evidence_item_id = $2::uuid
          ORDER BY recorded_at, id`, [input.tenantId, input.evidenceItemId],
      );
      await client.query('COMMIT');
      return {
        evidenceItemId: input.evidenceItemId,
        derivations: rows.rows.map((row) => ({ derivationId: row.id,
          sourceEvidenceItemId: row.source_evidence_item_id, sourceVersionId: row.source_version_id,
          outputEvidenceItemId: row.output_evidence_item_id, outputVersionId: row.output_version_id,
          activity: row.processing_activity, responsibleActorId: row.responsible_actor_id,
          tool: row.tool_name, toolVersion: row.tool_version,
          occurredAt: row.occurred_at.toISOString(), recordedAt: row.recorded_at.toISOString() })),
      };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof EvidenceProvenanceError) throw error;
      throw error;
    } finally {
      client.release();
    }
  }

  async correctVersion(input: CorrectEvidenceVersionInput): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      const prior = await client.query<{ version_number: number }>(
        `SELECT version.version_number
           FROM symphony.evidence_versions version
           JOIN symphony.evidence_items item ON item.id = version.evidence_item_id
           JOIN symphony.organizations organization ON organization.id = item.organization_id
          WHERE version.id = $1::uuid AND item.id = $2::uuid AND organization.tenant_id = $3::uuid
          FOR UPDATE OF item`, [input.priorVersionId, input.evidenceItemId, input.tenantId],
      );
      if (!prior.rowCount) throw new EvidenceProvenanceError('NOT_FOUND');
      const actor = await client.query("SELECT 1 FROM symphony.users WHERE id = $1::uuid AND tenant_id = $2::uuid AND status = 'active'", [input.actorUserId, input.tenantId]);
      if (!actor.rowCount) throw new EvidenceProvenanceError('NOT_FOUND');
      const nextVersion = await client.query<{ version_number: number }>(
        'SELECT COALESCE(MAX(version_number), 0) + 1 AS version_number FROM symphony.evidence_versions WHERE evidence_item_id = $1::uuid', [input.evidenceItemId],
      );
      await client.query(
        `INSERT INTO symphony.evidence_versions (id, evidence_item_id, version_number, supplier_user_id, origin, stage, payload)
         VALUES ($1::uuid, $2::uuid, $3, $4::uuid, 'correction', 'corrected', $5::jsonb)`,
        [input.newVersionId, input.evidenceItemId, nextVersion.rows[0]!.version_number, input.actorUserId,
          JSON.stringify({ correction: { priorVersionId: input.priorVersionId, reason: input.reason, actorUserId: input.actorUserId } , content: input.payload })],
      );
      await client.query(
        `INSERT INTO symphony.evidence_relationships (source_version_id, target_version_id, relationship_type)
         VALUES ($1::uuid, $2::uuid, 'corrects')`, [input.newVersionId, input.priorVersionId],
      );
      await client.query('COMMIT');
      return { evidenceItemId: input.evidenceItemId, priorVersionId: input.priorVersionId, newVersionId: input.newVersionId,
        relationship: 'corrects', reason: input.reason, actorUserId: input.actorUserId, versionNumber: nextVersion.rows[0]!.version_number };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof EvidenceProvenanceError) throw error;
      const code = (error as { code?: string }).code;
      if (code === '23505') throw new EvidenceProvenanceError('CONFLICT');
      if (code === '23503' || code === '23514' || code === '22P02') throw new EvidenceProvenanceError('INVALID');
      throw error;
    } finally { client.release(); }
  }

  async openDispute(input: { tenantId: string; actorUserId: string; evidenceItemId: string; evidenceVersionId: string; reason: string }): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      const version = await client.query(
        `SELECT 1 FROM symphony.evidence_versions version
          JOIN symphony.evidence_items item ON item.id = version.evidence_item_id
          JOIN symphony.organizations organization ON organization.id = item.organization_id
         WHERE version.id = $1::uuid AND item.id = $2::uuid AND organization.tenant_id = $3::uuid`,
        [input.evidenceVersionId, input.evidenceItemId, input.tenantId],
      );
      if (!version.rowCount) throw new EvidenceProvenanceError('NOT_FOUND');
      const actor = await client.query("SELECT 1 FROM symphony.users WHERE id = $1::uuid AND tenant_id = $2::uuid AND status = 'active'", [input.actorUserId, input.tenantId]);
      if (!actor.rowCount) throw new EvidenceProvenanceError('NOT_FOUND');
      const dispute = await client.query<{ id: string; raised_at: Date }>(
        `INSERT INTO symphony.evidence_disputes (evidence_version_id, raised_by_user_id, reason)
         VALUES ($1::uuid, $2::uuid, $3) RETURNING id, raised_at`, [input.evidenceVersionId, input.actorUserId, input.reason],
      );
      await client.query('COMMIT');
      return { disputeId: dispute.rows[0]!.id, evidenceItemId: input.evidenceItemId, evidenceVersionId: input.evidenceVersionId,
        reason: input.reason, actorUserId: input.actorUserId, status: 'open', raisedAt: dispute.rows[0]!.raised_at.toISOString() };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof EvidenceProvenanceError) throw error;
      const code = (error as { code?: string }).code;
      if (code === '23505') throw new EvidenceProvenanceError('CONFLICT');
      if (code === '23503' || code === '23514' || code === '22P02') throw new EvidenceProvenanceError('INVALID');
      throw error;
    } finally { client.release(); }
  }

  async openDiscrepancy(input: OpenEvidenceDiscrepancyInput): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      const versions = await client.query<{ id: string; evidence_item_id: string; supplier_user_id: string }>(
        `SELECT version.id, version.evidence_item_id, version.supplier_user_id
           FROM symphony.evidence_versions version
           JOIN symphony.evidence_items item ON item.id=version.evidence_item_id
           JOIN symphony.organizations organization ON organization.id=item.organization_id
          WHERE version.id=ANY($1::uuid[]) AND item.id=$2::uuid AND organization.tenant_id=$3::uuid`,
        [[input.memberVersionId, input.verifierVersionId], input.evidenceItemId, input.tenantId],
      );
      if (versions.rowCount !== 2) throw new EvidenceProvenanceError('NOT_FOUND');
      const memberVersion = versions.rows.find((version) => version.id === input.memberVersionId);
      if (!memberVersion) throw new EvidenceProvenanceError('NOT_FOUND');
      const verifierVersion = versions.rows.find((version) => version.id === input.verifierVersionId);
      if (!verifierVersion || verifierVersion.supplier_user_id !== input.actorUserId) throw new EvidenceProvenanceError('INVALID');
      if (input.verifierKind === 'cooperative_internal') {
        const internalCapacity = await client.query(
          `SELECT 1 FROM symphony.evidence_items item JOIN symphony.organizations organization ON organization.id=item.organization_id
           JOIN symphony.capacity_grants capacity ON capacity.organization_id=organization.id
           WHERE item.id=$1::uuid AND organization.tenant_id=$2::uuid AND capacity.user_id=$3::uuid
             AND capacity.capacity_type='internal_verifier' AND capacity.active_from<=clock_timestamp()
             AND (capacity.expires_at IS NULL OR capacity.expires_at>clock_timestamp()) AND capacity.revoked_at IS NULL`,
          [input.evidenceItemId, input.tenantId, input.actorUserId],
        );
        if (!internalCapacity.rowCount) throw new EvidenceProvenanceError('NOT_FOUND');
      } else {
        if (!input.verifierMandateId) throw new EvidenceProvenanceError('INVALID');
        const mandate = await client.query(
          `SELECT 1 FROM symphony.evidence_verifier_mandates mandate
           WHERE mandate.id=$1::uuid AND mandate.tenant_id=$2::uuid AND mandate.verifier_user_id=$3::uuid AND mandate.seat_kind=$5
             AND mandate.independence_declared AND NOT mandate.conflict_declared AND mandate.granted_at<=clock_timestamp()
             AND (mandate.expires_at IS NULL OR mandate.expires_at>clock_timestamp())
             AND mandate.scope @> jsonb_build_object('evidenceItemId',$4::text)
             AND NOT EXISTS (SELECT 1 FROM symphony.evidence_verifier_mandate_events event WHERE event.mandate_id=mandate.id AND event.event_kind='revoked')`,
          [input.verifierMandateId, input.tenantId, input.actorUserId, input.evidenceItemId, input.verifierKind],
        );
        if (!mandate.rowCount) throw new EvidenceProvenanceError('NOT_FOUND');
      }
      const discrepancy = await client.query<{ id: string; opened_at: Date }>(
        `INSERT INTO symphony.evidence_discrepancies
          (tenant_id,evidence_item_id,member_version_id,verifier_version_id,verifier_kind,verifier_user_id,verifier_mandate_id,discrepancy_scope,summary)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6::uuid,$7::uuid,$8,$9) RETURNING id,opened_at`,
        [input.tenantId,input.evidenceItemId,input.memberVersionId,input.verifierVersionId,input.verifierKind,input.actorUserId,
          input.verifierMandateId ?? null,input.scope,input.summary],
      );
      const eventActorKind = memberVersion.supplier_user_id === input.actorUserId ? 'member' : input.verifierKind;
      await client.query(
        `INSERT INTO symphony.evidence_discrepancy_events (discrepancy_id,tenant_id,status,rationale,recorded_by_user_id,actor_kind,actor_mandate_id)
         VALUES($1::uuid,$2::uuid,'open',$3,$4::uuid,$5,$6::uuid)`,
        [discrepancy.rows[0]!.id,input.tenantId,input.summary,input.actorUserId,eventActorKind,
          eventActorKind === 'institution_independent' || eventActorKind === 'vvb_external' ? input.verifierMandateId ?? null : null],
      );
      await client.query('COMMIT');
      return { discrepancyId: discrepancy.rows[0]!.id, evidenceItemId: input.evidenceItemId, memberVersionId: input.memberVersionId,
        verifierVersionId: input.verifierVersionId, verifierKind: input.verifierKind, verifierMandateId: input.verifierMandateId ?? null,
        scope: input.scope, summary: input.summary, status: 'open', openedAt: discrepancy.rows[0]!.opened_at.toISOString() };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof EvidenceProvenanceError) throw error;
      const code = (error as { code?: string }).code;
      if (code === '23505') throw new EvidenceProvenanceError('CONFLICT');
      if (code === '23503' || code === '23514' || code === '22P02' || code === '42501') throw new EvidenceProvenanceError('INVALID');
      throw error;
    } finally { client.release(); }
  }

  async appendDiscrepancyEvent(input: {
    tenantId: string; actorUserId: string; evidenceItemId: string; discrepancyId: string;
    actorKind: 'member' | 'cooperative_internal' | 'institution_independent' | 'vvb_external'; mandateId?: string;
    status: 'investigating' | 'partially_resolved' | 'resolved' | 'unresolved';
    outcome?: 'member_supported' | 'verifier_supported' | 'partially_supported' | 'inconclusive';
    rationale: string; resolutionAuthorityRef?: string; evidenceVersionIds: readonly string[];
  }): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [input.discrepancyId]);
      const discrepancy = await client.query<{ member_version_id: string; verifier_version_id: string }>(
        `SELECT member_version_id,verifier_version_id FROM symphony.evidence_discrepancies
          WHERE id=$1::uuid AND tenant_id=$2::uuid AND evidence_item_id=$3::uuid`,
        [input.discrepancyId,input.tenantId,input.evidenceItemId],
      );
      if (!discrepancy.rowCount) throw new EvidenceProvenanceError('NOT_FOUND');
      const latest = await client.query<{ status: string }>(
        `SELECT status FROM symphony.evidence_discrepancy_events WHERE discrepancy_id=$1::uuid AND tenant_id=$2::uuid
          ORDER BY recorded_at DESC,id DESC LIMIT 1`, [input.discrepancyId,input.tenantId],
      );
      if (['resolved','unresolved'].includes(latest.rows[0]?.status ?? '')) throw new EvidenceProvenanceError('CONFLICT');
      const allowedVersions = [discrepancy.rows[0]!.member_version_id, discrepancy.rows[0]!.verifier_version_id];
      if (input.evidenceVersionIds.some((id) => !allowedVersions.includes(id))) throw new EvidenceProvenanceError('INVALID');
      const inserted = await client.query<{ id: string; recorded_at: Date }>(
        `INSERT INTO symphony.evidence_discrepancy_events
         (discrepancy_id,tenant_id,status,outcome,rationale,resolution_authority_ref,evidence_version_ids,recorded_by_user_id,actor_kind,actor_mandate_id)
         VALUES($1::uuid,$2::uuid,$3,$4,$5,$6,$7::uuid[],$8::uuid,$9,$10::uuid) RETURNING id,recorded_at`,
        [input.discrepancyId,input.tenantId,input.status,input.outcome ?? null,input.rationale,input.resolutionAuthorityRef ?? null,
          input.evidenceVersionIds,input.actorUserId,input.actorKind,input.mandateId ?? null],
      );
      await client.query('COMMIT');
      return { eventId: inserted.rows[0]!.id, discrepancyId: input.discrepancyId, status: input.status, outcome: input.outcome ?? null,
        rationale: input.rationale, resolutionAuthorityRef: input.resolutionAuthorityRef ?? null,
        evidenceVersionIds: input.evidenceVersionIds, actorKind: input.actorKind, actorUserId: input.actorUserId,
        mandateId: input.mandateId ?? null, recordedAt: inserted.rows[0]!.recorded_at.toISOString() };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof EvidenceProvenanceError) throw error;
      const code = (error as { code?: string }).code;
      if (code === '23505') throw new EvidenceProvenanceError('CONFLICT');
      if (code === '23503' || code === '23514' || code === '22P02' || code === '42501') throw new EvidenceProvenanceError('INVALID');
      throw error;
    } finally { client.release(); }
  }

  async readDiscrepancy(input: { tenantId: string; evidenceItemId: string; discrepancyId: string }): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
      await client.query("SELECT set_config('app.tenant_id', $1, true)", [input.tenantId]);
      const discrepancy = await client.query(
        `SELECT id,evidence_item_id,member_version_id,verifier_version_id,verifier_kind,verifier_user_id,
                verifier_mandate_id,discrepancy_scope,summary,opened_at
           FROM symphony.evidence_discrepancies WHERE id=$1::uuid AND tenant_id=$2::uuid AND evidence_item_id=$3::uuid`,
        [input.discrepancyId,input.tenantId,input.evidenceItemId],
      );
      if (!discrepancy.rowCount) throw new EvidenceProvenanceError('NOT_FOUND');
      const events = await client.query(
        `SELECT id,status,outcome,rationale,resolution_authority_ref,evidence_version_ids,
                recorded_by_user_id,actor_kind,actor_mandate_id,recorded_at
           FROM symphony.evidence_discrepancy_events WHERE discrepancy_id=$1::uuid AND tenant_id=$2::uuid
          ORDER BY recorded_at,id`, [input.discrepancyId,input.tenantId],
      );
      await client.query('COMMIT');
      return { ...discrepancy.rows[0], events: events.rows };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof EvidenceProvenanceError) throw error;
      throw error;
    } finally { client.release(); }
  }
}
