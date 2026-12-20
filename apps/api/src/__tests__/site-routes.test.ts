import { describe, expect, it, vi } from 'vitest';
import { buildApiServer } from '../server.js';
import type { ApiRuntimeConfig } from '../runtime-config.js';
import { createSiteRoutes } from '../routes/sites.js';

const config = { dataMode: 'test', runtimeProfile: 'test', host: '127.0.0.1', port: 0,
  publicOrigin: 'http://site.test' } as ApiRuntimeConfig;
const tenantId = '00000000-0000-4000-8000-000000000521';
const actorId = '00000000-0000-4000-8000-000000000522';
const areaId = '00000000-0000-4000-8000-000000000525';
const body = { creatorProfileId: actorId, description: 'Test site',
  geometry: { type: 'Polygon', coordinates: [[[28,-15],[28.001,-15],[28.001,-15.001],[28,-15.001],[28,-15]]] },
  areaHectares: 5, use: 'agriculture', source: 'survey', effectiveFrom: '2026-12-01',
  areas: [{ areaId, name: 'Field', areaHectares: 5, use: 'crop_production' }],
  authorities: [{ holderId: actorId, grantor: 'Synthetic grantor', coveredArea: areaId,
    evidenceType: 'lease', evidenceRef: 'SYN-LEASE-1', validationStatus: 'pending_review' as const }] };

describe('site registration route', () => {
  it('takes tenant and actor from the authenticated session and records unverified authority evidence', async () => {
    const create = vi.fn(async (input: Record<string, unknown>) => ({ siteId: 'site-1', tenantId: input.tenantId,
      areas: input.areas, authorities: input.authorities }));
    const app = buildApiServer({ config, routes: {
      sites: createSiteRoutes({ create } as never), verifyCsrf: async () => true,
      authorize: async (request) => { request.authSession = { tenantId, userId: actorId, sessionId: 'session-1' } as never; return undefined; },
    } });
    try {
      const response = await app.inject({ method: 'POST', url: '/sites', payload: { ...body, tenantId: 'attacker-tenant' },
        headers: { origin: 'http://site.test' } });
      expect(response.statusCode).toBe(400); // Body cannot choose the tenant.
      const accepted = await app.inject({ method: 'POST', url: '/sites', payload: body, headers: { origin: 'http://site.test' } });
      expect(accepted.statusCode).toBe(201);
      expect(create).toHaveBeenCalledWith(expect.objectContaining({ tenantId, actorUserId: actorId }));
      expect(accepted.json().authorities[0].validationStatus).toBe('pending_review');
    } finally { await app.close(); }
  });

  it('records land-use evidence as pending review without treating it as legal approval', async () => {
    const recordAuthority = vi.fn(async (input: Record<string, unknown>) => ({ authorityId: 'authority-1',
      holderId: input.holderId, grantor: input.grantor, coveredArea: input.coveredGeometry,
      effectiveFrom: input.effectiveFrom, validationStatus: 'pending_review' }));
    const app = buildApiServer({ config, routes: { sites: createSiteRoutes({ recordAuthority } as never),
      verifyCsrf: async () => true, authorize: async (request) => {
        request.authSession = { tenantId, userId: actorId, sessionId: 'session-1' } as never;
        return undefined;
      } } });
    try {
      const response = await app.inject({ method: 'POST', url: '/land-use-authorities', payload: {
        siteId: '00000000-0000-4000-8000-000000000524', areaId,
        holderId: actorId, grantor: 'Synthetic landholder',
        coveredArea: body.geometry, effectiveFrom: '2026-12-01', evidenceType: 'lease', evidenceRef: 'SYN-LEASE-1',
      }, headers: { origin: 'http://site.test' } });
      expect(response.statusCode).toBe(201);
      expect(response.json().validationStatus).toBe('pending_review');
      expect(recordAuthority).toHaveBeenCalledWith(expect.objectContaining({ tenantId, actorUserId: actorId,
        coveredGeometry: body.geometry }));
    } finally { await app.close(); }
  });

  it('does not trust client hectare totals and delegates geometry measurement to persistence', async () => {
    const create = vi.fn();
    const app = buildApiServer({ config, routes: { sites: createSiteRoutes({ create } as never),
      verifyCsrf: async () => true, authorize: async (request) => {
        request.authSession = { tenantId, userId: actorId, sessionId: 'session-1' } as never;
        return undefined;
      } } });
    try {
      const response = await app.inject({ method: 'POST', url: '/sites', payload: { ...body,
        areas: [{ ...body.areas[0], areaHectares: 4 }] }, headers: { origin: 'http://site.test' } });
      expect(response.statusCode).toBe(201);
      expect(create).toHaveBeenCalledOnce();
    } finally { await app.close(); }
  });

  it('routes a project eligibility assessment using the authenticated tenant and actor', async () => {
    const projectId='00000000-0000-4000-8000-000000000523';
    const assessEligibility=vi.fn(async (input:Record<string,unknown>)=>({assessmentId:'assessment-1',projectId:input.projectId,
      thresholdPolicyId:input.thresholdPolicyId??'wp-v5-02-default',thresholdPolicyVersion:1,thresholdHectares:5,
      qualifyingHectares:5,contiguous:true,qualifies:true,syntheticOnly:true}));
    const app=buildApiServer({config,routes:{sites:createSiteRoutes({assessEligibility} as never),verifyCsrf:async()=>true,
      authorize:async(request)=>{request.authSession={tenantId,userId:actorId,sessionId:'session-1'} as never;return undefined;}}});
    try{
      const response=await app.inject({method:'POST',url:'/land-eligibility/assessments',payload:{projectId},headers:{origin:'http://site.test'}});
      expect(response.statusCode).toBe(201);
      expect(response.json()).toMatchObject({assessmentId:'assessment-1',thresholdPolicyId:'wp-v5-02-default',qualifies:true,syntheticOnly:true});
      expect(assessEligibility).toHaveBeenCalledWith({tenantId,actorUserId:actorId,projectId});
    }finally{await app.close();}
  });

  it('derives project site links and funding from the authenticated tenant and preserves project ownership', async () => {
    const linkProjectSite = vi.fn(async (input: Record<string, unknown>) => ({ associationId: 'association-1',
      projectId: input.projectId, siteId: input.siteId, siteUseRole: input.siteUseRole, authorityStatus: 'pending_review' }));
    const recordFunding = vi.fn(async (input: Record<string, unknown>) => ({ projectId: input.projectId,
      fundingArrangementId: 'funding-1', fundingSource: input.fundingSource, ownerProfileId: actorId }));
    const app = buildApiServer({ config, routes: { sites: createSiteRoutes({ linkProjectSite, recordFunding } as never),
      verifyCsrf: async () => true, authorize: async (request) => {
        request.authSession = { tenantId, userId: actorId, sessionId: 'session-1' } as never;
        return undefined;
      } } });
    try {
      const projectId = '00000000-0000-4000-8000-000000000523';
      const link = await app.inject({ method: 'POST', url: `/projects/${projectId}/sites`, payload: {
        siteId: '00000000-0000-4000-8000-000000000524', authorityId: '00000000-0000-4000-8000-000000000526', siteUseRole: 'activity_hub',
      }, headers: { origin: 'http://site.test' } });
      expect(link.statusCode).toBe(201);
      expect(link.json().authorityStatus).toBe('pending_review');
      expect(linkProjectSite).toHaveBeenCalledWith(expect.objectContaining({ tenantId, actorUserId: actorId, projectId }));
      const funding = await app.inject({ method: 'POST', url: `/projects/${projectId}/funding`, payload: {
        fundingSource: 'synthetic grant', amount: 10000, currency: 'ZMW',
      }, headers: { origin: 'http://site.test' } });
      expect(funding.statusCode).toBe(201);
      expect(funding.json().ownerProfileId).toBe(actorId);
      expect(recordFunding).toHaveBeenCalledWith(expect.objectContaining({ tenantId, actorUserId: actorId, projectId }));
    } finally { await app.close(); }
  });

  it('routes lifecycle transitions through the authority-scoped repository contract', async () => {
    const transitionProject = vi.fn(async (input: Record<string, unknown>) => ({ projectId: input.projectId,
      previousStatus: 'active', status: 'paused', lifecycleEventId: 'event-1', accessPolicyVersion: 2 }));
    const app = buildApiServer({ config, routes: { sites: createSiteRoutes({ transitionProject } as never),
      verifyCsrf: async () => true, authorize: async (request) => {
        request.authSession = { tenantId, userId: actorId, sessionId: 'session-1' } as never;
        return undefined;
      } } });
    try {
      const projectId = '00000000-0000-4000-8000-000000000523';
      const response = await app.inject({ method: 'POST', url: `/projects/${projectId}/lifecycle`,
        payload: { transition: 'pause', reason: 'Synthetic seasonal pause' },
        headers: { origin: 'http://site.test' } });
      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({ previousStatus: 'active', status: 'paused', accessPolicyVersion: 2 });
      expect(transitionProject).toHaveBeenCalledWith(expect.objectContaining({ tenantId, actorUserId: actorId, projectId }));
      const cancelled=await app.inject({method:'POST',url:`/projects/${projectId}/lifecycle`,
        payload:{transition:'cancel',reason:'Synthetic planned-project cancellation'},headers:{origin:'http://site.test'}});
      expect(cancelled.statusCode).toBe(200);
      expect(transitionProject).toHaveBeenLastCalledWith(expect.objectContaining({tenantId,actorUserId:actorId,projectId,
        transition:'cancel',reason:'Synthetic planned-project cancellation'}));
    } finally { await app.close(); }
  });

  it('records overlapping project geographies for review instead of rejecting overlap', async () => {
    const reviewOverlaps = vi.fn(async () => ({ reviewId: 'review-1', finding: 'review_required',
      authorityAssessments: [{ projectId: 'left', status: 'pending_review' }, { projectId: 'right', status: 'pending_review' }] }));
    const app = buildApiServer({ config, routes: { sites: createSiteRoutes({ reviewOverlaps } as never),
      verifyCsrf: async () => true, authorize: async (request) => {
        request.authSession = { tenantId, userId: actorId, sessionId: 'session-1' } as never;
        return undefined;
      } } });
    try {
      const response = await app.inject({ method: 'POST', url: '/land-eligibility/overlap-reviews', payload: {
        leftProjectId: '00000000-0000-4000-8000-000000000523',
        rightProjectId: '00000000-0000-4000-8000-000000000533',
      }, headers: { origin: 'http://site.test' } });
      expect(response.statusCode).toBe(201);
      expect(response.json().finding).toBe('review_required');
      expect(reviewOverlaps).toHaveBeenCalledWith(expect.objectContaining({ tenantId, actorUserId: actorId }));
    } finally { await app.close(); }
  });

  it('appends area-boundary changes and exposes prior versions without overwriting them', async () => {
    const changeAreaBoundary=vi.fn(async (input:Record<string,unknown>)=>({boundaryVersion:2,boundaryId:'boundary-v2',
      siteAreaId:input.areaId,geometry:input.geometry,changedAt:'2026-12-19T00:00:00.000Z'}));
    const areaBoundaryHistory=vi.fn(async ()=>[
      {version:1,geometry:body.geometry,reason:'Initial site-area registration'},
      {version:2,geometry:body.geometry,reason:'Adjusted boundary'}]);
    const app=buildApiServer({config,routes:{sites:createSiteRoutes({changeAreaBoundary,areaBoundaryHistory} as never),
      verifyCsrf:async()=>true,authorize:async(request)=>{
        request.authSession={tenantId,userId:actorId,sessionId:'session-1'} as never;return undefined;
      }}});
    try {
      const changed=await app.inject({method:'PATCH',url:`/site-areas/${areaId}/boundary`,
        payload:{geometry:body.geometry,reason:'Adjusted boundary'},headers:{origin:'http://site.test'}});
      expect(changed.statusCode).toBe(201);
      expect(changed.json().boundaryVersion).toBe(2);
      const history=await app.inject({method:'GET',url:`/site-areas/${areaId}/boundaries`});
      expect(history.statusCode).toBe(200);
      expect(history.json().data.map((entry:{version:number})=>entry.version)).toEqual([1,2]);
      expect(changeAreaBoundary).toHaveBeenCalledWith(expect.objectContaining({tenantId,actorUserId:actorId,areaId}));
      expect(areaBoundaryHistory).toHaveBeenCalledWith({tenantId,actorUserId:actorId,areaId});
    } finally {await app.close();}
  });

  it('records holder statements as versioned self-attestations and never as legal approval', async () => {
    const attestAuthority=vi.fn(async(input:Record<string,unknown>)=>({authorityId:input.authorityId,
      attestationId:'attestation-1',version:1,holderAttestation:input.decision,legallySufficient:false}));
    const app=buildApiServer({config,routes:{sites:createSiteRoutes({attestAuthority} as never),
      verifyCsrf:async()=>true,authorize:async(request)=>{
        request.authSession={tenantId,userId:actorId,sessionId:'session-1'} as never;return undefined;
      }}});
    try {
      const authorityId='00000000-0000-4000-8000-000000000526';
      const response=await app.inject({method:'POST',url:`/land-use-authorities/${authorityId}/holder-attestations`,
        payload:{decision:'holder_confirmed',reason:'Holder confirms the recorded claim'},
        headers:{origin:'http://site.test'}});
      expect(response.statusCode).toBe(201);
      expect(response.json()).toMatchObject({holderAttestation:'holder_confirmed',legallySufficient:false});
      expect(attestAuthority).toHaveBeenCalledWith(expect.objectContaining({tenantId,actorUserId:actorId,authorityId}));
    } finally {await app.close();}
  });
});
