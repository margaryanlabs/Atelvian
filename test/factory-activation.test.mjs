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
 assert.deepEqual(Object.keys(r.checks),['authority','contact','rights','website','operations']);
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
