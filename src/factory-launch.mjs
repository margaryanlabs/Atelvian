// Owner-only review for the current staged edition. No publication side effects.
import {compareInventory} from './factory-inventory.mjs';
import {auditSEO,searchPage} from './growth.mjs';
import {hotelSchema} from './horizon.mjs';
import {inspectHotelArtifacts} from './growth-observatory.mjs';
import {approvedContacts} from './factory-information.mjs';
import {composeWebsite} from './factory-website.mjs';
import {activationEvidence} from './factory-activation.mjs';
import {readActivation} from './factory-activation-http.mjs';

export function discoveryPreview(v){
 const {hotel,draft,profile,informationOnly}=v.ctx;
 const {name,city,country}=hotel.dna;
 const {ready,grants}=v.assessment;
 if(!ready||!grants.host||!v.release||v.status!=='active'||hotel.id!==draft.propertyId||
    profile?.propertyId!==hotel.id||profile.state!=='active'||draft.version!==v.version)return null;
 const origin='https://'+grants.host;
 const contacts=approvedContacts(profile);
 // Information-only releases use their own one-page renderer. Do not project
 // draft copy, inventory, services, questions or reservation links into it.
 let pages,findings;
 if(informationOnly){
  if(!contacts)return null;
  pages=[searchPage({slug:'home',title:name+' · '+city,body:[name,city,country,contacts.phone,contacts.email].join(' · ')},origin)];
  findings=[];
 }else{
  findings=auditSEO(draft).findings;
  pages=draft.pages.map(({slug})=>{
   const w=composeWebsite(hotel,draft,profile,new URLSearchParams({version:v.version,page:slug,view:'reviewed'}));
   if(w.status!==200||!w.copyChecked||w.omitted||w.pages.length!==draft.pages.length)throw Error('Unreviewed page');
   const title=w.current.title.trim().toLowerCase()===name.trim().toLowerCase()?name+' · '+city:w.current.title+' · '+name;
   return searchPage({slug,title,body:w.body},origin);
  });
 }
 const phones=profile.contacts.filter(c=>c.key==='phone');
 const number=(informationOnly?contacts.phone:phones.length===1?phones[0].value:'').replace(/[ ()-]/g,'');
 const structuredData=hotelSchema(hotel.dna,origin,{phone:/^\+[1-9]\d{6,14}$/.test(number)?number:undefined});
 const {missing}=inspectHotelArtifacts({structuredData,pages});
 return {pages,findings,structuredData,missing};
}

// Operational evidence is independent of approval to stage a website.
// Only aggregate data is projected into the launch screen.
export function operationalReview(hotel,profile,snapshot){
 const {id,dna}=hotel;
 const {rooms,staffing,pulse,inventory}=snapshot??{};
 if(!id||profile?.state!=='active'||profile.propertyId!==id||snapshot?.propertyId!==id||
    snapshot.currency!==dna.currency||pulse?.scope!=='property'||!Number.isFinite(Date.parse(pulse.asOf))||
    !Array.isArray(inventory)||!rooms||!staffing)return null;
 const {total,ready,occupied,dirty,inspection}=rooms;
 const {housekeeping,maintenance}=staffing;
 if(![total,ready,occupied,dirty,inspection,housekeeping,maintenance,...inventory.map(r=>r.count)]
  .every(n=>Number.isSafeInteger(n)&&n>=0)||total!==ready+occupied+dirty+inspection||
  inventory.reduce((sum,r)=>sum+r.count,0)!==total)return null;
 const groups=compareInventory(profile,inventory,dna.currency);
 const differences=groups.filter(r=>r.issues.length).length;
 return {at:Date.parse(pulse.asOf),registered:total,declared:dna.roomCount,inspection,dirty,housekeeping,maintenance,
  compared:groups.length,differences,aligned:total===dna.roomCount&&groups.length>0&&!differences};
}

export async function launchReview(v,profiles,call){
 const preview=discoveryPreview(v);
 if(!preview||v.ctx.informationOnly)return {preview};
 try{
  const {hotel,draft,profile}=v.ctx;
  const {brief,record,now,validUntil}=await readActivation(hotel,draft,profile,profiles,call);
  const evidence=activationEvidence(brief,record,now);
  let operations;
  if(brief.plan.features.includes('operations')){
   try{operations=operationalReview(hotel,profile,await call('owner.snapshot',hotel.id))}
   catch{operations=null}
  }
  return {preview,operations,plan:brief.plan.state,checks:[...brief.checks,...evidence.rows],
   current:validUntil>now&&evidence.complete&&brief.plan.state==='active'};
 }catch{
  // G23 may be unavailable. Keep the release review readable and unconfirmed.
  return {preview,current:false};
 }
}
