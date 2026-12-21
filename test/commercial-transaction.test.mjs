import test from 'node:test';
import assert from 'node:assert/strict';
import {commercialTransaction} from '../src/commercial-transaction.mjs';

function fixture(answers){
 const history=[];
 const client={async query(sql,args){
  history.push([sql,args]);
  if(sql.endsWith('AS isolated'))return {rows:answers.shift()};
 },release(discard){history.push(['release',discard])}};
 return {history,pool:{connect(){return client}}};
}

test('every commercial checkout verifies the effective role before any data on the same connection',async()=>{
 for(const kind of ['commercial','intake','budget']){
  const {pool,history}=fixture([[{isolated:true}],[{isolated:false}]]);
  let used=0;
  const work=async c=>{used++;await c.query('data');return 42};
  assert.equal(await commercialTransaction(pool,kind,work),42);
  assert.deepEqual(history.slice(0,3).map(x=>x[0]),['BEGIN','SET LOCAL ROLE atl_'+kind+'_executor','SET LOCAL search_path = pg_catalog']);
  assert.deepEqual(history[3][1],['atl_'+kind+'_executor']);
  assert.deepEqual(history.slice(4).map(x=>x[0]),['data','COMMIT','release']);
  await assert.rejects(commercialTransaction(pool,kind,work),/isolation required/);
  assert.equal(used,1);
  assert.deepEqual(history.slice(-2),[['ROLLBACK',undefined],['release',true]]);
 }
});

test('commercial role selection rejects unknown capabilities and missing or malformed isolation checks',async()=>{
 const fail=()=>assert.fail('No work allowed');
 for(const kind of ['owner','__proto__','public',null,['budget']])
  await assert.rejects(commercialTransaction({connect:fail},kind,fail),/Invalid commercial/);
 for(const rows of [[],[{}],[{isolated:1}],[{isolated:'true'}],[{isolated:true},{isolated:true}]]){
  const {pool,history}=fixture([rows]);
  await assert.rejects(commercialTransaction(pool,'commercial',fail),/isolation required/);
  assert.deepEqual(history.at(-1),['release',true]);
 }
});
