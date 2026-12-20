import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { afterAll, describe, expect, it } from 'vitest';
import { PostgresSiteRepository } from '../site-repository.js';

const appUrl=process.env.PHASE1_TEST_APP_DATABASE_URL;
const adminUrl=process.env.PHASE1_TEST_ADMIN_DATABASE_URL;

describe.skipIf(!appUrl||!adminUrl)('WP-V5-02 PostGIS site and eligibility persistence',()=>{
  const tenantId=randomUUID(),organizationId=randomUUID(),personId=randomUUID(),userId=randomUUID();
  const profileId=randomUUID(),officerUserId=userId,projectWide=randomUUID(),projectNarrow=randomUUID(),projectOverlap=randomUUID(),projectOverlapUnion=randomUUID(),projectLifecycle=randomUUID();
  const admin=new pg.Pool({connectionString:adminUrl??'',max:1});
  const app=new pg.Pool({connectionString:appUrl??'',max:2});
  const repository=new PostgresSiteRepository(app);

  afterAll(async()=>{await Promise.all([admin.end(),app.end()]);});

  it('executes WP-V5-02 geography, shared-site funding, and lifecycle slices against PostgreSQL/PostGIS',async()=>{
    await admin.query('INSERT INTO symphony.tenants(id,name) VALUES($1,$2)',[tenantId,`wp502-postgis-${tenantId}`]);
    await admin.query("SELECT set_config('app.tenant_id',$1,false)",[tenantId]);
    await admin.query("INSERT INTO symphony.organizations(id,tenant_id,name,status,organization_kind) VALUES($1,$2,'Synthetic WP02 cooperative','active','cooperative')",[organizationId,tenantId]);
    await admin.query("INSERT INTO symphony.users(id,tenant_id,email,email_normalized,status) VALUES($1,$2,$3,$3,'active')",[userId,tenantId,`${userId}@example.invalid`]);
    await admin.query('INSERT INTO symphony.persons(id,tenant_id,pseudonym_id) VALUES($1,$2,$3)',[personId,tenantId,`wp502-${personId}`]);
    await admin.query("INSERT INTO symphony.user_person_links(tenant_id,user_id,person_id,source_ref,linked_by_user_id) VALUES($1,$2,$3,'synthetic-wp502-actor',$2)",[tenantId,userId,personId]);
    await admin.query("INSERT INTO symphony.organization_memberships(tenant_id,organization_id,person_id,status,joined_at,source_ref) VALUES($1,$2,$3,'active',now(),'synthetic-wp502-member')",[tenantId,organizationId,personId]);
    await admin.query("INSERT INTO symphony.member_operating_profiles(id,tenant_id,person_id,organization_id,identity_evidence_ref) VALUES($1,$2,$3,$4,'SYN-WP502-PROFILE')",[profileId,tenantId,personId,organizationId]);
    const chair=await admin.query<{id:string}>("SELECT id FROM symphony.position_catalog WHERE code='chairperson' AND active LIMIT 1");
    expect(chair.rowCount).toBe(1);
    await admin.query("INSERT INTO symphony.appointments(organization_id,person_id,position_id,started_at,source_ref) VALUES($1,$2,$3,now(),'SYN-WP502-CHAIR')",[organizationId,personId,chair.rows[0]!.id]);
    for(const projectId of [projectWide,projectNarrow,projectOverlap,projectOverlapUnion,projectLifecycle]){
      await admin.query(`INSERT INTO symphony.projects(id,tenant_id,organization_id,owner_profile_id,owner_kind,owner_member_profile_id,created_by_actor_id)
        VALUES($1,$2,$3,$4,'member',$4,$5)`,[projectId,tenantId,organizationId,profileId,userId]);
    }

    const polygon=(west:number,south:number,size:number)=>({type:'Polygon',coordinates:[[[west,south],[west+size,south],[west+size,south-size],[west,south-size],[west,south]]]});
    const createControlled=async(projectId:string,geometry:Record<string,unknown>,role:'core'|'activity_hub',capture=false)=>{
      const areaId=randomUUID();
      const site=await repository.create({tenantId,actorUserId:userId,creatorProfileId:personId,description:'Synthetic geometry fixture',
        geometry,areaHectares:0.1,use:'agriculture',source:'synthetic_coordinate_fixture',effectiveFrom:'2026-01-01',
        areas:[{areaId,name:'Synthetic activity area',areaHectares:0.1,use:'crop_production'}],
        authorities:[{holderId:personId,grantor:'Synthetic holder',coveredArea:areaId,evidenceType:'synthetic_test',evidenceRef:`SYN-${areaId}`,validationStatus:'pending_review'}],
        ...(capture?{waterSources:[{areaId,sourceKind:'rainwater_harvesting',description:'Synthetic capture-only source',provenanceRef:'SYN-WATER-078',effectiveFrom:'2026-01-01'}],
          responsibleParties:[{areaId,personId,evidenceRef:'SYN-CUSTODIAN-078',effectiveFrom:'2026-01-01'}]}:{})});
      const authorityId=String((site.authorities as Array<Record<string,unknown>>)[0]!.authorityId);
      await repository.attestAuthority({tenantId,actorUserId:userId,authorityId,decision:'holder_confirmed',reason:'Synthetic test fixture confirmation'});
      await repository.linkProjectSite({tenantId,actorUserId:officerUserId,projectId,siteId:String(site.siteId),authorityId,siteUseRole:role});
      return {site,areaId,authorityId};
    };

    const wide=await createControlled(projectWide,polygon(28,-15,0.0024),'core',true);
    const hubs=[
      await createControlled(projectWide,polygon(28.02,-15,0.0018),'activity_hub'),
      await createControlled(projectWide,polygon(28.04,-15,0.0018),'activity_hub'),
      await createControlled(projectWide,polygon(28.06,-15,0.0018),'activity_hub'),
    ];
    const sharedAuthority=await repository.recordAuthority({tenantId,actorUserId:userId,siteId:String(wide.site.siteId),areaId:wide.areaId,
      holderId:personId,grantor:'Synthetic second-project grantor',evidenceType:'synthetic_test',evidenceRef:'SYN-WP502-SHARED',effectiveFrom:'2026-01-01'});
    await repository.attestAuthority({tenantId,actorUserId:userId,authorityId:String(sharedAuthority['authorityId']),decision:'holder_confirmed',reason:'Synthetic second-project confirmation'});
    await repository.linkProjectSite({tenantId,actorUserId:officerUserId,projectId:projectOverlap,siteId:String(wide.site.siteId),
      authorityId:String(sharedAuthority['authorityId']),siteUseRole:'core'});
    await repository.recordFunding({tenantId,actorUserId:userId,projectId:projectWide,fundingSource:'synthetic-chilli-fund',amount:125,currency:'ZMW'});
    await repository.recordFunding({tenantId,actorUserId:userId,projectId:projectOverlap,fundingSource:'synthetic-dairy-fund',amount:240,currency:'ZMW'});
    const fundingAndLinks=await admin.query<{funded_projects:string;funding_sources:string;site_links:string}>(
      `SELECT (SELECT count(DISTINCT project_id)::text FROM symphony.project_funding_arrangements WHERE tenant_id=$1 AND project_id=ANY($2::uuid[])) AS funded_projects,
              (SELECT count(DISTINCT project_id)::text FROM symphony.project_sites WHERE tenant_id=$1 AND site_id=$3::uuid AND project_id=ANY($2::uuid[])) AS site_links,
              (SELECT count(DISTINCT funding_source)::text FROM symphony.project_funding_arrangements WHERE tenant_id=$1 AND project_id=ANY($2::uuid[])) AS funding_sources`,
      [tenantId,[projectWide,projectOverlap],String(wide.site.siteId)]);
    expect(fundingAndLinks.rows[0]).toEqual({funded_projects:'2',funding_sources:'2',site_links:'2'});
    const overlap=await repository.reviewOverlaps({tenantId,actorUserId:userId,leftProjectId:projectWide,rightProjectId:projectOverlap});
    expect(overlap).toMatchObject({finding:'review_required'});
    const wideAssessment=await repository.assessEligibility({tenantId,actorUserId:userId,projectId:projectWide});
    expect(wideAssessment).toMatchObject({creatorProfileId:profileId,thresholdPolicyId:'wp-v5-02-default',thresholdPolicyVersion:2,thresholdHectares:5,qualifies:true,syntheticOnly:false});
    expect(Number(wideAssessment['qualifyingHectares'])).toBeLessThan(Number(wide['site']['areaHectares'])+
      hubs.reduce((sum,hub)=>sum+Number(hub.site['areaHectares']),0));
    process.env['DATA_MODE']='test';
    process.env['SYNTHETIC_ONLY']='true';
    const activated=await repository.transitionProject({tenantId,actorUserId:userId,projectId:projectWide,transition:'activate',
      eligibilityAssessmentId:String(wideAssessment['assessmentId']),reason:'Synthetic acceptance activation'});
    expect(activated).toMatchObject({status:'active'});
    const captures=await admin.query<{water_sources:string;responsible_parties:string}>(
      `SELECT (SELECT count(*)::text FROM symphony.site_water_sources WHERE tenant_id=$1 AND site_id=$2::uuid) AS water_sources,
              (SELECT count(*)::text FROM symphony.site_responsible_parties WHERE tenant_id=$1 AND site_id=$2::uuid) AS responsible_parties`,
      [tenantId,String(wide.site.siteId)]);
    expect(captures.rows[0]).toEqual({water_sources:'1',responsible_parties:'1'});
    await repository.attestAuthority({tenantId,actorUserId:userId,authorityId:String(hubs[0]!.authorityId),decision:'holder_withdrawn',reason:'Synthetic withdrawal negative case'});
    await repository.transitionProject({tenantId,actorUserId:userId,projectId:projectWide,transition:'pause',reason:'Synthetic seasonal pause'});
    await expect(repository.transitionProject({tenantId,actorUserId:userId,projectId:projectWide,transition:'resume',
      eligibilityAssessmentId:String(wideAssessment['assessmentId']),reason:'Synthetic resume after withdrawal'})).rejects.toMatchObject({statusCode:422});

    await createControlled(projectNarrow,polygon(28.1,-15,0.0018),'core');
    await createControlled(projectNarrow,polygon(28.11,-15,0.0018),'core');
    const narrowAssessment=await repository.assessEligibility({tenantId,actorUserId:userId,projectId:projectNarrow});
    expect(narrowAssessment).toMatchObject({qualifies:false,contiguous:true});
    expect(Number(narrowAssessment['qualifyingHectares'])).toBeGreaterThan(0);
    expect(Number(narrowAssessment['qualifyingHectares'])).toBeLessThan(5);
    const cancelled=await repository.transitionProject({tenantId,actorUserId:userId,projectId:projectNarrow,transition:'cancel',reason:'Synthetic planned project cancellation'});
    expect(cancelled).toMatchObject({status:'cancelled'});
    await expect(repository.transitionProject({tenantId,actorUserId:userId,projectId:projectNarrow,transition:'activate',
      eligibilityAssessmentId:String(narrowAssessment.assessmentId),reason:'Cancelled project must stay terminal'})).rejects.toMatchObject({statusCode:409});
    const overlapA=await createControlled(projectOverlapUnion,polygon(28.2,-15,0.0018),'core');
    const overlapB=await createControlled(projectOverlapUnion,polygon(28.2,-15,0.0018),'core');
    const overlapAssessment=await repository.assessEligibility({tenantId,actorUserId:userId,projectId:projectOverlapUnion});
    expect(overlapAssessment).toMatchObject({qualifies:false,contiguous:true});
    expect(Number(overlapA.site['areaHectares'])+Number(overlapB.site['areaHectares'])).toBeGreaterThan(5);
    expect(Number(overlapAssessment['qualifyingHectares'])).toBeLessThan(5);
    const persisted=await admin.query<{count:string;sum:string}>(
      `SELECT count(*)::text AS count,COALESCE(sum(area_hectares),0)::text AS sum
         FROM symphony.land_eligibility_assessment_components WHERE tenant_id=$1 AND assessment_id=$2::uuid AND included`,
      [tenantId,String(wideAssessment['assessmentId'])]);
    expect(persisted.rows[0]?.count).toBe('1');

    const lifecycleSite=await createControlled(projectLifecycle,polygon(28.3,-15,0.0024),'core');
    const lifecycleAssessment=await repository.assessEligibility({tenantId,actorUserId:userId,projectId:projectLifecycle});
    expect(lifecycleAssessment).toMatchObject({qualifies:true,syntheticOnly:false});
    await expect(repository.transitionProject({tenantId,actorUserId:userId,projectId:projectLifecycle,transition:'pause',reason:'Cannot pause a planned project'}))
      .rejects.toMatchObject({statusCode:409});
    const lifecycleSteps=[
      {transition:'activate' as const,eligibilityAssessmentId:String(lifecycleAssessment.assessmentId)},
      {transition:'pause' as const},{transition:'resume' as const,eligibilityAssessmentId:String(lifecycleAssessment.assessmentId)},
      {transition:'complete' as const},{transition:'close' as const},
    ];
    for(const step of lifecycleSteps)await repository.transitionProject({tenantId,actorUserId:userId,projectId:projectLifecycle,...step,reason:`Synthetic lifecycle ${step.transition}`});
    await expect(repository.transitionProject({tenantId,actorUserId:userId,projectId:projectLifecycle,transition:'resume',reason:'Closed projects cannot resume'}))
      .rejects.toMatchObject({statusCode:409});
    const lifecycle=await admin.query<{status:string;previous_status:string|null;version:number;access_policy_version:number}>(
      'SELECT status,previous_status,version,access_policy_version FROM symphony.project_lifecycle_versions WHERE tenant_id=$1 AND project_id=$2 ORDER BY version',[tenantId,projectLifecycle]);
    expect(lifecycle.rows.map(row=>row.status)).toEqual(['active','paused','active','completed','closed']);
    expect(lifecycle.rows.map(row=>row.version)).toEqual([1,2,3,4,5]);
    expect(lifecycle.rows.map(row=>row.access_policy_version)).toEqual([1,2,3,4,5]);
    const retained=await admin.query<{site_links:number;authority:number;assessments:number;events:number}>(
      `SELECT (SELECT count(*)::int FROM symphony.project_sites WHERE tenant_id=$1 AND project_id=$2) site_links,
              (SELECT count(*)::int FROM symphony.land_use_authorities WHERE tenant_id=$1 AND site_id=$3::uuid) authority,
              (SELECT count(*)::int FROM symphony.land_eligibility_assessments WHERE tenant_id=$1 AND project_id=$2) assessments,
              (SELECT count(*)::int FROM symphony.domain_events WHERE tenant_id=$1 AND aggregate_id=$2) events`,
      [tenantId,projectLifecycle,String(lifecycleSite.site.siteId)]);
    expect(retained.rows[0]).toEqual({site_links:1,authority:1,assessments:1,events:5});
  },30_000);
});
