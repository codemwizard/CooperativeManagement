import assert from 'node:assert/strict';
import { After, Before, defineStep, World, setWorldConstructor } from '@cucumber/cucumber';
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { PostgresSiteRepository } from '../../../../../apps/api/src/site-repository.js';

type Project={id:string;assessmentId?:string};
type RegisteredSite={id:string;areaId:string;authorityId:string;hectares:number};
interface GeoWorld extends World {
  scenarioId:string;admin:pg.Pool;app:pg.Pool;repo:PostgresSiteRepository;tenantId:string;orgId:string;personId:string;userId:string;profileId:string;
  projects:Project[];sites:RegisteredSite[];lastAssessment?:Record<string,unknown>;lastReview?:Record<string,unknown>;lastTransition?:Record<string,unknown>;
  data?:Record<string,unknown>;
}
class WPV502World extends World implements Partial<GeoWorld>{}
setWorldConstructor(WPV502World);

function polygon(west:number,south:number,size:number){return {type:'Polygon',coordinates:[[[west,south],[west+size,south],[west+size,south-size],[west,south-size],[west,south]]]};}
const q=(pool:pg.Pool,sql:string,values:unknown[]=[])=>pool.query(sql,values);

Before(async function(this:GeoWorld,{pickle}){
  process.env['DATA_MODE']='test';process.env['SYNTHETIC_ONLY']='true';
  this.scenarioId=pickle.tags.map(t=>t.name.slice(1)).find(t=>/^AT-0(?:06|07|11|30|31|59|78)$/.test(t))!;
  const adminUrl=process.env['PHASE1_TEST_ADMIN_DATABASE_URL'];const appUrl=process.env['PHASE1_TEST_APP_DATABASE_URL'];
  assert.ok(adminUrl&&appUrl,'WP-V5-02 behavior acceptance requires isolated PostgreSQL administrator and application URLs.');
  this.admin=new pg.Pool({connectionString:adminUrl,max:1});this.app=new pg.Pool({connectionString:appUrl,max:2});this.repo=new PostgresSiteRepository(this.app);
  this.tenantId=randomUUID();this.orgId=randomUUID();this.personId=randomUUID();this.userId=randomUUID();this.profileId=randomUUID();
  this.projects=[];this.sites=[];this.data={};
  await q(this.admin,'INSERT INTO symphony.tenants(id,name) VALUES($1,$2)',[this.tenantId,`synthetic-wp502-${this.tenantId}`]);
  await q(this.admin,"SELECT set_config('app.tenant_id',$1,false)",[this.tenantId]);
  await q(this.admin,"INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,'Synthetic WP02 cooperative','active','cooperative')",[this.orgId,this.tenantId]);
  await q(this.admin,"INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$2,$3,$3,'active')",[this.userId,this.tenantId,`${this.userId}@example.invalid`]);
  await q(this.admin,'INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3)',[this.personId,this.tenantId,`wp502-${this.personId}`]);
  await q(this.admin,"INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id) VALUES($1,$2,$3,'synthetic-wp502-actor',$2)",[this.tenantId,this.userId,this.personId]);
  await q(this.admin,"INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref) VALUES($1,$2,$3,'active',now(),'synthetic-wp502-member')",[this.tenantId,this.orgId,this.personId]);
  await q(this.admin,"INSERT INTO symphony.member_operating_profiles(id,tenant_id,person_id,organization_id,identity_evidence_ref) VALUES($1,$2,$3,$4,'SYN-WP502-PROFILE')",[this.profileId,this.tenantId,this.personId,this.orgId]);
  const chair=await q(this.admin,"SELECT id FROM symphony.position_catalog WHERE code='chairperson' AND active LIMIT 1");
  await q(this.admin,"INSERT INTO symphony.appointments(organization_id,person_id,position_id,started_at,source_ref) VALUES($1,$2,$3,now(),'SYN-WP502-CHAIR')",[this.orgId,this.personId,chair.rows[0]!.id]);
  const n=this.scenarioId==='AT-059'?10:this.scenarioId==='AT-006'?5:4;
  for(let i=0;i<n;i++){const id=randomUUID();await q(this.admin,`INSERT INTO symphony.projects(id,tenant_id,organization_id,owner_profile_id,owner_kind,owner_member_profile_id,created_by_actor_id)
    VALUES($1,$2,$3,$4,'member',$4,$5)`,[id,this.tenantId,this.orgId,this.profileId,this.userId]);this.projects.push({id});}
});

After(async function(this:GeoWorld){await Promise.all([this.admin?.end(),this.app?.end()]);});

async function createSite(w:GeoWorld,geometry:Record<string,unknown>,options:{role?:'core'|'activity_hub'|'both';project?:number;authority?:'confirm'|'withdraw'|'pending';areaId?:string;source?:string;water?:boolean;responsible?:boolean;holderId?:string}={}):Promise<RegisteredSite>{
  const project=w.projects[options.project??0]!;const areaId=options.areaId??randomUUID();
  const result=await w.repo.create({tenantId:w.tenantId,actorUserId:w.userId,creatorProfileId:w.personId,description:'Synthetic acceptance site',geometry,
    areaHectares:1,use:'agriculture',source:options.source??'synthetic_boundary_survey',effectiveFrom:'2026-01-01',
    areas:[{areaId,name:'Synthetic acceptance area',areaHectares:1,use:'crop_production',source:options.source??'synthetic_boundary_survey',effectiveFrom:'2026-01-01'}],
    authorities:[{holderId:options.holderId??w.personId,grantor:'Synthetic grantor',coveredArea:areaId,evidenceType:'synthetic_lease',evidenceRef:`SYN-${areaId}`,
      validationStatus:'pending_review',effectiveFrom:'2026-01-01',permittedUse:'crop_production',conditions:[]}],
    ...(options.water?{waterSources:[{areaId,sourceKind:'rainwater_harvesting',description:'Synthetic capture-only source',provenanceRef:'SYN-WATER-078',effectiveFrom:'2026-01-01'}]}:{}),
    ...(options.responsible?{responsibleParties:[{areaId,personId:w.personId,evidenceRef:'SYN-CUSTODIAN-078',effectiveFrom:'2026-01-01'}]}:{})});
  const authorityId=String((result.authorities as Array<Record<string,unknown>>)[0]!.authorityId);
  if(options.authority==='confirm'||options.authority==='withdraw')await w.repo.attestAuthority({tenantId:w.tenantId,actorUserId:w.userId,authorityId,
    decision:options.authority==='confirm'?'holder_confirmed':'holder_withdrawn',reason:'Synthetic authority acceptance fixture'});
  await w.repo.linkProjectSite({tenantId:w.tenantId,actorUserId:w.userId,projectId:project.id,siteId:String(result.siteId),authorityId,siteUseRole:options.role??'core'});
  const site={id:String(result.siteId),areaId,authorityId,hectares:Number(result.areaHectares)};w.sites.push(site);return site;
}
async function assess(w:GeoWorld,index=0){const result=await w.repo.assessEligibility({tenantId:w.tenantId,actorUserId:w.userId,projectId:w.projects[index]!.id});w.projects[index]!.assessmentId=String(result.assessmentId);return result;}
async function persistCount(w:GeoWorld,table:string,siteId:string){assert.ok(['site_water_sources','site_responsible_parties'].includes(table));const r=await q(w.admin,`SELECT count(*)::int AS count FROM symphony.${table} WHERE tenant_id=$1 AND site_id=$2::uuid`,[w.tenantId,siteId]);return r.rows[0]!.count as number;}

const runBehaviorStep=async function(this:GeoWorld,text:string){
  const id=this.scenarioId;const p=this.projects;const base=28+((Number.parseInt(id.slice(-3),10)%50)/1000);
  if(id==='AT-006'){
    if(text.startsWith('a cooperative project creator')){await createSite(this,polygon(base,-15,0.004),{authority:'confirm'});}
    else if(text.startsWith('an authorised actor links')){
      for(let i=0;i<3;i++)await createSite(this,polygon(base+0.03+i*0.02,-15,0.002),{role:'activity_hub',authority:'confirm'});
      this.lastAssessment=await assess(this);
    }else if(text.startsWith('the project operates')){
      assert.equal(this.sites.length,4);assert.equal(this.lastAssessment?.['qualifies'],true);
      const components=this.lastAssessment?.['components'] as Array<Record<string,unknown>>;
      assert.equal(components.length,1,'activity hubs must be excluded from the eligibility assessment components');
      assert.equal((await q(this.admin,"SELECT count(*)::int count FROM symphony.project_sites WHERE tenant_id=$1 AND project_id=$2",[this.tenantId,p[0]!.id])).rows[0]!.count,4);
    }else if(text.startsWith('assert no single-anchor')){
      const rows=await q(this.admin,"SELECT ps.site_use_role,COALESCE(att.decision,'pending_review') authority FROM symphony.project_sites ps LEFT JOIN LATERAL (SELECT decision FROM symphony.land_use_authority_attestations WHERE tenant_id=ps.tenant_id AND authority_id=ps.land_use_authority_id ORDER BY version DESC LIMIT 1) att ON true WHERE ps.tenant_id=$1 AND ps.project_id=$2 ORDER BY ps.site_use_role",[this.tenantId,p[0]!.id]);
      assert.equal(rows.rowCount,4);assert.equal(rows.rows.filter(r=>r.site_use_role==='ACTIVITY_HUB').length,3);assert.ok(rows.rows.every(r=>r.authority==='holder_confirmed'));
      assert.equal((this.lastAssessment?.['qualifyingHectares'] as number)>=5,true);
    }else throw new Error(`AT-006 unexpected step: ${text}`);return;
  }
  if(id==='AT-007'){
    if(text==='one site with separately demarcated areas')this.sites[0]=await createSite(this,polygon(base,-15,0.004),{authority:'confirm'});
    else if(text==='two distinct projects link to that site/areas'){
      const shared=this.sites[0]!;const authority=await this.repo.recordAuthority({tenantId:this.tenantId,actorUserId:this.userId,siteId:shared.id,areaId:shared.areaId,
        holderId:this.personId,grantor:'Synthetic second-project grantor',evidenceType:'synthetic_lease',evidenceRef:'SYN-AT007-2',effectiveFrom:'2026-01-01'});
      await this.repo.attestAuthority({tenantId:this.tenantId,actorUserId:this.userId,authorityId:String(authority.authorityId),decision:'holder_confirmed',reason:'Second project authority'});
      await this.repo.linkProjectSite({tenantId:this.tenantId,actorUserId:this.userId,projectId:p[1]!.id,siteId:shared.id,authorityId:String(authority.authorityId),siteUseRole:'core'});
    }else if(text==='both projects are valid and remain separately owned and scoped'){
      const linked=await q(this.admin,'SELECT project_id FROM symphony.project_sites WHERE tenant_id=$1 AND site_id=$2 ORDER BY project_id',[this.tenantId,this.sites[0]!.id]);assert.equal(linked.rowCount,2);
      assert.notEqual(p[0]!.id,p[1]!.id);
      await this.repo.recordFunding({tenantId:this.tenantId,actorUserId:this.userId,projectId:p[0]!.id,fundingSource:'synthetic-chilli-grant',amount:100,currency:'ZMW'});
      await this.repo.recordFunding({tenantId:this.tenantId,actorUserId:this.userId,projectId:p[1]!.id,fundingSource:'synthetic-dairy-grant',amount:200,currency:'ZMW'});
      const funding=await q(this.admin,'SELECT project_id,funding_source FROM symphony.project_funding_arrangements WHERE tenant_id=$1 AND project_id=ANY($2::uuid[]) ORDER BY project_id',[this.tenantId,[p[0]!.id,p[1]!.id]]);
      assert.equal(funding.rowCount,2);assert.notEqual(funding.rows[0]!.funding_source,funding.rows[1]!.funding_source);
      const owners=await q(this.admin,'SELECT id,owner_profile_id FROM symphony.projects WHERE tenant_id=$1 AND id=ANY($2::uuid[])',[this.tenantId,[p[0]!.id,p[1]!.id]]);
      assert.equal(owners.rowCount,2);assert.ok(owners.rows.every(r=>r.owner_profile_id===this.profileId));
    }else if(text.startsWith('assert each project retains')){
      const f=await q(this.admin,'SELECT project_id,funding_source,amount FROM symphony.project_funding_arrangements WHERE tenant_id=$1 AND project_id=ANY($2::uuid[]) ORDER BY project_id',[this.tenantId,[p[0]!.id,p[1]!.id]]);
      assert.equal(f.rowCount,2);assert.deepEqual(new Set(f.rows.map(r=>r.project_id)),new Set([p[0]!.id,p[1]!.id]));
      assert.deepEqual(new Set(f.rows.map(r=>r.funding_source)),new Set(['synthetic-chilli-grant','synthetic-dairy-grant']));
    }else throw new Error(`AT-007 unexpected step: ${text}`);return;
  }
  if(id==='AT-011'||id==='AT-031'){
    if(text.startsWith('two projects')||text.startsWith('two tenant-local projects')){
      this.sites[0]=await createSite(this,polygon(base,-15,0.004),{authority:'confirm',project:0});
      this.sites[1]=await createSite(this,polygon(base+0.002,-15,0.004),{authority:'confirm',project:1});
    }else if(text==='the associations and authority evidence are evaluated'||text==='the overlap check runs'){
      this.lastReview=await this.repo.reviewOverlaps({tenantId:this.tenantId,actorUserId:this.userId,leftProjectId:p[0]!.id,rightProjectId:p[1]!.id});
    }else if(text.includes('overlap is flagged')||text.includes('system records a review finding')){
      assert.equal(this.lastReview?.['finding'],'review_required');assert.equal((await q(this.admin,'SELECT count(*)::int count FROM symphony.land_overlap_review_findings WHERE tenant_id=$1 AND finding=$2',[this.tenantId,'review_required'])).rows[0]!.count,1);
      const assessed=this.lastReview?.['authorityAssessments'] as Array<Record<string,unknown>>;assert.equal(assessed.length,2);
    }else if(text.includes('remove/expire one authority')){
      const s=this.sites[1]!;await this.repo.attestAuthority({tenantId:this.tenantId,actorUserId:this.userId,authorityId:s.authorityId,decision:'holder_withdrawn',reason:'Synthetic withdrawal'});
      this.lastAssessment=await assess(this,1);
      await assert.rejects(this.repo.transitionProject({tenantId:this.tenantId,actorUserId:this.userId,projectId:p[1]!.id,transition:'activate',eligibilityAssessmentId:String(this.lastAssessment.assessmentId),reason:'Must block withdrawn authority'}),{statusCode:422});
    }else if(text.includes('overlap alone does not reject')){
      assert.equal(this.lastReview?.['finding'],'review_required');
      await this.repo.attestAuthority({tenantId:this.tenantId,actorUserId:this.userId,authorityId:this.sites[1]!.authorityId,decision:'holder_withdrawn',reason:'Authority withdrawn for affected use'});
      this.lastAssessment=await assess(this,1);
      await assert.rejects(this.repo.transitionProject({tenantId:this.tenantId,actorUserId:this.userId,projectId:p[1]!.id,transition:'activate',eligibilityAssessmentId:String(this.lastAssessment.assessmentId),reason:'Authority required'}),{statusCode:422});
      await assert.rejects(this.repo.reviewOverlaps({tenantId:randomUUID(),actorUserId:this.userId,leftProjectId:p[0]!.id,rightProjectId:p[1]!.id}),{statusCode:404});
      await assert.rejects(this.repo.attestAuthority({tenantId:randomUUID(),actorUserId:this.userId,authorityId:this.sites[0]!.authorityId,decision:'holder_confirmed',reason:'Cross-tenant authority mutation must be denied'}),{statusCode:404});
    }else throw new Error(`${id} unexpected step: ${text}`);return;
  }
  if(id==='AT-030'){
    if(text.startsWith('a draft project')){await createSite(this,polygon(base,-15,0.004),{authority:'confirm'});this.lastAssessment=await assess(this);assert.equal(this.lastAssessment.qualifies,true);}
    else if(text.startsWith('it is linked to two or more')){
      const valid=await createSite(this,polygon(base+0.03,-15,0.002),{role:'activity_hub',authority:'confirm'});
      await createSite(this,polygon(base+0.05,-15,0.002),{role:'activity_hub',authority:'confirm'});
      this.lastTransition=await this.repo.transitionProject({tenantId:this.tenantId,actorUserId:this.userId,projectId:p[0]!.id,transition:'activate',eligibilityAssessmentId:String(this.lastAssessment!.assessmentId),reason:'AT-030 activation'});
      this.data!.validHub=valid;
      await assert.rejects(this.repo.transitionProject({tenantId:this.tenantId,actorUserId:this.userId,projectId:p[1]!.id,transition:'activate',eligibilityAssessmentId:String(this.lastAssessment!.assessmentId),reason:'Missing core must fail'}),{statusCode:422});
      await createSite(this,polygon(base+0.08,-15,0.002),{project:1,role:'core'});
      const pending=await assess(this,1);
      await assert.rejects(this.repo.transitionProject({tenantId:this.tenantId,actorUserId:this.userId,projectId:p[1]!.id,transition:'activate',eligibilityAssessmentId:String(pending.assessmentId),reason:'Pending authority must block activation'}),{statusCode:422});
    }else if(text.startsWith('activation succeeds')){
      assert.equal(this.lastTransition?.['status'],'active');
    }else if(text.startsWith('assert zero sites')){
      const draft=await q(this.admin,'SELECT count(*)::int count FROM symphony.project_sites WHERE tenant_id=$1 AND project_id=$2',[this.tenantId,p[2]!.id]);
      assert.equal(draft.rows[0]!.count,0);
      const hubOnly=await createSite(this,polygon(base+0.07,-15,0.002),{project:3,role:'activity_hub',authority:'confirm'});
      assert.ok(hubOnly.id);
      const hubAssessment=await assess(this,3);assert.equal(hubAssessment.qualifies,false);
      await assert.rejects(this.repo.transitionProject({tenantId:this.tenantId,actorUserId:this.userId,projectId:p[3]!.id,transition:'activate',eligibilityAssessmentId:String(hubAssessment.assessmentId),reason:'Hub cannot qualify core threshold'}),{statusCode:422});
    }else throw new Error(`AT-030 unexpected step: ${text}`);return;
  }
  if(id==='AT-059'){
    if(text==='an entity/profile creating a project')return;
    if(text==='project initiation is requested'){
      const cases=[
        {name:'two disconnected 3 ha parcels',project:0,polys:[polygon(base,-15,0.0018),polygon(base+0.02,-15,0.0018)],expect:false},
        {name:'one contiguous 5 ha holding',project:1,polys:[polygon(base+0.1,-15,0.0024)],expect:true},
        {name:'qualifying core plus remote hubs',project:2,polys:[polygon(base+0.2,-15,0.0024),polygon(base+0.23,-15,0.002)],roles:['core','activity_hub'],expect:true},
        {name:'contiguous lease extension',project:3,polys:[polygon(base+0.3,-15,0.0018),polygon(base+0.3018,-15,0.0018)],expect:true},
        {name:'standalone lease',project:4,polys:[polygon(base+0.4,-15,0.0024)],expect:true},
        {name:'remote lease excluded',project:5,polys:[polygon(base+0.5,-15,0.0018),polygon(base+0.53,-15,0.0018)],expect:false},
        {name:'overlap union counted once',project:6,polys:[polygon(base+0.6,-15,0.0018),polygon(base+0.6,-15,0.0018)],expect:false},
        {name:'one qualifying contiguous core with an unrelated disconnected core parcel',project:7,polys:[polygon(base+0.65,-15,0.0024),polygon(base+0.69,-15,0.001)],expect:true},
      ];
      for(const c of cases){for(let i=0;i<c.polys.length;i++)await createSite(this,c.polys[i]!,{project:c.project,role:(c.roles?.[i] as 'core'|'activity_hub'|undefined)??'core',authority:'confirm'});
        const result=await assess(this,c.project);assert.equal(result.qualifies,c.expect,c.name);}
      const reuse=await createSite(this,polygon(base+0.75,-15,0.0024),{project:8,authority:'confirm'});
      const auth=await this.repo.recordAuthority({tenantId:this.tenantId,actorUserId:this.userId,siteId:reuse.id,areaId:reuse.areaId,holderId:this.personId,
        grantor:'Second synthetic project grantor',evidenceType:'synthetic_lease',evidenceRef:'SYN-AT059-REUSE',effectiveFrom:'2026-01-01'});
      await this.repo.attestAuthority({tenantId:this.tenantId,actorUserId:this.userId,authorityId:String(auth.authorityId),decision:'holder_confirmed',reason:'Separate project-use authority'});
      await this.repo.linkProjectSite({tenantId:this.tenantId,actorUserId:this.userId,projectId:p[9]!.id,siteId:reuse.id,authorityId:String(auth.authorityId),siteUseRole:'core'});
      const first=await assess(this,8);const second=await assess(this,9);assert.equal(first.qualifies,true);assert.equal(second.qualifies,true);
      this.lastAssessment={cases:cases.length+1};return;
    }
    if(text.startsWith('the system assesses one contiguous'))assert.equal(this.lastAssessment?.['cases'],9);
    else if(text.startsWith('test two disconnected'))assert.equal(this.lastAssessment?.['cases'],9);
    else throw new Error(`AT-059 unexpected step: ${text}`);return;
  }
  if(id==='AT-078'){
    if(text==='an authorised tenant user enrolling a site')return;
    if(text==='the site and its areas are recorded'){
      const site=await createSite(this,polygon(base,-15,0.004),{authority:'pending',source:'synthetic_survey_078',water:true,responsible:true});
      this.data!.site=site;
    }else if(text.startsWith('geometry/description, area')){
      const s=this.data!.site as RegisteredSite;assert.ok(s.hectares>0);assert.equal(await persistCount(this,'site_water_sources',s.id),1);assert.equal(await persistCount(this,'site_responsible_parties',s.id),1);
      const siteRow=await q(this.admin,"SELECT description,area_hectares,site_use,source,to_char(effective_from,'YYYY-MM-DD') effective_from,geometry->>'type' geometry_type FROM symphony.sites WHERE tenant_id=$1 AND id=$2",[this.tenantId,s.id]);
      assert.equal(siteRow.rowCount,1);assert.equal(siteRow.rows[0]!.description,'Synthetic acceptance site');assert.ok(Number(siteRow.rows[0]!.area_hectares)>0);assert.equal(siteRow.rows[0]!.site_use,'agriculture');assert.equal(siteRow.rows[0]!.source,'synthetic_survey_078');assert.equal(siteRow.rows[0]!.effective_from,'2026-01-01');assert.equal(siteRow.rows[0]!.geometry_type,'Polygon');
      const area=await q(this.admin,"SELECT name,area_hectares,area_use,source_provenance,to_char(effective_from,'YYYY-MM-DD') effective_from FROM symphony.site_areas WHERE tenant_id=$1 AND id=$2",[this.tenantId,s.areaId]);
      assert.equal(area.rowCount,1);assert.ok(Number(area.rows[0]!.area_hectares)>0);assert.equal(area.rows[0]!.area_use,'crop_production');assert.equal(area.rows[0]!.source_provenance,'synthetic_survey_078');assert.equal(area.rows[0]!.effective_from,'2026-01-01');
      const auth=await q(this.admin,"SELECT validation_status,permitted_use,to_char(effective_from,'YYYY-MM-DD') effective_from,conditions,holder_id,grantor,area_id,evidence_type,evidence_ref FROM symphony.land_use_authorities WHERE tenant_id=$1 AND id=$2",[this.tenantId,s.authorityId]);
      assert.equal(auth.rows[0]!.validation_status,'pending_review');assert.equal(auth.rows[0]!.permitted_use,'crop_production');assert.equal(auth.rows[0]!.effective_from,'2026-01-01');
      assert.equal(auth.rows[0]!.holder_id,this.personId);assert.equal(auth.rows[0]!.grantor,'Synthetic grantor');assert.equal(auth.rows[0]!.area_id,s.areaId);assert.equal(auth.rows[0]!.evidence_type,'synthetic_lease');assert.ok(String(auth.rows[0]!.evidence_ref).startsWith('SYN-'));
      const before=await q(this.admin,'SELECT boundary_version FROM symphony.project_site_areas WHERE tenant_id=$1 AND project_site_id=(SELECT id FROM symphony.project_sites WHERE tenant_id=$1 AND project_id=$2)',[this.tenantId,p[0]!.id]);
      const changed=polygon(base,-15,0.0039);await this.repo.changeAreaBoundary({tenantId:this.tenantId,actorUserId:this.userId,areaId:s.areaId,geometry:changed,reason:'Synthetic boundary correction'});
      const after=await q(this.admin,'SELECT boundary_version FROM symphony.project_site_areas WHERE tenant_id=$1 AND project_site_id=(SELECT id FROM symphony.project_sites WHERE tenant_id=$1 AND project_id=$2)',[this.tenantId,p[0]!.id]);
      assert.equal(after.rows[0]!.boundary_version,before.rows[0]!.boundary_version);
    }else if(text.startsWith('assert title deeds')){
      const site=this.data!.site as RegisteredSite;
      const versionCount=await q(this.admin,'SELECT count(*)::int count FROM symphony.site_area_boundary_versions WHERE tenant_id=$1 AND site_area_id=$2',[this.tenantId,site.areaId]);
      assert.ok(versionCount.rows[0]!.count>=2,'boundary correction must append a boundary version');
      const sources=await q(this.admin,'SELECT source_kind,provenance_ref,capture_status FROM symphony.site_water_sources WHERE tenant_id=$1 AND site_id=$2',[this.tenantId,site.id]);
      assert.equal(sources.rowCount,1);assert.equal(sources.rows[0]!.provenance_ref,'SYN-WATER-078');assert.equal(sources.rows[0]!.capture_status,'reported');
      const custodian=await q(this.admin,'SELECT person_id,evidence_ref,capture_status FROM symphony.site_responsible_parties WHERE tenant_id=$1 AND site_id=$2',[this.tenantId,site.id]);
      assert.equal(custodian.rowCount,1);assert.equal(custodian.rows[0]!.person_id,this.personId);assert.equal(custodian.rows[0]!.capture_status,'reported');
      const supported=['title_deed','chief_headman_letter','lease','licence','consent'];
      for(const evidenceType of supported)await this.repo.recordAuthority({tenantId:this.tenantId,actorUserId:this.userId,siteId:site.id,areaId:site.areaId,holderId:this.personId,grantor:'Synthetic evidence type fixture',evidenceType,evidenceRef:`SYN-AT078-${evidenceType}`,effectiveFrom:'2026-01-01'});
      const captured=await q(this.admin,'SELECT DISTINCT evidence_type FROM symphony.land_use_authorities WHERE tenant_id=$1 AND site_id=$2 AND evidence_ref LIKE $3',[this.tenantId,site.id,'SYN-AT078-%']);
      assert.deepEqual(new Set(captured.rows.map(r=>r.evidence_type)),new Set(supported));
    }else throw new Error(`AT-078 unexpected step: ${text}`);return;
  }
  throw new Error(`WP-V5-02 scenario ${id} has no executable behavior binding for: ${text}`);
};

const scenarioSteps=[
  'two projects use overlapping site/area geometry',
  'the associations and authority evidence are evaluated',
  'overlap is flagged for review but is not automatically rejected if each project has valid use authority',
  'remove/expire one authority and assert affected activation/use is blocked.',
  'an entity/profile creating a project',
  'project initiation is requested',
  'the system assesses one contiguous core site owned or legally controlled by that creator against the configured threshold (default 5 ha). It excludes non-contiguous parcels and member/farmer activity hubs, counts overlapping ground once, and includes leased parcels only where documented legal control makes them part of the same contiguous land unit reaching the threshold; a standalone lease qualifies only if it is itself one contiguous controlled site meeting the threshold',
  'test two disconnected 3 ha parcels (fail); one contiguous 5 ha holding (pass); a qualifying core site plus remote farmer hubs (pass, hubs excluded); contiguous documented lease extension that completes the 5 ha unit (included); standalone contiguous leased site of at least 5 ha (qualifies if creator control is evidenced); non-contiguous lease (excluded); overlapping geometry (union area counted once); and reuse of the same qualifying site by two projects with separately recorded project-use authority.',
  'an authorised tenant user enrolling a site',
  'the site and its areas are recorded',
  'geometry/description, area, use, source, effective dates and available land-use-right evidence are captured at enrolment, with holder, grantor, coverage and validation status',
  'assert title deeds, Chief/Headman letters, leases, licences and consents are recorded as evidence types without assuming legal sufficiency; boundary changes create history and do not rewrite prior project activity locations.',
  'a cooperative project creator with a separately recorded qualifying contiguous core site of at least 5 ha and three non-contiguous member-farm Site records',
  'an authorised actor links the core site and the three farms to one project with valid use authority and marks the farms as activity hubs',
  'the project operates across all three hubs while eligibility is assessed only against the core site',
  'assert no single-anchor constraint; hubs are excluded from the threshold calculation and retain their own activity-use authority.',
  'one site with separately demarcated areas',
  'two distinct projects link to that site/areas',
  'both projects are valid and remain separately owned and scoped',
  'assert each project retains its own separately recorded funding arrangement and project-site association; costs, stock and activities remain in the AT-061/WP-V5-03/WP-V5-06 integrated acceptance scope.',
  'a draft project whose creating profile has passed the contiguous-core-site eligibility assessment',
  'it is linked to two or more non-contiguous activity-hub sites/areas with valid use authority and activated',
  'activation succeeds; when the qualifying core site is absent or any required operating location lacks authority, activation is blocked for the relevant reason/scope',
  'assert zero sites is allowed only in draft, no exactly-one-anchor rule exists, and hubs do not contribute to the 5 ha calculation.',
  'two tenant-local projects whose site/area geometries overlap',
  'the overlap check runs',
  'the system records a review finding and evaluates each project’s use authority independently',
  'assert overlap alone does not reject; missing authority blocks the affected use.'
];
for(const step of scenarioSteps)defineStep(new RegExp(`^${step.replace(/[|\\{}()[\]^$+*?.]/g,'\\$&')}$`),function(this:GeoWorld){return runBehaviorStep.call(this,step)});
