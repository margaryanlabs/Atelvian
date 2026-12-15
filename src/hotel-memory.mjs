// Stay-scoped preference reference only. No cross-stay identity or profiling.
// No medical, religious, dietary health or other sensitive free-text fields.
const allowed=Object.freeze({pillow:['soft','firm','no_preference'],housekeepingWindow:['morning','afternoon','no_preference'],language:['en','ru','ka','hy']});
export function createHotelMemory({operations,now=Date.now}){
 const entries=new Map();
 function grant(raw){const s=operations.resolveStay(raw);const old=entries.get(s.id);if(!old)entries.set(s.id,{consentedAt:now(),values:{}});return {consented:true,expiresAt:s.endsAt}}
 function write(raw,key,value){const s=operations.resolveStay(raw),e=entries.get(s.id);if(!e)throw Error('Consent required');if(!Object.hasOwn(allowed,key)||!allowed[key].includes(value))throw Error('Unsupported preference');e.values[key]=value;return structuredClone(e.values)}
 function read(raw){const s=operations.resolveStay(raw);const e=entries.get(s.id);return {consented:!!e,values:structuredClone(e?.values??{})}}
 function revoke(raw){const s=operations.resolveStay(raw);entries.delete(s.id);return {consented:false,values:{}}}
 // Trusted internal retention job receives active stay IDs, not a client route.
 function purgeInactive(activeStayIds){const active=new Set(activeStayIds);let count=0;for(const k of entries.keys())if(!active.has(k)){entries.delete(k);count++}return count}
 return Object.freeze({grant,write,read,revoke,purgeInactive})
}
