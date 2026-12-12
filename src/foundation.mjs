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
 const orgs=new Map(), properties=new Map(), memberships=new Map(), drafts=new Map(), audit=[];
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
 function getHotel(actor,propertyId){return structuredClone(authorize(actor,propertyId,'hotel:read'))}
 function updateHotel(actor,propertyId,input){const p=authorize(actor,propertyId,'hotel:write');p.dna=createHotelDNA(input);log(actor,p,'hotel.updated');return structuredClone(p)}
 function saveDraft(actor,propertyId,spec,expectedVersion=0){
  const p=authorize(actor,propertyId,'site:edit');
  if(!spec||!['signature','metropolitan','heritage'].includes(spec.collection)||!Array.isArray(spec.pages)||spec.pages.length<1||spec.pages.length>30)throw new TypeError('Invalid SiteSpec');
  const seen=new Set();
  const pages=spec.pages.map(page=>{const slug=field(page.slug,'page slug',64);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||seen.has(slug))throw new TypeError('Invalid or duplicate slug');seen.add(slug);return {slug,title:field(page.title,'page title'),body:field(page.body,'page body',5000)}});
  const previous=drafts.get(p.id);if((previous?.version??0)!==expectedVersion)throw new Error('Version conflict');
  const next={propertyId:p.id,version:expectedVersion+1,schemaVersion:2,collection:spec.collection,pages,state:'draft'};
  drafts.set(p.id,next);log(actor,p,'site.draft_saved');return structuredClone(next);
 }
 function getDraft(actor,propertyId){authorize(actor,propertyId,'site:edit');return structuredClone(drafts.get(propertyId)??null)}
 function getAudit(actor,propertyId){authorize(actor,propertyId,'staff:manage');return structuredClone(audit.filter(e=>e.propertyId===propertyId))}
 return Object.freeze({bootstrap,grant,getHotel,updateHotel,saveDraft,getDraft,getAudit});
}
