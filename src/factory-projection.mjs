// Shared, deterministic projection. No filesystem, decoding or publication.
import {createHash} from 'node:crypto';
import {contactLabels,stayLabels} from './factory-intake.mjs';
import {projectContent} from './factory-content.mjs';
import {catalog} from './factory-inventory.mjs';

const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const encode=value=>JSON.stringify(value,null,2)+'\n';
const check=(ok,message='Candidate does not match the current request.')=>{if(!ok)throw Error(message)};
const ref=value=>typeof value==='string'&&value.trim()&&value.length<=240&&!/[\x00-\x1f\x7f]/.test(value);
function checklist(candidate,sha){
 return {candidateSha256:sha,reviewer:'',checks:Object.fromEntries([
  ...Object.keys(candidate.facts).map(key=>[key,{sourceReference:'',checkedAt:null,expiresAt:null}]),
  ...Object.keys(candidate.photos).map(key=>[key,{sourceReference:'',rightsReference:'',checkedAt:null,expiresAt:null}])
 ])};
}
function reviewed(record,expected,at,requestedAt){
 check(record.candidateSha256===expected.candidateSha256&&ref(record.reviewer),'Independent review is missing or mismatched.');
 check(Object.keys(record.checks).length===Object.keys(expected.checks).length);
 for(const [key,template] of Object.entries(expected.checks)){
  const r=record.checks[key];
  check(r&&ref(r.sourceReference)&&(!Object.hasOwn(template,'rightsReference')||ref(r.rightsReference))&&
   Number.isSafeInteger(r.checkedAt)&&r.checkedAt>=requestedAt&&r.checkedAt<=at&&
   (r.expiresAt===null||Number.isSafeInteger(r.expiresAt)&&r.expiresAt>at),'Missing, invalid or expired source or rights check.');
 }
}
// This inactive document is scoped to the fields the studio can review.
// No invitation, guest instructions, commercial offer, booking URLs, provider data
// or raw collection templates are carried over.
function assembleDraft(candidate,profile,model,dna){
 const contacts={},stay={},services=new Map();
 const proposed=candidate.facts;
 const field=(value,source,changed)=>({value,source,changed,approved:false});
 for(const c of profile?.contacts??[])contacts[c.key]=field(c.value,c.source,false);
 for(const s of profile?.stay??[]){
  if(!Object.hasOwn(stayLabels,s.key))continue;
  (stay[s.lang]??={})[s.key]=field(s.value,s.source,false);
 }
 for(const [key,row] of Object.entries(proposed)){
  if(Object.hasOwn(contactLabels,key))contacts[key]=field(row.value,row.source,true);
  else{
   const [lang,name]=key.split('.');
   if(['en','ru'].includes(lang)&&Object.hasOwn(stayLabels,name)){
    (stay[lang]??={})[name]=field(row.value,row.source,true);
   }
  }
 }
 const rooms=model.rooms.map(({index,key,value:r})=>({index,name:r.name,count:r.count,guests:r.guests,area:r.area,
  night:r.night,source:r.source,changed:Object.hasOwn(proposed,key),approved:false}));
 for(const {index,key,lang,value:s} of model.services){
  const row=services.get(index)??{index,price:s.price,translations:{},approved:false};
  check(row.price===s.price,'Review the price across translations.');
  row.translations[lang]={name:s.name,detail:s.detail,source:s.source,changed:Object.hasOwn(proposed,key),approved:false};
  services.set(index,row);
 }
 const proposedMedia=Object.fromEntries(Object.entries(candidate.photos).map(([slot,p])=>[slot,{
  file:slot+'.webp',...(p.category?{category:p.category}:{}),alt:p.alt,focus:p.focus,source:p.source,origin:p.origin,sha256:p.sha256,approved:false
 }]));
 return {schemaVersion:1,kind:'private-profile-draft',state:'inactive',approved:false,
  propertyId:candidate.propertyId,siteVersion:candidate.siteVersion,collection:candidate.collection,
  request:candidate.request,candidateSha256:digest(encode(candidate)),dna,contacts,stay,...projectContent(profile,model,proposed),
  inventoryComplete:rooms.length>0&&model.total===dna.roomCount,rooms,services:[...services.values()],proposedMedia};
}


function submittedCandidate(property,draft,profile,snapshot,dna){
 const propertyId=property.id,siteVersion=draft.version,receipt=snapshot.submission;
 const model=catalog(property,profile,snapshot.facts);
 const {total,expected,proposals}=model;
 const candidate={schemaVersion:1,state:'inactive',approved:false,propertyId,siteVersion,
  collection:draft.collection,revision:snapshot.revision,request:receipt.stamp,requestedAt:receipt.requestedAt,
  currency:dna.currency,roomCount:expected,
  proposedRoomTotal:Object.keys(proposals).some(k=>k.startsWith('room.'))?total:null,
  facts:snapshot.facts,photos:snapshot.photos};
 return {candidate,model};
}
export {digest,encode,checklist,reviewed,assembleDraft,submittedCandidate};
