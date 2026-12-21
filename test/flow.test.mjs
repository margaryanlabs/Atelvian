import test from 'node:test';import assert from 'node:assert/strict';import {createIdentityVault} from '../src/identity-vault.mjs';import {createPostgresAdapter} from '../src/postgres-adapter.mjs';
const u='10000000-0000-0000-0000-000000000001',p='20000000-0000-0000-0000-000000000001',t='30000000-0000-0000-0000-000000000001',raw='x'.repeat(43);
function fixture(){const q=[];return {q,async connect(){return {async query(sql,args){q.push({sql,args});return {rows:[{result:{ok:true}}]}},release(){}}}}}
test('guest calls single fixed database function with hash and no caller property',async()=>{const x=fixture(),v=createIdentityVault(x);await v.guestAction(raw,'request',{kind:'cleaning',propertyId:p});assert.equal(x.q[3].sql,'SELECT atl_private.flow_guest($1::text,$2::text,$3::jsonb) AS result');assert.equal(x.q[3].args[0].length,64);assert.deepEqual(JSON.parse(x.q[3].args[2]),{kind:'cleaning'});assert.ok(!JSON.stringify(x.q).includes(raw))});
test('guest invalid action and mutation rejected before SQL',()=>{const x=fixture(),v=createIdentityVault(x);assert.throws(()=>v.guestAction(raw,'request',{kind:'other'}));assert.throws(()=>v.guestAction(raw,'dnd',{enabled:'true',version:1}));assert.throws(()=>v.guestAction(raw,'rate',{taskId:t,rating:6,version:1}));assert.throws(()=>v.guestAction(raw,'staff'));assert.equal(x.q.length,0)});
test('staff assignment and transition parameterized with scoped actor',async()=>{const x=fixture(),o=createPostgresAdapter(x,{selectRole:true});await o.assignTask({userId:u},p,{taskId:t,workerId:u,version:1});assert.deepEqual(x.q[3].args,[p,t,u,1]);await o.advanceTask({userId:u},p,{taskId:t,status:'in_progress',version:2});assert.deepEqual(x.q[8].args,[p,t,2,'in_progress']);assert.throws(()=>o.advanceTask({userId:u},p,{taskId:t,status:'cancelled',version:2}))});

test('follow-up forwards only the stay credential digest, task and version',async()=>{
 const pool=fixture(),vault=createIdentityVault(pool);
 assert.throws(()=>vault.guestAction(raw,'recover',{taskId:t,version:0}));
 await vault.guestAction(raw,'recover',{taskId:t,version:4,propertyId:p,kind:'maintenance'});
 assert.match(pool.q[3].sql,/guest_pulse/);
 assert.deepEqual(JSON.parse(pool.q[3].args[2]),{taskId:t,version:4});
 assert.equal(pool.q[3].args[1],'recover');
 assert.ok(!JSON.stringify(pool.q).includes(raw));
});
