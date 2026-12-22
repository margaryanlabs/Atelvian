import {planStatus} from './factory-activation.mjs';
import {prepareQualityReview,qualityObservations} from './factory-quality-review.mjs';
import {proposalBrief,proposalURL} from './factory-proposal.mjs';
import {releaseURL} from './factory-release.mjs';
import {digest} from './factory-projection.mjs';
import {hidden,e,link} from './factory-revenue-format.mjs';

export function presentationScope(v,billing,offer,now){
 const {hotel,draft,profile,quality,actor}=v.ctx;
 if(!v.release||v.status!=='active'||!offer||v.selected.expiresAt<=now)return null;
 const plan=planStatus(billing,hotel.dna.roomCount,now);
 if(!plan.eligible||!plan.features.includes('website'))return null;
 const observations=qualityObservations(prepareQualityReview(hotel,draft,profile),quality,now);
 if(observations.results.recipient?.result!=='pass')return null;
 const mailbox=profile.contacts.find(c=>c.key==='email')?.value;
 const lang=hotel.dna.locale==='ru'?'ru':'en';
 const brief=proposalBrief(hotel,draft,profile,{view:'proposal',status:200,lang,months:12},offer);
 if(!mailbox||brief.offer.approvedAt>now||brief.offer.expiresAt<=now)return null;
 const deadline=Math.min(plan.expires,v.selected.expiresAt,offer.expiresAt,profile.expires);
 const scope=digest(JSON.stringify(['handoff-v1',actor,v.release,brief,profile.revision,plan,deadline]));
 return {scope,deadline,mailbox,lang,edition:brief,version:draft.version,plan:plan.version,policy:plan.policyVersion??0};
}

export async function handoffState(v,profiles,call){
 if(!v.release)return null;
 const {hotel,draft,profile}=v.ctx;
 const lang=hotel.dna.locale==='ru'?'ru':'en';
 const offer=await profiles.ownerOffer(hotel,draft,profile.revision,lang);
 return presentationScope(v,await call('billing.get',hotel.id),offer,Date.now());
}

export function handoffDecision(form,state){
 const {action,confirm,sequence,request,revision,stamp}=form;
 if(!['link','unlink'].includes(action)||confirm!=='yes'||!/^(0|[1-9]\d{0,9})$/.test(sequence)||
  Number(sequence)>=2147483647||Object.keys(form).length!==(action==='link'?7:4))return null;
 const decision={action,sequence:Number(sequence)};
 if(action==='unlink')return decision.sequence?decision:null;
 if(!state||state.scope!==stamp||!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(request)||
  !/^[1-9]\d{0,9}$/.test(revision)||Number(revision)>=2147483647)return null;
 return {...decision,request,revision:Number(revision)};
}

// Server-only composition method. No generic dispatcher action accepts the contact or scope.
export function handoffBridge(call,id){
 return async(actor,p,{action='inspect',sequence=null,request=null,revision=null},state,recheck)=>{
  const linking=action==='link',saving=linking||action==='approve';
  const proposal=['inspect','approve','withdraw'].includes(action);
  if(!proposal&&!linking&&action!=='unlink')throw Error('Unknown decision');
  // The independent file store needs a fresh read. Do this before borrowing a
  // connection so concurrent requests cannot exhaust a small foundation pool.
  if(saving&&(!state||typeof recheck!=='function'||await recheck()!==true))throw Error('Review expired');
  const bound=[state?.mailbox??null,state?.scope??null,state?new Date(state.deadline).toISOString():null];
  // Keep the version predicates and lock order identical for both writes.
  const args=[id(p),action,sequence,...(proposal?[...bound,state?.edition??null]:[request,revision,...bound])];
  const query=proposal?
   'SELECT atl_private.owner_proposal($1::uuid,$2::text,$3::integer,$4::text,$5::text,$6::timestamptz,$7::jsonb) AS result':
   'SELECT atl_private.presentation_handoff($1::uuid,$2::text,$3::integer,$4::uuid,$5::integer,$6::text,$7::text,$8::timestamptz) AS result';
  if(!saving&&!(action==='inspect'&&state))return call(actor,query,args);
  // Use the existing site and entitlement locks before checking database versions.
  const guard=` WHERE
   (SELECT max(version) FROM atl_private.site_versions WHERE property_id=$1)=$${args.length+1}::integer
   AND EXISTS (SELECT 1 FROM atl_private.entitlements e
    CROSS JOIN LATERAL atl_private.meridian_modules(e.property_id,e.plan) m
    WHERE e.property_id=$1 AND e.version=$${args.length+2}::integer AND e.state IN ('trial','active')
     AND e.expires_at>clock_timestamp() AND (m->>'version')::integer=$${args.length+3}::integer
     AND (m->'features') ? 'website')`;
  return call(actor,query+guard,
   [...args,state.version,state.plan,state.policy],saving?{}:null);
 };
}

export function handoffPanel(v,path,csrf){
 if(!v.handoff)return '';
 const {linked,current,sequence,state}=v.handoff;
 if(!linked&&!state)return '';
 const id=v.ctx.hotel.id;
 const title=linked?(current?'Presentation linked':'Link suspended'):'Connect a request';
 const note=linked?'Removing this link leaves the hotel draft and its original owner permissions intact.':
  'Use the receipt and property check supplied by your verified contact. Only a matching hotel, city, country and approved email can be linked.';
 const {approved,withdrawn}=v.handoff;
 const terms=current&&!withdrawn?link(path+'&view=proposal',approved?'Open approved proposal':'Review and approve proposal'):
  !linked&&state?link(proposalURL('/studio/project/'+id,v.version,{lang:state.lang}),'Review proposal · '+state.lang.toUpperCase()):'';
 const status=withdrawn?'Proposal approval withdrawn. A new review and link are required.':
  approved?(current?'Proposal approved by owner.':'Proposal approval suspended.'):'';
 const remove=approved&&!withdrawn&&!current?`<form action="${e(path+'&view=proposal')}" method="post">
 ${hidden('csrf',csrf)}${hidden('action','withdraw')}${hidden('sequence',sequence)}
 <label><input type="checkbox" name="confirm" value="yes" required>Withdraw my approval despite suspended access.</label>
 <button>Withdraw approval</button></form>`:'';
 return `<section class="decision handoff"><div><p class="eyebrow">Private presentation</p>
 <h2>${title}</h2><p>${note}</p><p>No message, payment or new access.</p>
 ${current?link(releaseURL(id,v.version,v.release,'home'),'Review website'):''}${terms}${status?'<p>'+status+'</p>':''}${remove}</div>
 <form action="${e(path)}" method="post">${hidden('csrf',csrf)}${hidden('action',linked?'unlink':'link')}${hidden('sequence',sequence)}
 ${linked?'':hidden('stamp',state.scope)+`<label class="field">Receipt ID<input type="text" name="request" required maxlength="36" autocomplete="off"></label>
 <label class="field">Property check version<input type="number" min="1" max="2147483646" name="revision" required></label>`}
 <label><input type="checkbox" name="confirm" value="yes" required><span>${linked?'Remove this association.':'I confirm the recipient and this version of the website and proposal.'}</span></label>
 <button>${linked?'Remove link':'Link presentation'}</button></form></section>`;
}

export function proposalDecision(form,state){
 const {action,sequence,confirm,stamp}=form;
 if(confirm!=='yes'||!/^[1-9]\d{0,9}$/.test(sequence)||Number(sequence)>=2147483647||
    !Object.hasOwn(form,'csrf'))return null;
 if(action==='approve'&&state?.scope&&stamp===state.scope&&Object.keys(form).length===5||
    action==='withdraw'&&Object.keys(form).length===4)return {action,sequence:Number(sequence)};
 return null;
}

// Private readiness only. Do not expose the saved document or its identifiers
// to the daily operations model. An unlinked history is still a decision.
export function onboardingDecision(receipt,state,now){
 if(receipt?.sequence===0&&receipt.linked===false)return null;
 if(!Number.isInteger(receipt?.sequence)||receipt.sequence<1)throw Error('Decision unavailable');
 if(!receipt.linked)return {status:'removed'};
 if(receipt.withdrawn)return {status:'withdrawn'};
 if(!state||!receipt.current||state.deadline<=now)return {status:'suspended'};
 if(!receipt.approved)return {status:'pending'};
 const at=Date.parse(receipt.approved);
 if(!receipt.document||!Number.isFinite(at)||at>now||at<state.edition.offer.approvedAt)
  return {status:'suspended'};
 return {status:'approved',at,deadline:state.deadline,
  binding:digest(JSON.stringify([state.scope,receipt.sequence,receipt.approved]))};
}

export function proposalInspector({inspect,profiles,store,actor}){
 if(!inspect)return undefined;
 return async({hotel,draft,profile,billing,offer})=>{
  const id=hotel.id;
  let state=null;
  if(store?.fullSite?.(id)&&offer){
   const v=await store.inspect(id,async p=>{
    if(p!==id)throw Error('Hotel mismatch');
    return {hotel,draft,profile,owner:true,actor:await actor(),
     ...await profiles.releaseEvidence(hotel,draft,profile.revision)};
   });
   state=presentationScope(v,billing,offer,Date.now());
  }
  return onboardingDecision(await inspect(id,state),state,Date.now());
 };
}
