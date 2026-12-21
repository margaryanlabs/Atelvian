import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import {createFoundationBridge} from '../src/foundation-bridge.mjs';
import {createPersistentApplication} from '../src/persistent-application.mjs';
import {renderProjects} from '../src/private-studio.mjs';
const actor={userId:randomUUID()},property=randomUUID(),recipient=randomUUID();
const invite={operation:'issue',recipient,role:'manager',confirm:true};
function fixture(version=1){
 const calls=[];
 const pool={connect:async()=>({query:async(sql,args)=>{
  calls.push({sql,args});return {rows:[{result:{version,id:randomUUID()}}]};
 },release(){}})};
 return {calls,access:createFoundationBridge(pool).access};
}
test('hotel access pilot is disabled by default and unavailable in commercial mode',async()=>{
 const pool=()=>({connect:async()=>assert.fail('should not open a connection')});
 const pools={identityPool:pool(),foundationPool:pool(),operationsPool:pool()};
 const app=createPersistentApplication(pools);
 await assert.rejects(app.execute('x'.repeat(43),{action:'hotel.access.v1',propertyId:property,input:invite}),/Access denied/);
 assert.throws(()=>createPersistentApplication({...pools,accessEnabled:'true'}),/pilot/);
 assert.throws(()=>createPersistentApplication({...pools,commercialPool:pool(),commercialMode:true,accessEnabled:true}),/pilot/);
 assert.doesNotMatch(renderProjects([],null,property),/studio\/join/);
 assert.match(renderProjects([],null,property,null,true),/studio\/join/);
});
test('single-use invitation code stays outside SQL parameters and is never returned by inspection',async()=>{
 const {calls,access}=fixture();
 const {code}=await access(actor,property,invite);
 assert.match(code,/^[-_a-zA-Z0-9]{43}$/);
 const hash=createHash('sha256').update(code).digest('hex');
 assert.deepEqual(calls[3].args,['issue',property,recipient,'manager',hash]);
 const inspection=await access({userId:recipient},null,{operation:'inspect',code});
 assert.equal(inspection.code,undefined);
 assert.deepEqual(calls[8].args,['inspect',null,null,null,hash]);
 await access({userId:recipient},property,{operation:'accept',role:'manager',code,confirm:true});
 assert.deepEqual(calls[13].args,['accept',property,null,'manager',hash]);
 assert.ok(!JSON.stringify(calls).includes(code));
 assert.notEqual((await access(actor,property,invite)).code,code);
});
test('invalid access contracts fail before opening a transaction',async()=>{
 const {calls,access}=fixture();
 for(const input of [{...invite,role:'owner'},{...invite,role:'constructor'},{...invite,role:['manager']},
  {...invite,confirm:'yes'},{...invite,actor:recipient},{...invite,ttl:1},{...invite,recipient:'x'},
  {operation:'list',id:recipient},{operation:'toString'},{operation:'revoke',id:recipient},
  {operation:'accept',role:'manager',code:'invalid',confirm:true},{operation:'inspect',code:'a'.repeat(43)}])
  await assert.rejects(access(actor,property,input));
 assert.equal(calls.length,0);
 await assert.rejects(fixture(2).access(actor,property,invite));
});
