// A private, reproducible candidate. No public origin, transport or deployment.
import {approvedContacts,informationPage,informationCSS} from './factory-information.mjs';
import {slotPhoto} from './factory-profile-view.mjs';
import {digest} from './factory-projection.mjs';
import {manualChecks,prepareQualityReview,qualityObservations} from './factory-quality-review.mjs';
import {qualityReport} from './factory-quality.mjs';
import {composeWebsite} from './factory-website.mjs';
import {renderWebsite,websiteCSS} from './factory-website-view.mjs';

export const publishingURL=(id,version)=>'/studio/project/'+id+'/publishing?version='+version;
export const releaseURL=(id,version,release,page)=>publishingURL(id,version)+'&release='+release+'&page='+page;
export const requiredGrants=Object.freeze({
 owner:'Owner authorization',domain:'Domain ownership and TLS',content:'Content approval',
 rights:'Image and brand rights',booking:'Booking path verification',entitlement:'Publishing entitlement'
});
const keys=Object.keys(requiredGrants);
const hash=value=>digest(JSON.stringify(value));
const date=t=>Number.isSafeInteger(t)&&t>0&&t<=8640000000000000;
const validHost=s=>typeof s==='string'&&s.length<=253&&s.includes('.')&&
 s.split('.').every(x=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(x))&&
 /^[a-z][a-z0-9-]+$/.test(s.split('.').at(-1))&&!s.endsWith('.localhost');
const reference=s=>typeof s==='string'&&s.trim().length>0&&s.length<=240&&!/[\x00-\x1f\x7f]/.test(s);

// Navigation and photographs stay behind the same owner, release and expiry checks.
export function releasePage({hotel,draft,profile,informationOnly},release,page){
 if(informationOnly&&page!=='home')throw Error('Information only');
 const {version}=draft,id=hotel.id;
 const v=composeWebsite(hotel,draft,profile,new URLSearchParams({version,page,view:'reviewed'}));
 if(v.status!==200||v.omitted||v.pages.length!==draft.pages.length||!v.copyChecked)throw Error('Incomplete website');
 v.releaseBack=publishingURL(id,version);
 for(const p of v.pages)p.href=releaseURL(id,version,release,p.slug);
 const bound=structuredClone(profile);
 for(const photo of bound.photos){
  for(const item of [photo,...photo.variants]){
   item.url=v.releaseBack+'&release='+release+'&asset='+item.url.split('/').at(-1);
  }
 }
 return informationOnly?informationPage(hotel,draft,bound,v.releaseBack):renderWebsite(v,bound);
}
function evidenceFor(template,record,now){
 const matched=!!template&&!!record&&['kind','schemaVersion','propertyId','version','scope'].every(k=>record[k]===template[k])&&
  validHost(record.host)&&date(record.expiresAt)&&record.expiresAt>now&&record.expiresAt<=template.expiresAt&&
  record.grants&&keys.every(k=>Object.hasOwn(record.grants,k))&&Object.keys(record.grants).length===keys.length;
 const passed=keys.filter(key=>{
  const row=matched&&record.grants[key];
  return row?.approved===true&&row.host===record.host&&date(row.approvedAt)&&row.approvedAt<=now&&reference(row.evidence);
 });
 return {passed,host:matched?record.host:null,invalid:record!==undefined&&!matched};
}

export function releaseAssessment(ctx,now){
 const {hotel,draft,profile,quality,release}=ctx;
 const active=profile?.state==='active'&&profile.expires>now?profile:null;
 const expected=active?prepareQualityReview(hotel,draft,active):null;
 const observations=quality===undefined?qualityObservations(null):qualityObservations(expected,quality,now);
 const q=qualityReport(hotel,draft,active,observations);
 const checks=Object.keys(manualChecks).filter(k=>k!=='recipient');
 const passed=checks.filter(k=>observations.results[k]?.result===(k==='timing'?'under':'pass'));
 const gates=[
  ['Private profile',!!active,'Check the invitation and current hotel permissions.'],
  ['Website structure',q.totals.blocker===0,q.totals.blocker+' blocking findings in Quality review.'],
  ['Page copy',q.reviewed===q.pages.length,q.reviewed+' of '+q.pages.length+' pages reviewed.'],
  ['Hotel information',q.rooms===q.declared&&q.contacts>0,'Check approved capacity and contact details.'],
  ['Operator review',passed.length===checks.length,passed.length+' of '+checks.length+' checks passed. Include a timed session with prepared assets.']
 ];
 if(ctx.informationOnly)gates.push(['Information and contacts only',!!(active&&approvedContacts(active)&&slotPhoto(active,'hero')&&
   draft.pages.some(p=>p.slug==='home')),'Verify the phone, email and cover image. Check that booking and inquiry actions are absent.']);
 let template=null;
 if(gates.every(([,ok])=>ok)){
  // Bind the rendered pages too. A renderer or theme change requires a fresh review.
  const pages=(ctx.informationOnly?[{slug:'home'}]:q.pages).map(p=>[p.slug,digest(releasePage(ctx,'candidate',p.slug))]);
  const scope=hash([...(ctx.informationOnly?['information-only-v1',digest(informationCSS)]:['private-release-v1']),
   expected.scope,quality,digest(websiteCSS),pages]);
  template={kind:'private-release',schemaVersion:1,propertyId:hotel.id,version:draft.version,
   scope,host:'',expiresAt:Math.min(quality.expiresAt,active.expires),
   grants:Object.fromEntries(keys.map(k=>[k,{approved:false,host:'',approvedAt:null,evidence:''}]))};
 }
 const grants=evidenceFor(template,release,now);
 const ready=grants.passed.length===keys.length;
 return {gates,template,grants,ready,reviewed:q.reviewed,count:q.pages.length,blockers:q.totals.blocker,
  expiresAt:ready?release.expiresAt:null,identity:ready?hash([template.scope,release]):null,
  publicAccess:false};
}
