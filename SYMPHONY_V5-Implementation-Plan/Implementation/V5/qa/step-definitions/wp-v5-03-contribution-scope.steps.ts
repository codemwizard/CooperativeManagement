import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { After, defineStep, setWorldConstructor, World } from '@cucumber/cucumber';
import pg from 'pg';
import { buildApiServer } from '../../../../../apps/api/src/server.js';
import type { ApiRuntimeConfig } from '../../../../../apps/api/src/runtime-config.js';
import { PostgresProjectAssignmentRepository } from '../../../../../apps/api/src/project-assignment-repository.js';
import { PostgresActivityRecordRepository } from '../../../../../apps/api/src/activity-repository.js';
import { PostgresSiteRepository } from '../../../../../apps/api/src/site-repository.js';
import { createProjectAssignmentRoutes } from '../../../../../apps/api/src/routes/project-assignments.js';
import { createActivityRoutes } from '../../../../../apps/api/src/routes/activities.js';

interface ScopeWorld extends World { app?:ReturnType<typeof buildApiServer>; admin?:pg.Pool; appPool?:pg.Pool; tenantId?:string; projectId?:string; areaId?:string;
  officerUserId?:string; officerPersonId?:string; memberUserId?:string; memberPersonId?:string; activityId?:string; assignmentId?:string; transitionAt?:string;
  offlineCommandId?:string; offlinePayload?:Record<string,unknown>;
  response?:{statusCode:number;body:string;json():unknown}; }
class V5ScopeWorld extends World implements ScopeWorld {}
setWorldConstructor(V5ScopeWorld);
After({tags:'@AT-026 or @AT-034 or @AT-035'},async function(this:ScopeWorld){await Promise.all([this.app?.close(),this.admin?.end(),this.appPool?.end()]);});

defineStep(/^(?:an assignment with a typed scope for activity classes, record types, operations, locations and agreement basis|an active assignment and scope version 1)$/,async function(this:ScopeWorld){
  const adminUrl=process.env['PHASE1_TEST_ADMIN_DATABASE_URL'];const appUrl=process.env['PHASE1_TEST_APP_DATABASE_URL'];
  assert.ok(adminUrl&&appUrl,'AT-026 requires synthetic PostgreSQL administrator and application URLs.');
  process.env['DATA_MODE']='test';process.env['SYNTHETIC_ONLY']='true';
  const tenantId=randomUUID(),organizationId=randomUUID(),officerUserId=randomUUID(),officerPersonId=randomUUID();
  const memberUserId=randomUUID(),memberPersonId=randomUUID(),enterpriseId=randomUUID();
  this.tenantId=tenantId;this.projectId=randomUUID();this.areaId=randomUUID();this.officerUserId=officerUserId;this.officerPersonId=officerPersonId;
  this.memberUserId=memberUserId;this.memberPersonId=memberPersonId;
  this.admin=new pg.Pool({connectionString:adminUrl,max:1});this.appPool=new pg.Pool({connectionString:appUrl,max:2});
  await this.admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)',[tenantId,`synthetic-wp503-at026-${tenantId}`]);
  await this.admin.query("SELECT set_config('app.tenant_id',$1,false)",[tenantId]);
  await this.admin.query("INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,'Synthetic AT-026 cooperative','active','cooperative')",[organizationId,tenantId]);
  await this.admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$3,$4,$4,'active'),($2,$3,$5,$5,'active')`,
    [officerUserId,memberUserId,tenantId,`${officerUserId}@example.invalid`,`${memberUserId}@example.invalid`]);
  await this.admin.query(`INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$3,$4),($2,$3,$5)`,
    [officerPersonId,memberPersonId,tenantId,`officer-${officerPersonId}`,`member-${memberPersonId}`]);
  await this.admin.query(`INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id)
    VALUES($1,$2,$3,'synthetic-at026-officer',$2),($1,$4,$5,'synthetic-at026-member',$2)`,[tenantId,officerUserId,officerPersonId,memberUserId,memberPersonId]);
  await this.admin.query(`INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref)
    VALUES($1,$2,$3,'active',clock_timestamp(),'synthetic-at026-fixture'),($1,$2,$4,'active',clock_timestamp(),'synthetic-at026-fixture')`,
    [tenantId,organizationId,officerPersonId,memberPersonId]);
  const chair=await this.admin.query<{id:string}>("SELECT id FROM symphony.position_catalog WHERE code='chairperson' AND active LIMIT 1");
  await this.admin.query(`INSERT INTO symphony.appointments(organization_id,person_id,position_id,started_at,source_ref)
    VALUES($1,$2,$3,transaction_timestamp(),'synthetic-at026-authority')`,[organizationId,officerPersonId,chair.rows[0]!.id]);
  await this.admin.query(`INSERT INTO symphony.enterprise_profiles(id,tenant_id,legal_form,legal_person,competent_registrar,registration_evidence_ref)
    VALUES($1,$2,'cooperative',true,'competent_cooperative_registrar','SYN-AT026-OWNER')`,[enterpriseId,tenantId]);
  await this.admin.query(`INSERT INTO symphony.projects(id,tenant_id,organization_id,owner_profile_id,owner_kind,owner_enterprise_profile_id,created_by_actor_id)
    VALUES($1,$2,$3,$4,'cooperative',$4,$5)`,[this.projectId,tenantId,organizationId,enterpriseId,officerUserId]);
  const sites=new PostgresSiteRepository(this.appPool);
  const site=await sites.create({tenantId,actorUserId:officerUserId,creatorProfileId:officerPersonId,description:'Synthetic AT-026 site',
    geometry:{type:'Polygon',coordinates:[[[28,-15],[28.002,-15],[28.002,-15.002],[28,-15.002],[28,-15]]]},areaHectares:0.1,use:'agriculture',
    source:'synthetic_coordinate_fixture',effectiveFrom:'2026-01-01',areas:[{areaId:this.areaId,name:'Synthetic AT-026 area',areaHectares:0.1,use:'crop_production'}],
    authorities:[{holderId:officerPersonId,grantor:'Synthetic holder',coveredArea:this.areaId,evidenceType:'synthetic_test',evidenceRef:`SYN-${this.areaId}`,validationStatus:'pending_review'}]});
  const authorityId=String((site.authorities as Array<Record<string,unknown>>)[0]!.authorityId),siteId=String(site.siteId);
  await sites.attestAuthority({tenantId,actorUserId:officerUserId,authorityId,decision:'holder_confirmed',reason:'Synthetic AT-026 fixture'});
  await sites.linkProjectSite({tenantId,actorUserId:officerUserId,projectId:this.projectId,siteId,authorityId,siteUseRole:'activity_hub'});
  let actor=memberUserId;const outsiderUserId=randomUUID();
  this.app=buildApiServer({config:{dataMode:'test',runtimeProfile:'test',host:'127.0.0.1',port:0,publicOrigin:'http://v5-test.local'} as ApiRuntimeConfig,
    routes:{authorize:async(request)=>{actor=request.headers['x-test-actor']==='officer'?officerUserId:request.headers['x-test-actor']==='outsider'?outsiderUserId:memberUserId;
      const requestTenant=request.headers['x-test-actor']==='foreign-tenant'?randomUUID():tenantId;
      request.authSession={tenantId:requestTenant,userId:actor,sessionId:'wp-v5-03-at-026'} as never;return undefined;},verifyCsrf:async()=>true,
      projectAssignments:createProjectAssignmentRoutes(new PostgresProjectAssignmentRepository(this.appPool)),
      activities:createActivityRoutes(new PostgresActivityRecordRepository(this.appPool))}});
  await this.app.ready();
  const scope={projectId:this.projectId,activityClasses:['planting'],recordTypes:['field_activity'],operations:['create','read','update','manage_assignments'],
    locationIds:[this.areaId],agreementBases:['cooperative-agreement'],effectiveFrom:'2026-01-01T00:00:00.000Z',effectiveUntil:null,restrictions:[]};
  const assigned=await this.app.inject({method:'POST',url:`/projects/${this.projectId}/assignments`,headers:{origin:'http://v5-test.local','x-test-actor':'officer'},
    payload:{personId:memberPersonId,role:'field_contributor',scope}});
  assert.equal(assigned.statusCode,201,assigned.body);
  this.assignmentId=(assigned.json() as {assignmentId:string}).assignmentId;
});

defineStep(/^the command syncs$/,async function(this:ScopeWorld){
  assert.ok(this.app&&this.projectId&&this.areaId&&this.assignmentId&&this.offlineCommandId&&this.offlinePayload);
  const ended=await this.app.inject({method:'POST',url:`/projects/${this.projectId}/assignments/${this.assignmentId}/ends`,
    headers:{origin:'http://v5-test.local','x-test-actor':'officer'},payload:{reason:'Synthetic AT-035 revocation before sync'}});
  assert.equal(ended.statusCode,201,ended.body);
  this.response=await this.app.inject({method:'POST',url:'/activities/offline-sync',headers:{origin:'http://v5-test.local'},
    payload:{commandId:this.offlineCommandId,activity:this.offlinePayload}});
});

defineStep(/^it is re-authorised against current scope and rejected\/quarantined if no longer permitted$/,async function(this:ScopeWorld){
  assert.ok(this.response);assert.equal(this.response.statusCode,200,this.response.body);
  assert.deepEqual(this.response.json(),{commandId:this.offlineCommandId,outcome:'quarantined',denialReason:'ASSIGNMENT_REVOKED'});
});

defineStep(/^a member captures a command offline before the assignment is revoked$/,async function(this:ScopeWorld){
  assert.ok(this.projectId&&this.areaId);
  this.offlineCommandId=randomUUID();
  this.offlinePayload={projectId:this.projectId,activityClass:'planting',recordType:'field_activity',agreementBasis:'cooperative-agreement',
    locationId:this.areaId,occurredAt:new Date().toISOString(),quantity:'3.000',unit:'kg',evidenceRef:`SYN-AT035-${this.offlineCommandId}`};
});

defineStep(/^assert no material effect is committed and the original submission remains auditable\.$/,async function(this:ScopeWorld){
  assert.ok(this.admin&&this.tenantId&&this.offlineCommandId&&this.offlinePayload&&this.projectId);
  const counts=await this.admin.query<{activities:number;events:number;commands:number;payload:Record<string,unknown>;reason:string}>(
    `SELECT (SELECT count(*)::int FROM symphony.activities WHERE tenant_id=$1 AND project_id=$2) activities,
      (SELECT count(*)::int FROM symphony.domain_events WHERE tenant_id=$1 AND aggregate_type='project_activity') events,
      (SELECT count(*)::int FROM symphony.offline_activity_commands WHERE tenant_id=$1 AND command_id=$3) commands,
      (SELECT original_payload FROM symphony.offline_activity_commands WHERE tenant_id=$1 AND command_id=$3) payload,
      (SELECT denial_reason FROM symphony.offline_activity_commands WHERE tenant_id=$1 AND command_id=$3) reason`,
    [this.tenantId,this.projectId,this.offlineCommandId]);
  assert.equal(counts.rows[0]!.activities,0);assert.equal(counts.rows[0]!.events,0);assert.equal(counts.rows[0]!.commands,1);
  for(const [key,value] of Object.entries(this.offlinePayload)) assert.deepEqual(counts.rows[0]!.payload[key],value);
  assert.equal(counts.rows[0]!.reason,'ASSIGNMENT_REVOKED');
  const retry=await this.app!.inject({method:'POST',url:'/activities/offline-sync',headers:{origin:'http://v5-test.local'},payload:{commandId:this.offlineCommandId,activity:this.offlinePayload}});
  assert.equal(retry.statusCode,200);assert.deepEqual(retry.json(),this.response!.json());
  const changedPayload=await this.app!.inject({method:'POST',url:'/activities/offline-sync',headers:{origin:'http://v5-test.local'},
    payload:{commandId:this.offlineCommandId,activity:{...this.offlinePayload,quantity:'4.000'}}});
  assert.equal(changedPayload.statusCode,409);
  const outsiderRetry=await this.app!.inject({method:'POST',url:'/activities/offline-sync',headers:{origin:'http://v5-test.local','x-test-actor':'outsider'},
    payload:{commandId:this.offlineCommandId,activity:this.offlinePayload}});
  assert.equal(outsiderRetry.statusCode,403);
});

defineStep(/^an in-scope action is submitted$/,async function(this:ScopeWorld){
  assert.ok(this.app&&this.projectId&&this.areaId);
  const response=await this.app.inject({method:'POST',url:'/activities',headers:{origin:'http://v5-test.local'},payload:{projectId:this.projectId,
    activityClass:'planting',recordType:'field_activity',agreementBasis:'cooperative-agreement',locationId:this.areaId,
    occurredAt:new Date(Date.now()+60_000).toISOString(),quantity:'10.000',unit:'kg',evidenceRef:'SYN-AT026-CUCUMBER'}});
  this.response=response;if(response.statusCode===201)this.activityId=(response.json() as {activityId:string}).activityId;
});

defineStep(/^it succeeds and records the scope version; out-of-scope or administrative actions are denied$/,async function(this:ScopeWorld){
  assert.ok(this.app&&this.projectId&&this.areaId&&this.memberPersonId&&this.activityId&&this.response);
  assert.equal(this.response.statusCode,201,this.response.body);
  assert.equal((this.response.json() as Record<string,unknown>)['scopeVersion'],1);
  for(const payload of [
    {activityClass:'harvest'}, {recordType:'financial_record'}, {agreementBasis:'unapproved'}, {locationId:randomUUID()},
  ]){
    const denied=await this.app.inject({method:'POST',url:'/activities',headers:{origin:'http://v5-test.local'},payload:{projectId:this.projectId,
      activityClass:'planting',recordType:'field_activity',agreementBasis:'cooperative-agreement',locationId:this.areaId,
      occurredAt:new Date(Date.now()+60_000).toISOString(),quantity:'1.000',unit:'kg',evidenceRef:'SYN-AT026-DENIED',...payload}});
    assert.equal(denied.statusCode,403,denied.body);
  }
  const admin=await this.app.inject({method:'POST',url:`/projects/${this.projectId}/assignments`,headers:{origin:'http://v5-test.local'},
    payload:{personId:this.memberPersonId,role:'self-admin',scope:{projectId:this.projectId,activityClasses:['planting'],recordTypes:['field_activity'],
      operations:['create'],locationIds:[this.areaId],agreementBases:['cooperative-agreement'],effectiveFrom:'2026-01-01T00:00:00.000Z',effectiveUntil:null,restrictions:[]}}});
  assert.equal(admin.statusCode,403,admin.body);
});

defineStep(/^attempt read\/create\/update\/admin actions across allowed and denied dimensions\.$/,async function(this:ScopeWorld){
  assert.ok(this.app&&this.activityId&&this.projectId&&this.memberPersonId&&this.tenantId);
  const read=await this.app.inject({method:'GET',url:`/activities/${this.activityId}`});assert.equal(read.statusCode,200,read.body);
  const outsiderRead=await this.app.inject({method:'GET',url:`/activities/${this.activityId}`,headers:{'x-test-actor':'outsider'}});assert.equal(outsiderRead.statusCode,403);
  const update=await this.app.inject({method:'PATCH',url:`/activities/${this.activityId}`,headers:{origin:'http://v5-test.local'},
    payload:{expectedRevision:1,quantity:'11.000',evidenceRef:'SYN-AT026-CORRECTION',reason:'Synthetic correction'}});
  assert.equal(update.statusCode,200,update.body);assert.equal((update.json() as Record<string,unknown>)['revision'],2);
  const deniedUpdate=await this.app.inject({method:'PATCH',url:`/activities/${this.activityId}`,headers:{origin:'http://v5-test.local','x-test-actor':'outsider'},
    payload:{expectedRevision:2,quantity:'12.000',evidenceRef:'SYN-AT026-UNAUTHORIZED',reason:'Unauthorized correction'}});
  assert.equal(deniedUpdate.statusCode,403);
  const privileged=await this.app.inject({method:'POST',url:`/projects/${this.projectId}/assignments`,headers:{origin:'http://v5-test.local'},
    payload:{personId:this.memberPersonId,role:'admin-attempt',scope:{projectId:this.projectId,activityClasses:['planting'],recordTypes:['field_activity'],
      operations:['create'],locationIds:[this.areaId],agreementBases:['cooperative-agreement'],effectiveFrom:'2026-01-01T00:00:00.000Z',effectiveUntil:null,restrictions:[]}}});
  assert.equal(privileged.statusCode,403);
  const crossTenant=await this.app.inject({method:'POST',url:'/activities',headers:{origin:'http://v5-test.local','x-test-actor':'foreign-tenant'},
    payload:{projectId:this.projectId,activityClass:'planting',recordType:'field_activity',agreementBasis:'cooperative-agreement',locationId:this.areaId,
      occurredAt:new Date(Date.now()+60_000).toISOString(),quantity:'1.000',unit:'kg',evidenceRef:'SYN-AT026-CROSS-TENANT'}});
  assert.equal(crossTenant.statusCode,404);
  const persisted=await this.admin!.query<{activities:number;revisions:number}>(
    `SELECT (SELECT count(*)::int FROM symphony.activities WHERE tenant_id=$1 AND project_id=$2) AS activities,
      (SELECT count(*)::int FROM symphony.activity_revisions WHERE tenant_id=$1 AND activity_id=$3) AS revisions`,[this.tenantId,this.projectId,this.activityId]);
  assert.deepEqual(persisted.rows[0],{activities:1,revisions:1});
});

defineStep(/^an authorised officer changes the scope$/,async function(this:ScopeWorld){
  assert.ok(this.app&&this.projectId&&this.areaId&&this.assignmentId);
  this.transitionAt=new Date(Date.now()-30_000).toISOString();
  const changed=await this.app.inject({method:'PATCH',url:`/projects/${this.projectId}/assignments/${this.assignmentId}/scope`,
    headers:{origin:'http://v5-test.local','x-test-actor':'officer'},payload:{reason:'Synthetic AT-034 effective-time transition',scope:{
      projectId:this.projectId,activityClasses:['harvest'],recordTypes:['field_activity'],operations:['create'],locationIds:[this.areaId],
      agreementBases:['cooperative-agreement'],effectiveFrom:this.transitionAt,effectiveUntil:null,restrictions:[]}}});
  assert.equal(changed.statusCode,200,changed.body);
  assert.equal((changed.json() as Record<string,unknown>)['assignmentVersion'],2);
});

defineStep(/^version 1 remains immutable and version 2 becomes effective at the declared time$/,async function(this:ScopeWorld){
  assert.ok(this.admin&&this.tenantId&&this.assignmentId&&this.transitionAt);
  const versions=await this.admin.query<{assignment_version:number;contribution_scope:{activityClasses:string[];effectiveFrom:string}}>(
    `SELECT assignment_version,contribution_scope FROM symphony.project_assignment_versions
      WHERE tenant_id=$1 AND assignment_id=$2 ORDER BY assignment_version`,[this.tenantId,this.assignmentId]);
  assert.equal(versions.rows.length,2);
  assert.equal(versions.rows[0]!.contribution_scope.activityClasses[0],'planting');
  assert.equal(versions.rows[0]!.contribution_scope.effectiveFrom,'2026-01-01T00:00:00.000Z');
  assert.equal(versions.rows[1]!.contribution_scope.activityClasses[0],'harvest');
  assert.equal(versions.rows[1]!.contribution_scope.effectiveFrom,this.transitionAt);
  const client=await this.appPool!.connect();
  try{
    await client.query('BEGIN');await client.query("SELECT set_config('app.tenant_id',$1,true)",[this.tenantId]);
    await assert.rejects(client.query(`UPDATE symphony.project_assignment_versions SET active=false WHERE tenant_id=$1 AND assignment_id=$2 AND assignment_version=1`,
      [this.tenantId,this.assignmentId]),(error:unknown)=>typeof error==='object'&&error!==null&&'code' in error&&(error as {code:string}).code==='42501');
  }finally{await client.query('ROLLBACK').catch(()=>undefined);client.release();}
});

defineStep(/^assert actions before and after the change reference the correct scope version\.$/,async function(this:ScopeWorld){
  assert.ok(this.app&&this.projectId&&this.areaId&&this.transitionAt);
  const create=async(activityClass:string,occurredAt:string,evidenceRef:string)=>this.app!.inject({method:'POST',url:'/activities',
    headers:{origin:'http://v5-test.local'},payload:{projectId:this.projectId,activityClass,recordType:'field_activity',
      agreementBasis:'cooperative-agreement',locationId:this.areaId,occurredAt,quantity:'1.000',unit:'kg',evidenceRef}});
  const beforeAt=new Date(Date.parse(this.transitionAt)-1_000).toISOString();
  const afterAt=new Date(Date.parse(this.transitionAt)+1_000).toISOString();
  const before=await create('planting',beforeAt,'SYN-AT034-BEFORE');
  const after=await create('harvest',afterAt,'SYN-AT034-AFTER');
  assert.equal(before.statusCode,201,before.body);assert.equal((before.json() as Record<string,unknown>)['scopeVersion'],1);
  assert.equal(after.statusCode,201,after.body);assert.equal((after.json() as Record<string,unknown>)['scopeVersion'],2);
  const wrongHistorical=await create('planting',afterAt,'SYN-AT034-OUTSIDE');
  assert.equal(wrongHistorical.statusCode,403);
});
