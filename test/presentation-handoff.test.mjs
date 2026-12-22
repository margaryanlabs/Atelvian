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

import {proposalDecision} from '../src/presentation-handoff.mjs';
import {renderProposal} from '../src/factory-proposal-view.mjs';

test('the owner signs only the server edition and cannot replay a different price or term',()=>{
 const form={action:'approve',confirm:'yes',sequence:'1',stamp:state.scope,csrf:'secret'};
 assert.deepEqual(proposalDecision(form,state),{action:'approve',sequence:1});
 for(const change of [{stamp:'old'},{months:'24'},{monthly:0},{action:'link'},{sequence:'0'},{confirm:'no'}])
  assert.equal(proposalDecision({...form,...change},state),null);
 assert.equal(proposalDecision(form,null),null);
 const withdrawal={action:'withdraw',confirm:'yes',sequence:'1',csrf:'secret'};
 assert.deepEqual(proposalDecision(withdrawal,null),{action:'withdraw',sequence:1});
 assert.equal(proposalDecision({...withdrawal,stamp:state.scope},state),null);
 assert.equal(state.edition.offer.total,78);
 assert.doesNotMatch(JSON.stringify(state.edition),/private@example|issued|mailbox|quality|actor/);
});
test('owner review displays one localized edition and a distinct withdrawal action',()=>{
 const r={action:'/studio',path:'/studio',sequence:1,stamp:state.scope,deadline:expires,csrf:'key'};
 for(const lang of ['en','ru']){
  const document={...state.edition,lang,zone:'Asia/Tbilisi'};
  const html=renderProposal(document,null,r);
  assert.match(html,lang==='ru'?/Согласовать предложение/:/Approve proposal/);
  assert.match(html,/name="action" value="approve"/);
  assert.doesNotMatch(html,/name="monthly"|view=plans|private@example|name="months"/);
  const receipt=renderProposal(document,null,{...r,approved:new Date(now).toISOString()});
  assert.match(receipt,lang==='ru'?/Отозвать согласование/:/Withdraw approval/);
  assert.doesNotMatch(receipt,/name="stamp"|value="approve"/);
 }
});
test('proposal recheck precedes the site and plan locks, withdrawal needs no live grant',async()=>{
 const run=handoffBridge((actor,sql,args,locks)=>({sql,args,locks}),p=>p);
 const approval={action:'approve',sequence:1};
 await assert.rejects(run({},id,approval,state,async()=>false),/expired/);
 const approved=await run({},id,approval,state,async()=>true);
 assert.match(approved.sql,/owner_proposal/);
 assert.equal(approved.args[6],state.edition);
 assert.deepEqual(approved.args.slice(-3),[8,1,0]);
 assert.ok(approved.locks);
 const withdrawn=await run({},id,{action:'withdraw',sequence:1},null);
 assert.deepEqual(withdrawn.args,[id,'withdraw',1,null,null,null,null]);
});

import {onboardingDecision,proposalInspector} from '../src/presentation-handoff.mjs';

test('linked onboarding preserves withdrawal and removal, even without a readable release',async()=>{
 const row={linked:true,current:true,sequence:3,approved:new Date(now).toISOString(),document:state.edition};
 assert.equal(onboardingDecision({sequence:0,linked:false},null,now),null);
 assert.equal(onboardingDecision({sequence:3,linked:false},null,now).status,'removed');
 assert.equal(onboardingDecision({...row,withdrawn:row.approved},null,now).status,'withdrawn');
 assert.equal(onboardingDecision(row,state,expires).status,'suspended');
 assert.equal(onboardingDecision({...row,document:null},state,now).status,'suspended');
 assert.equal(onboardingDecision({...row,current:false},state,now).status,'suspended');
 const ok=onboardingDecision(row,state,now);
 assert.equal(ok.status,'approved');
 assert.notEqual(ok.binding,onboardingDecision({...row,sequence:4},state,now).binding);
 assert.doesNotMatch(JSON.stringify(ok),/actor|issued|Private|mailbox|USD/);
 const disabled=proposalInspector({inspect:async(p,scope)=>{assert.equal(scope,null);return row}});
 assert.equal((await disabled({hotel,draft,profile,billing,offer})).status,'suspended');
 assert.throws(()=>onboardingDecision({},null,now));
});

test('the proposal inspector uses the private release and existing matching grant',async()=>{
 const store={fullSite:p=>p===id,inspect:async(p,read)=>({...v,ctx:await read(p)})};
 const profiles={releaseEvidence:async()=>({quality:ctx.quality})};
 const inspect=async(p,s)=>{
  assert.equal(p,id);
  assert.equal(s.scope,state.scope);
  return {sequence:2,linked:true,current:true,approved:null};
 };
 const read=proposalInspector({inspect,store,profiles,actor:async()=>ctx.actor});
 assert.deepEqual(await read({hotel,draft,profile,billing,offer}),{status:'pending'});
});
