import {handoffBridge} from './presentation-handoff.mjs';
import {moduleControls} from './module-controls.mjs';
import {timingBridge} from './factory-timing.mjs';
import {hotelAccessBridge} from './hotel-access.mjs';
import {originalLayouts} from './design-library.mjs';
import {saveDesign} from './architect-bridge.mjs';
import {siteHistoryBridge} from './site-history-bridge.mjs';
import {structuralHistory} from './growth-history.mjs';
import {createHash} from 'node:crypto';
import {reviewOnboarding} from './onboarding.mjs';
import {normalizeSiteSpec} from './site-spec.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const id=x=>{if(typeof x!=='string'||!uuid.test(x))throw Error('Access denied');return x};
const version=x=>{if(!Number.isInteger(x)||x<0||x>=2147483647)throw Error('Invalid version');return x};
export function createFoundationBridge(pool){
 if(!pool||typeof pool.connect!=='function')throw Error('Foundation pool required');
 async function call(actor,sql,args,decision=null){
  const u=id(actor?.userId),c=await pool.connect();let begun=false,committing=false,discard=false;
  try{await c.query('BEGIN');begun=true;await c.query('SET LOCAL ROLE atl_foundation_executor');await c.query("SELECT set_config('atelvian.actor_id', $1, true)",[u]);
   // Take locks in a separate statement so the READ COMMITTED snapshot
   // for the following owner and version checks includes a waiting writer.
   if(decision){
    await c.query("SELECT pg_advisory_xact_lock(hashtextextended('site:'||$1::uuid::text,0))",[args[0]]);
    await c.query("SELECT pg_advisory_xact_lock(hashtextextended('entitlement:'||$1::uuid::text,0))",[args[0]]);
    // Only an in-process Studio decision can supply this read-only check.
    if(decision.recheck&&await decision.recheck()!==true)throw Error('Review expired');
   }
   const r=await c.query(sql,args);const value=r.rows[0]?.result;if(value==null)throw Error('Access denied');committing=true;await c.query('COMMIT');return value}
  catch(e){if(committing||!begun)discard=true;if(begun)try{await c.query('ROLLBACK')}catch{discard=true}throw e}finally{c.release(discard)}
 }
 function onboard(actor,input){
  if(input?.confirmDraft!==true||typeof input.requestKey!=='string'||!input.requestKey.trim()||input.requestKey.trim().length>120)throw Error('Explicit confirmation and request key required');
  const {dna,spec}=reviewOnboarding(input),site=normalizeSiteSpec(spec),fp=createHash('sha256').update(JSON.stringify({dna,site})).digest('hex');
  return call(actor,'SELECT atl_private.bridge_onboard($1::text,$2::text,$3::jsonb,$4::jsonb) AS result',[input.requestKey.trim(),fp,JSON.stringify(dna),JSON.stringify(site)])
 }
 function teamProperties(actor){return call(actor,'SELECT atl_private.unity_properties() AS result',[])}
 function projects(actor){return call(actor,'SELECT atl_private.bridge_projects() AS result',[])}
 function hotel(actor,p){return call(actor,'SELECT atl_private.bridge_hotel($1::uuid) AS result',[id(p)])}
 function draft(actor,p){return call(actor,'SELECT atl_private.bridge_draft($1::uuid) AS result',[id(p)])}
 async function growthHistory(actor,p){
  const rows=await call(actor,`SELECT jsonb_agg(jsonb_build_object(
    'propertyId',property_id,'version',version,'at',created_at,'spec',spec) ORDER BY version DESC) AS result
   FROM (SELECT property_id,version,created_at,spec FROM atl_private.site_versions
    WHERE property_id=$1::uuid AND atl_private.has_role(org_id,property_id,array['owner','manager'])
    ORDER BY version DESC LIMIT 12) AS recent`,[id(p)]);
  return structuralHistory(p,rows);
 }
 // Generic editing keeps Library selections intact, including across page
 // reordering. Only the authorized design path may change them.
 function save(actor,p,v,spec){return call(actor,`SELECT atl_private.bridge_save_draft($1::uuid,$2::integer,$3::jsonb) AS result
  FROM atl_private.site_versions s WHERE s.property_id=$1::uuid AND s.version=$2::integer
   AND s.spec->>'collection'=$3::jsonb->>'collection'
   AND (s.spec->>'edition') IS NOT DISTINCT FROM ($3::jsonb->>'edition')
   AND (s.spec->>'navigation') IS NOT DISTINCT FROM ($3::jsonb->>'navigation')
   AND (SELECT jsonb_object_agg(x->>'slug',x->>'layout') FROM jsonb_array_elements(s.spec->'pages') x
        WHERE NOT (x->>'layout'=ANY($4::text[]))) IS NOT DISTINCT FROM
       (SELECT jsonb_object_agg(x->>'slug',x->>'layout') FROM jsonb_array_elements($3::jsonb->'pages') x
        WHERE NOT (x->>'layout'=ANY($4::text[])))`,[id(p),version(v),JSON.stringify(normalizeSiteSpec(spec)),originalLayouts])}
 function design(actor,p,input){return saveDesign(call,actor,id(p),input)}
 function enroll(actor,p,input={}){
  // Existing internal callers may still request idempotent preview enrollment.
  // Studio always submits a version-bound, expiring decision.
  const guarded=Object.keys(input).length>0;
  if(guarded&&(input.confirm!==true||typeof input.recheck!=='function'||!version(input.version)||!Number.isSafeInteger(input.expiresAt)||
    input.expiresAt<=0||input.expiresAt>8640000000000000||!/^[a-f0-9]{64}$/.test(input.scope)||
    typeof input.scope!=='string'||Object.keys(input).some(k=>!['confirm','version','expiresAt','scope','recheck'].includes(k))))
   throw Error('Invalid enrollment decision');
  return call(actor,`WITH enrolled AS MATERIALIZED (
   SELECT s.org_id,s.property_id,s.version,atl_private.meridian_enroll(s.property_id) AS result
   FROM atl_private.site_versions s
   WHERE s.property_id=$1::uuid AND s.version=(SELECT max(version) FROM atl_private.site_versions WHERE property_id=$1::uuid)
    AND atl_private.has_role(s.org_id,s.property_id,array['owner'])
    AND ($2::integer IS NULL OR (s.version=$2 AND clock_timestamp()<$3::timestamptz))
    AND NOT EXISTS (SELECT 1 FROM atl_private.entitlements WHERE property_id=$1::uuid)
  ), recorded AS (
   INSERT INTO atl_private.audit_events(org_id,property_id,actor_id,action)
   SELECT org_id,property_id,atl_private.actor_id(),'billing.enrolled:'||version::text||':'||$4::text FROM enrolled
  ) SELECT result FROM enrolled
    UNION ALL SELECT atl_private.meridian_enroll($1::uuid)
    WHERE $2::integer IS NULL AND NOT EXISTS (SELECT 1 FROM enrolled)`,[id(p),input.version??null,guarded?new Date(input.expiresAt).toISOString():null,input.scope??'internal'],{recheck:guarded?input.recheck:null})
 }
 function billing(actor,p){return call(actor,`SELECT b ||
  CASE WHEN (b->>'version')::int>0 THEN jsonb_build_object('controls',atl_private.meridian_modules($1::uuid,b->>'plan'))
   ELSE '{}'::jsonb END AS result FROM atl_private.meridian_get($1::uuid) b`,[id(p)])}
 return Object.freeze({handoff:handoffBridge(call,id),modules:moduleControls(call,id),...timingBridge(call,id),access:hotelAccessBridge(call,id),onboard,projects,teamProperties,hotel,draft,growthHistory,save,design,enroll,billing,...siteHistoryBridge(call,id)})
}
