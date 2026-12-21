import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { After, defineStep, setDefaultTimeout, setWorldConstructor, World } from '@cucumber/cucumber';
import pg from 'pg';
import { buildApiServer } from '../../../../../apps/api/src/server.js';
import type { ApiRuntimeConfig } from '../../../../../apps/api/src/runtime-config.js';
import { PostgresProjectAssignmentRepository } from '../../../../../apps/api/src/project-assignment-repository.js';
import { PostgresActivityRecordRepository } from '../../../../../apps/api/src/activity-repository.js';
import { PostgresSiteRepository } from '../../../../../apps/api/src/site-repository.js';
import { createProjectAssignmentRoutes } from '../../../../../apps/api/src/routes/project-assignments.js';
import { createActivityRoutes } from '../../../../../apps/api/src/routes/activities.js';
import { PostgresSharedAllocationRepository } from '../../../../../apps/api/src/shared-allocation-repository.js';
import { createSharedAllocationRoutes } from '../../../../../apps/api/src/routes/shared-allocations.js';

setDefaultTimeout(30_000);

interface ContributionEvidence { person_id: string; site_area_id: string; quantity: string; unit: string; evidence_ref: string; location_quantity: string; participant_evidence: string }
interface ActivityAttributionWorld extends World {
  app?: ReturnType<typeof buildApiServer>; admin?: pg.Pool; appPool?: pg.Pool; tenantId?: string; projectId?: string;
  areaIds?: string[]; memberPersonIds?: string[]; activityId?: string; response?: { statusCode: number; body: string; json(): unknown };
  evidence?: ContributionEvidence[];
  sharedAllocation?: {statusCode:number;body:string;json():unknown};
  residualResponse?: {statusCode:number;body:string;json():unknown};
  secondProjectId?: string;
}
class V5ActivityAttributionWorld extends World implements ActivityAttributionWorld {}
setWorldConstructor(V5ActivityAttributionWorld);

After({ tags: '@AT-009 or @AT-032 or @AT-033' }, async function (this: ActivityAttributionWorld) {
  await Promise.all([this.app?.close(), this.admin?.end(), this.appPool?.end()]);
});

defineStep(/^(?:a project with multiple linked sites|a project spanning two sites and several assigned members)$/, async function (this: ActivityAttributionWorld) {
  const adminUrl = process.env['PHASE1_TEST_ADMIN_DATABASE_URL']; const appUrl = process.env['PHASE1_TEST_APP_DATABASE_URL'];
  assert.ok(adminUrl && appUrl, 'AT-009/AT-032 require synthetic PostgreSQL administrator and application URLs.');
  process.env['DATA_MODE'] = 'test'; process.env['SYNTHETIC_ONLY'] = 'true';
  const tenantId=randomUUID(), organizationId=randomUUID(), officerUserId=randomUUID(), officerPersonId=randomUUID();
  const memberUserIds=[randomUUID(),randomUUID()]; const memberPersonIds=[randomUUID(),randomUUID()]; const enterpriseId=randomUUID();
  this.tenantId=tenantId; this.projectId=randomUUID(); this.secondProjectId=randomUUID(); this.areaIds=[randomUUID(),randomUUID(),randomUUID()]; this.memberPersonIds=memberPersonIds;
  this.admin=new pg.Pool({connectionString:adminUrl,max:1}); this.appPool=new pg.Pool({connectionString:appUrl,max:2});
  await this.admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)',[tenantId,`synthetic-wp503-attribution-${tenantId}`]);
  await this.admin.query("SELECT set_config('app.tenant_id',$1,false)",[tenantId]);
  await this.admin.query("INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,'Synthetic attribution cooperative','active','cooperative')",[organizationId,tenantId]);
  await this.admin.query(`INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status)
    VALUES($1,$4,$5,$5,'active'),($2,$4,$6,$6,'active'),($3,$4,$7,$7,'active')`,
    [officerUserId,memberUserIds[0],memberUserIds[1],tenantId,`${officerUserId}@example.invalid`,`${memberUserIds[0]}@example.invalid`,`${memberUserIds[1]}@example.invalid`]);
  await this.admin.query(`INSERT INTO symphony.persons(id,tenant_id,pseudonym_id)
    VALUES($1,$4,$5),($2,$4,$6),($3,$4,$7)`,
    [officerPersonId,memberPersonIds[0],memberPersonIds[1],tenantId,`officer-${officerPersonId}`,`member-${memberPersonIds[0]}`,`member-${memberPersonIds[1]}`]);
  await this.admin.query(`INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id)
    VALUES($1,$2,$3,'synthetic-attribution-officer',$2),($1,$4,$5,'synthetic-attribution-member-one',$2),($1,$6,$7,'synthetic-attribution-member-two',$2)`,
    [tenantId,officerUserId,officerPersonId,memberUserIds[0],memberPersonIds[0],memberUserIds[1],memberPersonIds[1]]);
  for(const personId of [officerPersonId,...memberPersonIds]) await this.admin.query(
    `INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref)
      VALUES($1,$2,$3,'active',clock_timestamp(),'synthetic-attribution-fixture')`,[tenantId,organizationId,personId]);
  const chair=await this.admin.query<{id:string}>("SELECT id FROM symphony.position_catalog WHERE code='chairperson' AND active LIMIT 1");
  await this.admin.query(`INSERT INTO symphony.appointments(organization_id,person_id,position_id,started_at,source_ref)
    VALUES($1,$2,$3,transaction_timestamp(),'synthetic-attribution-authority')`,[organizationId,officerPersonId,chair.rows[0]!.id]);
  await this.admin.query(`INSERT INTO symphony.enterprise_profiles(id,tenant_id,legal_form,legal_person,competent_registrar,registration_evidence_ref)
    VALUES($1,$2,'cooperative',true,'competent_cooperative_registrar','SYN-AT009-OWNER')`,[enterpriseId,tenantId]);
  await this.admin.query(`INSERT INTO symphony.projects(id,tenant_id,organization_id,owner_profile_id,owner_kind,owner_enterprise_profile_id,created_by_actor_id)
    VALUES($1,$2,$3,$4,'cooperative',$4,$5),($6,$2,$3,$4,'cooperative',$4,$5)`,[this.projectId,tenantId,organizationId,enterpriseId,officerUserId,this.secondProjectId]);

  const sites=new PostgresSiteRepository(this.appPool);
  for(let index=0;index<3;index+=1){
    const areaId=this.areaIds[index]!;
    const offset=index*0.01;
    const site=await sites.create({tenantId,actorUserId:officerUserId,creatorProfileId:officerPersonId,
      description:`Synthetic attribution site ${index+1}`,geometry:{type:'Polygon',coordinates:[[[28+offset,-15],[28.002+offset,-15],[28.002+offset,-15.002],[28+offset,-15.002],[28+offset,-15]]]},
      areaHectares:0.1,use:'agriculture',source:'synthetic_coordinate_fixture',effectiveFrom:'2026-01-01',
      areas:[{areaId,name:`Synthetic attribution area ${index+1}`,areaHectares:0.1,use:'crop_production'}],
      authorities:[{holderId:officerPersonId,grantor:'Synthetic holder',coveredArea:areaId,evidenceType:'synthetic_test',evidenceRef:`SYN-${areaId}`,validationStatus:'pending_review'}]});
    const authorityId=String((site.authorities as Array<Record<string,unknown>>)[0]!.authorityId); const siteId=String(site.siteId);
    await sites.attestAuthority({tenantId,actorUserId:officerUserId,authorityId,decision:'holder_confirmed',reason:'Synthetic AT-009/AT-032 fixture'});
    if(index<2) {
      await sites.linkProjectSite({tenantId,actorUserId:officerUserId,projectId:this.projectId,siteId,authorityId,siteUseRole:'activity_hub'});
    }
  }
  let actorUserId=memberUserIds[0]!;
  this.app=buildApiServer({config:{dataMode:'test',runtimeProfile:'test',host:'127.0.0.1',port:0,publicOrigin:'http://v5-test.local'} as ApiRuntimeConfig,
    routes:{authorize:async(request)=>{actorUserId=request.headers['x-test-actor']==='officer'?officerUserId:
        request.headers['x-test-actor']==='member-two'?memberUserIds[1]!:memberUserIds[0]!;
      request.authSession={tenantId,userId:actorUserId,sessionId:'wp-v5-03-attribution'} as never;return undefined;},verifyCsrf:async()=>true,
      projectAssignments:createProjectAssignmentRoutes(new PostgresProjectAssignmentRepository(this.appPool)),
      activities:createActivityRoutes(new PostgresActivityRecordRepository(this.appPool)),
      sharedAllocations:createSharedAllocationRoutes(new PostgresSharedAllocationRepository(this.appPool))}});
  await this.app.ready();
  const scope={projectId:this.projectId,activityClasses:['harvest'],recordTypes:['field_activity'],operations:['create'],locationIds:this.areaIds,
    agreementBases:['cooperative-agreement'],effectiveFrom:'2026-01-01T00:00:00.000Z',effectiveUntil:null,restrictions:[]};
  for(const personId of memberPersonIds){
    const response=await this.app.inject({method:'POST',url:`/projects/${this.projectId}/assignments`,headers:{origin:'http://v5-test.local','x-test-actor':'officer'},
      payload:{personId,role:'field_contributor',scope}});
    assert.equal(response.statusCode,201,response.body);
  }
});

defineStep(/^member contributions and shared project costs are recorded using declared bases$/,async function(this:ActivityAttributionWorld){
  assert.ok(this.app&&this.admin&&this.projectId&&this.secondProjectId&&this.areaIds&&this.memberPersonIds&&this.tenantId);
  const [first,second]=this.areaIds;const occurredAt=new Date(Date.now()+60_000).toISOString();
  const activity=await this.app.inject({method:'POST',url:'/activities',headers:{origin:'http://v5-test.local'},payload:{projectId:this.projectId,
    activityClass:'harvest',recordType:'field_activity',agreementBasis:'cooperative-agreement',locationId:first,occurredAt,
    quantity:'10.000',unit:'kg',evidenceRef:'SYN-AT033-ACTIVITY',
    locations:[{locationId:first,quantity:'6.000',unit:'kg',evidenceRef:'SYN-AT033-SITE1'},
      {locationId:second,quantity:'4.000',unit:'kg',evidenceRef:'SYN-AT033-SITE2'}],
    participants:this.memberPersonIds.map((personId,index)=>({personId,role:'field_contributor',contributionType:'harvest_kg',evidenceRef:`SYN-AT033-M${index+1}`})),
    contributions:[{personId:this.memberPersonIds[0],locationId:first,measureCode:'harvest_kg',quantity:'2.000',unit:'kg',evidenceRef:'SYN-AT033-M1-S1'},
      {personId:this.memberPersonIds[0],locationId:second,measureCode:'harvest_kg',quantity:'1.000',unit:'kg',evidenceRef:'SYN-AT033-M1-S2'},
      {personId:this.memberPersonIds[1],locationId:first,measureCode:'harvest_kg',quantity:'3.000',unit:'kg',evidenceRef:'SYN-AT033-M2-S1'},
      {personId:this.memberPersonIds[1],locationId:second,measureCode:'harvest_kg',quantity:'4.000',unit:'kg',evidenceRef:'SYN-AT033-M2-S2'}]}});
  assert.equal(activity.statusCode,201,activity.body);this.activityId=(activity.json() as {activityId:string}).activityId;
  const sourceEventId=randomUUID(),resourceId=randomUUID();
  this.sharedAllocation=await this.app.inject({method:'POST',url:'/shared-allocations',headers:{origin:'http://v5-test.local','x-test-actor':'officer'},payload:{
    source:{sourceEventId,resourceId,occurredAt},basis:{kind:'direct',unit:'USD',total:'100.00'},
    allocations:[{projectId:this.projectId,amount:'65.00'},{projectId:this.secondProjectId,amount:'35.00'}]}});
  assert.equal(this.sharedAllocation.statusCode,201,this.sharedAllocation.body);
  this.residualResponse=await this.app.inject({method:'POST',url:'/shared-allocations',headers:{origin:'http://v5-test.local','x-test-actor':'officer'},payload:{
    source:{sourceEventId:randomUUID(),resourceId,occurredAt},basis:{kind:'direct',unit:'USD',total:'100.00'},
    allocations:[{projectId:this.projectId,amount:'65.00'},{projectId:this.secondProjectId,amount:'30.00'}]}});
  assert.equal(this.residualResponse.statusCode,422,this.residualResponse.body);
});

defineStep(/^member and location quantities reconcile to the activity source and project cost lines reconcile to their source amount$/,async function(this:ActivityAttributionWorld){
  assert.ok(this.admin&&this.tenantId&&this.projectId&&this.secondProjectId&&this.activityId&&this.sharedAllocation&&this.residualResponse);
  const sums=await this.admin.query<{members:string;locations:string;costs:string}>(
    `SELECT (SELECT sum(quantity)::text FROM symphony.member_contributions WHERE tenant_id=$1 AND activity_id=$2) members,
      (SELECT sum(quantity)::text FROM symphony.activity_locations WHERE tenant_id=$1 AND activity_id=$2) locations,
      (SELECT sum(l.amount)::text FROM symphony.shared_allocation_lines l JOIN symphony.shared_allocation_versions v
        ON v.tenant_id=l.tenant_id AND v.id=l.allocation_version_id WHERE l.tenant_id=$1
        AND v.allocation_id=($3::jsonb->>'allocationId')::uuid AND v.version=1) costs`,
    [this.tenantId,this.activityId,JSON.stringify(this.sharedAllocation.json())]);
  assert.deepEqual(sums.rows[0],{members:'10.000',locations:'10.000',costs:'100.00000000'});
});

defineStep(/^assert unallocated residuals are visible and cannot be silently dropped\.$/,function(this:ActivityAttributionWorld){
  assert.ok(this.residualResponse);assert.deepEqual(this.residualResponse.json(),{code:'UNALLOCATED_RESIDUAL',
    reconciliation:{reconciled:false,source:'100.00',allocated:'95.00',residual:'5.00',unit:'USD',basis:'direct'}});
});

defineStep(/^(?:one activity is recorded across two sites and involves several assigned members|an activity is recorded across both sites)$/, async function(this:ActivityAttributionWorld){
  assert.ok(this.app&&this.projectId&&this.areaIds&&this.memberPersonIds);
  const occurredAt=new Date(Date.now()+60_000).toISOString(); const [first,second]=this.areaIds;
  const response=await this.app.inject({method:'POST',url:'/activities',headers:{origin:'http://v5-test.local'},payload:{
    projectId:this.projectId,activityClass:'harvest',recordType:'field_activity',agreementBasis:'cooperative-agreement',
    locationId:first,occurredAt,quantity:'10.000',unit:'kg',evidenceRef:'SYN-AT009-AT032-TOTAL',
    locations:[{locationId:first,quantity:'6.000',unit:'kg',evidenceRef:'SYN-AT009-SITE-ONE'},
      {locationId:second,quantity:'4.000',unit:'kg',evidenceRef:'SYN-AT009-SITE-TWO'}],
    participants:this.memberPersonIds.map((personId,index)=>({personId,role:'field_contributor',contributionType:'harvest_kg',evidenceRef:`SYN-AT009-MEMBER-${index+1}`})),
    contributions:[
      {personId:this.memberPersonIds[0],locationId:first,measureCode:'harvest_kg',quantity:'2.000',unit:'kg',evidenceRef:'SYN-M1-S1'},
      {personId:this.memberPersonIds[0],locationId:second,measureCode:'harvest_kg',quantity:'1.000',unit:'kg',evidenceRef:'SYN-M1-S2'},
      {personId:this.memberPersonIds[1],locationId:first,measureCode:'harvest_kg',quantity:'3.000',unit:'kg',evidenceRef:'SYN-M2-S1'},
      {personId:this.memberPersonIds[1],locationId:second,measureCode:'harvest_kg',quantity:'4.000',unit:'kg',evidenceRef:'SYN-M2-S2'},
    ]}});
  this.response=response; assert.equal(response.statusCode,201,response.body);
  this.activityId=(response.json() as {activityId:string}).activityId;
});

async function readAttribution(this:ActivityAttributionWorld){
  assert.ok(this.admin&&this.tenantId&&this.activityId);
  const result=await this.admin.query<ContributionEvidence>(
    `SELECT ap.person_id,al.site_area_id,mc.quantity::text,mc.unit,mc.evidence_ref,al.quantity::text AS location_quantity,ap.evidence_ref AS participant_evidence
       FROM symphony.member_contributions mc
       JOIN symphony.activity_locations al ON al.tenant_id=mc.tenant_id AND al.activity_id=mc.activity_id AND al.id=mc.activity_location_id
       JOIN symphony.activity_participants ap ON ap.tenant_id=mc.tenant_id AND ap.activity_id=mc.activity_id AND ap.id=mc.activity_participant_id
      WHERE mc.tenant_id=$1 AND mc.activity_id=$2 ORDER BY ap.person_id,al.site_area_id`,[this.tenantId,this.activityId]);
  this.evidence=result.rows; return result.rows;
}

defineStep(/^the activity has multiple location and participant links with attributable quantities\/evidence$/, async function(this:ActivityAttributionWorld){
  assert.ok(this.admin&&this.tenantId&&this.activityId&&this.areaIds&&this.memberPersonIds);
  const links=await this.admin.query<{locations:number;participants:number}>(
    `SELECT (SELECT count(*)::int FROM symphony.activity_locations WHERE tenant_id=$1 AND activity_id=$2) AS locations,
      (SELECT count(*)::int FROM symphony.activity_participants WHERE tenant_id=$1 AND activity_id=$2) AS participants`,[this.tenantId,this.activityId]);
  assert.deepEqual(links.rows[0],{locations:2,participants:2});
  const rows=await readAttribution.call(this);
  assert.equal(rows.length,4);
  assert.deepEqual(rows.map((row)=>`${row.person_id}:${row.site_area_id}`).sort(),
    this.memberPersonIds.flatMap((personId)=>this.areaIds!.slice(0,2).map((areaId)=>`${personId}:${areaId}`)).sort());
  assert.ok(rows.every((row)=>row.evidence_ref.startsWith('SYN-M')&&row.unit==='kg'&&row.participant_evidence.startsWith('SYN-AT009-MEMBER-')));
});

defineStep(/^the activity has separate location and member participation links with quantities and evidence$/, async function(this:ActivityAttributionWorld){
  assert.ok(this.areaIds&&this.activityId&&this.admin&&this.tenantId);
  const locations=await this.admin.query<{site_area_id:string;quantity:string;unit:string;evidence_ref:string}>(
    `SELECT site_area_id,quantity::text,unit,evidence_ref FROM symphony.activity_locations WHERE tenant_id=$1 AND activity_id=$2 ORDER BY site_area_id`,[this.tenantId,this.activityId]);
  const participants=await this.admin.query<{count:number}>(
    `SELECT count(*)::int AS count FROM symphony.activity_participants WHERE tenant_id=$1 AND activity_id=$2`,[this.tenantId,this.activityId]);
  assert.deepEqual(locations.rows.map((row)=>({area:row.site_area_id,quantity:row.quantity,unit:row.unit,evidence:row.evidence_ref})),
    this.areaIds!.slice(0,2).map((area,index)=>({area,quantity:index===0?'6.000':'4.000',unit:'kg',evidence:index===0?'SYN-AT009-SITE-ONE':'SYN-AT009-SITE-TWO'})).sort((a,b)=>a.area.localeCompare(b.area)));
  assert.equal(participants.rows[0]?.count,2);
  assert.equal((await readAttribution.call(this)).length,4);
});

defineStep(/^assert each member\/location contribution can be reported independently\.$/, async function(this:ActivityAttributionWorld){
  const rows=await readAttribution.call(this);
  assert.deepEqual(rows.map((row)=>Number(row.quantity)).sort((a,b)=>a-b),[1,2,3,4]);
  assert.equal(new Set(rows.map((row)=>row.evidence_ref)).size,4);
});

defineStep(/^assert a location outside the project geography is rejected\.$/, async function(this:ActivityAttributionWorld){
  assert.ok(this.app&&this.response&&this.areaIds&&this.memberPersonIds&&this.admin&&this.tenantId&&this.projectId);
  const outsideAreaId=this.areaIds[2]!;
  const outside=await this.app.inject({method:'POST',url:'/activities',headers:{origin:'http://v5-test.local'},payload:{
    projectId:this.projectId,activityClass:'harvest',recordType:'field_activity',agreementBasis:'cooperative-agreement',locationId:this.areaIds[0],
    occurredAt:new Date(Date.now()+60_000).toISOString(),quantity:'1.000',unit:'kg',evidenceRef:'SYN-AT032-OUTSIDE',
    locations:[{locationId:outsideAreaId,quantity:'1.000',unit:'kg',evidenceRef:'SYN-AT032-OUTSIDE'}],
    participants:[{personId:this.memberPersonIds[0],role:'field_contributor',contributionType:'harvest_kg',evidenceRef:'SYN-AT032-MEMBER'}],
    contributions:[{personId:this.memberPersonIds[0],locationId:outsideAreaId,measureCode:'harvest_kg',quantity:'1.000',unit:'kg',evidenceRef:'SYN-AT032-OUTSIDE'}]}});
  assert.equal(outside.statusCode,403,outside.body);
  const count=await this.admin.query<{activities:number;locations:number;participants:number;contributions:number}>(
    `SELECT (SELECT count(*)::int FROM symphony.activities WHERE tenant_id=$1 AND project_id=$2) AS activities,
      (SELECT count(*)::int FROM symphony.activity_locations WHERE tenant_id=$1) AS locations,
      (SELECT count(*)::int FROM symphony.activity_participants WHERE tenant_id=$1) AS participants,
      (SELECT count(*)::int FROM symphony.member_contributions WHERE tenant_id=$1) AS contributions`,[this.tenantId,this.projectId]);
  assert.deepEqual(count.rows[0],{activities:1,locations:2,participants:2,contributions:4});
});
