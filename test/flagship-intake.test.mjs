import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {presentationIntake} from '../src/identity-runtime.mjs';
import {createLeadIntake} from '../src/lead-intake.mjs';
import {createServer} from '../src/server.mjs';

const origin='https://private.example.invalid';
const options={attemptsPerMinute:10,allowRequest:()=>true,privacyPage:()=>'<p>Local test only</p>',privacyApproved:true};

test('identity runtime keeps presentation intake independent and requires dedicated credentials and review',()=>{
 const pool=()=>({connect(){assert.fail('No connection during composition')}});
 const pools={budgetPool:pool(),inboxEnabled:true,intakePool:pool(),identityPool:pool(),operationsPool:pool(),foundationPool:pool(),commercialPool:pool()};
 assert.equal(presentationIntake(pools,origin,null),null);
 const intake=presentationIntake(pools,origin,options);
 assert.equal(intake.origin,origin);
 for(const key of ['commercialPool','identityPool','operationsPool','foundationPool'])
  assert.throws(()=>presentationIntake({...pools,intakePool:pools[key]},origin,options));
 for(const key of ['intakePool','commercialPool','identityPool','operationsPool','foundationPool'])
  assert.throws(()=>presentationIntake({...pools,budgetPool:pools[key]},origin,options));
 for(const patch of [{budgetPool:null},{inboxEnabled:false},{intakePool:null},{commercialPool:null}])
  assert.throws(()=>presentationIntake({...pools,...patch},origin,options));
 for(const patch of [{privacyApproved:false},{privacyPage:null},{allowRequest:null}])
  assert.throws(()=>presentationIntake(pools,origin,{...options,...patch}));
});

test('ambiguous receipt save retries the same submission ID and never reflects contact fields',async()=>{
 const server=createServer();
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
  const host='127.0.0.1:'+server.address().port,base='http://'+host,origin='https://'+host;
  assert.equal((await fetch(base+'/request-demo')).headers.get('referrer-policy'),'no-referrer');
  const attempts=[];
  const leadIntake=createLeadIntake({...options,origin,store:{async save({requestId}){
   attempts.push(requestId);
   if(attempts.length===1)throw Error('Acknowledgement lost');
   return {requestId,persisted:true};
  }}});
  server.removeAllListeners('request');
  server.on('request',createServer({leadIntake}).listeners('request')[0]);
  const id=randomUUID(),values={name:'Fictional Owner',hotel:'Example Inn',email:'private@example.invalid',goal:'growth',size:'medium',consent:'yes',requestId:id};
  const send=from=>fetch(base+'/request-demo',{method:'POST',headers:{origin:from},body:new URLSearchParams(values)});
  for(const route of ['/request-privacy','/welcome','/pricing'])
   assert.equal((await fetch(base+route)).headers.get('referrer-policy'),'no-referrer');
  assert.equal((await send('null')).status,403);
  const failed=await send(origin);
  assert.equal(failed.status,503);
  assert.equal(failed.headers.get('referrer-policy'),'same-origin');
  const html=await failed.text();
  assert.ok(html.includes('name="requestId" value="'+id+'"'));
  assert.doesNotMatch(html,/Fictional Owner|Example Inn|private@example|Acknowledgement lost/);
  assert.equal((await send(origin)).status,201);
  assert.deepEqual(attempts,[id,id]);
 }finally{await new Promise(r=>server.close(r))}
});
