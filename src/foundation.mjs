import {normalizeSiteSpec,inspectSite} from './site-spec.mjs';
import {randomUUID} from 'node:crypto';
const roles = Object.freeze({
 owner:['hotel:read','hotel:write','staff:manage','site:edit','site:publish','ops:read','ops:write'],
 manager:['hotel:read','site:edit','ops:read','ops:write'],
 reception:['hotel:read','ops:read','ops:write'],
 housekeeping:['hotel:read','ops:read'],
 maintenance:['hotel:read','ops:read'],
 restaurant:['hotel:read','ops:read'],
 accountant:['hotel:read']
});
const locales = ['en','ru','ka','hy'];
const deny=()=>{throw new Error('Access denied')};
const field=(value,name,max=160)=>{if(typeof value!=='string'||!value.trim()||value.trim().length>max)throw new TypeError('Invalid '+name);return value.trim()};
export function createHotelDNA(input) {
 const name=field(input.name,'name'),city=field(input.city,'city');
 const country=field(input.country,'country',2).toUpperCase();
 if(!/^[A-Z]{2}$/.test(country))throw new TypeError('Invalid country');
 const currency=field(input.currency,'currency',3).toUpperCase();
 if(!/^[A-Z]{3}$/.test(currency))throw new TypeError('Invalid currency');
 const timezone=field(input.timezone,'timezone');
 try{new Intl.DateTimeFormat('en',{timeZone:timezone})}catch{throw new TypeError('Invalid timezone')}
 if(!locales.includes(input.locale))throw new TypeError('Invalid locale');
 if(!Number.isInteger(input.roomCount)||input.roomCount<1||input.roomCount>10000)throw new TypeError('Invalid room count');
 return {name,city,country,currency,timezone,locale:input.locale,roomCount:input.roomCount};
}
// In-memory contract reference only. Actor must come from a trusted server auth
// adapter; never accept a client-supplied actor. Not wired to public HTTP.
export function createFoundation({id=()=>randomUUID()}={}) {
 const orgs=new Map(), properties=new Map(), memberships=new Map(), drafts=new Map(), histories=new Map(), publications=new Map(), audit=[];
 const key=(o,u)=>JSON.stringify([o,u]);
 function membership(actor,orgId){if(!actor||typeof actor.userId!=='string'||!actor.userId)deny();return memberships.get(key(orgId,actor.userId))}
 function authorize(actor,propertyId,permission) {
  const p=properties.get(propertyId);if(!p)deny();
  const m=membership(actor,p.orgId);
  if(!m||!roles[m.role]?.includes(permission)||(m.propertyId!==null&&m.propertyId!==p.id))deny();
  return p;
 }
 function log(actor,p,action){audit.push({id:id(),orgId:p.orgId,propertyId:p.id,userId:actor.userId,action})}
 function bootstrap(actor,orgName,input){
  if(!actor||typeof actor.userId!=='string'||!actor.userId)deny();
  const dna=createHotelDNA(input),name=field(orgName,'organization');
  const org={id:id(),name},property={id:id(),orgId:org.id,dna};
  orgs.set(org.id,org);properties.set(property.id,property);
  memberships.set(key(org.id,actor.userId),{role:'owner',propertyId:null});
  log(actor,property,'hotel.created');return structuredClone({org,property});
 }
 function grant(actor,propertyId,userId,role){
  const p=authorize(actor,propertyId,'staff:manage');
  if(!Object.hasOwn(roles,role)||role==='owner')deny();
  userId=field(userId,'user id');const k=key(p.orgId,userId);
  if(memberships.has(k))throw new Error('Membership already exists');
  memberships.set(k,{role,propertyId:p.id});log(actor,p,'staff.granted');
 }
 function revokeStaff(actor,propertyId,userId){
  const p=authorize(actor,propertyId,'staff:manage'),k=key(p.orgId,field(userId,'user id')),m=memberships.get(k);
  if(!m||m.role==='owner'||m.propertyId!==p.id)deny();memberships.delete(k);log(actor,p,'staff.revoked');return {revoked:true}
 }
 function getPropertyRole(actor,propertyId){const p=authorize(actor,propertyId,'hotel:read');return membership(actor,p.orgId).role}
 function getHotel(actor,propertyId){return structuredClone(authorize(actor,propertyId,'hotel:read'))}
 function updateHotel(actor,propertyId,input){const p=authorize(actor,propertyId,'hotel:write');p.dna=createHotelDNA(input);log(actor,p,'hotel.updated');return structuredClone(p)}
 function saveDraft(actor,propertyId,spec,expectedVersion=0){
  const p=authorize(actor,propertyId,'site:edit');
  const normalized=normalizeSiteSpec(spec);
  const previous=drafts.get(p.id);if((previous?.version??0)!==expectedVersion)throw new Error('Version conflict');
  const next={...normalized,propertyId:p.id,version:expectedVersion+1,state:'draft'};
  drafts.set(p.id,next);const history=histories.get(p.id)??[];history.push(structuredClone(next));histories.set(p.id,history);
  log(actor,p,'site.draft_saved');return structuredClone(next);
 }
 function getDraft(actor,propertyId){authorize(actor,propertyId,'site:edit');return structuredClone(drafts.get(propertyId)??null)}
 function listVersions(actor,propertyId){authorize(actor,propertyId,'site:edit');return structuredClone(histories.get(propertyId)??[])}
 function restoreDraft(actor,propertyId,version,expectedVersion){
  authorize(actor,propertyId,'site:edit');const previous=(histories.get(propertyId)??[]).find(v=>v.version===version);if(!previous)throw new Error('Version not found');return saveDraft(actor,propertyId,previous,expectedVersion);
 }
 // Local release simulation only. Production needs independently verified ownership,
 // data approval, durable transactions, domain checks and actual publication routing.
 function simulatePublish(actor,propertyId,version,{confirm=false}={}){
  const p=authorize(actor,propertyId,'site:publish');
  const draft=drafts.get(p.id);if(!draft||draft.version!==version)throw new Error('Version conflict');
  if(confirm!==true)throw new Error('Explicit confirmation required');
  if(!inspectSite(draft).ready)throw new Error('Inspector blocked release');
  const previous=publications.get(p.id)??null;
  const snapshot={...structuredClone(draft),state:'simulated_publication',previousVersion:previous?.version??null};
  publications.set(p.id,snapshot);log(actor,p,'site.simulated_publish');return structuredClone(snapshot);
 }
 function getSimulatedPublication(actor,propertyId){authorize(actor,propertyId,'site:edit');return structuredClone(publications.get(propertyId)??null)}
 function getAudit(actor,propertyId){authorize(actor,propertyId,'staff:manage');return structuredClone(audit.filter(e=>e.propertyId===propertyId))}
 return Object.freeze({bootstrap,grant,revokeStaff,getPropertyRole,getHotel,updateHotel,saveDraft,getDraft,listVersions,restoreDraft,simulatePublish,getSimulatedPublication,getAudit});
}
