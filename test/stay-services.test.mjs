import {createIdentityVault} from '../src/identity-vault.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guestServices,historySelection,serviceAction,serviceDesk,orderSelection,orderURL} from '../src/stay-services.mjs';
import {createUnity,renderStay} from '../src/unity-workspace.mjs';

const serviceId='30000000-0000-0000-0000-000000000001',requestKey='40000000-0000-0000-0000-000000000001';
const confirmed={csrf:'csrf',confirm:'yes'};
const order={...confirmed,action:'order',requestKey,serviceId,version:'1',quantity:'2'};

test('guest form keeps only a service version, quantity and idempotency key',()=>{
 assert.deepEqual(serviceAction(order,true),{action:'guest.order',input:{serviceId,quantity:2,requestKey,version:1}});
 for(const patch of [{price:'1'},{currency:'USD'},{stayId:serviceId},{quantity:'11'},{quantity:'1e0'},{confirm:''},{requestKey:'x'},{version:'0'}])
  assert.throws(()=>serviceAction({...order,...patch},true));
 assert.throws(()=>serviceAction(order,false));
});

test('catalogue accepts exact minor units with explicit confirmation and no client currency',()=>{
 const form={...confirmed,action:'create',category:'dining',name:' Brunch ',price:'10.09'};
 assert.deepEqual(serviceAction(form,false).input,{category:'dining',name:'Brunch',unitPrice:1009});
 assert.equal(serviceAction({...form,price:'1.2'},false).input.unitPrice,120);
 for(const patch of [{currency:'GEL'},{price:'1.009'},{price:'1000000.01'},{price:'-0'},{category:'constructor'},{name:' '},{confirm:'no'}])
  assert.throws(()=>serviceAction({...form,...patch},false));
 assert.throws(()=>serviceAction(form,true));
});

test('private receipts use the original total, never disclose stay IDs or room labels for a closed stay',()=>{
 const q={id:serviceId,service_name:'<Basket>',currency:'GEL',unit_price:1250,quantity:2,stay_id:'private-stay',status:'accepted',version:2};
 q.created_at=q.updated_at='2026-12-21T12:00Z';
 const html=guestServices([],{rows:[q],counts:{all:1,open:1,updates:0,resolved:0},timezone:'UTC'},'csrf',{bucket:'all',page:1});
 assert.match(html,/GEL 25.00/);
 assert.match(html,/&lt;Basket&gt;/);
 assert.doesNotMatch(html,/private-stay|<Basket>/);
 q.created_at='2026-12-21T12:00:00Z';
 const board={manage:false,orders:[q],catalog:[],timezone:'UTC',queue:'open',page:1,size:12,counts:{accepted:1,requested:0,resolved:0}};
 const show=()=>serviceDesk(serviceId,board,'csrf');
 assert.match(show(),/Cancel order/);
 assert.match(show(),/Record prior fulfillment/);
 assert.match(show(),/already provided/);
 assert.doesNotMatch(show(),/Mark fulfilled|Room 204|Add service|private-stay/);
 q.room='204';
 assert.match(show(),/Room 204/);
 assert.match(show(),/Mark fulfilled/);
});

test('private service routes require an allowed pilot property from the stay session',async()=>{
 const session=async()=>({raw:'a'.repeat(43),csrf:'b'.repeat(43)});
 const calls=[];
 const application={mode:'persistent_candidate',accessEnabled:false,resolveGuest:async()=>({propertyId:serviceId}),
  execute:async(raw,{action})=>{calls.push(action);return action==='guest.service_menu'?{catalog:[],repeatable:{},history:{rows:[],counts:{all:0,open:0,resolved:0,updates:0},timezone:'UTC'}}:null}};
 const unity=createUnity({application,resolveGuestSession:session,resolveStaffSession:session,
  origin:'https://example.org',factoryPublishing:{reservationDesk:p=>p===serviceId}});
 async function get(url){
  let status;
  await unity({method:'GET',url,headers:{host:'example.org'}},{setHeader(){},writeHead(code){status=code},end(){}});
  return status;
 }
 const menu='/stay?view=services';
 assert.equal(await get(menu),403);
 assert.equal(await get('/team/'+serviceId+'/services'),403);
 application.accessEnabled=true;
 assert.equal(await get(menu+'&stayId='+requestKey),400);
 assert.equal(await get(menu+'&view=services'),400);
 assert.equal(await get('/team/'+requestKey+'/services'),403);
 assert.deepEqual(calls,[]);
 assert.equal(await get(menu),200);
 assert.deepEqual(calls,['guest.service_menu']);
 application.resolveGuest=async()=>({propertyId:requestKey});
 assert.equal(await get(menu),403);
});


test('PULSE joins task and order counts while keeping private order details off the guest card',()=>{
 const updates={total:1,rows:[{id:requestKey,version:2,status:'accepted',name:'<Tea>',request_key:'secret-key',stay_id:'private-id'}]};
 const view={room:{label:'204',version:1},requests:[{id:serviceId,kind:'towels',status:'assigned',version:2,read:false}]};
 const html=renderStay(view,'csrf',null,null,{services:true,updates});
 assert.match(html,/Inbox \(2\)/);
 assert.match(html,/&lt;Tea&gt;/);
 assert.match(html,/Mark order as read/);
 assert.doesNotMatch(html,/secret-key|private-id|<Tea>/);
 const limited=renderStay(view,'csrf',null,null,{services:false,updates});
 assert.match(limited,/Inbox \(1\)/);
 assert.doesNotMatch(limited,/Tea|readOrder|view=services/);
 const failed=renderStay({...view,requests:[]},'csrf',null,null,{services:true,updates:null});
 assert.match(failed,/Order updates unavailable/);
 assert.doesNotMatch(failed,/No unread updates/);
});

test('order receipt enforces an existing decision and a strict guest payload',()=>{
 const vault=createIdentityVault({connect(){throw Error('unexpected connection')}});
 const raw='a'.repeat(43);
 const input={orderId:serviceId,version:2};
 for(const patch of [{version:1},{version:2147483648},{orderId:'not an id'},{stayId:serviceId},{status:'accepted'}]){
  assert.throws(()=>vault.guestCommerce(raw,'order_read',{...input,...patch}),/Access denied/);
 }
 assert.throws(()=>vault.guestCommerce(raw,'order_inbox',{propertyId:serviceId}),/Access denied/);
});

test('only explicit staff price corrections accept exact decimal amounts and a reviewed version',()=>{
 const f={...confirmed,action:'price',serviceId,version:'3',price:'62.09'};
 assert.deepEqual(serviceAction(f,false),{action:'commerce.price',input:{serviceId,version:3,unitPrice:6209,confirm:true}});
 assert.equal(serviceAction({...f,price:'0'},false).input.unitPrice,0);
 assert.throws(()=>serviceAction(f,true));
 for(const patch of [{version:'0'},{version:'1e2'},{price:'1.000'},{price:'-2'},{price:'2e5'},{currency:'USD'},{confirm:''},{price:'1000000.01'}])
  assert.throws(()=>serviceAction({...f,...patch},false));
});

test('order queue filters reject injected authority, duplicates, unsafe offsets and unsupported transitions',()=>{
 const read=q=>orderSelection(new URLSearchParams(q));
 assert.deepEqual(read(''),{queue:'open',page:1});
 assert.deepEqual(read('queue=accepted&page=12'),{queue:'accepted',page:12});
 assert.equal(orderURL('/orders','requested',2),'/orders?queue=requested&page=2');
 for(const q of ['queue=constructor','queue=unknown','queue=open&queue=requested','page=3&page=3','page=-1','page=1e4','page=100000000','role=owner','propertyId=x'])
  assert.equal(read(q),null);
});

test('resolved service history is read-only, oldest open work and empty stale pages stay navigable',()=>{
 const q={id:serviceId,status:'fulfilled',version:3,service_name:'Tea',quantity:1,currency:'GEL',unit_price:100,created_at:'2026-12-21T08:10:00Z'};
 const model={queue:'resolved',counts:{requested:1,accepted:2,resolved:13},page:1,size:12,orders:[q],catalog:[],timezone:'Asia/Tbilisi',name:'House'};
 const html=serviceDesk(serviceId,model,'csrf');
 assert.match(html,/Open · 3/);
 assert.match(html,/12:10/);
 assert.match(html,/queue=resolved&amp;page=2/);
 assert.doesNotMatch(html,/name="status"|name="confirm"/);
 const empty=serviceDesk(serviceId,{...model,page:4,orders:[]},'csrf');
 assert.match(empty,/page is no longer available/);
 assert.match(empty,/Previous/);
});

test('hotel-local order dates stay pinned across queues, pages and confirmed decisions',()=>{
 const read=q=>orderSelection(new URLSearchParams(q));
 assert.deepEqual(read('day=today'),{queue:'open',page:1,day:'today'});
 const day='2024-02-29';
 assert.deepEqual(read('day='+day+'&queue=accepted&page=2'),{queue:'accepted',page:2,day});
 for(const key of ['','2025-02-29','2024-02-30','0000-01-01','yesterday','2024-02-02T00:00Z','today&day=today'])
  assert.equal(read('day='+key),null);
 const order={id:serviceId,status:'accepted',service_name:'Cake',room:'204',unit_price:100,currency:'EUR',quantity:2,created_at:'2024-02-29T12:00Z',version:2};
 const model={day,manage:true,orders:[order],catalog:[],name:'House',timezone:'Asia/Tbilisi',counts:{requested:0,accepted:13,resolved:2},
  page:1,size:12,queue:'accepted',summary:[{currency:'EUR',status:'accepted',orders:13,units:26,amount:'2600'},
   {currency:'USD',status:'declined',orders:2,units:2,amount:'650'}]};
 const html=serviceDesk(serviceId,model,'csrf');
 assert.match(html,/EUR 26.00/);
 assert.match(html,/USD 6.50/);
 assert.match(html,/day=2024-02-29&amp;queue=accepted&amp;page=2/);
 assert.match(html,/action="[^"]+day=2024-02-29&amp;queue=accepted"/);
 assert.match(html,/day=2024-02-29&amp;queue=resolved/);
 assert.doesNotMatch(serviceDesk(serviceId,{...model,manage:false},'csrf'),/EUR 26.00|USD 6.50|Review date/);
});

test('daily management snapshots reject role and timezone overrides before connecting',async()=>{
 const {createPostgresAdapter}=await import('../src/postgres-adapter.mjs');
 const adapter=createPostgresAdapter({connect(){assert.fail('unexpected query')}});
 for(const patch of [{day:'2024-04-31'},{day:null},{queue:['open']},{timezone:'UTC'},{role:'owner'},{day:'today',page:0}]){
  await assert.rejects(adapter.serviceDesk({userId:serviceId},requestKey,{queue:'open',page:1,...patch}),/Invalid/);
 }
});

test('guest history filters are independent of the staff queue and cannot supply identity or sorting',()=>{
 const read=extra=>historySelection(new URLSearchParams('view=services'+extra));
 assert.deepEqual(read(''),{bucket:'all',page:1});
 assert.deepEqual(read('&orders=updates&page=2'),{bucket:'updates',page:2});
 for(const extra of ['&page=01','&page=100000000','&orders=__proto__','&orders=open&orders=open','&queue=requested','&sort=old','&stayId=x'])
  assert.equal(read(extra),null);
 const vault=createIdentityVault({connect(){assert.fail('unexpected query')}});
 for(const input of [{bucket:'open'},{bucket:'open',page:0},{bucket:'open',page:1,stayId:serviceId},{bucket:'closed',page:1}]){
  assert.throws(()=>vault.guestCommerce('x'.repeat(43),'order_history',input),/Access denied/);
 }
 assert.throws(()=>vault.guestCommerce('x'.repeat(43),'order_summary',{limit:5}),/Access denied/);
});

test('unread receipts keep the latest decision, local time and paging without personal identifiers',()=>{
 const q={id:requestKey,status:'accepted',version:2,service_name:'<Meal>',unit_price:175,quantity:2,currency:'USD',
  unread:true,created_at:'2026-12-21T12:00Z',updated_at:'2026-12-21T12:15Z',request_key:'secret-key',stay_id:'private-id'};
 const data={counts:{all:31,updates:25,open:25,resolved:6},rows:[q],timezone:'Asia/Tbilisi'};
 const render=()=>guestServices([],data,'csrf',{bucket:'updates',page:2});
 const html=render();
 assert.match(html,/Updated .*16:15/);
 assert.match(html,/orders=updates&amp;page=3#orders/);
 assert.match(html,/Mark order as read/);
 assert.match(html,/USD 3.50/);
 assert.doesNotMatch(html,/secret-key|private-id|<Meal>/);
 q.unread=false;
 assert.doesNotMatch(render(),/Mark order as read/);
 const updates={total:25,rows:[{id:q.id,status:q.status,name:q.service_name,version:2}]};
 const card=renderStay({room:{label:'204',version:1},requests:[]},'csrf',null,null,{services:true,updates});
 assert.match(card,/Inbox \(25\)/);
 assert.match(card,/All unread orders · 25/);
});

test('reading a decision returns to the selected guest list and forwards only the receipt to the vault',async()=>{
 const csrf='z'.repeat(43),origin='https://example.org';
 const session=async()=>({raw:'a'.repeat(43),csrf});
 const calls=[];
 const application={mode:'persistent_candidate',accessEnabled:true,resolveGuest:async()=>({propertyId:serviceId}),
  execute:async(raw,args)=>{calls.push(args);return {read:true}}};
 const unity=createUnity({application,resolveGuestSession:session,resolveStaffSession:session,origin,
  factoryPublishing:{reservationDesk:p=>p===serviceId}});
 async function submit(patch){
  const data=new URLSearchParams({action:'readOrder',csrf,orderId:requestKey,version:'2',...patch});
  let result;
  const request={method:'POST',url:'/stay',headers:{host:'example.org',origin,'content-type':'application/x-www-form-urlencoded'},
   async *[Symbol.asyncIterator](){yield Buffer.from(data.toString())}};
  await unity(request,{setHeader(){},writeHead(code,headers){result=[code,headers?.Location]},end(){}});
  return result;
 }
 assert.deepEqual(await submit({}),[303,'/stay#inbox']);
 assert.deepEqual(await submit({orders:'updates',page:'2'}),[303,'/stay?view=services&orders=updates&page=2#orders']);
 assert.deepEqual(await submit({orders:'open',page:'1'}),[303,'/stay?view=services&orders=open#orders']);
 assert.deepEqual(await submit({orders:'all',page:'3'}),[303,'/stay?view=services&page=3#orders']);
 for(const [orders,page] of [['updates','0'],['resolved','-1'],['updates','01'],['all','1&stayId=x'],['//example.org','1']])
  assert.equal((await submit({orders,page}))[0],400);
 for(const patch of [{orders:'open'},{page:1},{returnTo:'https://example.org'},{orders:'updates',page:'2',stayId:requestKey}])
  assert.equal((await submit(patch))[0],400);
 assert.equal((await submit({csrf:'wrong'}))[0],403);
 assert.equal(calls.length,4);
 for(const args of calls)assert.deepEqual(args,{action:'guest.order_read',propertyId:null,input:{orderId:requestKey,version:2}});
});

test('only the final unread row steps back one page and the empty inbox offers full history',()=>{
 const row={id:requestKey,version:2,unread:true,status:'fulfilled',service_name:'Tea',created_at:0,updated_at:1000,
  quantity:1,currency:'USD',unit_price:500};
 const show=(bucket,rows)=>guestServices([],{rows,timezone:'UTC',counts:{all:25,open:0,updates:rows.length?24+rows.length:0,resolved:25}},
  'csrf',{bucket,page:3});
 assert.match(show('updates',[row]),/name="page" value="2"/);
 assert.match(show('updates',[row,row]),/name="page" value="3"/);
 assert.match(show('resolved',[row]),/name="page" value="3"/);
 assert.match(show('updates',[]),/Review all orders/);
});

test('repeat a fulfilled item only through the active menu, at the current total and with separate confirmation',()=>{
 const q={id:requestKey,status:'fulfilled',version:3,service_name:'<Breakfast>',unit_price:1250,quantity:2,currency:'GEL',
  created_at:'2026-12-21T12:00Z',updated_at:'2026-12-21T12:15Z',request_key:'old-secret',stay_id:'private-stay'};
 const history={counts:{all:1,updates:0,open:0,resolved:1},rows:[q],timezone:'Asia/Tbilisi'};
 const current={id:serviceId,version:4,name:'<Breakfast>',category:'dining',unitPrice:1375,currency:'GEL'};
 const display=(catalog=[current],repeatable={[q.id]:serviceId})=>guestServices(catalog,history,'csrf',{bucket:'resolved',page:1},repeatable);
 const page=display();
 const block=page.split('<details class="repeat-service">')[1].split('</details>')[0];
 assert.match(page,/GEL 25.00/);
 assert.match(block,/Price changed.*GEL 13.75/);
 assert.match(block,/value="2" selected>2 · GEL 27.50/);
 assert.match(block,/name="version" value="4"/);
 assert.match(block,/type="checkbox" required name="confirm"/);
 assert.doesNotMatch(block,/old-secret|private-stay|<Breakfast>|name="(?:price|currency|orderId)"/);
 const keys=[...page.matchAll(/name="requestKey" value="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(keys).size,2);
 assert.doesNotMatch(display([],{}),/Request again/);
 assert.doesNotMatch(display([current],{}),/Request again/);
 assert.doesNotMatch(display([{...current,id:requestKey}]),/Request again/);
 assert.doesNotMatch(display([{...current,category:'late_checkout'}]),/Request again/);
 for(q.status of ['requested','accepted','cancelled','declined'])assert.doesNotMatch(display(),/Request again/);
});

test('menu projection uses only the guest session and bounded receipt selection',async()=>{
 const calls=[],raw='x'.repeat(43);
 const vault=createIdentityVault({connect:async()=>({release(){},query:async(sql,args)=>{
  if(sql.includes('order_pulse'))calls.push([sql,args]);
  return {rows:[]};
 }})});
 const selection={page:1,bucket:'resolved'};
 for(const patch of [{stayId:serviceId},{propertyId:serviceId},{orderId:requestKey},{page:0},{bucket:'requested'},{page:1.5}])
  assert.throws(()=>vault.guestCommerce(raw,'service_menu',{...selection,...patch}),/Access denied/);
 await vault.guestCommerce(raw,'service_menu',selection);
 assert.equal(calls.length,1);
 assert.match(calls[0][0],/aurora_guest/);
 assert.match(calls[0][1][0],/^[0-9a-f]{64}$/);
 assert.deepEqual(JSON.parse(calls[0][1][1]),selection);
});

test('withdrawal requires the guest, an explicit choice and an exact order version',()=>{
 const f={...confirmed,action:'withdrawOrder',orderId:requestKey,version:'1'};
 const command=serviceAction(f,true);
 assert.deepEqual(command,{action:'guest.withdraw_order',input:{orderId:requestKey,version:1,confirm:true}});
 for(const patch of [{stayId:serviceId},{status:'fulfilled'},{version:'01'},{confirm:'no'},{orderId:'x'}])
  assert.throws(()=>serviceAction({...f,...patch},true));
 assert.throws(()=>serviceAction(f,false));
 const vault=createIdentityVault({connect(){assert.fail('Unexpected DB access')}});
 for(const patch of [{stayId:requestKey},{propertyId:serviceId},{version:0},{confirm:'yes'},{orderId:'invalid'}])
  assert.throws(()=>vault.guestCommerce('x'.repeat(43),'withdraw_order',{...command.input,...patch}),/Access denied/);
});

test('only pending receipts offer withdrawal and the cancelled receipt preserves the quoted price',()=>{
 const q={id:requestKey,service_name:'<Late lunch>',quantity:2,unit_price:1250,currency:'GEL',version:1,
  status:'requested',created_at:'2026-12-21T12:00:00Z',updated_at:'2026-12-21T12:00:00Z'};
 const render=(withdrawn=[])=>guestServices([],{rows:[q],timezone:'UTC',counts:{all:1,updates:0,resolved:0,open:1}},
  'csrf',{bucket:'all',page:1},{},withdrawn);
 assert.match(render(),/Confirm withdrawal/);
 assert.match(render(),/Withdraw 2 × &lt;Late lunch&gt;/);
 for(q.status of ['accepted','fulfilled','declined','cancelled'])assert.doesNotMatch(render(),/Confirm withdrawal|You withdrew/);
 assert.match(render([q.id]),/You withdrew this request/);
 assert.match(render([q.id]),/GEL 25.00/);
 const desk=serviceDesk(serviceId,{catalog:[],orders:[{...q,guest_cancelled:true,room:'10'}],counts:{requested:0,accepted:0,resolved:1},
  queue:'resolved',size:12,page:1,timezone:'UTC'},'csrf');
 assert.match(desk,/Withdrawn by guest/);
 assert.doesNotMatch(desk,/Accept order|Mark fulfilled/);
});

test('reservation review is a staff-only filter independent of the daily ledger',async()=>{
 const read=q=>orderSelection(new URLSearchParams(q));
 const scope='reservation='+serviceId;
 assert.deepEqual(read(scope+'&queue=accepted&page=2'),{reservation:serviceId,queue:'accepted',page:2});
 for(const query of ['reservation=x','reservation=',scope+'&'+scope,scope+'&day=today',scope+'&stayId='+requestKey])
  assert.equal(read(query),null);
 assert.equal(historySelection(new URLSearchParams('view=services&'+scope)),null);
 const {createPostgresAdapter}=await import('../src/postgres-adapter.mjs');
 const ops=createPostgresAdapter({connect(){assert.fail('unexpected connection')}});
 for(const patch of [{reservation:'x'},{reservation:null},{day:'today'},{stayId:requestKey}])
  await assert.rejects(ops.serviceDesk({userId:requestKey},serviceId,{queue:'open',page:1,reservation:serviceId,...patch}),/Invalid/);
 assert.throws(()=>ops.orderTransition({userId:requestKey},serviceId,{orderId:requestKey,status:'declined',version:1,reservation:null}),/Invalid UUID/);
});

test('checked-out reservation keeps page and action links scoped without catalogue changes or new dispatch',()=>{
 const accepted={id:requestKey,status:'accepted',version:2,quantity:2,unit_price:1250,currency:'GEL',service_name:'Tea',created_at:0};
 const html=serviceDesk(serviceId,{manage:true,name:'House',timezone:'UTC',queue:'open',reservation:serviceId,closed:true,
  page:1,size:12,counts:{requested:1,accepted:12,resolved:500},orders:[accepted,{...accepted,status:'requested'}],catalog:[]},'csrf');
 assert.match(html,/Record prior fulfillment/);
 assert.match(html,/Checked out/);
 assert.match(html,/Decline order/);
 assert.ok(html.includes('reservation='+serviceId+'&amp;page=2'));
 assert.ok(html.includes('reservation='+serviceId+'&amp;queue=resolved'));
 assert.ok(html.includes('action="/team/'+serviceId+'/services?reservation='+serviceId+'"'));
 assert.doesNotMatch(html,/Catalogue|Accept order|New service|Review date/);
});
