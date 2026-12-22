import assert from 'node:assert/strict';
import test from 'node:test';
import {restoreDecision,targetFor} from '../src/architect-permission.mjs';
import {createFoundationBridge} from '../src/foundation-bridge.mjs';
import {compareSites} from '../src/site-history.mjs';
import {normalizeSiteSpec} from '../src/site-spec.mjs';

const id='10000000-0000-4000-8000-000000000005',hotel={id,dna:{roomCount:18}};
const spec=collection=>normalizeSiteSpec({collection,pages:[{slug:'home',title:'Garden',body:'Terrace'}]});
const rows=[{version:4,propertyId:id,spec:spec('signature')},{version:2,propertyId:id,spec:spec('alpine')}];
const view=compareSites(id,4,2,rows);
const future=Date.now()+900000;
const permit={kind:'approved',revision:'a'.repeat(32),expires:future};
const plan={enrolled:true,plan:'professional',state:'active',effectiveState:'active',version:7,
 billingMode:'manual_candidate',limits:{features:['website'],roomLimit:25},expiresAt:new Date(future).toISOString()};

test('G22 alternate restore is bound to the next draft, target permission and exact commercial version',async()=>{
 let revision=permit.revision;
 const profiles={designTarget:async(property,draft)=>{
  assert.equal(property,hotel);
  assert.deepEqual(draft,{...view.selected,propertyId:id,version:5});
  return {...permit,revision};
 }};
 const decide=patch=>restoreDecision(profiles,async(action,propertyId)=>{
  assert.equal(action,'billing.get');
  assert.equal(propertyId,id);
  return {...plan,...patch};
 },hotel,view);
 const decision=await decide();
 assert.notEqual(view.stamp,decision.stamp);
 assert.equal(decision.transition.grant,7);
 assert.equal(await decision.transition.recheck(),true);
 assert.notEqual((await decide({version:8})).stamp,decision.stamp);
 revision='b'.repeat(32);
 assert.equal(await decision.transition.recheck(),false);
 assert.notEqual((await decide()).stamp,decision.stamp);
 for(const patch of [{limits:{features:[],roomLimit:40}},{limits:{features:['website'],roomLimit:16}},
  {expiresAt:new Date(100).toISOString()},{state:'suspended',effectiveState:'suspended'}])await assert.rejects(decide(patch));
});
test('return to the original profile requires current access and stays available without a paid plan',async()=>{
 const noBilling=()=>assert.fail('recovery must not depend on billing');
 const profiles={designTarget:async()=>({...permit,kind:'base'})};
 const recovery=await restoreDecision(profiles,noBilling,hotel,view);
 assert.equal(recovery.transition.grant,null);
 assert.equal(recovery.transition.expires,future);
 for(const result of [{...permit,expires:1},{...permit,kind:'other'},{...permit,revision:'old'},undefined]){
  await assert.rejects(targetFor({designTarget:async()=>result},hotel,4,view.selected));
 }
 await assert.rejects(restoreDecision({},noBilling,hotel,view));
 const unbound=await restoreDecision(null,noBilling,hotel,view);
 assert.notEqual(unbound.stamp,recovery.stamp);
 assert.equal(unbound.transition.expires,null);
});
test('a cross-collection restore cannot be executed with a serialized callback or a bare history stamp',async()=>{
 const actor={userId:id};
 const bridge=createFoundationBridge({connect:async()=>({release(){},query:async text=>{
  assert.ok(!text.includes('WITH saved'));
  return {rows:[{result:rows}]};
 }})});
 for(const transition of [undefined,null,{grant:null,recheck:true},{grant:0,recheck:async()=>true}]){
  await assert.rejects(bridge.restore(actor,id,{version:4,source:2,stamp:view.stamp,confirm:true,transition}),/collection transition/);
 }
});

test('same-collection history checks coverage again when changing illustrated editions',async()=>{
 const restore={...view,current:{...view.current,edition:'journal'},selected:{...view.current,edition:'atlas'}};
 await assert.rejects(restoreDecision(null,async()=>({...plan,limits:{...plan.limits,features:['operations']}}),hotel,restore),/coverage/);
 assert.equal((await restoreDecision(null,async()=>plan,hotel,restore)).transition.grant,plan.version);
});
