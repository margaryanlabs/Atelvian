import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {activationBrief,activationEvidence,planStatus} from '../src/factory-activation.mjs';
import {createFoundationBridge} from '../src/foundation-bridge.mjs';

const id=randomUUID(),now=Date.now(),expires=now+60000;
const hotel={id,dna:{name:'River & <Lake>',city:'Tbilisi',timezone:'Asia/Tbilisi',roomCount:18,locale:'en'}};
const draft={propertyId:id,version:8,collection:'signature',pages:[{slug:'home',title:'Home',body:'Courtyard'}]};
const profile={propertyId:id,state:'active',revision:'issued',expires,inventory:true,rooms:[{count:18}],contacts:[{key:'phone'}]};
const billing={plan:'preview',state:'preview',effectiveState:'preview',enrolled:false,version:0,
 billingMode:'manual_candidate',limits:{features:[],roomLimit:0}};
const active={...billing,plan:'professional',state:'active',effectiveState:'active',version:1,enrolled:true,
 expiresAt:new Date(expires).toISOString(),limits:{features:['website','operations'],roomLimit:40,monthlyUsd:49}};
const offer={propertyId:id,revision:'issued',lang:'en',plan:'Private',scope:'Stay',terms:'Proposal',currency:'USD',
 setup:30,monthly:4,approvedAt:now-10,expiresAt:expires};
const observations={results:{facts:{result:'pass'},rights:{result:'pass'}}};
function attest(r){
 Object.assign(r.checks.price,{setup:offer.setup,monthly:offer.monthly,currency:offer.currency});
 Object.assign(r.checks.planFit,{plan:active.plan,modules:['operations','website']});
}
const brief=extra=>activationBrief({hotel,draft,profile,billing,offer,observations,...extra},now);

test('only an unenrolled, correctly scoped hotel with approved capacity and direct contact can register',()=>{
 assert.equal(brief().enroll,true);
 assert.equal(brief({billing:{...billing,enrolled:true}}).enroll,false);
 for(const change of [{inventory:false},{rooms:[{count:15}]},{contacts:[{key:'website'}]}])
  assert.equal(brief({profile:{...profile,...change}}).enroll,false);
 for(const change of [{state:'closed'},{expires:now},{propertyId:randomUUID()}])
  assert.throws(()=>brief({profile:{...profile,...change}}));
 assert.notEqual(brief().scope,brief({draft:{...draft,version:9}}).scope);
 assert.notEqual(brief().scope,brief({profile:{...profile,revision:'rotated'},offer:null}).scope);
});
test('manual limits, trial expiry, suspension and hotel capacity stay independent of catalog prices',()=>{
 assert.equal(planStatus(active,40,now).eligible,true);
 assert.equal(planStatus(active,41,now).eligible,false);
 assert.equal(planStatus(active,18,expires).state,'expired');
 for(const state of ['trial','suspended','active']){
  const plan=planStatus({...active,state,effectiveState:state},18,now);
  assert.equal(plan.eligible,state!=='suspended');
  assert.doesNotMatch(JSON.stringify(plan),/monthlyUsd/);
 }
 for(const change of [{version:0},{enrolled:false},{effectiveState:'preview'},{plan:'legacy'},{limits:{features:['x'],roomLimit:8}}])
  assert.throws(()=>planStatus({...active,...change},18,now));
});
test('operator review binds the offer, site, invitation, entitlement and every included module',()=>{
 const v=brief({billing:active}),r=structuredClone(v.template);
 assert.deepEqual(Object.keys(r.checks),['authority','contact','rights','price','planFit','website','operations']);
 attest(r);
 for(const row of Object.values(r.checks))Object.assign(row,{approved:true,checkedAt:now,evidence:'PRIVATE REF'});
 assert.equal(activationEvidence(v,r,now).complete,true);
 assert.doesNotMatch(JSON.stringify(activationEvidence(v,r,now)),/PRIVATE REF/);
 for(const change of [{billing:{...active,version:2}},{offer:{...offer,monthly:5}},{draft:{...draft,version:9}},
  {profile:{...profile,revision:'next'},offer:{...offer,revision:'next'}}])
  assert.equal(activationEvidence(brief({billing:active,...change}),r,now).complete,false);
 for(const change of [{offer:null},{observations:null},{billing:{...active,limits:{...active.limits,roomLimit:10}}}])
  assert.equal(brief({billing:active,...change}).template,null);
 assert.equal(activationEvidence(v,r,expires).complete,false);
 for(const change of [{approved:false},{checkedAt:now+10},{evidence:' '}])
  assert.equal(activationEvidence(v,{...r,checks:{...r.checks,website:{...r.checks.website,...change}}},now).complete,false);
});
test('guarded MERIDIAN enrollment takes both transaction locks before the version check and rolls back on denial',async()=>{
 const queries=[];
 const bridge=createFoundationBridge({connect:async()=>({release(){},async query(sql){
  queries.push(sql);return {rows:[]};
 }})});
 const input={recheck:async()=>true,confirm:true,version:8,expiresAt:expires,scope:brief().scope},actor={userId:randomUUID()};
 for(const change of [{recheck:true},{plan:'professional'},{confirm:false},{version:0},{scope:'x'},{expiresAt:-1}])
  assert.throws(()=>bridge.enroll(actor,id,{...input,...change}));
 assert.equal(queries.length,0);
 await assert.rejects(bridge.enroll(actor,id,input));
 assert.match(queries[3],/site:/);
 assert.match(queries[4],/entitlement:/);
 assert.match(queries[5],/billing.enrolled/);
 assert.equal(queries.at(-1),'ROLLBACK');
});

import {activationRequest} from '../src/factory-activation-http.mjs';
import {renderActivation} from '../src/factory-activation-view.mjs';

test('the operator review suppresses references and a hotel without photo permission keeps a text-only introduction',()=>{
 const v=brief({billing:active});
 const r=structuredClone(v.template);
 attest(r);
 for(const row of Object.values(r.checks))Object.assign(row,{approved:true,checkedAt:now,evidence:'PRIVATE REF'});
 const proof=activationEvidence(v,r,now);
 const html=renderActivation(v,proof,{...profile,slots:{},photos:[]},false,'unused');
 assert.match(html,/River &amp; &lt;Lake&gt;/);
 assert.match(html,/Plan active/);
 assert.doesNotMatch(html,/<img|<form|<Lake>|PRIVATE REF|unused|monthlyUsd/);
 const review=renderActivation(v,proof,profile,true,'unused');
 assert.match(review,/All listed checks/);
 assert.match(review,/readonly/);
 assert.doesNotMatch(review,/PRIVATE REF|unused|terms|monthlyUsd|<form/);
});
test('lost role and unrelated projects fail before any private record or billing query',async()=>{
 for(const allowed of [false,true]){
  const calls=[];
  const result=await activationRequest({id,params:new URLSearchParams('version=8'),
   call:async name=>{
    calls.push(name);
    return {'owner.access':allowed,'hotel.get':hotel,'site.get':{...draft,propertyId:randomUUID()}}[name];
   },failure:status=>status});
  assert.equal(result,403);
  assert.deepEqual(calls,allowed?['owner.access','hotel.get','site.get']:['owner.access']);
 }
});
test('revocation while waiting for a transaction lock stops enrollment before the write statement',async()=>{
 const queries=[];
 const bridge=createFoundationBridge({connect:async()=>({release(){},async query(sql){
  queries.push(sql);return {rows:[{result:{}}]};
 }})});
 await assert.rejects(bridge.enroll({userId:randomUUID()},id,{confirm:true,version:8,expiresAt:expires,
  scope:brief().scope,recheck:async()=>{assert.match(queries.at(-1),/entitlement:/);return false}}),/Review expired/);
 assert.equal(queries.at(-1),'ROLLBACK');
 assert.equal(queries.some(sql=>sql.includes('meridian_enroll')),false);
});
test('request rejects form data that could substitute a plan or an actor',async()=>{
 for(const field of ['plan','state','actor','scope','recheck','expiresAt','version']){
  const status=await activationRequest({id,params:new URLSearchParams('version=8'),
   form:{confirm:'yes',stamp:brief().scope,[field]:'forged'},failure:code=>code});
  assert.equal(status,400);
 }
});

test('MERIDIAN revisions invalidate G23 evidence even after an exact configuration rollback',()=>{
 const controls={version:1,platform:[],hotel:['operations'],features:['website']};
 const view=policy=>brief({billing:{...active,controls:policy}});
 const v=view(controls);
 assert.deepEqual(v.plan.restricted,['operations']);
 assert.equal(v.template.checks.operations,undefined);
 assert.ok(v.template.checks.website);
 const reverted=view({...controls,version:3});
 assert.notEqual(v.scope,reverted.scope);
 assert.equal(activationEvidence(reverted,v.template,now).invalid,true);
 const none=view({...controls,platform:['website'],features:[]});
 assert.equal(none.plan.eligible,false);
 assert.equal(none.template,null);
 for(const bad of [null,{version:0},{version:-1},{version:1.5},{features:['operations']},
  {features:['growth']},{features:['website','website']},{platform:['constructor']}]){
  assert.throws(()=>view(bad===null?null:{...controls,...bad}));
 }
});
test('G23 independently reconciles exact approved money and effective entitlements without comparing display names',()=>{
 const v=brief({billing:active}),r=structuredClone(v.template);
 assert.equal(r.schemaVersion,2);
 for(const row of Object.values(r.checks))Object.assign(row,{approved:true,checkedAt:now,evidence:'PRIVATE REF'});
 const evaluate=()=>activationEvidence(v,r,now);
 assert.deepEqual(evaluate().rows.filter(([,ok])=>!ok).map(([k])=>k),
  ['Agreed setup and monthly price','Proposal covers the assigned plan and modules']);
 attest(r);
 assert.equal(evaluate().complete,true);
 const html=renderActivation(v,evaluate(),profile,true,'unused');
 assert.match(html,/USD 30[\s\S]*USD 4[\s\S]*USD 78/);
 assert.doesNotMatch(html,/PRIVATE REF|monthlyUsd/);
 for(const [key,patches] of Object.entries({
  price:[{approved:false},{currency:'EUR'},{monthly:49},{monthly:'4'},{setup:0},{checkedAt:offer.approvedAt-1}],
  planFit:[{approved:false},{plan:'Private'},{plan:'starter'},{modules:['website']},{modules:['website','website']},
   {modules:['website','operations','growth']},{modules:'website,operations'},{checkedAt:offer.approvedAt-1}]
 })){
  for(const patch of patches){
   const changed=structuredClone(r);
   Object.assign(changed.checks[key],patch);
   assert.equal(activationEvidence(v,changed,now).complete,false);
  }
 }
 assert.equal(activationEvidence(v,{...r,schemaVersion:1},now).invalid,true);
 const gratis=brief({billing:active,offer:{...offer,monthly:0,setup:0}});
 const free={...r,scope:gratis.template.scope,checks:{...r.checks,price:{...r.checks.price,monthly:0,setup:0}}};
 assert.equal(activationEvidence(gratis,free,now).complete,true);
});

import {ownerOnboarding} from '../src/factory-activation-http.mjs';
test('onboarding requires physical alignment, current approvals, offer and independent evidence',async()=>{
 const record=structuredClone(brief({billing:active}).template);
 attest(record);
 for(const row of Object.values(record.checks))Object.assign(row,{approved:true,checkedAt:now,evidence:'PRIVATE REF'});
 const read=(inventory=[{issues:[]}],quote=offer,validUntil=expires)=>ownerOnboarding(hotel,draft,profile,{
  ownerOffer:async()=>quote,qualityReview:async()=>observations,activationReview:async()=>({now,record,validUntil})
 },async(action,p)=>{assert.equal(action,'billing.get');assert.equal(p,id);return active},inventory);
 const result=await read();
 assert.equal(result.complete,true);
 assert.equal(result.quote.total,78);
 assert.doesNotMatch(JSON.stringify(result),/PRIVATE REF|issued|Stay/);
 for(const other of [await read([]),await read([{issues:['Base rate']}]),await read(undefined,null),
   await read(undefined,{...offer,setup:200}),await read(undefined,offer,now)]){
  assert.equal(other.complete,false);
  assert.ok(other.pending.length);
 }
 assert.equal((await read(undefined,{...offer,expiresAt:now})).quote,null);
});

test('owner service checks follow effective eligible modules and do not require a hotel to offer services',async()=>{
 const full={...active,limits:{...active.limits,features:[...active.limits.features,'commerce']}};
 const read=(catalogue,term=full)=>ownerOnboarding(hotel,draft,profile,{
  ownerOffer:async()=>offer,qualityReview:async()=>observations,activationReview:async()=>({now,record:null,validUntil:expires})
 },async()=>term,[{issues:[]}],catalogue).then(v=>v.pending.filter(x=>x.target==='services').map(x=>x.label));
 assert.deepEqual(await read(null),['Check service catalogue coverage']);
 assert.deepEqual(await read({limited:true}),['Check service catalogue coverage']);
 assert.deepEqual(await read({untranslated:1,differences:1}),['Approve primary language service names','Compare service names and prices']);
 assert.deepEqual(await read({rows:[],differences:0}),[]);
 assert.deepEqual(await read({differences:1},active),[]);
 assert.deepEqual(await read({differences:1},{...full,state:'suspended',effectiveState:'suspended'}),[]);
});

test('onboarding explains concurrent coverage gaps and keeps preview registration separate',async()=>{
 const read=term=>ownerOnboarding(hotel,draft,profile,{
  ownerOffer:async()=>null,qualityReview:async()=>null,activationReview:async()=>({now,validUntil:expires})
 },async()=>term,[]);
 const preview=await read(billing);
 assert.deepEqual(preview.pending.map(x=>x.target),['proposal','facts','rights','plan','inventory']);
 assert.equal(preview.coverage.length,1);
 assert.match(preview.coverage[0],/registration is pending/);
 assert.match((await read({...billing,enrolled:true})).coverage[0],/Preview registered/);
 assert.deepEqual((await read(active)).coverage,[]);
 const restricted={...active,limits:{...active.limits,roomLimit:10},
  controls:{version:1,features:[],platform:['website'],hotel:['operations']}};
 for(const state of ['expired','suspended']){
  const v=await read({...restricted,effectiveState:state,state:state==='expired'?'active':state});
  assert.equal(v.complete,false);
  assert.equal(v.coverage.length,3);
  assert.ok(v.coverage[0].includes(state));
  assert.match(v.coverage[1],/18 rooms.*10/);
  assert.match(v.coverage[2],/No operating modules/);
  assert.doesNotMatch(JSON.stringify(v),/operations|website|PRIVATE REF/);
 }
});

test('onboarding routes only unresolved operator evidence to current activation rows',async()=>{
 const record=structuredClone(brief({billing:active}).template);
 attest(record);
 for(const row of Object.values(record.checks))Object.assign(row,{approved:true,checkedAt:now,evidence:'PRIVATE REF'});
 record.checks.price.monthly++;
 record.checks.operations.approved=false;
 const result=await ownerOnboarding(hotel,draft,profile,{
  ownerOffer:async()=>offer,qualityReview:async()=>observations,activationReview:async()=>({now,record,validUntil:expires})
 },async()=>active,[{issues:[]}]);
 assert.deepEqual(result.pending.map(x=>[x.target,x.key]),[['operator','price'],['operator','operations']]);
 assert.equal(result.complete,false);
 assert.doesNotMatch(JSON.stringify(result),/PRIVATE REF|issued|Stay|stamp|scope/);
});

test('linked owner approval limits the operator template and invalidates earlier evidence',()=>{
 const decision={status:'approved',at:now-3,deadline:expires-10,binding:'1'.repeat(64)};
 const linked=brief({billing:active,decision});
 const record=structuredClone(linked.template);
 assert.equal(record.expiresAt,decision.deadline);
 for(const row of Object.values(record.checks))Object.assign(row,{approved:true,checkedAt:now,evidence:'receipt'});
 attest(record);
 assert.equal(activationEvidence(linked,record,now).complete,true);
 assert.equal(activationEvidence(brief({billing:active}),record,now).complete,false);
 const replaced=brief({billing:active,decision:{...decision,binding:'2'.repeat(64)}});
 assert.equal(activationEvidence(replaced,record,now).complete,false);
 record.checks.authority.checkedAt=now-5;
 assert.equal(activationEvidence(linked,record,now).complete,false);
 for(const status of ['pending','withdrawn','removed','suspended']){
  const paused=brief({billing:active,decision:{status}});
  assert.equal(paused.template,null);
  assert.equal(activationEvidence(paused,record,now).complete,false);
  assert.ok(paused.checks.some(([,ok,key])=>key==='decision'&&!ok));
 }
 for(const patch of [{at:now+1},{deadline:now},{binding:''},{status:'paid'}])
  assert.throws(()=>brief({billing:active,decision:{...decision,...patch}}));
});
