import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { authorizeActivityRecord, validateContributionScope, type ContributionScopeVersion } from '@symphony/domain';

export class ActivityRecordError extends Error {
  constructor(readonly code: 'NOT_FOUND' | 'NOT_AUTHORIZED' | 'INVALID' | 'CONFLICT') { super(code); this.name = 'ActivityRecordError'; }
}

export interface ActivityLocationInput { locationId: string; quantity: string; unit: string; evidenceRef: string }
export interface ActivityParticipantInput { personId: string; role: string; contributionType: string; evidenceRef: string }
export interface MemberContributionInput { personId: string; locationId: string; measureCode: string; quantity: string; unit: string; evidenceRef: string }
export interface ActivityRecordInput {
  tenantId: string; actorUserId: string; projectId: string; activityClass: string; recordType: string;
  agreementBasis: string; locationId: string; occurredAt: string; quantity: string; unit: string; evidenceRef: string;
  locations?: readonly ActivityLocationInput[];
  participants?: readonly ActivityParticipantInput[];
  contributions?: readonly MemberContributionInput[];
  offlineCommandId?: string;
  offlineCommandPayload?: unknown;
  authorizationAt?: string;
}
export interface ActivityRevisionInput { tenantId: string; actorUserId: string; activityId: string; expectedRevision: number; quantity: string; evidenceRef: string; reason: string }
export interface OfflineActivityCommandInput { tenantId: string; actorUserId: string; commandId: string; activity: ActivityRecordInput }

interface AssignmentRow { assignment_id: string; assignment_version: number; person_id: string }
interface LocationRow { project_site_id: string; location_id: string; id?: string }

export class PostgresActivityRecordRepository {
  constructor(private readonly pool: Pool) {}

  async syncOfflineCommand(input: OfflineActivityCommandInput): Promise<Record<string, unknown>> {
    return this.withTransaction(input.tenantId, async (client) => {
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`${input.tenantId}:offline-command:${input.commandId}`]);
      const existing = await client.query<{ outcome: string; denial_reason: string | null; activity_id:string|null; actor_user_id:string; payload_matches:boolean }>(
        `SELECT outcome,denial_reason,activity_id,actor_user_id,original_payload=$3::jsonb AS payload_matches
           FROM symphony.offline_activity_commands WHERE tenant_id=$1::uuid AND command_id=$2::uuid`,
        [input.tenantId,input.commandId,JSON.stringify(input.activity)]);
      if (existing.rowCount && existing.rows[0]!.actor_user_id!==input.actorUserId) throw new ActivityRecordError('NOT_AUTHORIZED');
      if (existing.rowCount && !existing.rows[0]!.payload_matches) throw new ActivityRecordError('CONFLICT');
      if (existing.rowCount) return { commandId:input.commandId,outcome:existing.rows[0]!.outcome,
        ...(existing.rows[0]!.activity_id ? { activityId:existing.rows[0]!.activity_id } : {}),
        ...(existing.rows[0]!.denial_reason ? { denialReason:existing.rows[0]!.denial_reason } : {}) };
      const priorActivity=await client.query<{id:string;recorded_by_actor_id:string;payload_matches:boolean}>(
        `SELECT id,recorded_by_actor_id,offline_command_payload=$3::jsonb AS payload_matches
           FROM symphony.activities WHERE tenant_id=$1::uuid AND offline_command_id=$2::uuid`,
        [input.tenantId,input.commandId,JSON.stringify(input.activity)]);
      if(priorActivity.rowCount && priorActivity.rows[0]!.recorded_by_actor_id!==input.actorUserId) throw new ActivityRecordError('NOT_AUTHORIZED');
      if(priorActivity.rowCount && !priorActivity.rows[0]!.payload_matches) throw new ActivityRecordError('CONFLICT');
      if(priorActivity.rowCount){await client.query(`INSERT INTO symphony.offline_activity_commands(tenant_id,command_id,actor_user_id,project_id,original_payload,
        outcome,denial_reason,activity_id,synced_at) VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::jsonb,'accepted',NULL,$6::uuid,transaction_timestamp())`,
        [input.tenantId,input.commandId,input.actorUserId,input.activity.projectId,JSON.stringify(input.activity),priorActivity.rows[0]!.id]);
        return {commandId:input.commandId,outcome:'accepted',activityId:priorActivity.rows[0]!.id};}
      const project=await client.query(`SELECT 1 FROM symphony.projects WHERE tenant_id=$1::uuid AND id=$2::uuid`,[input.tenantId,input.activity.projectId]);
      if(!project.rowCount) throw new ActivityRecordError('NOT_FOUND');
      const assignment = await this.findCurrentAssignment(client,input.tenantId,input.activity.projectId,input.actorUserId);
      let denialReason = assignment ? 'CURRENT_SCOPE_DENIES_COMMAND' : 'ASSIGNMENT_REVOKED';
      if (assignment) {
        const versions=await this.readScopeVersions(client,input.tenantId,assignment.assignment_id);
        const check=authorizeActivityRecord(versions,{projectId:input.activity.projectId,activityClass:input.activity.activityClass,
          recordType:input.activity.recordType,operation:'create',locationId:input.activity.locationId,
          agreementBasis:input.activity.agreementBasis,occurredAt:new Date().toISOString()});
        if (check.allowed) {
          const activity=await this.record({...input.activity,offlineCommandId:input.commandId,offlineCommandPayload:input.activity,
            authorizationAt:new Date().toISOString()});
          await client.query(`INSERT INTO symphony.offline_activity_commands(tenant_id,command_id,actor_user_id,project_id,original_payload,
            outcome,denial_reason,activity_id,synced_at) VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::jsonb,'accepted',NULL,$6::uuid,transaction_timestamp())`,
            [input.tenantId,input.commandId,input.actorUserId,input.activity.projectId,JSON.stringify(input.activity),activity.activityId]);
          return {commandId:input.commandId,outcome:'accepted',activityId:activity.activityId};
        }
        denialReason='CURRENT_SCOPE_DENIES_COMMAND';
      }
      await client.query(`INSERT INTO symphony.offline_activity_commands(tenant_id,command_id,actor_user_id,project_id,original_payload,
        outcome,denial_reason,synced_at) VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::jsonb,'quarantined',$6,transaction_timestamp())`,
        [input.tenantId,input.commandId,input.actorUserId,input.activity.projectId,JSON.stringify(input.activity),denialReason]);
      return {commandId:input.commandId,outcome:'quarantined',denialReason};
    });
  }

  async record(input: ActivityRecordInput): Promise<Record<string, unknown>> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [input.tenantId]);
      const project = await client.query(`SELECT id FROM symphony.projects WHERE tenant_id=$1::uuid AND id=$2::uuid`, [input.tenantId,input.projectId]);
      if (!project.rowCount) throw new ActivityRecordError('NOT_FOUND');

      const locations = input.locations ?? [{ locationId: input.locationId, quantity: input.quantity, unit: input.unit, evidenceRef: input.evidenceRef }];
      const participants = input.participants ?? [];
      const contributions = input.contributions ?? [];
      if (locations.length === 0 || (participants.length > 0 && contributions.length === 0)) throw new ActivityRecordError('INVALID');
      const actorAssignment = await this.findCurrentAssignment(client, input.tenantId, input.projectId, input.actorUserId);
      if (!actorAssignment) throw new ActivityRecordError('NOT_AUTHORIZED');
      const actorVersions = await this.readScopeVersions(client, input.tenantId, actorAssignment.assignment_id);

      const locationRows: LocationRow[] = [];
      let actorScopeVersion: number | undefined;
      for (const location of locations) {
        const decision = authorizeActivityRecord(actorVersions, { projectId: input.projectId, activityClass: input.activityClass,
          recordType: input.recordType, operation: 'create', locationId: location.locationId,
          agreementBasis: input.agreementBasis, occurredAt: input.authorizationAt ?? input.occurredAt });
        if (!decision.allowed) throw new ActivityRecordError('NOT_AUTHORIZED');
        if (actorScopeVersion !== undefined && actorScopeVersion !== decision.scopeVersion) throw new ActivityRecordError('INVALID');
        actorScopeVersion = decision.scopeVersion;
        const geography = await client.query<{ project_site_id: string }>(
          `SELECT psa.project_site_id FROM symphony.project_site_areas psa
             JOIN symphony.project_sites ps ON ps.tenant_id=psa.tenant_id AND ps.id=psa.project_site_id
            WHERE psa.tenant_id=$1::uuid AND psa.site_area_id=$2::uuid AND ps.project_id=$3::uuid LIMIT 1`,
          [input.tenantId,location.locationId,input.projectId]);
        if (!geography.rowCount) throw new ActivityRecordError('NOT_AUTHORIZED');
        locationRows.push({ project_site_id: geography.rows[0]!.project_site_id, location_id: location.locationId });
      }

      const participantRows = new Map<string, { id: string; assignment: AssignmentRow; scopeVersion: number; input: ActivityParticipantInput }>();
      for (const participant of participants) {
        const assignment = await this.findCurrentAssignment(client, input.tenantId, input.projectId, undefined, participant.personId);
        if (!assignment) throw new ActivityRecordError('NOT_AUTHORIZED');
        const versions = await this.readScopeVersions(client, input.tenantId, assignment.assignment_id);
        const applicable = contributions.filter((line) => line.personId === participant.personId);
        if (applicable.length === 0) throw new ActivityRecordError('INVALID');
        let participantScopeVersion: number | undefined;
        for (const line of applicable) {
          const decision = authorizeActivityRecord(versions, { projectId: input.projectId, activityClass: input.activityClass,
            recordType: input.recordType, operation: 'create', locationId: line.locationId,
            agreementBasis: input.agreementBasis, occurredAt: input.authorizationAt ?? input.occurredAt });
          if (!decision.allowed) throw new ActivityRecordError('NOT_AUTHORIZED');
          if (participantScopeVersion !== undefined && participantScopeVersion !== decision.scopeVersion) throw new ActivityRecordError('INVALID');
          participantScopeVersion = decision.scopeVersion;
          if (!locations.some((location) => location.locationId === line.locationId)) throw new ActivityRecordError('INVALID');
          if (participant.contributionType !== line.measureCode) throw new ActivityRecordError('INVALID');
        }
        participantRows.set(participant.personId, { id: randomUUID(), assignment, scopeVersion: participantScopeVersion!, input: participant });
      }
      if (contributions.some((line) => !participantRows.has(line.personId))) throw new ActivityRecordError('INVALID');

      const activityId = randomUUID();
      const sourceEventId = randomUUID();
      const recordedAt = new Date().toISOString();
      await client.query(
        `INSERT INTO symphony.domain_events(id,tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
         VALUES($1::uuid,$2::uuid,$3::uuid,'project_activity','ActivityRecorded',$4::jsonb,$5::timestamptz,1)`,
        [sourceEventId,input.tenantId,activityId,JSON.stringify({ projectId: input.projectId, assignmentId: actorAssignment.assignment_id,
          assignmentVersion: actorAssignment.assignment_version, scopeVersion: actorScopeVersion, activityClass: input.activityClass,
          locationIds: locationRows.map((row) => row.location_id), participantIds: [...participantRows.keys()] }),recordedAt]);
      await client.query(
        `INSERT INTO symphony.activities(id,tenant_id,project_id,assignment_id,assignment_version,scope_version,
          activity_class,record_type,agreement_basis,occurred_at,recorded_by_actor_id,quantity,unit,evidence_ref,source_event_id,offline_command_id,offline_command_payload)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6,$7,$8,$9,$10::timestamptz,$11::uuid,$12::numeric,$13,$14,$15::uuid,$16::uuid,$17::jsonb)`,
        [activityId,input.tenantId,input.projectId,actorAssignment.assignment_id,actorAssignment.assignment_version,actorScopeVersion,
          input.activityClass,input.recordType,input.agreementBasis,input.occurredAt,input.actorUserId,input.quantity,input.unit,input.evidenceRef,sourceEventId,
          input.offlineCommandId??null,input.offlineCommandPayload?JSON.stringify(input.offlineCommandPayload):null]);
      const insertedLocations = new Map<string, string>();
      for (let index=0; index<locations.length; index+=1) {
        const location = locations[index]!;
        const geography = locationRows[index]!;
        const locationId = randomUUID();
        await client.query(`INSERT INTO symphony.activity_locations(id,tenant_id,activity_id,project_site_id,site_area_id,quantity,unit,evidence_ref)
          VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::uuid,$6::numeric,$7,$8)`,
          [locationId,input.tenantId,activityId,geography.project_site_id,location.locationId,location.quantity,location.unit,location.evidenceRef]);
        insertedLocations.set(location.locationId, locationId);
      }
      for (const participant of participantRows.values()) {
        await client.query(`INSERT INTO symphony.activity_participants(id,tenant_id,activity_id,person_id,assignment_id,assignment_version,
          scope_version,role,contribution_type,evidence_ref) VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::uuid,$6,$7,$8,$9,$10)`,
          [participant.id,input.tenantId,activityId,participant.input.personId,participant.assignment.assignment_id,
            participant.assignment.assignment_version,participant.scopeVersion,participant.input.role,participant.input.contributionType,participant.input.evidenceRef]);
      }
      for (const contribution of contributions) {
        const participant = participantRows.get(contribution.personId);
        const activityLocationId = insertedLocations.get(contribution.locationId);
        if (!participant || !activityLocationId) throw new ActivityRecordError('INVALID');
        await client.query(`INSERT INTO symphony.member_contributions(tenant_id,activity_id,activity_location_id,activity_participant_id,
          measure_code,quantity,unit,evidence_ref) VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6::numeric,$7,$8)`,
          [input.tenantId,activityId,activityLocationId,participant.id,contribution.measureCode,contribution.quantity,contribution.unit,contribution.evidenceRef]);
      }
      await client.query('COMMIT');
      return { activityId, projectId: input.projectId, assignmentVersion: actorAssignment.assignment_version,
        scopeVersion: actorScopeVersion, activityClass: input.activityClass, locationIds: locationRows.map((row) => row.location_id),
        participantIds: [...participantRows.keys()], contributionCount: contributions.length };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (error instanceof ActivityRecordError) throw error;
      throw error;
    } finally { client.release(); }
  }

  async read(input: { tenantId: string; actorUserId: string; activityId: string }): Promise<Record<string, unknown>> {
    return this.withTransaction(input.tenantId, async (client) => {
      const activity = await client.query<{ project_id:string; activity_class:string; record_type:string; agreement_basis:string; occurred_at:Date; quantity:string; unit:string; evidence_ref:string }>(
        `SELECT project_id,activity_class,record_type,agreement_basis,occurred_at,quantity::text,unit,evidence_ref
           FROM symphony.activities WHERE tenant_id=$1::uuid AND id=$2::uuid`, [input.tenantId,input.activityId]);
      const row=activity.rows[0]; if(!row) throw new ActivityRecordError('NOT_FOUND');
      const assignment=await this.findCurrentAssignment(client,input.tenantId,row.project_id,input.actorUserId);
      if(!assignment) throw new ActivityRecordError('NOT_AUTHORIZED');
      const versions=await this.readScopeVersions(client,input.tenantId,assignment.assignment_id);
      const locations=await client.query<{location_id:string}>(`SELECT site_area_id AS location_id FROM symphony.activity_locations
        WHERE tenant_id=$1::uuid AND activity_id=$2::uuid ORDER BY site_area_id`,[input.tenantId,input.activityId]);
      const authorizationInstant=new Date().toISOString();
      const decisions=locations.rows.map(({location_id})=>authorizeActivityRecord(versions,{projectId:row.project_id,activityClass:row.activity_class,
        recordType:row.record_type,operation:'read',locationId:location_id,agreementBasis:row.agreement_basis,occurredAt:authorizationInstant}));
      if(decisions.length===0||decisions.some((decision)=>!decision.allowed)) throw new ActivityRecordError('NOT_AUTHORIZED');
      const latest=await client.query<{revision_number:number;quantity:string;unit:string;evidence_ref:string}>(
        `SELECT revision_number,quantity::text,unit,evidence_ref FROM symphony.activity_revisions
          WHERE tenant_id=$1::uuid AND activity_id=$2::uuid ORDER BY revision_number DESC LIMIT 1`,[input.tenantId,input.activityId]);
      const current=latest.rows[0];
      return {activityId:input.activityId,projectId:row.project_id,activityClass:row.activity_class,recordType:row.record_type,
        occurredAt:row.occurred_at.toISOString(),locations:locations.rows.map((location)=>location.location_id),
        revision:current?.revision_number??1,quantity:current?.quantity??row.quantity,unit:current?.unit??row.unit,evidenceRef:current?.evidence_ref??row.evidence_ref};
    });
  }

  async revise(input: ActivityRevisionInput): Promise<Record<string, unknown>> {
    return this.withTransaction(input.tenantId,async(client)=>{
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',[`${input.tenantId}:activity-revision:${input.activityId}`]);
      const activity=await client.query<{project_id:string;activity_class:string;record_type:string;agreement_basis:string;occurred_at:Date;unit:string}>(
        `SELECT project_id,activity_class,record_type,agreement_basis,occurred_at,unit FROM symphony.activities
          WHERE tenant_id=$1::uuid AND id=$2::uuid`,[input.tenantId,input.activityId]);
      const row=activity.rows[0]; if(!row) throw new ActivityRecordError('NOT_FOUND');
      const assignment=await this.findCurrentAssignment(client,input.tenantId,row.project_id,input.actorUserId);
      if(!assignment) throw new ActivityRecordError('NOT_AUTHORIZED');
      const versions=await this.readScopeVersions(client,input.tenantId,assignment.assignment_id);
      const locations=await client.query<{location_id:string}>(`SELECT site_area_id AS location_id FROM symphony.activity_locations
        WHERE tenant_id=$1::uuid AND activity_id=$2::uuid ORDER BY site_area_id`,[input.tenantId,input.activityId]);
      const authorizationInstant=new Date().toISOString();
      const decisions=locations.rows.map(({location_id})=>authorizeActivityRecord(versions,{projectId:row.project_id,activityClass:row.activity_class,
        recordType:row.record_type,operation:'update',locationId:location_id,agreementBasis:row.agreement_basis,occurredAt:authorizationInstant}));
      if(decisions.length===0||decisions.some((decision)=>!decision.allowed)) throw new ActivityRecordError('NOT_AUTHORIZED');
      const effectiveDecision=decisions[0];
      if(!effectiveDecision?.allowed) throw new ActivityRecordError('NOT_AUTHORIZED');
      const current=await client.query<{revision_number:number;unit:string}>(
        `SELECT revision_number,unit FROM (SELECT 1 AS revision_number, $3::text AS unit
          UNION ALL SELECT revision_number,unit FROM symphony.activity_revisions WHERE tenant_id=$1::uuid AND activity_id=$2::uuid) revisions
          ORDER BY revision_number DESC LIMIT 1`,[input.tenantId,input.activityId,row.unit]);
      const latest=current.rows[0]!;
      if(latest.revision_number!==input.expectedRevision) throw new ActivityRecordError('CONFLICT');
      const revisionNumber=latest.revision_number+1; const sourceEventId=randomUUID(); const occurredAt=new Date().toISOString();
      await client.query(`INSERT INTO symphony.domain_events(id,tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
        VALUES($1::uuid,$2::uuid,$3::uuid,'project_activity','ActivityRevised',$4::jsonb,$5::timestamptz,
          (SELECT COALESCE(MAX(sequence),0)+1 FROM symphony.domain_events WHERE tenant_id=$2::uuid AND aggregate_id=$3::uuid))`,
        [sourceEventId,input.tenantId,input.activityId,JSON.stringify({revisionNumber,quantity:input.quantity,evidenceRef:input.evidenceRef,
          reason:input.reason,assignmentId:assignment.assignment_id,assignmentVersion:assignment.assignment_version,scopeVersion:effectiveDecision.scopeVersion}),occurredAt]);
      await client.query(`INSERT INTO symphony.activity_revisions(tenant_id,activity_id,revision_number,quantity,unit,evidence_ref,change_reason,
        recorded_by_actor_id,assignment_id,assignment_version,scope_version,source_event_id)
        VALUES($1::uuid,$2::uuid,$3,$4::numeric,$5,$6,$7,$8::uuid,$9::uuid,$10,$11,$12::uuid)`,
        [input.tenantId,input.activityId,revisionNumber,input.quantity,latest.unit,input.evidenceRef,input.reason,input.actorUserId,
          assignment.assignment_id,assignment.assignment_version,effectiveDecision.scopeVersion,sourceEventId]);
      return {activityId:input.activityId,revision:revisionNumber,quantity:input.quantity,unit:latest.unit,evidenceRef:input.evidenceRef};
    });
  }

  private async findCurrentAssignment(client: import('pg').PoolClient, tenantId: string, projectId: string,
    actorUserId?: string, personId?: string): Promise<AssignmentRow | undefined> {
    const result = await client.query<AssignmentRow>(
      `SELECT a.assignment_id,a.assignment_version,a.person_id FROM symphony.project_assignment_versions a
        ${actorUserId ? 'JOIN symphony.user_person_links l ON l.tenant_id=a.tenant_id AND l.person_id=a.person_id AND l.user_id=$4::uuid AND l.unlinked_at IS NULL' : ''}
       WHERE a.tenant_id=$1::uuid AND a.project_id=$2::uuid AND a.active
         AND ($3::uuid IS NULL OR a.person_id=$3::uuid)
         AND a.assignment_version=(SELECT max(x.assignment_version) FROM symphony.project_assignment_versions x
           WHERE x.tenant_id=a.tenant_id AND x.assignment_id=a.assignment_id)
       ORDER BY a.assignment_id LIMIT 1`, [tenantId,projectId,personId ?? null,...(actorUserId ? [actorUserId] : [])]);
    return result.rows[0];
  }

  private async readScopeVersions(client: import('pg').PoolClient, tenantId: string, assignmentId: string): Promise<ContributionScopeVersion[]> {
    const rows = await client.query<{ assignment_version: number; contribution_scope: unknown }>(
      `SELECT assignment_version,contribution_scope FROM symphony.project_assignment_versions
        WHERE tenant_id=$1::uuid AND assignment_id=$2::uuid ORDER BY assignment_version`, [tenantId,assignmentId]);
    try { return rows.rows.map((row) => ({ version: row.assignment_version, scope: validateContributionScope(row.contribution_scope) })); }
    catch { throw new ActivityRecordError('INVALID'); }
  }

  private async withTransaction<T>(tenantId:string,run:(client:import('pg').PoolClient)=>Promise<T>):Promise<T>{
    const client=await this.pool.connect();
    try{await client.query('BEGIN');await client.query("SELECT set_config('app.tenant_id',$1,true)",[tenantId]);
      const result=await run(client);await client.query('COMMIT');return result;
    }catch(error){await client.query('ROLLBACK').catch(()=>undefined);if(error instanceof ActivityRecordError)throw error;throw error;}
    finally{client.release();}
  }
}
