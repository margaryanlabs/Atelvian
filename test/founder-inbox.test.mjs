import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {inboxBridge} from '../src/founder-inbox.mjs';
import {inboxRequest,renderInbox} from '../src/founder-inbox-view.mjs';
import {createPersistentApplication} from '../src/persistent-application.mjs';

const request=randomUUID();
const data={open:1,closed:0,repeats:0,total:1,rows:[{
 request_id:request,hotel_name:'<img src=x> & "Court"',received_at:new Date().toISOString(),copies:1,active:1,
 size:'custom',goal:'guest',version:1,state:'received',email:'ignore@example.org',contact_name:'Do not disclose'
}]};
test('only the dedicated commercial pool can enable the founder inbox',async()=>{
 const pool=()=>({connect(){assert.fail()}});
 const options={identityPool:pool(),foundationPool:pool(),operationsPool:pool()};
 assert.throws(()=>createPersistentApplication({...options,inboxEnabled:true}),/commercial pool/);
 const app=createPersistentApplication({...options,commercialPool:pool()});
 await assert.rejects(app.execute('unused',{action:'founder.inbox.v1'}),/Access denied/);
});
test('inbox bridge accepts bounded, parameterized selections and a separate capability check',()=>{
 const run=inboxBridge((a,sql,args)=>args,x=>x);
 assert.deepEqual(run({},{}),[null,'open',0]);
 assert.deepEqual(run({},{page:3,view:'closed'}),[null,'closed',24]);
 assert.deepEqual(run({},{request}),[request,'open',0]);
 assert.deepEqual(run({},{probe:true}),[]);
 for(const input of [{request,view:'closed'},{request:null},{view:'__proto__'},{probe:true,page:1},{email:'a'},{page:0},{page:2.1},{page:100001}])
  assert.throws(()=>run({},input));
});
test('inbox escapes untrusted names and omits contact fields, scripts, transport and batch actions',()=>{
 for(const selection of [{},{request}]){
  const html=renderInbox(data,selection,'test');
  assert.match(html,/&lt;img src=x&gt; &amp; &quot;Court&quot;/);
  assert.doesNotMatch(html,/<img|<script|@example|Do not disclose|https?:|mailto:|name="state" value="contacted"/);
  assert.equal(html.includes('<form'),!!selection.request);
 }
});
test('bad filters, forged states and replay are rejected before any further transition',async()=>{
 let calls=0;
 const handle=(query,form)=>inboxRequest({params:new URLSearchParams(query),csrf:'test',res:{setHeader(){}},isId:id=>id===request,
  failure:status=>status,form,call:async()=>{calls++;throw Error('version conflict')}});
 for(const query of ['page=01','request=unknown','view=open&view=open','view=received','view=closed&request='+request,'origin=evil'])
  assert.equal(await handle(query),400);
 const valid={csrf:'test',request,version:'1',confirm:'yes',state:'qualified'};
 for(const patch of [{state:'contacted'},{state:'presentation_ready'},{state:'withdrawn'},{actor:'owner'},{confirm:'no'},{version:'01'}])
  assert.equal(await handle('',{...valid,...patch}),400);
 assert.equal(calls,0);
 assert.equal(await handle('',valid),409);
 assert.equal(calls,1);
});
test('only qualified requests have local plain-text reply drafts without contact endpoints',()=>{
 for(const state of ['received','qualified','presentation_ready','contacted','closed']){
  const html=renderInbox({...data,rows:[{...data.rows[0],hotel_name:'</textarea><script>escape',state}]},{request},'test');
  assert.equal(html.includes('<textarea'),state==='qualified');
  assert.doesNotMatch(html,/<script|mailto:|example.org|https?:|name="state" value="contacted"/);
 }
});
