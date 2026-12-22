import {portfolioBridge} from './founder-portfolio.mjs';
import {commercialTransaction} from './commercial-transaction.mjs';
import {replyBridge} from './founder-reply.mjs';
import {commandBridge,deadlinesBridge} from './founder-command.mjs';
import {reviewBridge} from './founder-review.mjs';
import {inboxBridge} from './founder-inbox.mjs';
import {moduleControls} from './module-controls.mjs';
// Trusted separate pool: founder entitlement changes, never hotel guest data.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const id=x=>{if(typeof x!=='string'||!uuid.test(x))throw Error('Access denied');return x};
export function createCommercialBridge(pool){
 if(!pool||typeof pool.connect!=='function')throw Error('Commercial pool required');
 async function call(actor,sql,args,extension=false){
  const u=id(actor?.userId);
  return commercialTransaction(pool,'commercial',async c=>{
   await c.query("SELECT set_config('atelvian.actor_id', $1, true)",[u]);
   if(extension)await c.query("SELECT pg_advisory_xact_lock(hashtextextended('entitlement:'||$1::uuid::text,0))",[args[0]]);
   const r=await c.query(sql,args);
   if(extension&&!r.rows.length)throw Error('version conflict');
   if(r.rows[0]?.result==null)throw Error('Access denied');
   return r.rows[0].result;
  });
 }
 function assign(a,p,i){
  if(!['starter','professional','intelligence'].includes(i.plan)||!['trial','active','suspended'].includes(i.state)||!Number.isInteger(i.expectedVersion)||i.expectedVersion<0||i.expectedVersion>=2147483647||!Number.isSafeInteger(i.expiresAt)||!Number.isFinite(new Date(i.expiresAt).getTime())||typeof i.evidenceRef!=='string'||!i.evidenceRef.trim()||i.evidenceRef.trim().length>500)throw Error('Invalid entitlement');
  const args=[id(p),i.expectedVersion,i.plan,i.state,new Date(i.expiresAt).toISOString(),i.evidenceRef.trim()];
  const assignSQL='SELECT atl_private.meridian_assign($1::uuid,$2::integer,$3::text,$4::text,$5::timestamptz,$6::text) AS result';
  if(!Object.hasOwn(i,'extendPolicy'))return call(a,assignSQL,args);
  if(!Number.isInteger(i.extendPolicy)||i.extendPolicy<0||i.state!=='trial')throw Error('Invalid extension');
  // Check again after waiting for MERIDIAN. The trial can expire or the
  // configuration can change even if its entitlement version is unchanged.
  return call(a,assignSQL+` FROM atl_private.entitlements e
   WHERE e.property_id=$1 AND e.plan=$3 AND e.state='trial' AND e.version=$2
    AND e.expires_at>clock_timestamp() AND e.expires_at<$5
    AND (atl_private.meridian_modules(e.property_id,e.plan)->>'version')::integer=$7::integer
    AND NOT EXISTS(SELECT 1 FROM atl_private.entitlement_events ev
     WHERE ev.property_id=e.property_id AND lower(ev.evidence_ref)=lower($6))`,[...args,i.extendPolicy],true);
 }
 function audit(a,p){return call(a,'SELECT atl_private.meridian_audit($1::uuid) AS result',[id(p)])}
 function presentations(a){return call(a,'SELECT atl_private.sovereign_list() AS result',[])}
 function transitionPresentation(a,p,i){if(!Number.isInteger(i.version)||i.version<1||i.version>=2147483647||Object.keys(i).length!==2||!['qualified','closed'].includes(i.state))throw Error('Invalid presentation transition');return call(a,'SELECT atl_private.sovereign_transition($1::uuid,$2::integer,$3::text) AS result',[id(p),i.version,i.state])}
 const withdrawal=sql=>(a,p,i)=>{
  if(!Number.isInteger(i.version)||i.version<1||i.version>=2147483647||Object.keys(i).length!==2||
   !/[1-9a-f]/i.test(id(i.evidence))||id(p).toLowerCase()===i.evidence.toLowerCase())throw Error('Invalid withdrawal');
  return call(a,sql,[p,i.version,i.evidence])
 }
 return Object.freeze({portfolio:portfolioBridge(call),deadlines:deadlinesBridge(call,id),inactive:deadlinesBridge(call,id,true),reply:replyBridge(pool,id),command:commandBridge(call),commandEvidence:commandBridge(call,true),
  withdraw:withdrawal('SELECT atl_private.sovereign_withdraw($1::uuid,$2::integer,$3::uuid) AS result'),
  hold:withdrawal('SELECT atl_private.sovereign_hold($1::uuid,$2::integer,$3::uuid) AS result'),review:reviewBridge(call,id),inbox:inboxBridge(call,id),modules:moduleControls(call,id,true),assign,audit,presentations,transitionPresentation})
}

