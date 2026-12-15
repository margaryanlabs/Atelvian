import {createFoundation} from './foundation.mjs';
import {createOperations} from './operations.mjs';
import {createKnowledge} from './knowledge.mjs';
import {createAIRouter} from './ai-router.mjs';
import {createConcierge} from './concierge.mjs';
import {createCommerce} from './commerce.mjs';
import {guestPreviewState,renderGuestExperience,renderGuestUnavailable} from './guest-experience.mjs';
// Fresh isolated replay per request. No shared guest identity or persistent mutation.
export async function replayGuestExperience(s){
 const now=()=>Date.parse('2027-01-01T08:00:00Z'),foundation=createFoundation(),operations=createOperations({foundation,now}),knowledge=createKnowledge({foundation,operations,now}),concierge=createConcierge({operations,knowledge,router:createAIRouter(),now}),commerce=createCommerce({foundation,operations,now});
 const owner={userId:'sample-owner'},house={userId:'sample-housekeeping'},maintenance={userId:'sample-maintenance'};
 const p=foundation.bootstrap(owner,'Ivory House',{name:'Ivory House',city:'Tbilisi',country:'GE',currency:'GEL',timezone:'Asia/Tbilisi',locale:'en',roomCount:12}).property.id;
 foundation.grant(owner,p,house.userId,'housekeeping');foundation.grant(owner,p,maintenance.userId,'maintenance');
 const room=operations.registerRoom(owner,p,'204');operations.inspectRoom(owner,p,room.id,room.version);
 const stay=operations.checkIn(owner,p,room.id,2,{durationMs:86400000}),raw=operations.issueAccess(owner,p,stay.id).token;
 const fact=knowledge.draft(owner,p,{topic:'breakfast',locale:'en',text:'Breakfast is served from 07:00 to 10:00 in this fictional hotel.',sourceRef:'sample hotel guide'});
 knowledge.decide(owner,p,fact.id,fact.version,'approved');
 const breakfast=(await concierge.ask(raw,'breakfast')).answer;
 const keys=['breakfast','transfer','late_checkout'];
 const sample=[['Breakfast for two','dining',4500],['Airport transfer','transfer',6500],['Late checkout request','late_checkout',3500]];
 for(const [name,category,unitPrice] of sample)commerce.addService(owner,p,{name,category,unitPrice});
 const catalog=commerce.guestCatalog(raw).map(({name,category,unitPrice,currency},i)=>({key:keys[i],name,category,unitPrice,currency}));
 if(s.dnd)operations.setDND(raw,true,operations.guestView(raw).room.version);
 let blocked=false;
 if(s.step>=0){
  // DND blocks cleaning requests and all starts. Never invent a completed state.
  if(s.dnd&&(s.service==='cleaning'||s.step>=3))blocked=true;
  else {
   const proposal=await concierge.ask(raw,s.service);concierge.confirm(raw,proposal.proposalId,true);
   const get=()=>operations.guestView(raw).requests[0];
   const worker=s.service==='maintenance'?maintenance:house;
   if(s.step>=1){const t=get();operations.assign(owner,p,t.id,worker.userId,t.version)}
   for(const [n,status] of [[2,'accepted'],[3,'in_progress'],[4,'completed']])if(s.step>=n){const t=get();operations.advance(worker,p,t.id,status,t.version)}
   if(s.rating!==null&&s.step===4){const t=get();operations.rate(raw,t.id,s.rating,t.version)}
  }
 }
 const view=operations.guestView(raw),t=view.requests[0];
 return {room:{label:view.room.label,dnd:view.room.dnd},request:t?{kind:t.kind,status:t.status,rating:t.rating}:null,blocked,breakfast,catalog,selectedItem:catalog.find(x=>x.key===s.item)??null};
}
export async function guestExperiencePage(query=''){
 try{const s=guestPreviewState(query);return {status:200,html:renderGuestExperience(s,await replayGuestExperience(s))}}
 catch{return {status:503,html:renderGuestUnavailable()}}
}
