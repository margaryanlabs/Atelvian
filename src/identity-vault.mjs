import {pairingCode,pairingDigest} from './guest-pairing.mjs';
import {randomBytes,createHash} from 'node:crypto';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const deny=()=>{throw Error('Access denied')};
const id=x=>{if(typeof x!=='string'||!uuid.test(x))deny();return x};
const digest=x=>{if(typeof x!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(x))deny();return createHash('sha256').update(x).digest('hex')};
// Separate pool authenticated as the trusted identity executor. Upstream identity
// verification is REQUIRED before issueVerifiedActor. Never expose this object.
// Project only associations between the current receipt page and the active
// menu. Both functions scope reads to the authenticated stay under its lock.
// No historical service IDs or request keys enter the receipt contract.
const serviceMenu=`WITH receipts AS MATERIALIZED (
 SELECT atl_private.order_pulse($1::text,'order_history',$2::jsonb) AS history
), menu AS MATERIALIZED (
 SELECT history,atl_private.aurora_guest($1::text,'catalog','{}'::jsonb) AS catalog FROM receipts
)
SELECT jsonb_build_object('history',history,'catalog',catalog,
 'withdrawn',coalesce((SELECT jsonb_agg(o.id) FROM jsonb_array_elements(history->'rows') row_data
  JOIN atl_private.service_orders o ON o.id=(row_data->>'id')::uuid WHERE o.guest_cancelled),'[]'::jsonb),
 'repeatable',coalesce((
 SELECT jsonb_object_agg(o.id,o.service_id)
 FROM jsonb_array_elements(history->'rows') row_data
 JOIN atl_private.service_orders o ON o.id=(row_data->>'id')::uuid
 JOIN jsonb_array_elements(catalog) item ON o.service_id=(item->>'id')::uuid
 WHERE o.status='fulfilled' AND item->>'category'<>'late_checkout'
 AND NOT EXISTS (SELECT 1 FROM atl_private.service_orders pending
   WHERE pending.stay_id=o.stay_id AND pending.service_id=o.service_id
    AND pending.status IN ('requested','accepted'))
),'{}'::jsonb)) AS result FROM menu`;

export function createIdentityVault(pool){
 if(!pool||typeof pool.connect!=='function')throw Error('Identity pool required');
 async function call(sql,args,actor=null,lockUser=null){
  const c=await pool.connect();let begun=false,discard=false,committing=false;
  try{
   await c.query('BEGIN');begun=true;
   await c.query('SET LOCAL ROLE atl_identity_executor');
   await c.query("SELECT set_config('atelvian.actor_id', $1, true)",[actor===null?'':id(actor)]);
   if(lockUser!==null)await c.query("SELECT pg_advisory_xact_lock(hashtextextended('staff:'||$1::uuid::text,0))",[id(lockUser)]);
   const r=await c.query(sql,args);committing=true;await c.query('COMMIT');return r.rows[0]?.result??null
  }catch(e){if(committing||!begun)discard=true;if(begun)try{await c.query('ROLLBACK')}catch{discard=true}throw e}
  finally{c.release(discard)}
 }
 async function issueVerifiedActor(actor,ttlSeconds=3600){
  const u=id(actor?.userId);if(!Number.isInteger(ttlSeconds)||ttlSeconds<1||ttlSeconds>86400)deny();
  const token=randomBytes(32).toString('base64url');
  const expiry=await call('SELECT atl_private.vault_issue_staff($1::uuid,$2::text,$3::integer) AS result',[u,digest(token),ttlSeconds]);
  if(!expiry)deny();return {token,expiresAt:new Date(expiry).getTime()}
 }
 async function resolveStaff(token){
  const u=await call('SELECT atl_private.vault_resolve_staff($1::text) AS result',[digest(token)]);
  return {userId:id(u)}
 }
 // Trusted provider-verified identity only; never dispatched as a public action.
 async function revokeVerifiedActor(actor){
  const u=id(actor?.userId);
  const n=await call(`WITH revoked AS (
   UPDATE atl_private.staff_sessions SET revoked_at=clock_timestamp()
   WHERE user_id=$1::uuid AND revoked_at IS NULL RETURNING 1
  ) SELECT count(*)::int AS result FROM revoked`,[u],null,u);
  if(!Number.isSafeInteger(n)||n<0)deny();
  return n;
 }
 function revokeStaff(token){return call('SELECT atl_private.vault_revoke_staff($1::text) AS result',[digest(token)])}
 async function issueGuest(actor,p,s){
  const u=id(actor?.userId),property=id(p),stay=id(s),token=randomBytes(32).toString('base64url');
  const expiry=await call('SELECT atl_private.vault_issue_guest($1::uuid,$2::uuid,$3::text) AS result',[property,stay,digest(token)],u);
  if(!expiry)deny();return {token,expiresAt:new Date(expiry).getTime()}
 }
 async function resolveGuest(token){
  const r=await call('SELECT atl_private.vault_resolve_guest($1::text) AS result',[digest(token)]);
  if(!r)deny();return {stayId:id(r.stayId),propertyId:id(r.propertyId),expiresAt:new Date(r.expiresAt).getTime()}
 }
 async function pairingIssue(actor,p,{stayId,previous}){
  const code=pairingCode();
  const expiry=await call('SELECT atl_private.vault_pairing_issue($1::uuid,$2::uuid,$3::text,$4::uuid) AS result',
   [id(p),id(stayId),pairingDigest(code),previous===null?null:id(previous)],id(actor?.userId));
  if(!expiry)deny();
  return {code,expiresAt:new Date(expiry).getTime()};
 }
 async function redeemPairing(code,enabled){
  if(typeof code!=='string'||!/^[A-Za-z0-9_-]{22}$/.test(code)||typeof enabled!=='function')deny();
  const hash=pairingDigest(code);
  // The property comes from the challenge. Recheck it against current private scope.
  const p=await call('SELECT property_id AS result FROM atl_private.stay_pairings WHERE code_hash=$1::text',[hash]);
  if(enabled(id(p))!==true)deny();
  const token=randomBytes(32).toString('base64url');
  const expiry=await call('SELECT atl_private.vault_pairing_redeem($1::uuid,$2::text,$3::text) AS result',[p,hash,digest(token)]);
  if(!expiry)deny();
  return {token,expiresAt:new Date(expiry).getTime()};
 }
 function accessStates(actor,p){
  return call(`SELECT coalesce(jsonb_object_agg(s.id,jsonb_build_object(
   'previous',last.id,'pending',coalesce(last.cancelled_at is null and last.redeemed_at is null and last.expires_at>now(),false),
   'active',exists(select 1 from atl_private.stay_access a where a.stay_id=s.id and a.revoked_at is null and a.expires_at>now())
  )),'{}'::jsonb) as result from atl_private.stays s
  left join lateral (select id,cancelled_at,redeemed_at,expires_at from atl_private.stay_pairings
   where stay_id=s.id order by issued_at desc limit 1) last on true
  where s.property_id=$1::uuid and s.state='active' and s.ends_at>now()
   and atl_private.has_role(s.org_id,s.property_id,array['owner','manager','reception'])`,[id(p)],id(actor?.userId));
 }
 function revokeGuest(actor,p,s){return call('SELECT atl_private.vault_revoke_guest($1::uuid,$2::uuid) AS result',[id(p),id(s)],id(actor?.userId))}
 function guestAction(raw,action,input={}){
  const h=digest(raw);let payload={};
  if(action==='request'){if(!['cleaning','towels','maintenance'].includes(input.kind))deny();payload={kind:input.kind}}
  else if(action==='dnd'){if(typeof input.enabled!=='boolean'||!Number.isSafeInteger(input.version)||input.version<1||input.version>2147483647)deny();payload={enabled:input.enabled,version:input.version}}
  else if(action==='rate'){if(!Number.isInteger(input.rating)||input.rating<1||input.rating>5||!Number.isSafeInteger(input.version)||input.version<1||input.version>2147483647)deny();payload={taskId:id(input.taskId),rating:input.rating,version:input.version}}
  else if(action==='schedule'){
   if(!Number.isSafeInteger(input.slot)||input.slot<=0||input.slot%1800)deny();
   payload={slot:input.slot};
  }else if(action==='read'||action==='recover'||action==='unschedule'){
   if(!Number.isSafeInteger(input.version)||input.version<1||input.version>2147483647)deny();
   payload={taskId:id(input.taskId),version:input.version};
  }else if(action!=='view')deny();
  if(['read','recover','view','schedule','unschedule'].includes(action))return call('SELECT atl_private.guest_pulse($1::text,$2::text,$3::jsonb) AS result',[h,action,JSON.stringify(payload)]);
  return call('SELECT atl_private.flow_guest($1::text,$2::text,$3::jsonb) AS result',[h,action,JSON.stringify(payload)])
 }
 function guestFact(raw,input={}){
  const h=digest(raw);if(!['checkin','checkout','breakfast','wifi_help','parking','reception','amenities','policies'].includes(input.topic)||!['en','ru','ka','hy'].includes(input.locale))deny();
  return call('SELECT atl_private.synapse_guest_fact($1::text,$2::text,$3::text) AS result',[h,input.topic,input.locale])
 }
 function guestCommerce(raw,action,input={}){
  const h=digest(raw);let payload={};
  if(action==='withdraw_order'){
   if(Object.keys(input).length!==3||input.confirm!==true||!Number.isInteger(input.version)||
      input.version<1||input.version>=2147483647)deny();
   return call('SELECT atl_private.withdraw_order($1::text,$2::uuid,$3::integer) AS result',[h,id(input.orderId),input.version]);
  }
  if(['order_inbox','order_read','order_summary','order_history','service_menu'].includes(action)){
   if(action==='order_read'){
    if(Object.keys(input).length!==2||!Number.isInteger(input.version)||input.version<2||input.version>2147483647)deny();
    payload={orderId:id(input.orderId),version:input.version};
   }else if(action==='order_history'||action==='service_menu'){
    if(Object.keys(input).length!==2||!['all','open','updates','resolved'].includes(input.bucket)||
     !Number.isInteger(input.page)||input.page<1||input.page>99999999)deny();
    payload={bucket:input.bucket,page:input.page};
    if(action==='service_menu')return call(serviceMenu,[h,JSON.stringify(payload)]);
   }else if(Object.keys(input).length)deny();
   return call('SELECT atl_private.order_pulse($1::text,$2::text,$3::jsonb) AS result',[h,action,JSON.stringify(payload)]);
  }
  if(action==='order'){
   if(typeof input.requestKey!=='string'||!input.requestKey.trim()||input.requestKey.trim().length>120||!Number.isInteger(input.quantity)||input.quantity<1||input.quantity>10||!Number.isSafeInteger(input.version)||input.version<1||input.version>2147483647||Object.keys(input).some(k=>!['requestKey','quantity','version','serviceId'].includes(k)))deny();
   payload={serviceId:id(input.serviceId),requestKey:input.requestKey.trim(),quantity:input.quantity,version:input.version}
  }else if(action==='memory_grant'){if(input.confirm!==true)deny();payload={confirm:true}}
  else if(action==='memory_write'){
   const allowed={pillow:['soft','firm','no_preference'],housekeepingWindow:['morning','afternoon','no_preference'],language:['en','ru','ka','hy']};
   if(!Object.hasOwn(allowed,input.key)||!allowed[input.key].includes(input.value))deny();payload={key:input.key,value:input.value}
  }else if(!['catalog','orders','memory_read','memory_revoke'].includes(action))deny();
  return call('SELECT atl_private.aurora_guest($1::text,$2::text,$3::jsonb) AS result',[h,action,JSON.stringify(payload)])
 }
 return Object.freeze({issueVerifiedActor,resolveStaff,revokeStaff,revokeVerifiedActor,pairingIssue,redeemPairing,accessStates,issueGuest,resolveGuest,revokeGuest,guestAction,guestFact,guestCommerce})
}

