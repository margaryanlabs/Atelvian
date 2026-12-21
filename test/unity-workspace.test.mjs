import test from 'node:test';import assert from 'node:assert/strict';
import {createUnity,teamAction,stayAction,renderTeam,renderStay} from '../src/unity-workspace.mjs';
import {createServer} from '../src/server.mjs';
const p='10000000-0000-4000-8000-000000000001',tid='10000000-0000-4000-8000-000000000002',worker='10000000-0000-4000-8000-000000000003',staff='a'.repeat(43),guest='b'.repeat(43),csrf='c'.repeat(43);
test('fixed actions and separate role projection',()=>{assert.equal(teamAction({action:'advance',taskId:tid,version:'2',status:'accepted'}).action,'task.advance');assert.throws(()=>teamAction({action:'advance',taskId:tid,version:'2',status:'paid'}));assert.throws(()=>stayAction({action:'assign',taskId:tid}));assert.equal(stayAction({action:'dnd',version:'1',enabled:'yes'}).input.enabled,true);const data={propertyId:p,name:'Hotel',scope:'assigned_tasks',workers:[],tasks:[{id:tid,kind:'cleaning',room:'204',status:'assigned',version:2,assignedToMe:true}]};assert.match(renderTeam(data,csrf),/Accept task/);assert.doesNotMatch(renderTeam(data,csrf),/Assign service/);assert.doesNotMatch(renderStay({room:{label:'204',dnd:true,version:1},requests:[]},csrf),/name="kind" value="cleaning"/)});
test('HTTP shared workspace candidate with independent session resolvers',async t=>{
 const calls=[];let handler;const s=createServer({unity:(req,res)=>handler(req,res)});await new Promise(r=>s.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>s.close(r)));const url='http://127.0.0.1:'+s.address().port,origin='https://127.0.0.1:'+s.address().port;
 let status='requested',version=1;const application={mode:'persistent_candidate',async execute(raw,x){calls.push([raw,x]);if(x.action==='guest.view')return {room:{label:'204',dnd:false,version:1},requests:[{id:tid,kind:'cleaning',status,version,rating:null}]};if(x.action==='task.workspace')return {propertyId:p,name:'Hotel',scope:'property',workers:[{id:worker,role:'housekeeping'}],tasks:[{id:tid,kind:'cleaning',status,version,room:'204'}]};if(x.action==='guest.recover'||x.action==='task.handoff')return {id:tid};if(x.action==='task.assign'){status='assigned';version++;return {id:tid,status,version}}throw Error('Access denied')}};
 handler=createUnity({application,origin,resolveStaffSession:async()=>({raw:staff,csrf}),resolveGuestSession:async()=>({raw:guest,csrf})});
 const post=(path,fields,from=origin)=>fetch(url+path,{method:'POST',redirect:'manual',headers:{Origin:from},body:new URLSearchParams(fields)});
 assert.match(await (await fetch(url+'/team/'+p)).text(),/Assign service/);
 assert.equal((await post('/team/'+p,{csrf:'wrong',action:'assign',taskId:tid,version:'1',workerId:worker})).status,403);
 assert.equal((await post('/team/'+p,{csrf,action:'assign',taskId:tid,version:'1',workerId:worker})).status,303);
 assert.match(await (await fetch(url+'/stay')).text(),/Assigned/);
 assert.equal(calls.at(-1)[0],guest);assert.equal(calls.at(-1)[1].propertyId,null);
 const retry={csrf,action:'recover',taskId:tid,version:'4',confirm:'yes'};
 assert.equal((await post('/stay',{...retry,roomId:p})).status,400);
 assert.equal((await post('/stay',{...retry,csrf:'bad'})).status,403);
 assert.equal((await post('/stay',retry)).headers.get('location'),'/stay#live');
 assert.equal(calls.at(-1)[0],guest);
 assert.equal(calls.at(-1)[1].action,'guest.recover');
 assert.equal((await post('/team/'+p+'?queue=recovery',{...retry,action:'handoff',workerId:worker})).status,303);
 assert.equal(calls.at(-1)[0],staff);
 assert.equal(calls.at(-1)[1].action,'task.handoff');
 assert.equal((await post('/stay',{csrf,action:'assign',taskId:tid,version:'2'})).status,409);
 assert.equal((await post('/stay',{csrf,action:'dnd',version:'1',enabled:'yes'},'https://wrong.example')).status,403);
});

test('stay projects only the selected answer, without evidence, scripts or other languages',()=>{
 const v={room:{label:'<204>',dnd:false,version:1},requests:[]};
 const q={topic:'parking',locale:'ka'};
 const result={...q,status:'answered',text:'<script>alert(1)</script>',evidence:{factId:tid},sourceRef:'Internal notes'};
 const html=renderStay(v,csrf,q,result);
 assert.match(html,/&lt;script&gt;/);
 assert.match(html,/lang="ka"/);
 assert.doesNotMatch(html,/<script>|Internal notes|10000000-|<204>/);
 for(const answer of [{...result,topic:'checkout'},{...result,locale:'ru'},{...result,status:'handoff_required'},null]){
  const body=renderStay(v,csrf,q,answer);
  assert.match(body,/Please ask reception/);
  assert.doesNotMatch(body,/alert/);
 }
});

test('stay shortcut carries no identity and the query cannot choose a stay',async t=>{
 const calls=[];
 const application={mode:'persistent_candidate',async execute(raw,x){
  calls.push([raw,x]);
  if(x.action==='guest.view')return {room:{label:'106',dnd:false,version:1},requests:[]};
  if(x.action==='guest.fact')return {...x.input,status:'answered',text:'Open all day'};
  throw Error('Access denied');
 }};
 let handler;
 const server=createServer({unity:(req,res)=>handler(req,res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 t.after(()=>new Promise(r=>server.close(r)));
 const host='127.0.0.1:'+server.address().port;
 handler=createUnity({application,origin:'https://'+host,resolveStaffSession:async()=>null,resolveGuestSession:async()=>({raw:guest,csrf})});
 const get=path=>fetch('http://'+host+path);
 const manifest=await (await get('/stay.webmanifest')).json();
 assert.equal(manifest.start_url,'/stay');
 assert.equal(manifest.scope,'/stay');
 assert.equal((await get(manifest.icons[0].src)).status,200);
 const path='/stay?topic=reception&locale=ru';
 for(const q of ['&stayId='+tid,'&locale=en','&role=owner'])assert.equal((await get(path+q)).status,400);
 assert.equal((await get('/stay?topic=constructor&locale=en')).status,400);
 assert.deepEqual(calls,[]);
 const response=await get(path);
 assert.equal(response.headers.get('cache-control'),'no-store');
 assert.match(await response.text(),/Open all day/);
 assert.deepEqual(calls.at(-1),[guest,{action:'guest.fact',propertyId:null,input:{topic:'reception',locale:'ru'}}]);
});

test('reservation desk is closed by default and only acts on current unpaid requests',async t=>{
 let handler,authorized=false,scope='assigned_tasks',edits=0;
 const row={id:tid,typeId:worker,arrival:'2027-01-01',departure:'2027-01-03',guests:2,channel:'direct_phone',status:'requested',version:1,total:14000,paid:0,currency:'GEL'};
 const server=createServer({unity:(req,res)=>handler(req,res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 t.after(()=>new Promise(r=>server.close(r)));
 const host='127.0.0.1:'+server.address().port,origin='https://'+host;
 const application={mode:'persistent_candidate',async execute(raw,x){
  assert.equal(raw,staff);
  assert.equal(x.propertyId,p);
  if(x.action==='task.workspace')return {propertyId:p,name:'Hotel',scope};
  if(x.action==='booking.list')return [structuredClone(row)];
  if(x.action==='booking.confirm'){
   assert.deepEqual(x.input,{bookingId:tid,version:1});
   row.version++;row.status='confirmed';edits++;
   return worker;
  }
  throw Error('Access denied');
 }};
 const deps={origin,application,resolveStaffSession:async()=>({raw:staff,csrf}),resolveGuestSession:async()=>null};
 const url='http://'+host+'/team/'+p+'/reservations';
 const post=patch=>fetch(url,{method:'POST',redirect:'manual',headers:{Origin:origin},
  body:new URLSearchParams({csrf,bookingId:tid,decision:'confirm',version:'1',confirm:'yes',...patch})});
 handler=createUnity(deps);
 assert.equal((await fetch(url)).status,403);
 handler=createUnity({...deps,factoryPublishing:{reservationDesk:id=>id===p&&authorized}});
 assert.equal((await post()).status,403);
 authorized=true;
 assert.equal((await fetch(url)).status,403);
 assert.equal((await post()).status,409);
 scope='property';
 assert.match(await (await fetch(url)).text(),/GEL 140.00/);
 assert.equal((await fetch(url+'?page=2')).status,400);
 row.paid=100;
 assert.doesNotMatch(await (await fetch(url)).text(),/Apply decision/);
 assert.equal((await post()).status,409);
 row.paid=0;
 for(const change of [{version:'2'},{bookingId:p},{role:'owner'},{decision:'cancel'},{confirm:''}]){
  assert.equal((await post(change)).status,409);
 }
 assert.equal(edits,0);
 const result=await post();
 assert.equal(result.status,303);
 assert.equal(result.headers.get('location'),'/team/'+p+'/reservations?status=confirmed#request-'+tid);
 assert.equal((await post({version:'2',decision:'decline'})).status,409);
 assert.equal(edits,1);
});

test('PULSE shows only unread updates and binds acknowledgement to the visible version',()=>{
 const render=read=>renderStay({room:{label:'204',dnd:false,version:1},requests:[{id:tid,kind:'towels',status:'assigned',version:2,read}]},csrf);
 assert.match(render(false),/Inbox \(1\)/);
 assert.match(render(false),/Mark as read/);
 assert.doesNotMatch(render(true),/Mark as read/);
 assert.deepEqual(stayAction({action:'read',taskId:tid,version:'2'}),{action:'guest.read',input:{taskId:tid,version:2}});
 assert.throws(()=>stayAction({action:'read',taskId:tid,version:'-1'}));
});

test('follow-up needs guest confirmation, keeps ratings and respects DND and open requests',()=>{
 const completed={id:tid,version:6,kind:'cleaning',status:'completed',rating:4,followedUp:false};
 const render=(dnd,requests)=>renderStay({room:{label:'204',version:1,dnd},requests},csrf);
 assert.match(render(false,[completed]),/Request a follow-up/);
 assert.doesNotMatch(render(true,[completed]),/Request a follow-up/);
 assert.doesNotMatch(render(false,[completed,{...completed,status:'assigned'}]),/Request a follow-up/);
 const html=render(false,[{...completed,followedUp:true},{...completed,status:'requested',rating:null,recovery:true}]);
 assert.match(html,/Follow-up · Housekeeping/);
 assert.match(html,/Rating: 4/);
 assert.doesNotMatch(html,/Still need help/);
 const fields={action:'recover',version:'6',taskId:tid};
 assert.throws(()=>stayAction(fields));
 assert.deepEqual(stayAction({...fields,confirm:'yes'}),{action:'guest.recover',input:{taskId:tid,version:6}});
});

test('stay assets require UNITY and the worker is restricted to stay navigation',async t=>{
 for(const enabled of [false,true]){
  const server=createServer(enabled?{unity:async()=>{throw Error('private route')}}:{});
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  t.after(()=>new Promise(done=>server.close(done)));
  const get=path=>fetch('http://127.0.0.1:'+server.address().port+path);
  const workerResponse=await get('/stay-worker.js');
  assert.equal(workerResponse.status,enabled?200:404);
  assert.equal((await get('/stay-worker.js?token=invalid')).status,404);
  if(!enabled)continue;
  assert.equal(workerResponse.headers.get('service-worker-allowed'),'/stay');
  assert.equal(workerResponse.headers.get('cache-control'),'no-store');
  assert.doesNotMatch(await workerResponse.text(),/caches\.|localStorage|indexedDB|postMessage/);
  for(const n of [192,512]){
   const response=await get('/stay-'+n+'.png');
   assert.equal(response.headers.get('content-type'),'image/png');
   const data=Buffer.from(await response.arrayBuffer());
   assert.equal(data.readUInt32BE(16),n);
   assert.equal(data.readUInt32BE(20),n);
  }
 }
});
