import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {handoffBridge,handoffDecision,handoffPanel,presentationScope} from '../src/presentation-handoff.mjs';
import {reviewSession} from '../scripts/fixtures/genesis/release.mjs';

const id=randomUUID(),now=Date.now(),expires=now+60000;
const hotel={id,dna:{name:'River House',city:'Tbilisi',country:'GE',roomCount:18,locale:'en'}};
const draft={propertyId:id,version:8,collection:'signature',pages:[{slug:'home',title:'Home',body:'Courtyard'}]};
const profile={propertyId:id,state:'active',revision:'issued',expires,contacts:[{key:'email',value:'private@example.invalid'}]};
const billing={plan:'professional',state:'active',effectiveState:'active',version:1,enrolled:true,
 billingMode:'manual_candidate',expiresAt:new Date(expires).toISOString(),limits:{features:['website','operations'],roomLimit:40}};
const offer={propertyId:id,revision:'issued',lang:'en',plan:'Private',scope:'Stay',terms:'Proposal',currency:'USD',
 setup:30,monthly:4,approvedAt:now-10,expiresAt:expires};
const ctx={hotel,draft,profile,actor:randomUUID(),quality:reviewSession(hotel,draft,profile,now-10)};
const v={ctx,version:8,release:'a'.repeat(64),status:'active',selected:{expiresAt:expires}};
const state=presentationScope(v,billing,offer,now);

test('handoff binds recipient, release, owner, grant and exact approved offer',()=>{
 assert.equal(state.deadline,expires);
 assert.equal(presentationScope(v,billing,offer,expires),null);
 assert.equal(presentationScope({...v,release:null},billing,offer,now),null);
 assert.equal(presentationScope(v,billing,null,now),null);
 const denied=structuredClone(v);
 denied.ctx.quality.checks.recipient.result='issue';
 assert.equal(presentationScope(denied,billing,offer,now),null);
 for(const change of [{effectiveState:'expired'},{controls:{version:1,features:['operations'],hotel:['website'],platform:[]}}])
  assert.equal(presentationScope(v,{...billing,...change},offer,now),null);
 for(const changed of [presentationScope({...v,release:'b'.repeat(64)},billing,offer,now),
  presentationScope({...v,ctx:{...ctx,actor:randomUUID()}},billing,offer,now),
  presentationScope(v,{...billing,version:2},offer,now),presentationScope(v,billing,{...offer,monthly:7},now)])
  assert.notEqual(changed.scope,state.scope);
 assert.throws(()=>presentationScope(v,billing,{...offer,propertyId:randomUUID()},now));
});
test('only explicit server-scoped confirmation can create a link, removal survives offer expiry',()=>{
 const form={csrf:'key',sequence:'0',action:'link',request:randomUUID(),revision:'1',stamp:state.scope,confirm:'yes'};
 assert.equal(handoffDecision(form,state).sequence,0);
 for(const change of [{stamp:'bad'},{mailbox:'any'},{action:'send'},{sequence:'00'},{revision:'-1'},{confirm:'no'}])
  assert.equal(handoffDecision({...form,...change},state),null);
 assert.equal(handoffDecision(form,null),null);
 assert.deepEqual(handoffDecision({csrf:'key',sequence:'2',action:'unlink',confirm:'yes'},null),{action:'unlink',sequence:2});
});
test('expired or mismatched associations show only removal, never the contact or a review link',()=>{
 const html=handoffPanel({...v,handoff:{linked:true,current:false,sequence:1,state}},'/studio','key');
 assert.match(html,/Remove link/);
 assert.doesNotMatch(html,/private@example|href=|name="stamp"/);
});
test('a changed private file aborts before the transaction acquires locks',async()=>{
 const execute=handoffBridge(()=>assert.fail(),x=>x);
 await assert.rejects(execute({},id,{action:'link'},state,async()=>false),/Review expired/);
});
