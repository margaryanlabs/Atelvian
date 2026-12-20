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
 async function call(actor,sql,args){
  const u=id(actor?.userId),c=await pool.connect();let begun=false,committing=false,discard=false;
  try{await c.query('BEGIN');begun=true;await c.query('SET LOCAL ROLE atl_foundation_executor');await c.query("SELECT set_config('atelvian.actor_id', $1, true)",[u]);const r=await c.query(sql,args);const value=r.rows[0]?.result;if(value==null)throw Error('Access denied');committing=true;await c.query('COMMIT');return value}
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
 function save(actor,p,v,spec){return call(actor,'SELECT atl_private.bridge_save_draft($1::uuid,$2::integer,$3::jsonb) AS result',[id(p),version(v),JSON.stringify(normalizeSiteSpec(spec))])}
 function enroll(actor,p){return call(actor,'SELECT atl_private.meridian_enroll($1::uuid) AS result',[id(p)])}
 function billing(actor,p){return call(actor,'SELECT atl_private.meridian_get($1::uuid) AS result',[id(p)])}
 return Object.freeze({onboard,projects,teamProperties,hotel,draft,growthHistory,save,enroll,billing,...siteHistoryBridge(call,id)})
}
