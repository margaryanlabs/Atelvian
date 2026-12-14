import {randomBytes,createHash} from 'node:crypto';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const deny=()=>{throw Error('Access denied')};
const id=x=>{if(typeof x!=='string'||!uuid.test(x))deny();return x};
const digest=x=>{if(typeof x!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(x))deny();return createHash('sha256').update(x).digest('hex')};
// Separate pool authenticated as the trusted identity executor. Upstream identity
// verification is REQUIRED before issueVerifiedActor. Never expose this object.
export function createIdentityVault(pool){
 if(!pool||typeof pool.connect!=='function')throw Error('Identity pool required');
 async function call(sql,args,actor=null){
  const c=await pool.connect();let begun=false,discard=false,committing=false;
  try{
   await c.query('BEGIN');begun=true;
   await c.query('SET LOCAL ROLE atl_identity_executor');
   await c.query("SELECT set_config('atelvian.actor_id', $1, true)",[actor===null?'':id(actor)]);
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
 function revokeGuest(actor,p,s){return call('SELECT atl_private.vault_revoke_guest($1::uuid,$2::uuid) AS result',[id(p),id(s)],id(actor?.userId))}
 function guestAction(raw,action,input={}){
  const h=digest(raw);let payload={};
  if(action==='request'){if(!['cleaning','towels','maintenance'].includes(input.kind))deny();payload={kind:input.kind}}
  else if(action==='dnd'){if(typeof input.enabled!=='boolean'||!Number.isSafeInteger(input.version)||input.version<1||input.version>2147483647)deny();payload={enabled:input.enabled,version:input.version}}
  else if(action==='rate'){if(!Number.isInteger(input.rating)||input.rating<1||input.rating>5||!Number.isSafeInteger(input.version)||input.version<1||input.version>2147483647)deny();payload={taskId:id(input.taskId),rating:input.rating,version:input.version}}
  else if(action!=='view')deny();
  return call('SELECT atl_private.flow_guest($1::text,$2::text,$3::jsonb) AS result',[h,action,JSON.stringify(payload)])
 }
 function guestFact(raw,input={}){
  const h=digest(raw);if(!['checkin','checkout','breakfast','wifi_help','parking','reception','amenities','policies'].includes(input.topic)||!['en','ru','ka','hy'].includes(input.locale))deny();
  return call('SELECT atl_private.synapse_guest_fact($1::text,$2::text,$3::text) AS result',[h,input.topic,input.locale])
 }
 function guestCommerce(raw,action,input={}){
  const h=digest(raw);let payload={};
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
 return Object.freeze({issueVerifiedActor,resolveStaff,revokeStaff,issueGuest,resolveGuest,revokeGuest,guestAction,guestFact,guestCommerce})
}
