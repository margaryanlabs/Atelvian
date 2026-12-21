import {test} from 'node:test';
import assert from 'node:assert/strict';
import {presentationGuard} from '../src/presentation-budget.mjs';

function fixture({fail=[],result=true}={}){
 const calls=[],releases=[];
 const pool={async connect(){return {
  async query(sql,args){
   if(sql.endsWith('AS isolated')){
    assert.deepEqual(args,['atl_budget_executor']);
    return {rows:[{isolated:true}]};
   }
   calls.push([sql,args]);
   if(fail.some(k=>sql.startsWith(k)))throw Error('Database failure');
   return {rows:[{result}]};
  },
  release(discard){releases.push(discard)}
 }}};
 return {pool,calls,releases};
}

test('budget requires an explicit positive capacity and independent source control',async()=>{
 const {pool,calls}=fixture();
 for(const n of [-1,0,1.2,'10',null,undefined,2147483648])
  assert.throws(()=>presentationGuard(pool,n,()=>true));
 assert.throws(()=>presentationGuard(null,1,()=>true));
 assert.throws(()=>presentationGuard(pool,1,null));
 for(const answer of [null,false,'true',1])assert.equal(await presentationGuard(pool,5,()=>answer)({}),false);
 assert.deepEqual(calls,[]);
});

test('budget passes only the capacity to PostgreSQL and requires a committed boolean',async()=>{
 for(const result of [false,true]){
  const {pool,calls,releases}=fixture({result});
  const req={headers:{'x-forwarded-for':'untrusted'},url:'/request-demo?private'};
  const allow=presentationGuard(pool,4,async r=>r===req);
  assert.equal(await allow(req),result);
  assert.deepEqual(calls,[
   ['BEGIN',undefined],['SET LOCAL ROLE atl_budget_executor',undefined],['SET LOCAL search_path = pg_catalog',undefined],
   ['SELECT atl_private.presentation_attempt($1::integer) AS result',[4]],['COMMIT',undefined]
  ]);
  assert.deepEqual(releases,[false]);
 }
});

test('failed decisions cannot grant capacity or leak an uncertain connection to another request',async()=>{
 for(const fail of [['BEGIN'],['SET'],['SELECT atl_private.'],['COMMIT'],['SELECT atl_private.','ROLLBACK'],[]]){
  const {pool,calls,releases}=fixture({fail,result:fail.length?true:'true'});
  await assert.rejects(presentationGuard(pool,1,()=>true)({}));
  assert.equal(calls.at(-1)[0],fail.includes('BEGIN')?'BEGIN':'ROLLBACK');
  assert.deepEqual(releases,[fail.some(k=>['BEGIN','SET','COMMIT','ROLLBACK'].includes(k))]);
 }
});
