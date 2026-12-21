import {inspectHotelArtifacts} from './growth-observatory.mjs';
import {randomUUID,randomBytes} from 'node:crypto';
import {auditSEO,buildSearchArtifacts} from './growth.mjs';
const deny=()=>{throw Error('Access denied')};
const clean=(x,max)=>{if(typeof x!=='string'||!x.trim()||x.trim().length>max||/[\u0000-\u001f\u007f]/.test(x))throw Error('Invalid field');return x.trim()};
const copy=x=>structuredClone(x);
export function hotelSchema(dna,origin,profile){return {'@context':'https://schema.org','@type':'Hotel',name:dna.name,url:origin,telephone:profile.phone,address:{'@type':'PostalAddress',streetAddress:profile.address,addressLocality:dna.city,addressCountry:dna.country}}}
export function normalizeDomain(value){
 const x=clean(value,253).toLowerCase().replace(/\.$/,'');
 if(!/^[a-z0-9.-]+$/.test(x)||!x.includes('.')||x.split('.').some(p=>!p||p.length>63||! /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(p))||!/[a-z]/.test(x.split('.').at(-1))||/\.(localhost|local|internal|test|invalid|example)$/.test(x))throw Error('Invalid public domain');
 return x
}
// No live DNS or publication routing. Verification only from trusted injected fixture.
// Domain challenges are public TXT values, not guest or account credentials.
export function createHorizon({foundation,now=Date.now,id=randomUUID,challenge=()=>randomBytes(24).toString('hex'),verifyDNS=null}){
 const domains=new Map(),profiles=new Map(),approvals=new Map();
 function auth(a,p,roles=['owner','manager']){if(!roles.includes(foundation.getPropertyRole(a,p)))deny()}
 function domain(p,d){const r=domains.get(d);if(!r||r.propertyId!==p)deny();return r}
 function requestDomain(a,p,value){auth(a,p,['owner']);const host=normalizeDomain(value);if([...domains.values()].some(r=>r.host===host&&(r.state==='reference_verified'||(r.state==='pending'&&now()<r.expiresAt))))throw Error('Domain already claimed');
  const proof=challenge();if(typeof proof!=='string'||! /^[a-z0-9]{32,128}$/.test(proof))throw Error('Invalid challenge');
  const r={id:id(),propertyId:p,host,txtName:'_atelvian.'+host,txtValue:'atelvian='+proof,state:'pending',version:1,expiresAt:now()+86400000,verifiedAt:null};
  domains.set(r.id,r);return copy(r)
 }
 async function verifyDomain(a,p,d,v){auth(a,p,['owner']);const r=domain(p,d);if(r.version!==v||r.state!=='pending'||now()>=r.expiresAt)throw Error('Challenge unavailable');if(typeof verifyDNS!=='function')return {state:'pending',verified:false,reason:'resolver_not_connected'};
  let result;try{result=await verifyDNS({name:r.txtName,value:r.txtValue})}catch{return {state:'pending',verified:false,reason:'resolver_failed'}}
  if(r.version!==v||r.state!=='pending'||now()>=r.expiresAt)throw Error('Challenge unavailable');
  if(result!==true)return {state:'pending',verified:false,reason:'proof_not_observed'};
  r.state='reference_verified';r.verifiedAt=now();r.version++;return {state:r.state,verified:false,referenceVerified:true,version:r.version}
 }
 function revokeDomain(a,p,d,v){auth(a,p,['owner']);const r=domain(p,d);if(r.version!==v||r.state==='revoked')throw Error('Version conflict');r.state='revoked';r.version++;return copy(r)}
 function saveProfile(a,p,input){auth(a,p,['owner']);const old=profiles.get(p);if(input.version!==(old?.version??0))throw Error('Version conflict');const r={version:(old?.version??0)+1,address:clean(input.address,300),phone:clean(input.phone,32),evidenceRef:clean(input.evidenceRef,500)};
  if(!/^\+[1-9][0-9]{6,14}$/.test(r.phone))throw Error('Phone must be international format');profiles.set(p,r);return copy(r)
 }
 function approve(a,p,{draftVersion,domainId,profileVersion,confirm}){auth(a,p,['owner']);const draft=foundation.getDraft(a,p),r=domain(p,domainId),profile=profiles.get(p);
  if(confirm!==true||!draft||draft.version!==draftVersion||r.state!=='reference_verified'||!profile||profile.version!==profileVersion||auditSEO(draft).findings.some(f=>f.severity==='blocker'))throw Error('Release gate blocked');
  const record={draftVersion,domainId,domainVersion:r.version,profileVersion,dnaSnapshot:JSON.stringify(foundation.getHotel(a,p).dna),approvedAt:now()};approvals.set(p,record);return copy(record)
 }
 function report(a,p){auth(a,p);const draft=foundation.getDraft(a,p),profile=profiles.get(p),approval=approvals.get(p),domainRecord=approval?domains.get(approval.domainId):null;
  const audit=draft?auditSEO(draft):null;
  const eligible=!!(draft&&profile&&approval&&domainRecord&&domainRecord.state==='reference_verified'&&domainRecord.version===approval.domainVersion&&draft.version===approval.draftVersion&&profile.version===approval.profileVersion&&approval.dnaSnapshot===JSON.stringify(foundation.getHotel(a,p).dna)&&!audit.findings.some(f=>f.severity==='blocker'));
  let referenceArtifacts=null;
  if(eligible){const dna=foundation.getHotel(a,p).dna,origin='https://'+domainRecord.host;
   const search=buildSearchArtifacts(draft,{verifiedOrigin:origin,published:true,approved:true});
   referenceArtifacts={pages:search.pages,sitemap:search.sitemap,robots:search.robots,structuredData:hotelSchema(dna,origin,profile),referenceOnly:true}
  }
  return {inspection:inspectHotelArtifacts(referenceArtifacts),audit,domains:[...domains.values()].filter(r=>r.propertyId===p).map(copy),profile:profile?{version:profile.version,ownerSupplied:true}:null,approval:approval?copy(approval):null,referenceReady:eligible,referenceArtifacts,livePublished:false,indexable:false,liveRanking:null}
 }
 return Object.freeze({requestDomain,verifyDomain,revokeDomain,saveProfile,approve,report})
}
