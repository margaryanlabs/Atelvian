import test from 'node:test';import assert from 'node:assert/strict';import {createPostgresAdapter} from '../src/postgres-adapter.mjs';
const p='20000000-0000-0000-0000-000000000001',t='40000000-0000-0000-0000-000000000001',a={userId:'30000000-0000-0000-0000-000000000001'};
function fixture(fail=false,audited=1){const q=[],release=[];const ops=createPostgresAdapter({async connect(){return {async query(sql,args){q.push({sql,args});if(fail&&sql==='COMMIT')throw Error('uncertain');if(sql.startsWith('INSERT INTO atl_private.audit_events'))return {rowCount:audited};return {rows:[{result:'fixture'}]}},release(v){release.push(v)}}}},{selectRole:true});return {ops,q,release}}
const input={typeId:t,arrival:'2027-01-01',departure:'2027-01-03',guests:2,requestKey:'first',channel:'direct_website'};
test('native operations use explicit role, typed arguments and actor scope',async()=>{const {ops,q}=fixture();await ops.addType(a,p,{name:' Double ',capacity:2,baseRate:10000});assert.equal(q[1].sql,'SET LOCAL ROLE atl_operations_executor');assert.deepEqual(q[2].args,[a.userId]);assert.deepEqual(q[3].args,[p,'Double',2,10000]);await ops.addRoom(a,p,{typeId:t,label:'204'});assert.deepEqual(q[4].args,[p,'room.category_added']);assert.deepEqual(q[9].args,[p,t,'204']);assert.deepEqual(q[10].args,[p,'room.registered']);assert.equal(q[11].sql,'COMMIT')});
test('request requires key and valid dates, rejects client price injection',async()=>{const {ops,q}=fixture();for(const patch of [{requestKey:''},{arrival:'2027-02-30'},{departure:'2027-05-01'},{total:1},{guests:0}])assert.throws(()=>ops.request(a,p,{...input,...patch}));assert.equal(q.length,0);await ops.request(a,p,input);assert.deepEqual(q[3].args,[p,t,'2027-01-01','2027-01-03',2,'first','direct_website'])});
test('inspection, rate and bounded ledger use fixed calls',async()=>{const {ops,q}=fixture();await ops.inspect(a,p,{roomId:t,version:1});await ops.setRate(a,p,{typeId:t,date:'2027-01-01',amount:13000});await ops.list(a,p);assert.deepEqual(q[3].args,[p,t,1]);assert.deepEqual(q[4].args,[p,'room.inspected']);assert.deepEqual(q[9].args,[p,t,'2027-01-01',13000]);assert.deepEqual(q[14].args,[p])});
test('ambiguous commit discards connection',async()=>{const {ops,q,release}=fixture(true);await assert.rejects(ops.request(a,p,input));assert.equal(q.at(-1).sql,'ROLLBACK');assert.deepEqual(release,[true])});

test('a missing audit record rolls back the inventory mutation',async()=>{
 const {ops,q}=fixture(false,0);
 await assert.rejects(ops.addRoom(a,p,{typeId:t,label:'204'}),/Missing audit/);
 assert.equal(q.at(-1).sql,'ROLLBACK');
 assert.ok(!q.some(row=>row.sql==='COMMIT'));
});
