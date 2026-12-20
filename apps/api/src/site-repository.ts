import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';

export type SiteCommandInput = {
  tenantId: string; actorUserId: string; creatorProfileId: string; description: string;
  geometry: Record<string, unknown>; areaHectares: number; use: string; source: string; effectiveFrom: string;
  areas: Array<{ areaId: string; name: string; areaHectares: number; use: string; geometry?: Record<string, unknown> | undefined; source?: string | undefined; effectiveFrom?: string | undefined; effectiveUntil?: string | undefined }>;
  authorities: Array<{ holderId: string; grantor: string; coveredArea: string; evidenceType: string;
    evidenceRef: string; validationStatus: 'pending_review'; effectiveFrom?: string | undefined; effectiveUntil?: string | undefined;
    permittedUse?:string|undefined;conditions?:string[]|undefined }>;
  waterSources?:Array<{areaId?:string|undefined;sourceKind:string;description:string;provenanceRef:string;effectiveFrom:string;effectiveUntil?:string|undefined}>|undefined;
  responsibleParties?:Array<{areaId?:string|undefined;personId:string;evidenceRef:string;effectiveFrom:string;effectiveUntil?:string|undefined}>|undefined;
};

export type LandAuthorityInput = {
  tenantId: string; actorUserId: string; siteId: string; areaId?: string; holderId: string; grantor: string;
  coveredGeometry?: Record<string, unknown>; evidenceType: string; evidenceRef: string; effectiveFrom: string;
  effectiveUntil?: string | undefined;permittedUse?:string|undefined;conditions?:string[]|undefined;
};
export type AuthorityAttestationInput={tenantId:string;actorUserId:string;authorityId:string;
  decision:'holder_confirmed'|'holder_withdrawn';reason:string};
export type ProjectSiteLinkInput = { tenantId: string; actorUserId: string; projectId: string; siteId: string;
  authorityId: string; siteUseRole: 'core' | 'activity_hub' | 'both' };
export type ProjectFundingInput = { tenantId: string; actorUserId: string; projectId: string;
  fundingSource: string; amount: number; currency: string };
export type ProjectTransitionInput = { tenantId: string; actorUserId: string; projectId: string;
  transition: 'activate' | 'pause' | 'resume' | 'complete' | 'close' | 'cancel'; reason: string; eligibilityAssessmentId?: string | undefined };
export type EligibilityAssessmentInput = { tenantId: string; actorUserId: string; projectId: string; thresholdPolicyId?: string | undefined; thresholdPolicyVersion?: number | undefined };
export type OverlapReviewInput = { tenantId: string; actorUserId: string; leftProjectId: string; rightProjectId: string };
export type AreaBoundaryChangeInput = { tenantId: string; actorUserId: string; areaId: string;
  geometry: Record<string, unknown>; reason: string };
export interface SiteRepositoryPort {
  create(input: SiteCommandInput): Promise<Record<string, unknown>>;
  recordAuthority(input: LandAuthorityInput): Promise<Record<string, unknown>>;
  linkProjectSite(input: ProjectSiteLinkInput): Promise<Record<string, unknown>>;
  recordFunding(input: ProjectFundingInput): Promise<Record<string, unknown>>;
  transitionProject(input: ProjectTransitionInput): Promise<Record<string, unknown>>;
  assessEligibility(input: EligibilityAssessmentInput): Promise<Record<string, unknown>>;
  reviewOverlaps(input: OverlapReviewInput): Promise<Record<string, unknown>>;
  changeAreaBoundary(input: AreaBoundaryChangeInput): Promise<Record<string, unknown>>;
  areaBoundaryHistory(input: { tenantId: string; actorUserId: string; areaId: string }): Promise<readonly Record<string, unknown>[]>;
  attestAuthority(input: AuthorityAttestationInput): Promise<Record<string, unknown>>;
}

type Point = readonly [number, number];
type PolygonGeometry = { type: 'Polygon'; coordinates: Point[][] };
function ringContains(point: Point, ring: readonly Point[]): boolean {
  let inside = false;
  for (let i=0,j=ring.length-1;i<ring.length;j=i++) {
    const [xi,yi]=ring[i]!; const [xj,yj]=ring[j]!;
    if ((yi>point[1]) !== (yj>point[1]) && point[0] < ((xj-xi)*(point[1]-yi))/(yj-yi)+xi) inside=!inside;
  }
  return inside;
}
function orientation(a: Point,b: Point,c: Point): number {
  const cross=(b[1]-a[1])*(c[0]-b[0])-(b[0]-a[0])*(c[1]-b[1]);
  return Math.abs(cross)<1e-12 ? 0 : cross>0 ? 1 : 2;
}
function segmentsIntersect(a: Point,b: Point,c: Point,d: Point): boolean {
  const o1=orientation(a,b,c),o2=orientation(a,b,d),o3=orientation(c,d,a),o4=orientation(c,d,b);
  if(o1!==o2&&o3!==o4)return true;
  const on=(p:Point,q:Point,r:Point)=>q[0]<=Math.max(p[0],r[0])&&q[0]>=Math.min(p[0],r[0])&&q[1]<=Math.max(p[1],r[1])&&q[1]>=Math.min(p[1],r[1]);
  return (o1===0&&on(a,c,b))||(o2===0&&on(a,d,b))||(o3===0&&on(c,a,d))||(o4===0&&on(c,b,d));
}
export function polygonGeometriesOverlap(left: PolygonGeometry, right: PolygonGeometry): boolean {
  const outerLeft=left.coordinates[0]??[],outerRight=right.coordinates[0]??[];
  if(outerLeft.length<4||outerRight.length<4)return false;
  const contains=(point:Point,polygon:PolygonGeometry)=>ringContains(point,polygon.coordinates[0]??[])
    && !(polygon.coordinates.slice(1).some((hole)=>ringContains(point,hole)));
  if(outerLeft.some((point)=>contains(point,right))||outerRight.some((point)=>contains(point,left)))return true;
  for(let i=0;i<outerLeft.length-1;i++)for(let j=0;j<outerRight.length-1;j++)
    if(segmentsIntersect(outerLeft[i]!,outerLeft[i+1]!,outerRight[j]!,outerRight[j+1]!))return true;
  return false;
}

/** Stores a site, its named areas and source evidence atomically under tenant RLS. */
export class PostgresSiteRepository implements SiteRepositoryPort {
  constructor(private readonly pool: Pool) {}

  async create(input: SiteCommandInput) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [input.tenantId]);
      const creator = await client.query(
        `SELECT 1 FROM symphony.user_person_links
          WHERE tenant_id=$1::uuid AND user_id=$2::uuid AND person_id=$3::uuid AND unlinked_at IS NULL`,
        [input.tenantId,input.actorUserId,input.creatorProfileId],
      );
      if (!creator.rowCount) throw Object.assign(new Error('NOT_AUTHORIZED'), { code: '42501' });
      const measuredSite = await client.query<{hectares:string;valid:boolean}>(
        `SELECT ST_Area(ST_SetSRID(ST_GeomFromGeoJSON($1),4326)::geography)/10000 AS hectares,
                ST_IsValid(ST_SetSRID(ST_GeomFromGeoJSON($1),4326)) AS valid`,[JSON.stringify(input.geometry)]);
      if (!measuredSite.rows[0]!.valid) throw Object.assign(new Error('INVALID_GEOMETRY'),{statusCode:422});
      const siteId = randomUUID();
      await client.query(
        `INSERT INTO symphony.sites
          (id,tenant_id,creator_profile_id,description,geometry,area_hectares,site_use,source,effective_from,created_by_actor_id)
         VALUES ($1::uuid,$2::uuid,$3::uuid,$4,$5::jsonb,$6,$7,$8,$9::date,$10::uuid)`,
        [siteId,input.tenantId,input.creatorProfileId,input.description,JSON.stringify(input.geometry),measuredSite.rows[0]!.hectares,input.use,input.source,input.effectiveFrom,input.actorUserId],
      );
      const measuredAreas:number[]=[];
      for (const area of input.areas) {
        const areaGeometry=area.geometry??input.geometry;
        const measuredArea=await client.query<{hectares:string;valid:boolean;covered:boolean}>(
          `SELECT ST_Area(g::geography)/10000 AS hectares,ST_IsValid(g) AS valid,
                  ST_Covers(ST_SetSRID(ST_GeomFromGeoJSON($2),4326),g) AS covered
             FROM (SELECT ST_SetSRID(ST_GeomFromGeoJSON($1),4326) AS g) q`,[JSON.stringify(areaGeometry),JSON.stringify(input.geometry)]);
        if(!measuredArea.rows[0]!.valid||!measuredArea.rows[0]!.covered)throw Object.assign(new Error('INVALID_GEOMETRY'),{statusCode:422});
        measuredAreas.push(Number(measuredArea.rows[0]!.hectares));
        await client.query(
          `INSERT INTO symphony.site_areas(id,tenant_id,site_id,name,area_hectares,area_use,geometry,source_provenance,effective_from,effective_until)
           VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6,$7::jsonb,$8,$9::date,$10::date)`,
          [area.areaId,input.tenantId,siteId,area.name,measuredArea.rows[0]!.hectares,area.use,JSON.stringify(areaGeometry),
            area.source??input.source,area.effectiveFrom??input.effectiveFrom,area.effectiveUntil??null],
        );
        await client.query(
          `INSERT INTO symphony.site_area_boundary_versions(tenant_id,site_area_id,version,area_hectares,area_use,geometry,change_reason,changed_by_actor_id)
           VALUES($1::uuid,$2::uuid,1,$3,$4,$5::jsonb,'Initial site-area registration',$6::uuid)`,
          [input.tenantId,area.areaId,measuredArea.rows[0]!.hectares,area.use,JSON.stringify(areaGeometry),input.actorUserId],
        );
      }
      const authorityIds: string[] = [];
      for (const authority of input.authorities) {
        const authorityId = randomUUID(); authorityIds.push(authorityId);
        await client.query(
          `INSERT INTO symphony.land_use_authorities
           (id,tenant_id,site_id,area_id,holder_id,grantor,evidence_type,evidence_ref,validation_status,effective_from,effective_until,permitted_use,conditions,recorded_by_actor_id)
           VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::uuid,$6,$7,$8,'pending_review',$9::date,$10::date,$11,$12::jsonb,$13::uuid)`,
          [authorityId,input.tenantId,siteId,authority.coveredArea,authority.holderId,authority.grantor,authority.evidenceType,authority.evidenceRef,
            authority.effectiveFrom ?? input.effectiveFrom,authority.effectiveUntil ?? null,authority.permittedUse??'unspecified',
            JSON.stringify(authority.conditions??[]),input.actorUserId],
        );
      }
      for(const source of input.waterSources??[]){
        if(source.areaId){
          const scopedArea=await client.query(`SELECT 1 FROM symphony.site_areas WHERE tenant_id=$1::uuid AND id=$2::uuid AND site_id=$3::uuid`,
            [input.tenantId,source.areaId,siteId]);
          if(!scopedArea.rowCount)throw Object.assign(new Error('INVALID_AREA_SCOPE'),{statusCode:422});
        }
        await client.query(`INSERT INTO symphony.site_water_sources(tenant_id,site_id,site_area_id,source_kind,description,provenance_ref,effective_from,effective_until,recorded_by_actor_id)
          VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6,$7::date,$8::date,$9::uuid)`,
          [input.tenantId,siteId,source.areaId??null,source.sourceKind,source.description,source.provenanceRef,source.effectiveFrom,source.effectiveUntil??null,input.actorUserId]);
      }
      for(const responsible of input.responsibleParties??[]){
        if(responsible.areaId){
          const scopedArea=await client.query(`SELECT 1 FROM symphony.site_areas WHERE tenant_id=$1::uuid AND id=$2::uuid AND site_id=$3::uuid`,
            [input.tenantId,responsible.areaId,siteId]);
          if(!scopedArea.rowCount)throw Object.assign(new Error('INVALID_AREA_SCOPE'),{statusCode:422});
        }
        await client.query(`INSERT INTO symphony.site_responsible_parties(tenant_id,site_id,site_area_id,person_id,evidence_ref,effective_from,effective_until,recorded_by_actor_id)
          VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6::date,$7::date,$8::uuid)`,
          [input.tenantId,siteId,responsible.areaId??null,responsible.personId,responsible.evidenceRef,responsible.effectiveFrom,responsible.effectiveUntil??null,input.actorUserId]);
      }
      await client.query(
        `INSERT INTO symphony.domain_events(tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
         VALUES($1::uuid,$2::uuid,'site','SiteCreated',$3::jsonb,transaction_timestamp(),1)`,
        [input.tenantId,siteId,JSON.stringify({ actorId: input.actorUserId, areaIds: input.areas.map((area) => area.areaId), authorityIds })],
      );
      await client.query('COMMIT');
      return { siteId, tenantId: input.tenantId, description: input.description, geometry: input.geometry,
        areaHectares: Number(measuredSite.rows[0]!.hectares), use: input.use, source: input.source, effectiveFrom: input.effectiveFrom,
        areas: input.areas.map((area,index)=>({...area,areaHectares:measuredAreas[index]!,geometry:area.geometry??input.geometry,
          source:area.source??input.source,effectiveFrom:area.effectiveFrom??input.effectiveFrom,effectiveUntil:area.effectiveUntil??null})), authorities: input.authorities.map((authority, index) => ({
          authorityId: authorityIds[index], ...authority,
        })), waterSources:input.waterSources??[],responsibleParties:input.responsibleParties??[] };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (typeof error === 'object' && error !== null && 'code' in error && (error as { code: string }).code === '42501')
        throw Object.assign(new Error('NOT_AUTHORIZED'), { statusCode: 403 });
      throw error;
    } finally { client.release(); }
  }

  async recordAuthority(input: LandAuthorityInput) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [input.tenantId]);
      const actor = await client.query(
        `SELECT 1 FROM symphony.user_person_links WHERE tenant_id=$1::uuid AND user_id=$2::uuid AND unlinked_at IS NULL`,
        [input.tenantId,input.actorUserId],
      );
      if (!actor.rowCount) throw Object.assign(new Error('NOT_AUTHORIZED'), { code: '42501' });
      if(input.areaId){
        const area=await client.query(`SELECT 1 FROM symphony.site_areas WHERE tenant_id=$1::uuid AND id=$2::uuid AND site_id=$3::uuid`,
          [input.tenantId,input.areaId,input.siteId]);
        if(!area.rowCount)throw Object.assign(new Error('INVALID_AREA_SCOPE'),{statusCode:422});
      }
      const id = randomUUID();
      await client.query(
        `INSERT INTO symphony.land_use_authorities
         (id,tenant_id,site_id,area_id,covered_geometry,holder_id,grantor,evidence_type,evidence_ref,validation_status,effective_from,effective_until,permitted_use,conditions,recorded_by_actor_id)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::jsonb,$6::uuid,$7,$8,$9,'pending_review',$10::date,$11::date,$12,$13::jsonb,$14::uuid)`,
        [id,input.tenantId,input.siteId,input.areaId ?? null,input.coveredGeometry ? JSON.stringify(input.coveredGeometry) : null,
          input.holderId,input.grantor,input.evidenceType,input.evidenceRef,input.effectiveFrom,input.effectiveUntil ?? null,
          input.permittedUse??'unspecified',JSON.stringify(input.conditions??[]),input.actorUserId],
      );
      await client.query(
        `INSERT INTO symphony.domain_events(tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
         VALUES($1::uuid,$2::uuid,'land_use_authority','LandUseAuthorityRecorded',$3::jsonb,transaction_timestamp(),1)`,
        [input.tenantId,id,JSON.stringify({ actorId: input.actorUserId, siteId: input.siteId, areaId: input.areaId ?? null,
        holderId: input.holderId, validationStatus: 'pending_review', effectiveFrom: input.effectiveFrom,
        effectiveUntil: input.effectiveUntil ?? null,permittedUse:input.permittedUse??'unspecified',conditions:input.conditions??[] })],
      );
      await client.query('COMMIT');
      return { authorityId: id, holderId: input.holderId, grantor: input.grantor,
        coveredArea: input.coveredGeometry ?? input.areaId, effectiveFrom: input.effectiveFrom,
        effectiveUntil: input.effectiveUntil ?? null,permittedUse:input.permittedUse??'unspecified',conditions:input.conditions??[],validationStatus: 'pending_review' };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (typeof error === 'object' && error !== null && 'code' in error && (error as { code: string }).code === '42501')
        throw Object.assign(new Error('NOT_AUTHORIZED'), { statusCode: 403 });
      throw error;
    } finally { client.release(); }
  }

  async attestAuthority(input:AuthorityAttestationInput){
    const client=await this.pool.connect();
    try{
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',[`${input.tenantId}:land-authority:${input.authorityId}`]);
      const authority=await client.query<{holder_id:string;expired:boolean;not_yet_effective:boolean}>(
        `SELECT holder_id,(effective_until IS NOT NULL AND effective_until<CURRENT_DATE) AS expired,
                (effective_from>CURRENT_DATE) AS not_yet_effective
           FROM symphony.land_use_authorities WHERE tenant_id=$1::uuid AND id=$2::uuid`,
        [input.tenantId,input.authorityId]);
      const row=authority.rows[0];
      if(!row)throw Object.assign(new Error('NOT_FOUND'),{statusCode:404});
      const actor=await client.query(
        `SELECT 1 FROM symphony.user_person_links WHERE tenant_id=$1::uuid AND user_id=$2::uuid AND person_id=$3::uuid AND unlinked_at IS NULL`,
        [input.tenantId,input.actorUserId,row.holder_id]);
      if(!actor.rowCount)throw Object.assign(new Error('NOT_AUTHORIZED'),{statusCode:403});
      if(input.decision==='holder_confirmed'&&(row.expired||row.not_yet_effective))
        throw Object.assign(new Error('AUTHORITY_EXPIRED'),{statusCode:422});
      const version=await client.query<{next_version:number}>(
        `SELECT COALESCE(MAX(version),0)+1 AS next_version FROM symphony.land_use_authority_attestations
          WHERE tenant_id=$1::uuid AND authority_id=$2::uuid`,[input.tenantId,input.authorityId]);
      const result=await client.query<{id:string;attested_at:Date}>(
        `INSERT INTO symphony.land_use_authority_attestations(tenant_id,authority_id,version,holder_id,decision,reason,attested_by_actor_id)
         VALUES($1::uuid,$2::uuid,$3,$4::uuid,$5,$6,$7::uuid) RETURNING id,attested_at`,
        [input.tenantId,input.authorityId,version.rows[0]!.next_version,row.holder_id,input.decision,input.reason,input.actorUserId]);
      const sequence=await client.query<{next_sequence:number}>(
        `SELECT COALESCE(MAX(sequence),0)+1 AS next_sequence FROM symphony.domain_events WHERE tenant_id=$1::uuid AND aggregate_id=$2::uuid`,
        [input.tenantId,input.authorityId]);
      await client.query(
        `INSERT INTO symphony.domain_events(tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
         VALUES($1::uuid,$2::uuid,'land_use_authority','LandUseAuthorityHolderAttested',$3::jsonb,transaction_timestamp(),$4)`,
        [input.tenantId,input.authorityId,JSON.stringify({actorId:input.actorUserId,decision:input.decision,reason:input.reason,
          attestationVersion:version.rows[0]!.next_version,legallySufficient:false}),sequence.rows[0]!.next_sequence]);
      await client.query('COMMIT');
      return {authorityId:input.authorityId,attestationId:result.rows[0]!.id,version:version.rows[0]!.next_version,
        holderAttestation:input.decision,legallySufficient:false,attestedAt:result.rows[0]!.attested_at.toISOString()};
    }catch(error){
      await client.query('ROLLBACK').catch(()=>undefined);
      if(typeof error==='object'&&error!==null&&'statusCode'in error)throw error;
      throw error;
    }finally{client.release();}
  }

  async changeAreaBoundary(input: AreaBoundaryChangeInput) {
    const client=await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',[`${input.tenantId}:site-area:${input.areaId}`]);
      const current=await client.query<{site_id:string;creator_profile_id:string;site_geometry:Record<string,unknown>;version:number;area_use:string}>(
        `SELECT a.site_id,s.creator_profile_id,s.geometry AS site_geometry,COALESCE((SELECT MAX(v.version) FROM symphony.site_area_boundary_versions v WHERE v.site_area_id=a.id AND v.tenant_id=a.tenant_id),0)::int AS version,
                COALESCE((SELECT v2.area_use FROM symphony.site_area_boundary_versions v2 WHERE v2.site_area_id=a.id AND v2.tenant_id=a.tenant_id ORDER BY v2.version DESC LIMIT 1),a.area_use) AS area_use
           FROM symphony.site_areas a JOIN symphony.sites s ON s.id=a.site_id AND s.tenant_id=a.tenant_id
          WHERE a.tenant_id=$1::uuid AND a.id=$2::uuid`,[input.tenantId,input.areaId]);
      const row=current.rows[0];
      if(!row)throw Object.assign(new Error('NOT_FOUND'),{statusCode:404});
      const actor=await client.query(
        `SELECT 1 FROM symphony.user_person_links WHERE tenant_id=$1::uuid AND user_id=$2::uuid AND person_id=$3::uuid AND unlinked_at IS NULL`,
        [input.tenantId,input.actorUserId,row.creator_profile_id]);
      if(!actor.rowCount)throw Object.assign(new Error('NOT_AUTHORIZED'),{statusCode:403});
      const version=row.version+1;
      const geometry=await client.query<{hectares:string;valid:boolean;covered:boolean}>(
        `SELECT ST_Area(g::geography)/10000 AS hectares,ST_IsValid(g) AS valid,
                ST_Covers(ST_SetSRID(ST_GeomFromGeoJSON($2),4326),g) AS covered
           FROM (SELECT ST_SetSRID(ST_GeomFromGeoJSON($1),4326) AS g) q`,
        [JSON.stringify(input.geometry),JSON.stringify(row.site_geometry)]);
      if(!geometry.rows[0]!.valid||!geometry.rows[0]!.covered)throw Object.assign(new Error('INVALID_GEOMETRY'),{statusCode:422});
      const inserted=await client.query<{id:string;changed_at:Date}>(
        `INSERT INTO symphony.site_area_boundary_versions(tenant_id,site_area_id,version,area_hectares,area_use,geometry,change_reason,changed_by_actor_id)
         VALUES($1::uuid,$2::uuid,$3,$4,$5,$6::jsonb,$7,$8::uuid) RETURNING id,changed_at`,
        [input.tenantId,input.areaId,version,geometry.rows[0]!.hectares,row.area_use,JSON.stringify(input.geometry),input.reason,input.actorUserId]);
      const sequence=await client.query<{next_sequence:number}>(
        `SELECT COALESCE(MAX(sequence),0)+1 AS next_sequence FROM symphony.domain_events WHERE tenant_id=$1::uuid AND aggregate_id=$2::uuid`,
        [input.tenantId,input.areaId]);
      await client.query(
        `INSERT INTO symphony.domain_events(tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
         VALUES($1::uuid,$2::uuid,'site_area','SiteAreaBoundaryChanged',$3::jsonb,transaction_timestamp(),$4)`,
        [input.tenantId,input.areaId,JSON.stringify({actorId:input.actorUserId,boundaryVersion:version,reason:input.reason}),sequence.rows[0]!.next_sequence]);
      await client.query('COMMIT');
      return {boundaryVersion:version,boundaryId:inserted.rows[0]!.id,siteAreaId:input.areaId,
        areaHectares:Number(geometry.rows[0]!.hectares),use:row.area_use,geometry:input.geometry,changedAt:inserted.rows[0]!.changed_at.toISOString()};
    } catch(error) {
      await client.query('ROLLBACK').catch(()=>undefined);
      if(typeof error==='object'&&error!==null&&'statusCode'in error)throw error;
      throw error;
    } finally {client.release();}
  }

  async areaBoundaryHistory(input: {tenantId:string;actorUserId:string;areaId:string}) {
    const client=await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      const actor=await client.query(
        `SELECT 1 FROM symphony.user_person_links WHERE tenant_id=$1::uuid AND user_id=$2::uuid AND unlinked_at IS NULL`,
        [input.tenantId,input.actorUserId]);
      if(!actor.rowCount)throw Object.assign(new Error('NOT_AUTHORIZED'),{statusCode:403});
      const history=await client.query<{version:number;area_hectares:string;area_use:string;geometry:Record<string,unknown>;change_reason:string;changed_at:Date}>(
        `SELECT v.version,v.area_hectares,v.area_use,v.geometry,v.change_reason,v.changed_at
           FROM symphony.site_area_boundary_versions v JOIN symphony.site_areas a ON a.id=v.site_area_id AND a.tenant_id=v.tenant_id
          WHERE v.tenant_id=$1::uuid AND v.site_area_id=$2::uuid ORDER BY v.version`,[input.tenantId,input.areaId]);
      if(!history.rowCount)throw Object.assign(new Error('NOT_FOUND'),{statusCode:404});
      await client.query('COMMIT');
      return history.rows.map((row)=>({version:row.version,areaHectares:Number(row.area_hectares),use:row.area_use,
        geometry:row.geometry,reason:row.change_reason,changedAt:row.changed_at.toISOString()}));
    } catch(error) {
      await client.query('ROLLBACK').catch(()=>undefined);
      if(typeof error==='object'&&error!==null&&'statusCode'in error)throw error;
      throw error;
    } finally {client.release();}
  }

  async linkProjectSite(input: ProjectSiteLinkInput) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [input.tenantId]);
      const project = await client.query<{ organization_id: string }>(
        `SELECT organization_id FROM symphony.projects WHERE tenant_id=$1::uuid AND id=$2::uuid`,
        [input.tenantId,input.projectId],
      );
      const projectRow = project.rows[0];
      if (!projectRow) throw Object.assign(new Error('NOT_FOUND'), { statusCode: 404 });
      const officer = await client.query(
        `SELECT 1 FROM symphony.user_person_links l
          JOIN symphony.appointments a ON a.person_id=l.person_id AND a.organization_id=$3::uuid AND a.ended_at IS NULL
          JOIN symphony.position_catalog p ON p.id=a.position_id AND p.active
          JOIN symphony.organizations o ON o.id=a.organization_id AND o.tenant_id=l.tenant_id AND o.organization_kind='cooperative'
         WHERE l.tenant_id=$1::uuid AND l.user_id=$2::uuid AND l.unlinked_at IS NULL
           AND a.started_at<=transaction_timestamp() AND p.code IN ('chairperson','vice_chairperson','secretary') LIMIT 1`,
        [input.tenantId,input.actorUserId,projectRow.organization_id],
      );
      if (!officer.rowCount) throw Object.assign(new Error('NOT_AUTHORIZED'), { statusCode: 403 });
      const evidence = await client.query<{ authority_status: string }>(
        `SELECT CASE WHEN la.effective_from>CURRENT_DATE OR (la.effective_until IS NOT NULL AND la.effective_until<CURRENT_DATE)
                     THEN 'expired' ELSE COALESCE(att.decision,'pending_review') END AS authority_status
           FROM symphony.land_use_authorities la
           LEFT JOIN LATERAL (SELECT decision FROM symphony.land_use_authority_attestations
             WHERE tenant_id=la.tenant_id AND authority_id=la.id ORDER BY version DESC LIMIT 1) att ON true
          WHERE la.tenant_id=$1::uuid AND la.id=$2::uuid AND la.site_id=$3::uuid`,
        [input.tenantId,input.authorityId,input.siteId],
      );
      const authority = evidence.rows[0];
      if (!authority) throw Object.assign(new Error('NOT_FOUND'), { statusCode: 404 });
      if (authority.authority_status==='expired'||authority.authority_status==='holder_withdrawn')
        throw Object.assign(new Error('AUTHORITY_UNAVAILABLE'),{statusCode:422});
      const link = await client.query<{ id: string }>(
        `INSERT INTO symphony.project_sites(tenant_id,project_id,site_id,land_use_authority_id,site_use_role,linked_by_actor_id)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,$6::uuid) RETURNING id`,
        [input.tenantId,input.projectId,input.siteId,input.authorityId,input.siteUseRole==='core'?'ELIGIBILITY_CORE':input.siteUseRole==='activity_hub'?'ACTIVITY_HUB':'BOTH',input.actorUserId],
      );
      const associationId = link.rows[0]!.id;
      await client.query(
        `INSERT INTO symphony.project_site_areas(tenant_id,project_site_id,site_area_id,boundary_version)
         SELECT $1::uuid,$2::uuid,a.id,MAX(b.version) FROM symphony.site_areas a
          JOIN symphony.site_area_boundary_versions b ON b.site_area_id=a.id AND b.tenant_id=a.tenant_id
         WHERE a.tenant_id=$1::uuid AND a.site_id=$3::uuid GROUP BY a.id`,
        [input.tenantId,associationId,input.siteId],
      );
      await client.query(
        `INSERT INTO symphony.domain_events(tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
         VALUES($1::uuid,$2::uuid,'project_site','ProjectSiteLinked',$3::jsonb,transaction_timestamp(),1)`,
        [input.tenantId,associationId,JSON.stringify({ actorId: input.actorUserId, projectId: input.projectId,
          siteId: input.siteId, authorityId: input.authorityId, siteUseRole: input.siteUseRole })],
      );
      await client.query('COMMIT');
      return { associationId, projectId: input.projectId, siteId: input.siteId,
        siteUseRole: input.siteUseRole, authorityStatus: authority.authority_status };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      const statusCode = typeof error === 'object' && error !== null && 'statusCode' in error ? (error as { statusCode: number }).statusCode : undefined;
      if (statusCode) throw error;
      const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : '';
      if (code === '23505') throw Object.assign(new Error('CONFLICT'), { statusCode: 409 });
      if (['23503','23514','22P02'].includes(code)) throw Object.assign(new Error('INVALID'), { statusCode: 422 });
      throw error;
    } finally { client.release(); }
  }

  async recordFunding(input: ProjectFundingInput) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [input.tenantId]);
      const project = await client.query<{ organization_id: string; owner_profile_id: string }>(
        `SELECT organization_id,owner_profile_id FROM symphony.projects WHERE tenant_id=$1::uuid AND id=$2::uuid`,
        [input.tenantId,input.projectId],
      );
      const row = project.rows[0];
      if (!row) throw Object.assign(new Error('NOT_FOUND'), { statusCode: 404 });
      const officer = await client.query(
        `SELECT 1 FROM symphony.user_person_links l
          JOIN symphony.appointments a ON a.person_id=l.person_id AND a.organization_id=$3::uuid AND a.ended_at IS NULL
          JOIN symphony.position_catalog p ON p.id=a.position_id AND p.active
         WHERE l.tenant_id=$1::uuid AND l.user_id=$2::uuid AND l.unlinked_at IS NULL
           AND a.started_at<=transaction_timestamp() AND p.code IN ('chairperson','vice_chairperson','secretary') LIMIT 1`,
        [input.tenantId,input.actorUserId,row.organization_id],
      );
      if (!officer.rowCount) throw Object.assign(new Error('NOT_AUTHORIZED'), { statusCode: 403 });
      const result = await client.query<{ id: string }>(
        `INSERT INTO symphony.project_funding_arrangements(tenant_id,project_id,funding_source,amount,currency,recorded_by_actor_id)
         VALUES($1::uuid,$2::uuid,$3,$4,$5,$6::uuid) RETURNING id`,
        [input.tenantId,input.projectId,input.fundingSource,input.amount,input.currency,input.actorUserId],
      );
      const fundingArrangementId = result.rows[0]!.id;
      await client.query(
        `INSERT INTO symphony.domain_events(tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
         VALUES($1::uuid,$2::uuid,'project_funding','ProjectFundingRecorded',$3::jsonb,transaction_timestamp(),1)`,
        [input.tenantId,fundingArrangementId,JSON.stringify({ actorId: input.actorUserId, projectId: input.projectId,
          fundingSource: input.fundingSource, amount: input.amount, currency: input.currency })],
      );
      await client.query('COMMIT');
      return { projectId: input.projectId, fundingArrangementId, fundingSource: input.fundingSource,
        amount: input.amount, currency: input.currency, ownerProfileId: row.owner_profile_id };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      const statusCode = typeof error === 'object' && error !== null && 'statusCode' in error ? (error as { statusCode: number }).statusCode : undefined;
      if (statusCode) throw error;
      const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : '';
      if (['23503','23514','22P02'].includes(code)) throw Object.assign(new Error('INVALID'), { statusCode: 422 });
      throw error;
    } finally { client.release(); }
  }

  async assessEligibility(input: EligibilityAssessmentInput) {
    const client=await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)",[input.tenantId]);
      const actor=await client.query(`SELECT 1 FROM symphony.user_person_links
        WHERE tenant_id=$1::uuid AND user_id=$2::uuid AND unlinked_at IS NULL`,[input.tenantId,input.actorUserId]);
      if(!actor.rowCount)throw Object.assign(new Error('NOT_AUTHORIZED'),{statusCode:403});
      const project=await client.query<{owner_profile_id:string;owner_kind:'member'|'cooperative'|'enterprise';creator_person_id:string|null}>(
        `SELECT p.owner_profile_id,p.owner_kind,
          CASE WHEN p.owner_kind='member' THEN mop.person_id
               ELSE (SELECT per.person_id FROM symphony.person_enterprise_relationships per
                      WHERE per.tenant_id=p.tenant_id AND per.enterprise_id=p.owner_profile_id
                      ORDER BY per.created_at LIMIT 1) END AS creator_person_id
         FROM symphony.projects p LEFT JOIN symphony.member_operating_profiles mop
           ON p.owner_kind='member' AND mop.tenant_id=p.tenant_id AND mop.id=p.owner_profile_id
        WHERE p.tenant_id=$1::uuid AND p.id=$2::uuid`,[input.tenantId,input.projectId]);
      const projectRow=project.rows[0];
      if(!projectRow)throw Object.assign(new Error('NOT_FOUND'),{statusCode:404});
      if(projectRow.owner_kind==='member'&&!projectRow.creator_person_id)
        throw Object.assign(new Error('PROJECT_CREATOR_PERSON_UNRESOLVED'),{statusCode:422});
      const policy=await client.query<{id:string;version:number;threshold_hectares:string;status:string;synthetic_only:boolean;geometry_method:string}>(
        `SELECT id,version,threshold_hectares,status,synthetic_only,geometry_method FROM symphony.land_threshold_policies
          WHERE id=COALESCE($1,'wp-v5-02-default') AND version=COALESCE($2,
            (SELECT MAX(version) FROM symphony.land_threshold_policies p2 WHERE p2.id=COALESCE($1,'wp-v5-02-default')))`,
        [input.thresholdPolicyId??null,input.thresholdPolicyVersion??null]);
      const threshold=policy.rows[0];
      if(!threshold)throw Object.assign(new Error('THRESHOLD_POLICY_NOT_FOUND'),{statusCode:422});
      const areas=await client.query<{project_site_id:string;site_id:string;site_area_id:string;boundary_version:number;
        authority_id:string;geometry:Record<string,unknown>;authority_state:string;creator_controlled:boolean;covered:boolean;hectares:string}>(
        `SELECT ps.id AS project_site_id,s.id AS site_id,a.id AS site_area_id,psa.boundary_version,
                la.id AS authority_id,b.geometry,
                CASE WHEN la.effective_from>CURRENT_DATE OR (la.effective_until IS NOT NULL AND la.effective_until<CURRENT_DATE) THEN 'expired'
                     ELSE COALESCE(att.decision,'pending_review') END AS authority_state,
                (s.creator_profile_id=$4::uuid OR la.holder_id=$4::uuid OR
                  ($5::text IN ('cooperative','enterprise') AND p.owner_profile_id=$3::uuid AND EXISTS(SELECT 1 FROM symphony.person_enterprise_relationships per
                    WHERE per.tenant_id=ps.tenant_id AND per.enterprise_id=$3::uuid AND per.person_id IN (s.creator_profile_id,la.holder_id)))) AS creator_controlled,
                (la.area_id=a.id OR (la.covered_geometry IS NOT NULL AND
                  ST_Covers(ST_SetSRID(ST_GeomFromGeoJSON(la.covered_geometry::text),4326),
                            ST_SetSRID(ST_GeomFromGeoJSON(b.geometry::text),4326)))) AS covered,
                ST_Area(ST_SetSRID(ST_GeomFromGeoJSON(b.geometry::text),4326)::geography)/10000 AS hectares
           FROM symphony.project_sites ps JOIN symphony.sites s ON s.id=ps.site_id AND s.tenant_id=ps.tenant_id
           JOIN symphony.projects p ON p.id=ps.project_id AND p.tenant_id=ps.tenant_id
           JOIN symphony.project_site_areas psa ON psa.project_site_id=ps.id AND psa.tenant_id=ps.tenant_id
           JOIN symphony.site_areas a ON a.id=psa.site_area_id AND a.tenant_id=psa.tenant_id
           JOIN symphony.site_area_boundary_versions b ON b.site_area_id=a.id AND b.tenant_id=a.tenant_id AND b.version=psa.boundary_version
           JOIN symphony.land_use_authorities la ON la.id=ps.land_use_authority_id AND la.tenant_id=ps.tenant_id
           LEFT JOIN LATERAL (SELECT decision FROM symphony.land_use_authority_attestations
             WHERE tenant_id=la.tenant_id AND authority_id=la.id ORDER BY version DESC LIMIT 1) att ON true
          WHERE ps.tenant_id=$1::uuid AND ps.project_id=$2::uuid AND ps.site_use_role IN ('ELIGIBILITY_CORE','BOTH')
          ORDER BY ps.id,a.id`,[input.tenantId,input.projectId,projectRow.owner_profile_id,projectRow.creator_person_id,projectRow.owner_kind]);
      const rows=areas.rows;
      const eligible=rows.filter(r=>r.creator_controlled&&r.covered&&r.authority_state==='holder_confirmed');
      const geometryResult=await client.query<{hectares:string;contiguous:boolean;included_ordinals:number[]}>(
        `WITH shapes AS (
           SELECT ordinality::integer AS ordinal,
                  ST_SetSRID(ST_GeomFromGeoJSON(x.geometry::text),4326) AS g
             FROM jsonb_array_elements($1::jsonb) WITH ORDINALITY AS x(geometry,ordinality)
         ), unioned AS (SELECT ST_UnaryUnion(ST_Collect(g)) AS g FROM shapes),
         components AS (SELECT (ST_Dump(ST_CollectionExtract(u.g,3))).geom AS g FROM unioned u),
         ranked AS (
           SELECT g,ST_Area(g::geography)/10000 AS hectares,
                  row_number() OVER (ORDER BY ST_Area(g::geography) DESC) AS position
             FROM components
         ), largest AS (SELECT g,hectares FROM ranked WHERE position=1)
         SELECT COALESCE(l.hectares,0)::text AS hectares,
                l.g IS NOT NULL AS contiguous,
                COALESCE((SELECT array_agg(s.ordinal ORDER BY s.ordinal)
                            FROM shapes s CROSS JOIN largest x WHERE ST_Intersects(s.g,x.g)),ARRAY[]::integer[]) AS included_ordinals
           FROM (SELECT 1) seed LEFT JOIN largest l ON true`,
        [JSON.stringify(eligible.map(r=>r.geometry))]);
      const union=geometryResult.rows[0]!;
      const selectedOrdinals=new Set(union.included_ordinals);
      const qualifyingRows=eligible.filter((_,index)=>selectedOrdinals.has(index+1));
      const qualifyingHectares=union.contiguous?Number(union.hectares):0;
      const qualifies=union.contiguous&&qualifyingHectares+1e-8>=Number(threshold.threshold_hectares);
      const assessment=await client.query<{id:string}>(
        `INSERT INTO symphony.land_eligibility_assessments(id,tenant_id,project_id,creator_profile_id,threshold_policy_ref,
           threshold_hectares,qualifying_hectares,qualifies,components,assessed_by_actor_id,threshold_policy_version,geometry_method,reason_codes)
         VALUES(gen_random_uuid(),$1::uuid,$2::uuid,$3::uuid,$4,$5,$6,$7,$8::jsonb,$9::uuid,$10,$11,$12::jsonb) RETURNING id`,
        [input.tenantId,input.projectId,projectRow.owner_profile_id,threshold.id,threshold.threshold_hectares,
          qualifyingHectares,qualifies,JSON.stringify(rows.map(r=>({siteId:r.site_id,areaId:r.site_area_id,projectSiteId:r.project_site_id,
            boundaryVersion:r.boundary_version,authorityId:r.authority_id,hectares:Number(r.hectares),contiguous:union.contiguous,
            included:qualifyingRows.includes(r),authorityState:r.authority_state,creatorControlled:r.creator_controlled,covered:r.covered}))),
          input.actorUserId,threshold.version,threshold.geometry_method??'postgis-geography-union-v1',
          JSON.stringify(qualifies?[]:[rows.length?'qualifying_contiguous_core_below_threshold':'no_core_site'])]);
      const assessmentId=assessment.rows[0]!.id;
      for(let i=0;i<rows.length;i++){
        const r=rows[i]!; const included=qualifyingRows.includes(r);
        await client.query(`INSERT INTO symphony.land_eligibility_assessment_components
          (tenant_id,assessment_id,component_order,site_id,site_area_id,project_site_id,boundary_version,authority_id,area_hectares,contiguous,included,exclusion_reason)
          VALUES($1::uuid,$2::uuid,$3,$4::uuid,$5::uuid,$6::uuid,$7,$8::uuid,$9,$10,$11,$12)`,
          [input.tenantId,assessmentId,i+1,r.site_id,r.site_area_id,r.project_site_id,r.boundary_version,r.authority_id,
            r.hectares,union.contiguous,included,included?null:(!r.creator_controlled?'not_creator_controlled':!r.covered?'authority_does_not_cover_area':r.authority_state==='holder_confirmed'?'outside_selected_contiguous_core':r.authority_state)]);
      }
      await client.query(`INSERT INTO symphony.domain_events(tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
        VALUES($1::uuid,$2::uuid,'land_eligibility_assessment','LandEligibilityAssessed',$3::jsonb,transaction_timestamp(),1)`,
        [input.tenantId,assessmentId,JSON.stringify({actorId:input.actorUserId,projectId:input.projectId,creatorProfileId:projectRow.owner_profile_id,
          thresholdPolicy:{id:threshold.id,version:threshold.version,hectares:Number(threshold.threshold_hectares),status:threshold.status,syntheticOnly:threshold.synthetic_only},
          qualifyingHectares,qualifies,geometryMethod:'postgis-geography-union-v1'})]);
      await client.query('COMMIT');
      return {assessmentId,projectId:input.projectId,creatorProfileId:projectRow.owner_profile_id,thresholdPolicyId:threshold.id,
        thresholdPolicyVersion:threshold.version,thresholdHectares:Number(threshold.threshold_hectares),qualifyingHectares,
        contiguous:union.contiguous,qualifies,syntheticOnly:threshold.synthetic_only,geometryMethod:'postgis-geography-union-v1',components:rows};
    } catch(error) {
      await client.query('ROLLBACK').catch(()=>undefined);
      if(typeof error==='object'&&error!==null&&'statusCode'in error)throw error;
      throw error;
    } finally {client.release();}
  }

  async transitionProject(input: ProjectTransitionInput) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [input.tenantId]);
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`${input.tenantId}:${input.projectId}`]);
      const project = await client.query<{ organization_id: string }>(
        `SELECT organization_id FROM symphony.projects WHERE tenant_id=$1::uuid AND id=$2::uuid`,
        [input.tenantId,input.projectId],
      );
      const projectRow = project.rows[0];
      if (!projectRow) throw Object.assign(new Error('NOT_FOUND'), { statusCode: 404 });
      const officer = await client.query(
        `SELECT 1 FROM symphony.user_person_links l
          JOIN symphony.appointments a ON a.person_id=l.person_id AND a.organization_id=$3::uuid AND a.ended_at IS NULL
          JOIN symphony.position_catalog p ON p.id=a.position_id AND p.active
         WHERE l.tenant_id=$1::uuid AND l.user_id=$2::uuid AND l.unlinked_at IS NULL
           AND a.started_at<=transaction_timestamp() AND p.code IN ('chairperson','vice_chairperson','secretary') LIMIT 1`,
        [input.tenantId,input.actorUserId,projectRow.organization_id],
      );
      if (!officer.rowCount) throw Object.assign(new Error('NOT_AUTHORIZED'), { statusCode: 403 });
      const currentResult = await client.query<{ id: string; version: number; status: 'planned'|'active'|'paused'|'completed'|'closed'|'cancelled'; access_policy_version: number }>(
        `SELECT id,version,status,access_policy_version FROM symphony.project_lifecycle_versions
          WHERE tenant_id=$1::uuid AND project_id=$2::uuid ORDER BY version DESC LIMIT 1`,
        [input.tenantId,input.projectId],
      );
      const current = currentResult.rows[0];
      const previousStatus = current?.status ?? 'planned';
      const transitions: Record<ProjectTransitionInput['transition'], { to: 'active'|'paused'|'completed'|'closed'|'cancelled'; from: readonly string[] }> = {
        activate: { to: 'active', from: ['planned'] }, pause: { to: 'paused', from: ['active'] },
        resume: { to: 'active', from: ['paused'] }, complete: { to: 'completed', from: ['active','paused'] },
        close: { to: 'closed', from: ['completed'] }, cancel: { to: 'cancelled', from: ['planned'] },
      };
      const rule = transitions[input.transition];
      if (!rule.from.includes(previousStatus)) throw Object.assign(new Error('INVALID_TRANSITION'), { statusCode: 409 });
      if (rule.to === 'active') {
        if (!input.eligibilityAssessmentId) throw Object.assign(new Error('ELIGIBILITY_REQUIRED'), { statusCode: 422 });
        const eligibility = await client.query<{status:string;synthetic_only:boolean}>(
          `SELECT p.status,p.synthetic_only FROM symphony.land_eligibility_assessments a
            JOIN symphony.land_threshold_policies p ON p.id=a.threshold_policy_ref AND p.version=a.threshold_policy_version
           WHERE a.tenant_id=$1::uuid AND a.project_id=$2::uuid AND a.id=$3::uuid AND a.qualifies=true`,
          [input.tenantId,input.projectId,input.eligibilityAssessmentId],
        );
        if (!eligibility.rowCount) throw Object.assign(new Error('ELIGIBILITY_REQUIRED'), { statusCode: 422 });
        const syntheticRuntime=process.env['DATA_MODE']==='test'&&process.env['SYNTHETIC_ONLY']==='true';
        const selectedPolicy=eligibility.rows[0]!;
        if(selectedPolicy.status!=='approved'&&!(syntheticRuntime&&selectedPolicy.synthetic_only))
          throw Object.assign(new Error('THRESHOLD_POLICY_NOT_APPROVED_FOR_LIVE_USE'),{statusCode:422});
        const authorityCoverage=await client.query(
          `SELECT 1 FROM symphony.project_sites ps
            JOIN symphony.land_use_authorities la ON la.id=ps.land_use_authority_id AND la.tenant_id=ps.tenant_id
            LEFT JOIN LATERAL (SELECT decision FROM symphony.land_use_authority_attestations
              WHERE tenant_id=la.tenant_id AND authority_id=la.id ORDER BY version DESC LIMIT 1) att ON true
           WHERE ps.tenant_id=$1::uuid AND ps.project_id=$2::uuid
             AND (la.effective_from>CURRENT_DATE OR (la.effective_until IS NOT NULL AND la.effective_until<CURRENT_DATE)
               OR att.decision IS DISTINCT FROM 'holder_confirmed'
               OR ($3::boolean=false AND la.validation_status<>'approved')
               OR NOT EXISTS (SELECT 1 FROM symphony.project_site_areas psa
                 JOIN symphony.site_area_boundary_versions b ON b.site_area_id=psa.site_area_id AND b.tenant_id=psa.tenant_id AND b.version=psa.boundary_version
                 JOIN symphony.site_areas a ON a.id=psa.site_area_id AND a.tenant_id=psa.tenant_id
                WHERE psa.tenant_id=ps.tenant_id AND psa.project_site_id=ps.id
                  AND (la.area_id=a.id OR (la.covered_geometry IS NOT NULL AND
                    ST_Covers(ST_SetSRID(ST_GeomFromGeoJSON(la.covered_geometry::text),4326),
                              ST_SetSRID(ST_GeomFromGeoJSON(b.geometry::text),4326))))))
           LIMIT 1`,[input.tenantId,input.projectId,syntheticRuntime]);
        if(authorityCoverage.rowCount)throw Object.assign(new Error('OPERATING_LOCATION_AUTHORITY_REQUIRED'),{statusCode:422});
      }
      const result = await client.query<{ id: string }>(
        `INSERT INTO symphony.project_lifecycle_versions(tenant_id,project_id,version,status,previous_status,
          eligibility_assessment_id,reason,access_policy_version,changed_by_actor_id)
         VALUES($1::uuid,$2::uuid,$3,$4,$5,$6::uuid,$7,$8,$9::uuid) RETURNING id`,
        [input.tenantId,input.projectId,(current?.version ?? 0)+1,rule.to,previousStatus,
          input.eligibilityAssessmentId ?? null,input.reason,(current?.access_policy_version ?? 0)+1,input.actorUserId],
      );
      const lifecycleEventId = result.rows[0]!.id;
      const eventSequence = await client.query<{ next_sequence: number }>(
        `SELECT COALESCE(MAX(sequence),0)+1 AS next_sequence FROM symphony.domain_events
          WHERE tenant_id=$1::uuid AND aggregate_id=$2::uuid`, [input.tenantId,input.projectId],
      );
      await client.query(
        `INSERT INTO symphony.domain_events(tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
         VALUES($1::uuid,$2::uuid,'project','ProjectStatusChanged',$3::jsonb,transaction_timestamp(),$4)`,
        [input.tenantId,input.projectId,JSON.stringify({ actorId: input.actorUserId, previousStatus,
          status: rule.to, transition: input.transition, reason: input.reason, lifecycleVersion: (current?.version ?? 0)+1 }),
          eventSequence.rows[0]!.next_sequence],
      );
      await client.query('COMMIT');
      return { projectId: input.projectId, previousStatus, status: rule.to, lifecycleEventId,
        accessPolicyVersion: (current?.access_policy_version ?? 0)+1 };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      const statusCode = typeof error === 'object' && error !== null && 'statusCode' in error ? (error as { statusCode: number }).statusCode : undefined;
      if (statusCode) throw error;
      throw error;
    } finally { client.release(); }
  }

  async reviewOverlaps(input: OverlapReviewInput) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.tenant_id',$1,true)", [input.tenantId]);
      const projects = await client.query<{ id: string; organization_id: string }>(
        `SELECT id,organization_id FROM symphony.projects WHERE tenant_id=$1::uuid AND id=ANY($2::uuid[])`,
        [input.tenantId,[input.leftProjectId,input.rightProjectId]],
      );
      if (projects.rowCount !== 2 || input.leftProjectId === input.rightProjectId)
        throw Object.assign(new Error('NOT_FOUND'), { statusCode: 404 });
      for (const project of projects.rows) {
        const officer = await client.query(
          `SELECT 1 FROM symphony.user_person_links l
            JOIN symphony.appointments a ON a.person_id=l.person_id AND a.organization_id=$3::uuid AND a.ended_at IS NULL
            JOIN symphony.position_catalog p ON p.id=a.position_id AND p.active
           WHERE l.tenant_id=$1::uuid AND l.user_id=$2::uuid AND l.unlinked_at IS NULL
             AND a.started_at<=transaction_timestamp() AND p.code IN ('chairperson','vice_chairperson','secretary') LIMIT 1`,
          [input.tenantId,input.actorUserId,project.organization_id],
        );
        if (!officer.rowCount) throw Object.assign(new Error('NOT_AUTHORIZED'), { statusCode: 403 });
      }
      const sites = await client.query<{ left_site_id:string;right_site_id:string;left_authority_id:string;right_authority_id:string;
        left_validation_status:string;right_validation_status:string;geometry_overlap:boolean }>(
        `SELECT l.site_id AS left_site_id,r.site_id AS right_site_id,l.authority_id AS left_authority_id,r.authority_id AS right_authority_id,
                l.validation_status AS left_validation_status,r.validation_status AS right_validation_status,ST_Intersects(l.geom,r.geom) AS geometry_overlap
           FROM (SELECT ps.site_id,ps.land_use_authority_id AS authority_id,la.validation_status,
                        ST_SetSRID(ST_GeomFromGeoJSON(s.geometry::text),4326) AS geom
                   FROM symphony.project_sites ps JOIN symphony.sites s ON s.id=ps.site_id AND s.tenant_id=ps.tenant_id
                   JOIN symphony.land_use_authorities la ON la.id=ps.land_use_authority_id AND la.tenant_id=ps.tenant_id
                  WHERE ps.tenant_id=$1::uuid AND ps.project_id=$2::uuid) l
           CROSS JOIN (SELECT ps.site_id,ps.land_use_authority_id AS authority_id,la.validation_status,
                        ST_SetSRID(ST_GeomFromGeoJSON(s.geometry::text),4326) AS geom
                   FROM symphony.project_sites ps JOIN symphony.sites s ON s.id=ps.site_id AND s.tenant_id=ps.tenant_id
                   JOIN symphony.land_use_authorities la ON la.id=ps.land_use_authority_id AND la.tenant_id=ps.tenant_id
                  WHERE ps.tenant_id=$1::uuid AND ps.project_id=$3::uuid) r
          ORDER BY ST_Intersects(l.geom,r.geom) DESC,l.site_id,r.site_id`,
        [input.tenantId,input.leftProjectId,input.rightProjectId],
      );
      const selected=sites.rows[0];
      if(!selected)throw Object.assign(new Error('INVALID'),{statusCode:422});
      const pair=selected.geometry_overlap;
      const authorityAssessments=[
        {projectId:input.leftProjectId,siteId:selected.left_site_id,authorityId:selected.left_authority_id,status:selected.left_validation_status},
        {projectId:input.rightProjectId,siteId:selected.right_site_id,authorityId:selected.right_authority_id,status:selected.right_validation_status},
      ];
      const finding=pair?'review_required':'no_overlap';
      const stored=await client.query<{id:string}>(
        `INSERT INTO symphony.land_overlap_review_findings(tenant_id,left_project_id,right_project_id,left_site_id,right_site_id,finding,authority_assessments,recorded_by_actor_id)
         VALUES($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::uuid,$6,$7::jsonb,$8::uuid) RETURNING id`,
        [input.tenantId,input.leftProjectId,input.rightProjectId,selected.left_site_id,selected.right_site_id,finding,JSON.stringify(authorityAssessments),input.actorUserId],
      );
      const reviewId=stored.rows[0]!.id;
      await client.query(`INSERT INTO symphony.domain_events(tenant_id,aggregate_id,aggregate_type,event_type,payload,occurred_at,sequence)
        VALUES($1::uuid,$2::uuid,'land_overlap_review','LandOverlapReviewed',$3::jsonb,transaction_timestamp(),1)`,
        [input.tenantId,reviewId,JSON.stringify({actorId:input.actorUserId,leftProjectId:input.leftProjectId,rightProjectId:input.rightProjectId,finding,authorityAssessments})]);
      await client.query('COMMIT');
      return {reviewId,finding,authorityAssessments};
    } catch(error) {
      await client.query('ROLLBACK').catch(()=>undefined);
      if(typeof error==='object'&&error!==null&&'statusCode'in error)throw error;
      throw error;
    } finally {client.release();}
  }
}
