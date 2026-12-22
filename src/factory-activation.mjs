import {modules} from './module-controls.mjs';
export {modules};
import {digest} from './factory-projection.mjs';
import {prepareQualityReview} from './factory-quality-review.mjs';
import {proposalBrief} from './factory-proposal.mjs';

export const activationURL=(base,version,checks=false)=>base+'/activation?version='+version+(checks?'&view=checks':'');
export const decisionURL=(base,version,status)=>base+'/publishing?version='+version+
 (['pending','approved'].includes(status)?'&view=proposal':'');
const check=ok=>{if(!ok)throw Error('Activation unavailable')};
const stamp=value=>digest(JSON.stringify(value));
const time=t=>Number.isSafeInteger(t)&&t>0&&t<=8640000000000000;
const labels={authority:'Owner agreement',contact:'Verified contact',rights:'Commercial media rights',
 price:'Agreed setup and monthly price',planFit:'Proposal covers the assigned plan and modules'};

// MERIDIAN owns plan limits. Keep catalog prices, customer-facing offers and
// operational permissions out of this projection.
export function planStatus(b,rooms,now){
 check(time(now)&&Number.isSafeInteger(rooms)&&rooms>0&&b?.billingMode==='manual_candidate'&&
  typeof b.enrolled==='boolean'&&Number.isSafeInteger(b.version)&&b.version>=0);
 const {roomLimit,features}=b.limits??{};
 check(Number.isSafeInteger(roomLimit)&&Array.isArray(features)&&features.every(k=>Object.hasOwn(modules,k))&&
  new Set(features).size===features.length);
 if(b.plan==='preview'){
  check(!roomLimit&&!features.length&&!b.version&&b.state==='preview'&&b.effectiveState==='preview'&&b.expiresAt==null);
  return {state:b.enrolled?'enrolled':'pending',plan:b.plan,version:0,features:[],roomLimit:0,expires:null,eligible:false};
 }
 const expires=Date.parse(b.expiresAt);
 check(b.enrolled&&b.version>0&&typeof b.expiresAt==='string'&&time(expires)&&roomLimit>0&&features.length>0&&
  ['starter','professional','intelligence'].includes(b.plan)&&['active','trial','suspended'].includes(b.state)&&
  (b.effectiveState===b.state||b.state!=='suspended'&&b.effectiveState==='expired'));
 const state=b.state!=='suspended'&&expires<=now?'expired':b.effectiveState;
 const controls=b.controls;
 if(controls!==undefined){
  check(Number.isSafeInteger(controls?.version)&&controls.version>=0&&
   [controls.features,controls.hotel,controls.platform].every(list=>Array.isArray(list)&&
    list.every(k=>Object.hasOwn(modules,k))&&list.length===new Set(list).size));
  check(controls.features.every(k=>features.includes(k)&&!controls.platform.includes(k)&&!controls.hotel.includes(k)));
  if(!controls.version)check(!controls.hotel.length&&!controls.platform.length&&controls.features.length===features.length);
 }
 const effective=controls?.features??features;
 return {state,plan:b.plan,version:b.version,expires,roomLimit,features:[...effective],
  ...(controls?.version?{policyVersion:controls.version,restricted:features.filter(k=>!effective.includes(k))}:{}),
  eligible:effective.length>0&&rooms<=roomLimit&&['active','trial'].includes(state)};
}

export function activationBrief({hotel,draft,profile,billing,offer,observations,decision},now){
 const {id,dna}=hotel;
 check(id&&draft.propertyId===id&&profile?.state==='active'&&profile.propertyId===id&&profile.expires>now);
 const quality=prepareQualityReview(hotel,draft,profile);
 const lang=dna.locale==='ru'?'ru':'en';
 const proposal=proposalBrief(hotel,draft,profile,{status:200,view:'proposal',lang,months:12},offer);
 const plan=planStatus(billing,dna.roomCount,now);
 const contact=profile.contacts.some(x=>x.key==='phone'||x.key==='email');
 const rooms=profile.inventory===true&&profile.rooms.reduce((n,r)=>n+r.count,0)===dna.roomCount;
 const priced=!!proposal.offer&&proposal.offer.approvedAt<=now&&proposal.offer.expiresAt>now;
 const scope=stamp(['private-enrollment-v1',quality.scope,plan]);
 const enroll=rooms&&contact&&plan.state==='pending';
 const checks=[
  ['Hotel inventory',rooms,'profile'],['Approved phone or email',contact,'profile'],['Current proposal',priced,'proposal'],
  ['Facts reviewed',observations?.results?.facts?.result==='pass','facts'],
  ['Media reviewed',observations?.results?.rights?.result==='pass','rights'],
  ['Plan covers this hotel',plan.eligible,'plan']
 ];
 const status=decision?.status;
 if(decision){
  const task={pending:'Review the linked proposal',removed:'Proposal link removed',withdrawn:'Proposal approval withdrawn',
   suspended:'Proposal access suspended',approved:'Owner approved the linked proposal'};
  check(Object.hasOwn(task,status));
  if(status==='approved')check(priced&&time(decision.at)&&decision.at>=proposal.offer.approvedAt&&decision.at<=now&&
   time(decision.deadline)&&decision.deadline>now&&/^[a-f0-9]{64}$/.test(decision.binding));
  checks.push([task[status],status==='approved','decision']);
 }
 // A new entitlement version, draft, profile, invitation or offer needs
 // independent evidence. No release or entitlement can be written from it.
 const template=checks.every(([,ok])=>ok)?{
  kind:'private-activation',schemaVersion:2,propertyId:id,version:draft.version,
  scope:stamp(['activation-review-v2',scope,proposal.lang,proposal.offer,observations,...(decision?[decision.binding]:[])]),
  expiresAt:Math.min(profile.expires,plan.expires,proposal.offer.expiresAt,decision?.deadline??Infinity),
  checks:Object.fromEntries([...Object.keys(labels),...plan.features].map(key=>[key,{approved:false,checkedAt:null,evidence:''}]))
 }:null;
 // The operator transcribes agreed terms independently. A matching name or
 // a public catalogue price never supplies an attestation.
 if(template){
  Object.assign(template.checks.price,{currency:null,setup:null,monthly:null});
  Object.assign(template.checks.planFit,{plan:null,modules:null});
 }
 const quote=priced?proposal.offer:null;
 return {quote,...(decision?{decision:status,decisionAt:decision.at}:{}),base:proposal.base,version:draft.version,name:dna.name,city:dna.city,zone:dna.timezone,lang,
  collection:proposal.collection,rooms:dna.roomCount,plan,checks,template,enroll,scope,expires:profile.expires};
}

export function activationEvidence(v,record,now){
 const t=v.template;
 const bound=t&&time(now)&&record&&['kind','schemaVersion','propertyId','version','scope'].every(k=>record[k]===t[k])&&
  time(record.expiresAt)&&record.expiresAt<=t.expiresAt&&record.expiresAt>now&&record.checks&&!Array.isArray(record.checks)&&
  Object.keys(record.checks).length===Object.keys(t.checks).length&&Object.keys(t.checks).every(k=>Object.hasOwn(record.checks,k));
 const rows=[...Object.keys(labels),...v.plan.features].map(k=>{
  const r=bound&&record.checks[k];
  let matches=true;
  if(k==='price')matches=!!r&&r.checkedAt>=v.quote.approvedAt&&
   r.currency===v.quote.currency&&r.setup===v.quote.setup&&r.monthly===v.quote.monthly;
  if(k==='planFit')matches=!!r&&r.checkedAt>=v.quote.approvedAt&&r.plan===v.plan.plan&&
   Array.isArray(r.modules)&&r.modules.length===v.plan.features.length&&v.plan.features.every(f=>r.modules.includes(f));
  return [labels[k]??modules[k]+' test',matches&&r?.approved===true&&time(r.checkedAt)&&r.checkedAt<=now&&(!v.decisionAt||r.checkedAt>=v.decisionAt)&&
   typeof r.evidence==='string'&&r.evidence.trim().length>0&&r.evidence.length<=240&&!/[\x00-\x1f\x7f]/.test(r.evidence),k];
 });
 return {rows,complete:!!bound&&rows.every(([,ok])=>ok),invalid:record!==undefined&&!bound};
}
