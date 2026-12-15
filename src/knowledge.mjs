import {randomUUID} from 'node:crypto';
const topics=['checkin','checkout','breakfast','wifi_help','parking','reception','amenities','policies'];
const langs=['en','ru','ka','hy'];
const val=(x,max)=>{if(typeof x!=='string'||!x.trim()||x.trim().length>max)throw Error('Invalid fact');return x.trim()};
export function createKnowledge({foundation,operations,id=randomUUID,now=Date.now}){
 const facts=new Map();
 function guard(a,p,roles){if(!roles.includes(foundation.getPropertyRole(a,p)))throw Error('Access denied')}
 function draft(a,p,input){
  guard(a,p,['owner','manager']);if(!topics.includes(input.topic)||!langs.includes(input.locale))throw Error('Invalid fact topic or language');
  const f={id:id(),propertyId:p,topic:input.topic,locale:input.locale,text:val(input.text,2000),sourceRef:val(input.sourceRef,500),state:'draft',version:1,updatedAt:now()};facts.set(f.id,f);return structuredClone(f)
 }
 function decide(a,p,fid,v,decision){
  guard(a,p,['owner']);const f=facts.get(fid);if(!f||f.propertyId!==p)throw Error('Access denied');if(f.version!==v)throw Error('Version conflict');
  if(!['approved','revoked'].includes(decision)||(decision==='approved'&&f.state!=='draft')||(decision==='revoked'&&f.state!=='approved'))throw Error('Invalid transition');
  if(decision==='approved')for(const old of facts.values())if(old.propertyId===p&&old.topic===f.topic&&old.locale===f.locale&&old.state==='approved'){old.state='revoked';old.version++;old.updatedAt=now()}
  f.state=decision;f.version++;f.updatedAt=now();return structuredClone(f)
 }
 function guestFact(raw,topic,locale){
  const s=operations.resolveStay(raw);const f=[...facts.values()].find(x=>x.propertyId===s.propertyId&&x.topic===topic&&x.locale===locale&&x.state==='approved');
  return f?{topic:f.topic,locale:f.locale,text:f.text,evidence:{factId:f.id,version:f.version,approvedAt:f.updatedAt}}:null
 }
 function list(a,p){guard(a,p,['owner','manager']);return [...facts.values()].filter(f=>f.propertyId===p).map(x=>structuredClone(x))}
 return Object.freeze({draft,decide,guestFact,list})
}
