import {test} from 'node:test';
import assert from 'node:assert/strict';
import {moduleControls} from '../src/module-controls.mjs';
import {createPersistentApplication} from '../src/persistent-application.mjs';

test('module decisions bind the plan and policy, and leave actor and layer to trusted executors',()=>{
 const actor={userId:'owner'};
 const calls=[];
 const api=moduleControls((...args)=>calls.push(args),x=>x);
 const apply=input=>api(actor,'hotel',input);
 const valid={expectedVersion:2,planVersion:3,disabled:['reservations'],confirm:true};
 for(const patch of [{confirm:'true'},{role:'owner'},{actorId:'owner'},{layer:'platform'},{planVersion:0},
  {planVersion:'3'},{expectedVersion:null},{expectedVersion:2147483647},{disabled:['operations','operations']},
  {disabled:['nonexistent']},{disabled:new Array(1)},{disabled:'website'},{disabled:undefined},{restore:0}]){
  assert.throws(()=>apply({...valid,...patch}));
 }
 const back={expectedVersion:2,planVersion:3,confirm:true};
 for(const restore of [null,2,3,-1,'1'])assert.throws(()=>apply({...back,restore}));
 assert.equal(calls.length,0);
 apply({});
 apply(valid);
 apply({...back,restore:0});
 apply({...valid,disabled:[]});
 assert.deepEqual(calls.map(c=>c[2]),[['hotel'],['hotel',2,3,['reservations'],null],['hotel',2,3,null,0],['hotel',2,3,[],null]]);
 assert.ok(calls.every(c=>c[0]===actor));
});
test('unconfigured dispatchers reject module controls before session lookup',async()=>{
 const pool=()=>({connect(){assert.fail('Unexpected connection')}});
 const app=createPersistentApplication({identityPool:pool(),foundationPool:pool(),operationsPool:pool(),commercialPool:pool()});
 for(const action of ['hotel.modules.v1','founder.modules.v1']){
  await assert.rejects(app.execute('unused',{action}),/Access denied/);
 }
});
