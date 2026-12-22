import {activationBrief,activationEvidence,activationURL} from './factory-activation.mjs';
import {prepareQualityReview} from './factory-quality-review.mjs';
import {renderActivation} from './factory-activation-view.mjs';

export async function readActivation(hotel,draft,profile,profiles,call,inspectDecision){
  const id=hotel.id;
  const billing=await call('billing.get',id);
  const lang=hotel.dna.locale==='ru'?'ru':'en';
  const offer=await profiles.ownerOffer(hotel,draft,profile.revision,lang);
  const observations=await profiles.qualityReview(hotel,draft,profile.revision,prepareQualityReview(hotel,draft,profile));
  const decision=await inspectDecision?.({hotel,draft,profile,billing,offer});
  const {record,now,validUntil}=await profiles.activationReview(hotel,draft,profile.revision);
  const v=activationBrief({hotel,draft,profile,billing,offer,observations,decision},now);
  return {brief:v,record,now,validUntil};
}

export async function activationRequest({id,inspectDecision,params,profiles,call,form,csrf,res,send,redirect,failure}){
 const invalid=()=>failure(400,'Check the activation view and confirmation.');
 const stale=()=>failure(409,'Reopen Activation to review the latest hotel and plan.');
 const closed=()=>failure(403,'Activation unavailable.');
 const checks=params.get('view')==='checks';
 if(!params.has('version')||params.has('view')&&!checks||
  [...params.keys()].some(k=>!['version','view'].includes(k)||params.getAll(k).length!==1))return invalid();
 if(form&&(checks||form.confirm!=='yes'||!form.stamp||
  Object.keys(form).some(k=>!['csrf','confirm','stamp'].includes(k))))return invalid();
 let hotel,draft,profile;
 try{
  if(await call('owner.access',id)!==true)return closed();
  hotel=await call('hotel.get',id);
  draft=await call('site.get',id);
  if(hotel?.id!==id||draft?.propertyId!==id)return closed();
  if(params.get('version')!==String(draft.version))return stale();
  profile=await profiles?.inspect(hotel,draft);
  if(profile?.state!=='active'||profile.propertyId!==id)return closed();
 }catch{return closed()}
 try{
  const {brief:v,record,now,validUntil}=await readActivation(hotel,draft,profile,profiles,call,inspectDecision);
  v.enroll=v.enroll&&validUntil>now;
  if(form){
   if(!v.enroll||v.scope!==form.stamp)return stale();
   const recheck=async()=>{
    const current=await profiles.activationReview(hotel,draft,profile.revision);
    return current.validUntil===validUntil&&current.now<validUntil;
   };
   const result=await call('billing.enroll',id,{confirm:true,version:v.version,scope:v.scope,expiresAt:validUntil,recheck});
   if(result?.plan!=='preview'||result.state!=='preview'||result.version!==0)return stale();
   return redirect(activationURL(v.base,v.version));
  }
  const policy="default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action ";
  res.setHeader('Content-Security-Policy',policy+(v.enroll&&!checks?"'self'":"'none'"));
  return send(200,renderActivation(v,activationEvidence(v,record,now),profile,checks,csrf));
 }catch{return stale()}
}

// Called only after the owner snapshot. Keep evidence, identifiers, offer text
// and enrollment credentials out of the daily operations model.
export async function ownerOnboarding(hotel,draft,profile,profiles,call,inventory,catalogue,inspectDecision){
 const {brief,record,now,validUntil}=await readActivation(hotel,draft,profile,profiles,call,inspectDecision);
 const evidence=activationEvidence(brief,record,now);
 const quote=brief.quote;
 const inventoryOK=inventory.length>0&&inventory.every(row=>!row.issues.length);
 const checks=[...brief.checks,['Registered rooms and rates',inventoryOK,'inventory'],
  ['Inventory and contact approvals current',validUntil>now,'profile']];
 if(catalogue!==undefined&&brief.plan.eligible&&brief.plan.features.includes('commerce')){
  if(!catalogue||catalogue.limited)checks.push(['Check service catalogue coverage',false,'services']);
  else{
   if(catalogue.untranslated)checks.push(['Approve primary language service names',false,'services']);
   if(catalogue.differences)checks.push(['Compare service names and prices',false,'services']);
  }
 }
 const pending=checks.filter(([,ok])=>!ok).map(([label,,target])=>({label,target}));
 if(brief.template)pending.push(...evidence.rows.filter(([,ok])=>!ok).map(([label,,key])=>({label,target:'operator',key})));
 return {pending,complete:pending.length===0&&evidence.complete,
  ...(brief.decision?{decision:brief.decision}:{}),
  plan:brief.plan.state,coverage:coverageGaps(brief),lang:brief.lang,
  quote:quote?{currency:quote.currency,setup:quote.setup,monthly:quote.monthly,
   total:quote.total,expiresAt:quote.expiresAt}:null};
}

// Explain the existing MERIDIAN decision without granting access or exposing
// who restricted a module. A preview has no capacity limit to compare.
function coverageGaps({plan,rooms}){
 if(plan.eligible)return [];
 if(plan.state==='pending')return ['Preview registration is pending. Check the approved room count and contact details.'];
 if(plan.state==='enrolled')return ['Preview registered. Ask the platform operator to review a plan for this hotel.'];
 const gaps=[];
 if(plan.state==='expired')gaps.push('The term has expired. Request a term review.');
 if(plan.state==='suspended')gaps.push('The plan is suspended. Contact the platform operator.');
 if(rooms>plan.roomLimit)gaps.push('The hotel has '+rooms+' rooms. The plan covers up to '+plan.roomLimit+'.');
 if(!plan.features.length)gaps.push('No operating modules are available under the current settings.');
 return gaps;
}
