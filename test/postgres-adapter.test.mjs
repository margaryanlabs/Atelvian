import test from 'node:test';
import assert from 'node:assert/strict';
import {createPostgresAdapter} from '../src/postgres-adapter.mjs';
const a={userId:'10000000-0000-0000-0000-000000000001'},p='20000000-0000-0000-0000-000000000001',b='30000000-0000-0000-0000-000000000001';
function fixture({fail=false,rollbackFail=false}={}){
 const queries=[],released=[];
 const adapter=createPostgresAdapter({async connect(){return {async query(sql,args){queries.push({sql,args});if(fail&&sql.includes('confirm_reservation'))throw Error('conflict');if(rollbackFail&&sql==='ROLLBACK')throw Error('rollback failed');return {rows:[{result:'fixture'}]}},release(discard){released.push(discard)}}}});
 return {adapter,queries,released}
}
test('parameterized transaction scopes identity and commits',async()=>{const {adapter,queries,released}=fixture();assert.equal(await adapter.confirm(a,p,b,1),'fixture');assert.deepEqual(queries.map(q=>q.sql),['BEGIN',"SELECT set_config('atelvian.actor_id', $1, true)",'SELECT atl_private.confirm_reservation($1::uuid,$2::uuid,$3::integer) AS result','COMMIT']);assert.deepEqual(queries[1].args,[a.userId]);assert.deepEqual(queries[2].args,[p,b,1]);assert.deepEqual(released,[false])});
test('transaction rejection rolls back and releases',async()=>{const {adapter,queries,released}=fixture({fail:true});await assert.rejects(adapter.confirm(a,p,b,1),/conflict/);assert.equal(queries.at(-1).sql,'ROLLBACK');assert.deepEqual(released,[false])});
test('failed rollback discards connection',async()=>{const {adapter,released}=fixture({fail:true,rollbackFail:true});await assert.rejects(adapter.confirm(a,p,b,1));assert.deepEqual(released,[true])});
test('invalid identity and input fail before SQL',async()=>{const {adapter,queries}=fixture();await assert.rejects(adapter.confirm({userId:'bad'},p,b,1));assert.throws(()=>adapter.confirm(a,p,b,0));assert.throws(()=>adapter.cash(a,p,b,1,{receiptId:'x',amount:-1}));assert.equal(queries.length,0)});
test('cash and checkin use typed parameters',async()=>{const {adapter,queries}=fixture();await adapter.cash(a,p,b,2,{receiptId:' cash-1 ',amount:500});assert.deepEqual(queries[2].args,[p,b,2,'cash-1',500]);await adapter.checkIn(a,p,b,p,3,Date.parse('2027-01-02T08:00:00Z'));assert.deepEqual(queries[6].args,[p,b,p,3,'2027-01-02T08:00:00.000Z'])});

test('checkout uses fixed typed SQL inside actor transaction',async()=>{const {adapter,queries,released}=fixture();assert.equal(await adapter.checkOut(a,p,b,3),'fixture');assert.equal(queries[2].sql,'SELECT atl_private.check_out_reserved_room($1::uuid,$2::uuid,$3::integer) AS result');assert.deepEqual(queries[2].args,[p,b,3]);assert.equal(queries[3].sql,'COMMIT');assert.deepEqual(released,[false]);assert.throws(()=>adapter.checkOut(a,p,b,0))});
