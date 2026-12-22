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

import {reviewBridge,reviewInput} from '../src/founder-review.mjs';
const check={version:2,revision:0,method:'owner_confirmation',city:'  თბილისი ',country:'ge',evidence:randomUUID()};
test('checks require scoped, typed data and keep freeform messages out of the audit',()=>{
 const run=reviewBridge((a,sql,args)=>args,id=>id);
 assert.deepEqual(run({},request,check),[request,2,0,check.method,check.evidence,'GE','თბილისი']);
 for(const patch of [{version:0},{revision:-1},{city:'x@y'},{city:'https://test'},{city:'  '},{city:'A\nB'},
  {city:'z'.repeat(101)},{country:'USA'},{method:'other'},{actor:'admin'},{evidence:'https://test'},{method:'retracted'}])
  assert.equal(reviewInput({...check,...patch}),null);
 assert.deepEqual(run({},request,{revision:1,version:2,method:'retracted'}),[request,2,1,'retracted',null,null,null]);
});
test('manual review excludes evidence references, identity and unsupported outreach',()=>{
 const review={revision:1,method:check.method,at:new Date(),city:'<script>',country:'AM',evidence:check.evidence};
 const rows=[{...data.rows[0],state:'qualified',review}];
 const html=renderInbox({...data,rows},{request},'token');
 assert.match(html,/&lt;script&gt; · AM/);
 assert.match(html,/excluded from initial outreach/);
 assert.doesNotMatch(html,/<textarea|<script|example.org/);
 assert.ok(!html.includes(check.evidence));
 assert.doesNotMatch(renderInbox({...data,rows},{},'token'),/Property check|initial outreach/);
});
test('review forms reject forged keys and replay and redirect only to the receipt',async()=>{
 const form={...check,version:'2',revision:'0',request,csrf:'test',confirm:'yes'};
 let calls=0;
 const handle=patch=>inboxRequest({params:new URLSearchParams(),csrf:'test',res:{setHeader(){}},isId:id=>id===request,
  failure:status=>status,redirect:url=>url,form:{...form,...patch},call:async(action,id,input)=>{
   assert.equal(action,'founder.review.v1');
   assert.equal(id,request);
   assert.deepEqual(input,reviewInput(check));
   if(calls++)throw Error('version conflict');
   return {requestId:id,revision:1};
  }});
 for(const patch of [{revision:'00'},{csrf:'bad'},{state:'closed'},{confirm:'no'},{method:'retracted'}])assert.equal(await handle(patch),400);
 assert.equal(await handle({}),'/studio/inbox?request='+request);
 assert.equal(await handle({}),409);
});

test('consent withdrawal uses a separate evidence-bound action, never the generic state form',async()=>{
 const evidence=randomUUID();
 const form={csrf:'test',request,version:'2',confirm:'yes',state:'withdrawn',evidence};
 let calls=0;
 const post=patch=>inboxRequest({params:new URLSearchParams(),csrf:'test',res:{setHeader(){}},
  isId:id=>[request,evidence].includes(id),failure:s=>s,redirect:url=>url,form:{...form,...patch},
  call:async(action,id,value)=>{
   assert.equal(action,'founder.withdraw.v1');
   assert.equal(id,request);
   assert.deepEqual(value,{version:2,evidence});
   if(calls++)throw Object.assign(Error('duplicate'),{code:'23505'});
   return {requestId:id,state:'withdrawn',version:3};
  }});
 for(const patch of [{confirm:'no'},{evidence:''},{evidence:request},{actor:'admin'},{csrf:'wrong'},{state:'closed'}])
  assert.equal(await post(patch),400);
 assert.equal(calls,0);
 assert.equal(await post({}),'/studio/inbox');
 assert.equal(await post({}),400);
 const rows=[{...data.rows[0],state:'closed'}];
 assert.match(renderInbox({...data,rows},{request},'test'),/Withdrawal evidence ID/);
 assert.doesNotMatch(renderInbox({...data,rows},{},'test'),/Withdrawal evidence ID/);
});

test('withdrawal contract rejects contact data and invalid or reused receipt identifiers before SQL',async()=>{
 const {createCommercialBridge}=await import('../src/commercial-bridge.mjs');
 const bridge=createCommercialBridge({connect(){assert.fail('Malformed request reached the pool')}});
 const valid={version:1,evidence:randomUUID()};
 for(const patch of [{version:0},{version:'1'},{version:2147483647},{contact:'email'},{evidence:request.toUpperCase()},
  {evidence:'00000000-0000-0000-0000-000000000000'},{evidence:'qa@example.invalid'}]){
  assert.throws(()=>bridge.withdraw({userId:randomUUID()},request,{...valid,...patch}),/Invalid withdrawal|Access denied/);
 }
});

test('only an explicit mailbox objection changes withdrawal scope',async()=>{
 const evidence=randomUUID(),calls=[];
 const post=patch=>inboxRequest({params:new URLSearchParams(),csrf:'test',res:{setHeader(){}},
  isId:id=>[request,evidence].includes(id),failure:s=>s,redirect:url=>url,
  form:{csrf:'test',request,version:'2',confirm:'yes',state:'withdrawn',evidence,...patch},
  call:async(action,id,input)=>{
   calls.push(action);
   assert.deepEqual(input,{version:2,evidence});
   return {requestId:id,state:'withdrawn',version:3};
  }});
 for(const patch of [{hold:''},{hold:'all'},{hold:'mailbox',email:'x'},{hold:'mailbox',confirm:'no'}])
  assert.equal(await post(patch),400);
 assert.equal(await post({}),'/studio/inbox');
 assert.equal(await post({hold:'mailbox'}),'/studio/inbox');
 assert.deepEqual(calls,['founder.withdraw.v1','founder.hold.v1']);
});
test('a held request shows history and closure without stale approvals or a new draft',()=>{
 for(const state of ['received','qualified']){
  const rows=[{...data.rows[0],state,held:true,review:{revision:1,country:'GE',city:'Tbilisi',method:'owner_confirmation'}}];
  const html=renderInbox({...data,rows},{request},'test');
  assert.match(html,/Do not contact/);
  assert.match(html,/Close request/);
  assert.doesNotMatch(html,/textarea|Qualify request|Tbilisi|name="hold"/);
 }
});
test('work queues keep contact data out of links and accept only named stages',()=>{
 const read=inboxBridge((a,sql,args)=>args,x=>x);
 for(const view of ['qualify','verify','reviewed','evidence','replies','holds','handoffs','followup','due','expired','removed']){
  assert.deepEqual(read({},{view,page:2}),[null,view,12]);
  assert.throws(()=>read({},{view,request}));
  const page=renderInbox({...data,total:13},{view},'unused');
  assert.ok(page.includes('view='+view+'&amp;page=2'));
  assert.doesNotMatch(page,/example.org|Do not disclose|<form|unused/);
 }
 for(const view of ['constructor','__proto__','email',['holds'],{},null])assert.throws(()=>read({},{view}));
});

test('onboarding review shows the UTC deadline or removal with no access claim',()=>{
 const row={...data.rows[0],deadline:'2027-01-05T09:30:00Z'};
 const show=view=>renderInbox({...data,rows:[row]},{view},'unused');
 assert.match(show('due'),/Original deadline · .*09:30 UTC/);
 row.removed_at='2027-01-04T08:00:00Z';
 assert.match(show('removed'),/Link removed · .*08:00 UTC/);
 assert.doesNotMatch(show('removed'),/09:30 UTC|example.org/);
});

test('demonstration and proposed costs stay with the selected eligible receipt',()=>{
 const review={method:'business_register',country:'GE',city:'Batumi',revision:1,at:data.rows[0].received_at};
 const row={...data.rows[0],state:'qualified',review};
 const render=(change={})=>renderInbox({...data,rows:[{...row,...change}]},{request},'csrf');
 assert.match(render(),/towel request/);
 assert.match(render(),/\$1087 over 12 months/);
 assert.match(render(),/\$1675 over 24 months/);
 for(const change of [{held:true},{state:'received'},{request_id:randomUUID()},{review:null},
  {review:{...review,country:'AM'}},{review:{...review,method:'retracted'}},
  {review:{...review,decision:{linked:review.at,revoked:review.at}}}]){
  assert.doesNotMatch(render(change),/Prepare demonstration|data-months/);
 }
});

test('property matches accept a single anchor, never client-supplied match criteria',async()=>{
 const read=inboxBridge((actor,sql,args)=>args,x=>x);
 assert.deepEqual(read({},{view:'matches'}),[null,0]);
 assert.deepEqual(read({},{view:'matches',request,page:2}),[request,12]);
 for(const patch of [{country:'IT'},{city:'X'},{email:'a'},{request:null},{page:100001}]){
  assert.throws(()=>read({},{view:'matches',...patch}));
 }
 const handle=query=>inboxRequest({params:new URLSearchParams(query),res:{setHeader(){}},isId:id=>id===request,
  failure:status=>status,call:async()=>({rows:[],total:0})});
 assert.equal(await handle('view=matches&request='+request),404);
 assert.equal(await handle('view=matches&request='+request+'&request='+request),400);
 assert.equal(await handle('view=matches&city=Paris'),400);
});

test('hotel comparison keeps consent decisions and identifiers out of the read-only summary',()=>{
 const row={...data.rows[0],country:'GE',city:'<script>',receipts:13,mailbox:'secret',evidence_id:'hidden-proof'};
 const show=(selection,r)=>renderInbox({rows:[r],total:13},{view:'matches',...selection},'unused');
 const queue=show({},row);
 assert.ok(queue.includes('request='+request+'&amp;view=matches'));
 const comparison=show({request},{...row,check_info:{goal:'design',size:'small',method:'business_register',at:row.received_at}});
 assert.match(comparison,/Business register/);
 assert.ok(comparison.includes('request='+request+'&amp;view=matches&amp;page=2'));
 for(const html of [queue,comparison]){
  assert.match(html,/&lt;script&gt;/);
  assert.doesNotMatch(html,/<form|<script|<img|unused|example.org|secret|hidden-proof|Do not disclose/);
 }
});

test('incomplete contact records distinguish missing proof from failed delivery and offer review only',()=>{
 const at=data.rows[0].received_at;
 const row={...data.rows[0],state:'qualified',incomplete:[
  {channel:'email',sequence:1,sent:at,delivered:null,response:at,scope:'secret'},
  {channel:'whatsapp',sequence:3,sent:at,delivered:at,response:null}]};
 const render=patch=>renderInbox({...data,rows:[{...row,...patch}]},{view:'evidence'},'csrf');
 const html=render({});
 assert.match(html,/Email · Approval 1/);
 assert.match(html,/WhatsApp · Approval 3/);
 assert.match(html,/Delivered<\/dt><dd>No record/);
 assert.match(html,/Response<\/dt><dd>No record/);
 assert.match(html,/Do not resend/);
 assert.doesNotMatch(html,/example.org|secret|Do not disclose|<form|mailto:|csrf|<button/);
 for(const patch of [{held:true},{state:'closed'}])assert.doesNotMatch(render(patch),/Approval 1|Approval 3/);
});

test('sales steps follow the selected receipt only and every form returns to the same stage',()=>{
 const review={method:'business_register',country:'GE',city:'Batumi',revision:1,at:data.rows[0].received_at};
 const show=patch=>renderInbox({...data,total:14,rows:[{...data.rows[0],...patch},
  {...data.rows[0],request_id:randomUUID()}]},{request,from:'qualify.2'},'token');
 assert.match(show({}),/Review qualification/);
 assert.match(show({state:'qualified'}),/Verify property/);
 const checked=show({state:'qualified',review});
 assert.match(checked,/Compare proposal terms/);
 assert.match(checked,/resume=qualify.2/);
 assert.match(checked,/from=qualify.2&amp;page=2/);
 assert.equal(checked.match(/action="\/studio\/inbox\?from=qualify.2"/g).length,checked.match(/<form /g).length);
 for(const patch of [{held:true},{state:'closed'},{state:'qualified',review:{...review,country:'AM'}}])
  assert.doesNotMatch(show(patch),/sales-step|Prepare demonstration/);
});

test('queue return is local and bounded, with no routing fields on reads or decisions',async()=>{
 const calls=[];
 const form={request,csrf:'test',confirm:'yes',version:'1',state:'qualified'};
 const handle=(query,post)=>inboxRequest({params:new URLSearchParams(query),form:post,
  res:{setHeader(){}},csrf:'test',isId:x=>x===request,failure:s=>s,redirect:url=>url,send:s=>s,
  call:async(action,id,input)=>{
   calls.push([action,id,input]);
   return id?{requestId:id,version:2,state:'qualified'}:{...data,total:13};
  }});
 for(const query of ['from=verify.1','resume=matches.1','resume=//example.org','resume=open.01','resume=closed.100001',
  'resume=closed.1&page=1','resume=replies.1&resume=holds.1','request='+request+'&from=constructor.1'])
  assert.equal(await handle(query),400);
 for(const query of ['from=//outside','from=verify.2&from=open.1','resume=verify.2','from=verify.0'])
  assert.equal(await handle(query,form),400);
 assert.equal(calls.length,0);
 assert.equal(await handle('request='+request+'&from=verify.2'),200);
 assert.deepEqual(calls.pop(),['founder.inbox.v1',null,{request}]);
 assert.equal(await handle('from=qualify.2',form),'/studio/inbox?request='+request+'&from=qualify.2');
 assert.deepEqual(calls.pop(),['founder.presentation_transition',request,{state:'qualified',version:1}]);
 assert.equal(await handle('resume=qualify.4'),'/studio/inbox?view=qualify&page=2');
 assert.deepEqual(calls.pop(),['founder.inbox.v1',null,{view:'qualify',page:4}]);
});

test('founder follows the owner decision without seeing the private document or authorizing onboarding',()=>{
 const at='2026-12-20T12:30:00Z';
 const decision={linked:at,expires:at,document:{plan:'Private plan',monthly:899}};
 const row={...data.rows[0],state:'qualified',review:{country:'GE',city:'Batumi',revision:1,method:'owner_confirmation',at,decision}};
 const show=()=>renderInbox({...data,rows:[row]},{request,from:'approved.2'},'csrf');
 assert.match(show(),/no proposal approval/);
 decision.approved=at;
 assert.match(show(),/Confirm the saved edition/);
 assert.match(show(),/Approval recorded · .*12:30 UTC/);
 assert.doesNotMatch(show(),/Private plan|899|Prepare demonstration/);
 decision.expired=true;
 assert.match(show(),/Pause onboarding/);
 decision.withdrawn=at;
 assert.match(show(),/Stop onboarding/);
 assert.match(show(),/Approval withdrawn/);
 assert.match(show(),/resume=approved.2/);
 row.held=true;
 assert.doesNotMatch(show(),/Approval withdrawn|Approval recorded|Stop onboarding/);
});
test('proposal queues use the existing founder receipt query with no terms projection',()=>{
 for(const view of ['awaiting','approved','withdrawals']){
  const read=inboxBridge((a,sql,args)=>({sql,args}),x=>x);
  const {sql,args}=read({},{view,page:2});
  assert.deepEqual(args,[null,view,12]);
  assert.match(sql,/approved_at IS NOT NULL AND d.withdrawn_at IS NULL/);
  assert.doesNotMatch(sql,/h\.proposal|actor_id|property_id/);
 }
});
