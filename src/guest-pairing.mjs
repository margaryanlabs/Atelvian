import {randomBytes,createHash} from 'node:crypto';
export const pairingCode=()=>randomBytes(16).toString('base64url');
export const pairingDigest=x=>createHash('sha256').update(x).digest('hex');
const deny=()=>{throw Error('Access denied')};
// Reference pairing service; trusted reception issues after verifying guest identity.
// Never encode a pairing code or stay capability in a permanent QR or URL.
export function createGuestPairing({operations,now=Date.now,code=pairingCode}){
 const pending=new Map();
 function purge(){for(const [key,v] of pending)if(now()>=v.expiresAt)pending.delete(key)}
 function issue(actor,p,stayId){
  const s=operations.getStayForStaff(actor,p,stayId);purge();
  const raw=code();if(typeof raw!=='string'||!/^[A-Za-z0-9_-]{22}$/.test(raw))throw Error('Invalid pairing generator');
  const key=pairingDigest(raw);if(pending.has(key))throw Error('Code collision');
  for(const [k,v] of pending)if(v.stayId===stayId)pending.delete(k);
  const expiresAt=Math.min(now()+300000,s.endsAt);
  pending.set(key,{actor:{userId:actor.userId},propertyId:p,stayId,expiresAt});return {code:raw,expiresAt}
 }
 function invalidateStay(stayId){for(const [k,v] of pending)if(v.stayId===stayId)pending.delete(k)}
 function redeem(raw){
  if(typeof raw!=='string'||!/^[A-Za-z0-9_-]{22}$/.test(raw))deny();
  purge();const key=pairingDigest(raw),v=pending.get(key);if(!v)deny();
  pending.delete(key);
  // Recheck staff role and active stay, rotate prior capability only on redemption.
  return operations.issueAccess(v.actor,v.propertyId,v.stayId)
 }
 return Object.freeze({issue,redeem,purge,invalidateStay})
}
