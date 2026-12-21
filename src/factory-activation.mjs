import {modules} from './module-controls.mjs';
export {modules};
import {digest} from './factory-projection.mjs';
import {prepareQualityReview} from './factory-quality-review.mjs';
import {proposalBrief} from './factory-proposal.mjs';

export const activationURL=(base,version,checks=false)=>base+'/activation?version='+version+(checks?'&view=checks':'');
const check=ok=>{if(!ok)throw Error('Activation unavailable')};
const stamp=value=>digest(JSON.stringify(value));
const time=t=>Number.isSafeInteger(t)&&t>0&&t<=8640000000000000;
const labels={authority:'Owner agreement',contact:'Verified contact',rights:'Commercial media rights'};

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

export function activationBrief({hotel,draft,profile,billing,offer,observations},now){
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
  ['Hotel inventory',rooms],['Approved phone or email',contact],['Current proposal',priced],
  ['Facts reviewed',observations?.results?.facts?.result==='pass'],
  ['Media reviewed',observations?.results?.rights?.result==='pass'],
  ['Plan covers this hotel',plan.eligible]
 ];
 // A new entitlement version, draft, profile, invitation or offer needs
 // independent evidence. No release or entitlement can be written from it.
 const template=checks.every(([,ok])=>ok)?{
  kind:'private-activation',schemaVersion:1,propertyId:id,version:draft.version,
  scope:stamp(['activation-review-v1',scope,proposal.offer,observations]),
  expiresAt:Math.min(profile.expires,plan.expires,proposal.offer.expiresAt),
  checks:Object.fromEntries([...Object.keys(labels),...plan.features].map(key=>[key,{approved:false,checkedAt:null,evidence:''}]))
 }:null;
 return {base:proposal.base,version:draft.version,name:dna.name,city:dna.city,zone:dna.timezone,lang,
  collection:proposal.collection,rooms:dna.roomCount,plan,checks,template,enroll,scope,expires:profile.expires};
}

export function activationEvidence(v,record,now){
 const t=v.template;
 const bound=t&&record&&['kind','schemaVersion','propertyId','version','scope'].every(k=>record[k]===t[k])&&
  time(record.expiresAt)&&record.expiresAt<=t.expiresAt&&record.expiresAt>now&&record.checks&&
  Object.keys(record.checks).length===Object.keys(t.checks).length&&Object.keys(t.checks).every(k=>Object.hasOwn(record.checks,k));
 const rows=[...Object.keys(labels),...v.plan.features].map(k=>{
  const r=bound&&record.checks[k];
  return [labels[k]??modules[k]+' test',r?.approved===true&&time(r.checkedAt)&&r.checkedAt<=now&&
   typeof r.evidence==='string'&&r.evidence.trim().length>0&&r.evidence.length<=240&&!/[\x00-\x1f\x7f]/.test(r.evidence)];
 });
 return {rows,complete:!!bound&&rows.every(([,ok])=>ok),invalid:record!==undefined&&!bound};
}
