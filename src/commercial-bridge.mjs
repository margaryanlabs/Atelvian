import {commandBridge} from './founder-command.mjs';
import {reviewBridge} from './founder-review.mjs';
import {inboxBridge} from './founder-inbox.mjs';
import {moduleControls} from './module-controls.mjs';
// Trusted separate pool: founder entitlement changes, never hotel guest data.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const id=x=>{if(typeof x!=='string'||!uuid.test(x))throw Error('Access denied');return x};
export function createCommercialBridge(pool){
 if(!pool||typeof pool.connect!=='function')throw Error('Commercial pool required');
 async function call(actor,sql,args){
  const u=id(actor?.userId),c=await pool.connect();let begun=false,committing=false,discard=false;
  try{await c.query('BEGIN');begun=true;await c.query('SET LOCAL ROLE atl_commercial_executor');await c.query("SELECT set_config('atelvian.actor_id', $1, true)",[u]);const r=await c.query(sql,args);if(r.rows[0]?.result==null)throw Error('Access denied');committing=true;await c.query('COMMIT');return r.rows[0].result}
  catch(e){if(committing||!begun)discard=true;if(begun)try{await c.query('ROLLBACK')}catch{discard=true}throw e}finally{c.release(discard)}
 }
 function assign(a,p,i){
  if(!['starter','professional','intelligence'].includes(i.plan)||!['trial','active','suspended'].includes(i.state)||!Number.isInteger(i.expectedVersion)||i.expectedVersion<0||i.expectedVersion>=2147483647||!Number.isSafeInteger(i.expiresAt)||!Number.isFinite(new Date(i.expiresAt).getTime())||typeof i.evidenceRef!=='string'||!i.evidenceRef.trim()||i.evidenceRef.trim().length>500)throw Error('Invalid entitlement');
  return call(a,'SELECT atl_private.meridian_assign($1::uuid,$2::integer,$3::text,$4::text,$5::timestamptz,$6::text) AS result',[id(p),i.expectedVersion,i.plan,i.state,new Date(i.expiresAt).toISOString(),i.evidenceRef.trim()])
 }
 function audit(a,p){return call(a,'SELECT atl_private.meridian_audit($1::uuid) AS result',[id(p)])}
 function presentations(a){return call(a,'SELECT atl_private.sovereign_list() AS result',[])}
 function transitionPresentation(a,p,i){if(!Number.isInteger(i.version)||i.version<1||i.version>=2147483647||!['qualified','presentation_ready','contacted','closed','withdrawn'].includes(i.state))throw Error('Invalid presentation transition');return call(a,'SELECT atl_private.sovereign_transition($1::uuid,$2::integer,$3::text) AS result',[id(p),i.version,i.state])}
 function withdraw(a,p,i){
  if(!Number.isInteger(i.version)||i.version<1||i.version>=2147483647||Object.keys(i).length!==2||
   !/[1-9a-f]/i.test(id(i.evidence))||id(p).toLowerCase()===i.evidence.toLowerCase())throw Error('Invalid withdrawal');
  return call(a,'SELECT atl_private.sovereign_withdraw($1::uuid,$2::integer,$3::uuid) AS result',[p,i.version,i.evidence])
 }
 return Object.freeze({command:commandBridge(call),withdraw,review:reviewBridge(call,id),inbox:inboxBridge(call,id),modules:moduleControls(call,id),assign,audit,presentations,transitionPresentation})
}
