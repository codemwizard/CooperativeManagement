import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';

export class GovernanceWorkflowError extends Error {
  constructor(readonly code: 'INVALID' | 'NOT_FOUND' | 'NOT_AUTHORIZED' | 'CONFLICT') {
    super(code);
    this.name = 'GovernanceWorkflowError';
  }
}

interface AuthorityRow { id: string }
interface DecisionRow {
  id: string;
  enterprise_id: string;
  policy_key: string;
  decision_content: Record<string, unknown>;
  policy_scope: Record<string, unknown>;
  effective_date: string;
  precedence: number;
}

export class PostgresGovernanceRepository {
  constructor(private readonly pool: Pool, private readonly now: () => Date = () => new Date()) {}

  async recordCandidate(input: {
    tenantId: string; actorUserId: string; enterpriseId: string; policyKey: string;
    sourceMeetingRef: string; decisionContent: Record<string, unknown>; scope: Record<string, unknown>;
    effectiveDate: string; precedence: number;
  }): Promise<Record<string, unknown>> {
    if (!input.policyKey.trim() || !input.sourceMeetingRef.trim() || !Number.isInteger(input.precedence) || input.precedence < 0
      || !/^\d{4}-\d{2}-\d{2}$/.test(input.effectiveDate)) throw new GovernanceWorkflowError('INVALID');
    return this.transaction(input.tenantId, async (client) => {
      const enterprise = await client.query<{ legal_form: string }>(
        'SELECT legal_form FROM symphony.enterprise_profiles WHERE tenant_id=$1::uuid AND id=$2::uuid',
        [input.tenantId, input.enterpriseId],
      );
      if (enterprise.rowCount !== 1 || enterprise.rows[0]?.legal_form !== 'limited_company') throw new GovernanceWorkflowError('NOT_FOUND');
      const id = randomUUID();
      await client.query(
        `INSERT INTO symphony.governance_decisions
          (id,tenant_id,enterprise_id,policy_key,source_meeting_ref,decision_content,policy_scope,effective_date,precedence,recorded_by_user_id)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6::jsonb,$7::jsonb,$8::date,$9,$10::uuid)`,
        [id,input.tenantId,input.enterpriseId,input.policyKey,input.sourceMeetingRef,JSON.stringify(input.decisionContent),JSON.stringify(input.scope),input.effectiveDate,input.precedence,input.actorUserId],
      );
      await client.query(
        `INSERT INTO symphony.governance_decision_events(id,tenant_id,decision_id,event_type,actor_user_id,rationale)
         VALUES($1::uuid,$2::uuid,$3::uuid,'candidate_recorded',$4::uuid,'Candidate captured from source meeting material; not an approval.')`,
        [randomUUID(),input.tenantId,id,input.actorUserId],
      );
      await this.event(client,input.tenantId,id,'governance_decision','GovernanceDecisionCandidateRecorded',{actorId:input.actorUserId,sourceMeetingRef:input.sourceMeetingRef});
      return { decisionId:id, approvalState:'candidate', policyKey:input.policyKey };
    });
  }

  async approveCandidate(input: { tenantId: string; actorUserId: string; decisionId: string; rationale: string }): Promise<Record<string, unknown>> {
    if (!input.rationale.trim()) throw new GovernanceWorkflowError('INVALID');
    return this.transaction(input.tenantId, async (client) => {
      const decision = await this.readDecision(client,input.tenantId,input.decisionId);
      const authority = await this.authority(client,input.tenantId,input.actorUserId,decision.enterprise_id);
      if (!authority) throw new GovernanceWorkflowError('NOT_AUTHORIZED');
      const latest = await client.query<{ event_type: string }>(
        `SELECT event_type FROM symphony.governance_decision_events
          WHERE tenant_id=$1::uuid AND decision_id=$2::uuid ORDER BY recorded_at DESC,id DESC LIMIT 1`,
        [input.tenantId,input.decisionId],
      );
      if (latest.rows[0]?.event_type !== 'candidate_recorded') throw new GovernanceWorkflowError('CONFLICT');
      await client.query(
        `INSERT INTO symphony.governance_decision_events(id,tenant_id,decision_id,event_type,actor_user_id,authority_version_id,rationale)
         VALUES($1::uuid,$2::uuid,$3::uuid,'approved',$4::uuid,$5::uuid,$6)`,
        [randomUUID(),input.tenantId,input.decisionId,input.actorUserId,authority.id,input.rationale],
      );
      await this.event(client,input.tenantId,input.decisionId,'governance_decision','GovernanceDecisionApproved',{actorId:input.actorUserId,authorityVersionId:authority.id});
      return { decisionId:input.decisionId, approvalState:'approved', authorityVersionId:authority.id };
    });
  }

  async activatePolicy(input: { tenantId: string; actorUserId: string; policyKey: string; decisionId: string }): Promise<Record<string, unknown>> {
    return this.transaction(input.tenantId, async (client) => {
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`${input.tenantId}:policy:${input.policyKey}`]);
      const decision = await this.readDecision(client,input.tenantId,input.decisionId);
      if (decision.policy_key !== input.policyKey) throw new GovernanceWorkflowError('NOT_FOUND');
      const approval = await client.query<{ authority_version_id: string }>(
        `SELECT authority_version_id FROM symphony.governance_decision_events
          WHERE tenant_id=$1::uuid AND decision_id=$2::uuid AND event_type='approved'
          ORDER BY recorded_at DESC,id DESC LIMIT 1`,
        [input.tenantId,input.decisionId],
      );
      if (!approval.rows[0]?.authority_version_id) throw new GovernanceWorkflowError('NOT_AUTHORIZED');
      const authority = await this.authority(client,input.tenantId,input.actorUserId,decision.enterprise_id);
      if (!authority || authority.id !== approval.rows[0].authority_version_id) throw new GovernanceWorkflowError('NOT_AUTHORIZED');
      const current = await client.query<{ policy_version: number }>(
        `SELECT policy_version FROM symphony.governance_policy_versions
          WHERE tenant_id=$1::uuid AND enterprise_id=$2::uuid AND policy_key=$3
          ORDER BY policy_version DESC LIMIT 1`,
        [input.tenantId,decision.enterprise_id,input.policyKey],
      );
      const version = (current.rows[0]?.policy_version ?? 0) + 1;
      const id = randomUUID();
      await client.query(
        `INSERT INTO symphony.governance_policy_versions
          (id,tenant_id,enterprise_id,policy_key,policy_version,decision_id,scope,policy_content,effective_date,precedence,activated_by_user_id,authority_version_id,activated_at)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6::uuid,$7::jsonb,$8::jsonb,$9::date,$10,$11::uuid,$12::uuid,$13::timestamptz)`,
        [id,input.tenantId,decision.enterprise_id,input.policyKey,version,input.decisionId,JSON.stringify(decision.policy_scope),JSON.stringify(decision.decision_content),decision.effective_date,decision.precedence,input.actorUserId,authority.id,this.now().toISOString()],
      );
      await this.event(client,input.tenantId,id,'governance_policy_version','GovernancePolicyActivated',{actorId:input.actorUserId,decisionId:input.decisionId,policyKey:input.policyKey,policyVersion:version,authorityVersionId:authority.id});
      return { policyVersionId:id, policyKey:input.policyKey, version, status:'active', priorVersionsAuditable:true };
    });
  }

  async listPolicyVersions(input: { tenantId: string; actorUserId: string; policyKey: string }): Promise<readonly Record<string, unknown>[]> {
    return this.transaction(input.tenantId, async (client) => {
      const enterprises = await client.query<{ enterprise_id: string }>(
        `SELECT DISTINCT enterprise_id FROM symphony.governance_policy_versions
          WHERE tenant_id=$1::uuid AND policy_key=$2`,
        [input.tenantId,input.policyKey],
      );
      for (const row of enterprises.rows) {
        if (!await this.authority(client,input.tenantId,input.actorUserId,row.enterprise_id)) throw new GovernanceWorkflowError('NOT_AUTHORIZED');
      }
      const rows = await client.query(
        `SELECT p.id,p.policy_key,p.policy_version,p.decision_id,p.scope,p.policy_content,p.effective_date,p.precedence,p.activated_by_user_id,p.activated_at
           FROM symphony.governance_policy_versions p
          WHERE p.tenant_id=$1::uuid AND p.policy_key=$2 ORDER BY p.policy_version DESC`,
        [input.tenantId,input.policyKey],
      );
      return rows.rows;
    });
  }

  async recordSigningMandate(input: {
    tenantId:string; actorUserId:string; enterpriseId:string; mandateKey:string; signerUserId:string;
    subjectScope:Record<string,unknown>; amountLimit?:number; currencyCode?:string;
    effectiveFrom:string; expiresAt:string; sourceEvidenceVersionId:string;
  }):Promise<Record<string,unknown>> {
    if(!input.mandateKey.trim()||!input.subjectScope||!Number.isFinite(Date.parse(input.effectiveFrom))||!Number.isFinite(Date.parse(input.expiresAt))
      ||Date.parse(input.expiresAt)<=Date.parse(input.effectiveFrom)
      ||((input.amountLimit===undefined)!==(input.currencyCode===undefined))
      ||(input.amountLimit!==undefined&&(!Number.isFinite(input.amountLimit)||input.amountLimit<0))) throw new GovernanceWorkflowError('INVALID');
    return this.transaction(input.tenantId,async(client)=>{
      const authority=await this.authority(client,input.tenantId,input.actorUserId,input.enterpriseId);
      if(!authority) throw new GovernanceWorkflowError('NOT_AUTHORIZED');
      const source=await client.query(
        `SELECT 1 FROM symphony.evidence_versions v JOIN symphony.evidence_items i ON i.id=v.evidence_item_id
          JOIN symphony.organizations o ON o.id=i.organization_id
          JOIN symphony.evidence_admissions a ON a.evidence_version_id=v.id
         WHERE v.id=$1::uuid AND o.tenant_id=$2::uuid`,[input.sourceEvidenceVersionId,input.tenantId]);
      if(source.rowCount!==1) throw new GovernanceWorkflowError('NOT_FOUND');
      const latest=await client.query<{mandate_version:number}>(
        `SELECT mandate_version FROM symphony.company_signing_mandate_versions
          WHERE tenant_id=$1::uuid AND enterprise_id=$2::uuid AND mandate_key=$3
          ORDER BY mandate_version DESC LIMIT 1`,[input.tenantId,input.enterpriseId,input.mandateKey]);
      const version=(latest.rows[0]?.mandate_version??0)+1; const id=randomUUID();
      await client.query(
        `INSERT INTO symphony.company_signing_mandate_versions
          (id,tenant_id,enterprise_id,mandate_key,mandate_version,signer_user_id,subject_scope,amount_limit,currency_code,effective_from,expires_at,source_evidence_version_id,recorded_by_user_id)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6::uuid,$7::jsonb,$8,$9,$10::timestamptz,$11::timestamptz,$12::uuid,$13::uuid)`,
        [id,input.tenantId,input.enterpriseId,input.mandateKey,version,input.signerUserId,JSON.stringify(input.subjectScope),input.amountLimit??null,input.currencyCode??null,input.effectiveFrom,input.expiresAt,input.sourceEvidenceVersionId,input.actorUserId]);
      await client.query(
        `INSERT INTO symphony.company_signing_mandate_events(id,tenant_id,mandate_version_id,event_type,actor_user_id,subject,rationale)
         VALUES($1::uuid,$2::uuid,$3::uuid,'mandate_recorded',$4::uuid,$5::jsonb,'Company signing mandate recorded from admitted authority evidence.')`,
        [randomUUID(),input.tenantId,id,input.actorUserId,JSON.stringify({mandateKey:input.mandateKey,version})]);
      return {mandateVersionId:id,mandateKey:input.mandateKey,version};
    });
  }

  async authorizeSignature(input:{tenantId:string;actorUserId:string;mandateVersionId:string;subject:Record<string,unknown>;amount?:number;currencyCode?:string}):Promise<Record<string,unknown>> {
    return this.transaction(input.tenantId,async(client)=>{
      const result=await client.query<{
        enterprise_id:string;mandate_key:string;signer_user_id:string;subject_scope:Record<string,unknown>;
        amount_limit:string|null;currency_code:string|null;effective_from:Date;expires_at:Date;
      }>(
        `SELECT enterprise_id,mandate_key,signer_user_id,subject_scope,amount_limit::text,currency_code,effective_from,expires_at
           FROM symphony.company_signing_mandate_versions WHERE tenant_id=$1::uuid AND id=$2::uuid`,
        [input.tenantId,input.mandateVersionId]);
      const mandate=result.rows[0]; if(!mandate) throw new GovernanceWorkflowError('NOT_FOUND');
      const at=this.now();
      const subjectMatches=Object.entries(mandate.subject_scope).every(([key,value])=>{
        const actual=input.subject[key]; return Array.isArray(value)?value.includes(actual):actual===value;
      });
      const amountMatches=mandate.amount_limit===null || (input.amount!==undefined && input.amount>=0 && input.amount<=Number(mandate.amount_limit) && input.currencyCode===mandate.currency_code);
      const authorized=mandate.signer_user_id===input.actorUserId && !!await this.authority(client,input.tenantId,input.actorUserId,mandate.enterprise_id)
        && at>=mandate.effective_from && at<mandate.expires_at && subjectMatches && amountMatches;
      const eventId=randomUUID();
      await client.query(
        `INSERT INTO symphony.company_signing_mandate_events(id,tenant_id,mandate_version_id,event_type,actor_user_id,subject,amount,rationale)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5::uuid,$6::jsonb,$7,$8)`,
        [eventId,input.tenantId,input.mandateVersionId,authorized?'signature_authorized':'signature_denied',input.actorUserId,JSON.stringify(input.subject),input.amount??null,authorized?'Signature is within the exact mandate version scope.':'Signature request is outside the exact mandate version scope.']);
      return {authorized,mandateVersionId:input.mandateVersionId,eventId};
    });
  }

  async recordBeneficialOwner(input:{tenantId:string;actorUserId:string;enterpriseId:string;ownerPersonId:string;ownershipPercentage:number;sourceEvidenceVersionId:string;ownerProfile:Record<string,unknown>}):Promise<Record<string,unknown>> {
    if(!Number.isFinite(input.ownershipPercentage)||input.ownershipPercentage<=0||input.ownershipPercentage>100) throw new GovernanceWorkflowError('INVALID');
    return this.transaction(input.tenantId,async(client)=>{
      if(!await this.authority(client,input.tenantId,input.actorUserId,input.enterpriseId)) throw new GovernanceWorkflowError('NOT_AUTHORIZED');
      const evidence=await client.query(`SELECT 1 FROM symphony.evidence_versions v JOIN symphony.evidence_items i ON i.id=v.evidence_item_id
        JOIN symphony.organizations o ON o.id=i.organization_id JOIN symphony.evidence_admissions a ON a.evidence_version_id=v.id
        WHERE v.id=$1::uuid AND o.tenant_id=$2::uuid`,[input.sourceEvidenceVersionId,input.tenantId]);
      if(evidence.rowCount!==1) throw new GovernanceWorkflowError('NOT_FOUND');
      const prior=await client.query<{record_version:number}>(`SELECT record_version FROM symphony.company_beneficial_owner_versions
        WHERE tenant_id=$1::uuid AND enterprise_id=$2::uuid AND owner_person_id=$3::uuid ORDER BY record_version DESC LIMIT 1`,
        [input.tenantId,input.enterpriseId,input.ownerPersonId]);
      const version=(prior.rows[0]?.record_version??0)+1; const id=randomUUID();
      await client.query(`INSERT INTO symphony.company_beneficial_owner_versions
        (id,tenant_id,enterprise_id,owner_person_id,ownership_percentage,source_evidence_version_id,owner_profile,record_version,recorded_by_user_id)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6::uuid,$7::jsonb,$8,$9::uuid)`,
        [id,input.tenantId,input.enterpriseId,input.ownerPersonId,input.ownershipPercentage,input.sourceEvidenceVersionId,JSON.stringify(input.ownerProfile),version,input.actorUserId]);
      return {beneficialOwnerVersionId:id,recordVersion:version};
    });
  }

  async grantBeneficialOwnerAccess(input:{tenantId:string;actorUserId:string;enterpriseId:string;viewerUserId:string;purpose:string;allowedFields:readonly string[];sourceRef:string;activeFrom:string;expiresAt?:string}):Promise<Record<string,unknown>> {
    const allowed=new Set(['ownerPersonId','ownershipPercentage','ownerProfile']);
    if(!input.purpose.trim()||!input.sourceRef.trim()||input.allowedFields.length===0||input.allowedFields.some((field)=>!allowed.has(field))) throw new GovernanceWorkflowError('INVALID');
    return this.transaction(input.tenantId,async(client)=>{
      if(!await this.authority(client,input.tenantId,input.actorUserId,input.enterpriseId)) throw new GovernanceWorkflowError('NOT_AUTHORIZED');
      const id=randomUUID();
      await client.query(`INSERT INTO symphony.company_beneficial_owner_visibility_grants
        (id,tenant_id,enterprise_id,viewer_user_id,purpose,allowed_fields,source_ref,granted_by_user_id,active_from,expires_at)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6::jsonb,$7,$8::uuid,$9::timestamptz,$10::timestamptz)`,
        [id,input.tenantId,input.enterpriseId,input.viewerUserId,input.purpose,JSON.stringify(input.allowedFields),input.sourceRef,input.actorUserId,input.activeFrom,input.expiresAt??null]);
      return {visibilityGrantId:id};
    });
  }

  async viewBeneficialOwners(input:{tenantId:string;actorUserId:string;enterpriseId:string;purpose:string}):Promise<readonly Record<string,unknown>[]> {
    return this.transaction(input.tenantId,async(client)=>{
      const grant=await client.query<{allowed_fields:string[]}>(`SELECT allowed_fields FROM symphony.company_beneficial_owner_visibility_grants
        WHERE tenant_id=$1::uuid AND enterprise_id=$2::uuid AND viewer_user_id=$3::uuid AND purpose=$4
          AND active_from<=$5::timestamptz AND (expires_at IS NULL OR expires_at>$5::timestamptz)
        ORDER BY recorded_at DESC,id DESC LIMIT 1`,[input.tenantId,input.enterpriseId,input.actorUserId,input.purpose,this.now().toISOString()]);
      const fields=grant.rows[0]?.allowed_fields??[];
      const owners=grant.rows[0]?await client.query<{owner_person_id:string;ownership_percentage:string;owner_profile:Record<string,unknown>;record_version:number}>(
        `SELECT DISTINCT ON(owner_person_id) owner_person_id,ownership_percentage::text,owner_profile,record_version
          FROM symphony.company_beneficial_owner_versions WHERE tenant_id=$1::uuid AND enterprise_id=$2::uuid
          ORDER BY owner_person_id,record_version DESC`,[input.tenantId,input.enterpriseId]):{rows:[]};
      await client.query(`INSERT INTO symphony.company_beneficial_owner_access_events
        (id,tenant_id,enterprise_id,viewer_user_id,purpose,decision,allowed_fields,rationale)
        VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6,$7::jsonb,$8)`,
        [randomUUID(),input.tenantId,input.enterpriseId,input.actorUserId,input.purpose,grant.rows[0]?'allowed':'denied',JSON.stringify(fields),grant.rows[0]?'Matched explicit versioned company visibility grant.':'No matching company visibility grant; denied by default.']);
      if(!grant.rows[0]) return [];
      return owners.rows.map((row)=>({
        ...(fields.includes('ownerPersonId')?{ownerPersonId:row.owner_person_id}:{}),
        ...(fields.includes('ownershipPercentage')?{ownershipPercentage:Number(row.ownership_percentage)}:{}),
        ...(fields.includes('ownerProfile')?{ownerProfile:row.owner_profile}:{}),recordVersion:row.record_version,
      }));
    });
  }

  private async readDecision(client: PoolClient, tenantId: string, decisionId: string): Promise<DecisionRow> {
    const result = await client.query<DecisionRow>(
      `SELECT id,enterprise_id,policy_key,decision_content,policy_scope,effective_date::text,precedence
         FROM symphony.governance_decisions WHERE tenant_id=$1::uuid AND id=$2::uuid`,
      [tenantId,decisionId],
    );
    if (!result.rows[0]) throw new GovernanceWorkflowError('NOT_FOUND');
    return result.rows[0];
  }

  private async authority(client: PoolClient, tenantId: string, actorUserId: string, enterpriseId: string): Promise<AuthorityRow | null> {
    const result = await client.query<AuthorityRow>(
      `SELECT av.id FROM symphony.user_person_links l
       JOIN symphony.person_enterprise_relationships r ON r.tenant_id=l.tenant_id AND r.person_id=l.person_id
       JOIN LATERAL (
         SELECT id,authority,effective_from,effective_until,version_state,evidence_version_id
           FROM symphony.person_enterprise_authority_versions v
          WHERE v.tenant_id=r.tenant_id AND v.relationship_id=r.id ORDER BY v.authority_version DESC LIMIT 1
       ) av ON true
       WHERE l.tenant_id=$1::uuid AND l.user_id=$2::uuid AND l.unlinked_at IS NULL
         AND r.enterprise_id=$3::uuid AND av.authority IN ('director','company_secretary','authorised_representative')
         AND av.version_state='active' AND av.effective_from <= $4::timestamptz
         AND (av.effective_until IS NULL OR $4::timestamptz < av.effective_until)
         AND EXISTS (SELECT 1 FROM symphony.evidence_admissions a WHERE a.evidence_version_id=av.evidence_version_id)
         AND NOT EXISTS (SELECT 1 FROM symphony.evidence_disputes d WHERE d.evidence_version_id=av.evidence_version_id AND d.status='open')
       LIMIT 1`,
      [tenantId,actorUserId,enterpriseId,this.now().toISOString()],
    );
    return result.rows[0] ?? null;
  }

  private async event(client: PoolClient, tenantId: string, aggregateId: string, aggregateType: string, eventType: string, payload: Record<string, unknown>): Promise<void> {
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`${tenantId}:domain-event:${aggregateId}`]);
    const sequence = await client.query<{ next_sequence: number }>(
      'SELECT COALESCE(MAX(sequence),0)+1 AS next_sequence FROM symphony.domain_events WHERE tenant_id=$1::uuid AND aggregate_id=$2::uuid',
      [tenantId,aggregateId],
    );
    await client.query(
      `INSERT INTO symphony.domain_events(tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
       VALUES($1::uuid,$2::uuid,$3,$4,$5::jsonb,$6::timestamptz,$7)`,
      [tenantId,aggregateId,aggregateType,eventType,JSON.stringify(payload),this.now().toISOString(),sequence.rows[0]?.next_sequence ?? 1],
    );
  }

  private async transaction<T>(tenantId: string, work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)",[tenantId]);
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof GovernanceWorkflowError) throw error;
      const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code:unknown }).code) : '';
      if (code === '23505') throw new GovernanceWorkflowError('CONFLICT');
      if (code === '23503') throw new GovernanceWorkflowError('NOT_FOUND');
      throw error;
    } finally { client.release(); }
  }
}
