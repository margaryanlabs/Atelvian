import assert from 'node:assert/strict';
import test from 'node:test';
import {randomUUID} from 'node:crypto';
import {roomView,roomAction} from '../src/reception.mjs';
import {qrSvg} from '../src/qr.mjs';
import {createIdentityVault} from '../src/identity-vault.mjs';
import {createPostgresAdapter} from '../src/postgres-adapter.mjs';

const p=randomUUID(),path='/team/'+p+'/rooms',origin='https://hotel.example';
const typeId=randomUUID(),roomId=randomUUID(),bookingId=randomUUID(),stayId=randomUUID();
const room={id:roomId,version:2,label:'204 <east>',typeId,status:'ready',arrival:{id:bookingId,version:3,departure:'2027-01-09',guests:2}};
const board={propertyId:p,name:'Court',currency:'GEL',timezone:'UTC',today:'2027-01-08',limit:20,
 manage:false,types:[{id:typeId,name:'Suite & terrace',capacity:2,rate:10300}],rooms:[room]};
const view=(value,query='')=>roomView(path,p,value,new URLSearchParams(query),'csrf');
const fields={confirm:'yes',csrf:'csrf',action:'checkin',roomId,bookingId,version:'2',bookingVersion:'3',time:'11:30'};
test('room navigation filters, bounds pages and escapes hotel labels',()=>{
 const many={...board,rooms:Array.from({length:13},(_,i)=>({...room,id:randomUUID(),label:String(i)}))};
 assert.match(view(many,'page=2'),/Room 12</);
 for(const query of ['view=all&view=ready','page=0','page=3','view=constructor','role=owner'])assert.equal(view(many,query),null);
 assert.match(view(board,'view=arrivals'),/204 &lt;east&gt;/);
 assert.doesNotMatch(view(board),/Register room|Save category/);
 assert.match(view({...board,manage:true}),/Register room/);
 assert.doesNotMatch(view({...board,rooms:[{...room,busy:true}]}),/value="checkin"/);
 assert.throws(()=>view({...board,propertyId:randomUUID()}));
});
test('reception cannot change inventory, substitute allocation, bypass inspection or acknowledge for another form',async()=>{
 const onlyBoard=async action=>{assert.equal(action,'room.board');return board};
 for(const patch of [{role:'manager'},{bookingId:randomUUID()},{version:'1'},{bookingVersion:'4'},{confirm:'no'},{endsAt:'123'}])
  await assert.rejects(roomAction(path,p,onlyBoard,{...fields,...patch},origin),/Review the room/);
 await assert.rejects(roomAction(path,p,onlyBoard,{action:'register',typeId,label:'A',confirm:'yes',csrf:'csrf'},origin),/Review the room/);
 const busy=async()=>({...board,rooms:[{...room,busy:true}]});
 await assert.rejects(roomAction(path,p,busy,fields,origin),/Review the room/);
});
test('approved amount preserves exact minor units and rejects exponent or excess precision',async()=>{
 const call=async (action,input)=>{
  if(action==='room.board')return {...board,manage:true};
  assert.equal(action,'booking.type');
  assert.equal(input.baseRate,1001);
  return {id:typeId};
 };
 const f={action:'category',name:'Suite',capacity:'2',rate:'10,01',confirm:'yes',csrf:'csrf'};
 assert.equal((await roomAction(path,p,call,f,origin)).location,path+'#inventory');
 for(const rate of ['-1','1e3','10.001'])await assert.rejects(roomAction(path,p,call,{...f,rate},origin));
});
test('phone and walk-in intake restrict source and capacity before the reservation adapter',async()=>{
 const f={action:'estimate',typeId,guests:'2',channel:'direct_phone',requestKey:randomUUID(),arrival:board.today,departure:'2027-01-09',confirm:'yes',csrf:'csrf'};
 const call=async(action,input)=>{
  if(action==='room.board')return board;
  if(action==='booking.list')return [{id:bookingId,status:'requested'}];
  if(action==='booking.estimate')return {review:'a'.repeat(64),nightly:[{date:f.arrival,amount:12345}],currency:'GEL',total:12345,available:0};
  assert.equal(action,'booking.reviewed_request');
  assert.equal(input.review,'a'.repeat(64));
  assert.equal(input.requestKey,'desk:'+f.requestKey);
  return {id:bookingId};
 };
 const {html}=await roomAction(path,p,call,f,origin);
 assert.match(html,/No room available for the entire stay/);
 assert.match(html,/GEL 123.45/);
 assert.match(html,/Suite &amp; terrace/);
 assert.match(html,/value="direct_phone" selected/);
 const reviewed={...f,action:'request',review:'a'.repeat(64)};
 assert.ok((await roomAction(path,p,call,reviewed,origin)).location.endsWith('#request-'+bookingId));
 for(const patch of [{review:''},{review:'0'},{total:'12345'},{confirm:'no'}])
  await assert.rejects(roomAction(path,p,call,{...reviewed,...patch},origin));
 for(const patch of [{channel:'ota'},{guests:'3'},{departure:board.today},{requestKey:'bad'}])
  await assert.rejects(roomAction(path,p,call,{...f,...patch},origin));
});
test('review key binds each night, property and intake, and stale inserts roll back even for equal totals',async()=>{
 const actor={userId:randomUUID()},input={arrival:board.today,departure:'2027-01-10',typeId,guests:1,requestKey:'desk:'+randomUUID(),channel:'walk_in'};
 const quote={currency:'GEL',total:31000,nightly:[{date:input.arrival,amount:16000},{date:'2027-01-09',amount:15000}]};
 const calls=[];
 let stored=quote;
 const db=createPostgresAdapter({connect:async()=>({release(){},async query(sql,params){
  calls.push(sql);
  if(sql.includes('meridian_require'))return {rows:[{result:true}]};
  if(sql.includes('generate_series')){
   assert.match(sql,/has_role/);
   assert.deepEqual(params,[p,typeId,input.arrival,input.departure,1]);
   return {rows:[{result:{...quote,available:1}}]};
  }
  if(sql.includes('continuum_request'))return {rows:[{result:{id:bookingId,quote:stored}}]};
  return {rows:[]};
 }})},{commercialMode:true});
 const {review}=await db.estimate(actor,p,input);
 assert.ok(calls.some(sql=>sql.includes('meridian_require')));
 assert.ok(!calls.some(sql=>sql.includes('continuum_request')));
 const valid={...input,review};
 assert.equal((await db.reviewedRequest(actor,p,valid)).id,bookingId);
 assert.equal(calls.at(-1),'COMMIT');
 for(const [scope,patch] of [[randomUUID(),{}],[p,{guests:2}],[p,{channel:'direct_phone'}],[p,{requestKey:'other'}]]){
  await assert.rejects(db.reviewedRequest(actor,scope,{...valid,...patch}),{code:'STALE_QUOTE'});
  assert.equal(calls.at(-1),'ROLLBACK');
 }
 stored={...quote,nightly:quote.nightly.map(l=>({...l,amount:15500}))};
 await assert.rejects(db.reviewedRequest(actor,p,valid),{code:'STALE_QUOTE'});
 assert.equal(calls.at(-1),'ROLLBACK');
 assert.throws(()=>db.request(actor,p,valid));
 assert.throws(()=>db.reviewedRequest(actor,p,{...valid,price:1}));
 await assert.rejects(db.estimate(actor,p,{...input,departure:'2028-01-10'}));
});
test('guest code appears once outside QR and never carries capability, room or stay in entry URL',async()=>{
 const stay={id:stayId,bookingId,valid:true,access:{previous:null},departure:'2027-01-09'};
 const occupied={...board,rooms:[{...room,status:'occupied',stay,arrival:null}]};
 const code='c'.repeat(22),f={roomId,version:'2',stayId,previous:'',confirm:'yes',csrf:'csrf',action:'pair'};
 const call=async action=>action==='room.board'?occupied:{code,expiresAt:Date.now()+300000};
 const {html}=await roomAction(path,p,call,f,origin);
 assert.equal(html.split(code).length,2);
 assert.ok(html.includes(qrSvg(origin+'/account/guest')));
 assert.ok(html.includes(path+'?view=occupied'));
 assert.equal(html.split(p).length,2);
 for(const id of [stayId,bookingId,roomId])assert.ok(!html.includes(id));
 assert.ok(!(await roomAction(path,p,call,f,'https://'+'x'.repeat(40)+'.example')).html.includes('<svg'));
 assert.doesNotMatch(view(occupied),/value="checkout"/);
 assert.match(view({...occupied,today:stay.departure}),/value="checkout"/);
 await assert.rejects(roomAction(path,p,call,{...f,previous:randomUUID()},origin));
});
test('pairing SQL receives only digests and refuses exchange outside the approved property scope',async()=>{
 const queries=[];
 const vault=createIdentityVault({connect:async()=>({query:async(sql,args)=>{
  queries.push({sql,args});
  return {rows:[{result:sql.includes('property_id AS result')?p:new Date(Date.now()+60000)}]};
 },release(){}})});
 const {code}=await vault.pairingIssue({userId:randomUUID()},p,{stayId,previous:null});
 await assert.rejects(vault.redeemPairing(code,()=>false));
 assert.ok(!queries.some(x=>x.sql.includes('vault_pairing_redeem')));
 const {token}=await vault.redeemPairing(code,id=>id===p);
 assert.equal(token.length,43);
 for(const secret of [code,token])assert.ok(!JSON.stringify(queries).includes(secret));
});
test('invalid departure wall times never reach PostgreSQL',()=>{
 const adapter=createPostgresAdapter({connect(){throw Error('Unexpected connection')}});
 for(const time of ['24:00','00:60','9:00','11:30Z','',null])assert.throws(()=>adapter.arrive({},p,{time}),/Invalid departure time/);
});

test('nightly editing requires management, a valid hotel window and explicit review',async()=>{
 const manager={...board,manage:true};
 const f={action:'rates',typeId,arrival:board.today,departure:'2027-01-09',rate:'101,10',confirm:'yes',csrf:'csrf'};
 const current={currency:'GEL',total:10300,nightly:[{date:board.today,amount:10300}],review:'d'.repeat(64)};
 const call=async(action,input)=>{
  if(action==='room.board')return manager;
  assert.equal(input.amount,10110);
  if(action==='booking.rate_preview')return current;
  assert.equal(action,'booking.rate_apply');
  return {changed:false,current};
 };
 assert.match(view(manager),/Nightly rates/);
 assert.doesNotMatch(view(board),/Nightly rates/);
 await assert.rejects(roomAction(path,p,async()=>board,f,origin));
 const html=(await roomAction(path,p,call,f,origin)).html;
 assert.match(html,/GEL 103.00 → GEL 101.10/);
 assert.match(html,/Save nightly rates/);
 const save={...f,action:'apply_rates',review:current.review};
 assert.match((await roomAction(path,p,call,save,origin)).html,/No update was made/);
 for(const patch of [{confirm:'no'},{review:'x'},{rate:'1e3'},{rate:'1000000.01'},{typeId:randomUUID()},{arrival:'2027-01-07'},{departure:'2027-07-08'},{currency:'EUR'}])
  await assert.rejects(roomAction(path,p,call,{...save,...patch},origin));
});

test('rate preview binds the proposed amount and checks new rates again if the locked comparison fails',async()=>{
 const actor={userId:randomUUID()},input={typeId,arrival:board.today,departure:'2027-01-09',amount:0};
 let writes=0,reads=0;
 const ops=createPostgresAdapter({connect:async()=>({release(){},async query(sql,params){
  if(sql.includes('generate_series')){
   reads++;
   assert.match(sql,/array\['owner','manager'\]/);
   const amount=writes?22200:15200;
   return {rows:[{result:{nightly:[{date:input.arrival,amount}],currency:'GEL',total:amount}}]};
  }
  if(sql.includes('continuum_rate_window')){
   writes++;
   assert.deepEqual(params,[p,typeId,input.arrival,input.departure,'GEL',[15200],0]);
   return {rows:[{result:false}]};
  }
  return {rows:[]};
 }})});
 const {review}=await ops.rateWindow(actor,p,input);
 assert.equal((await ops.rateWindow(actor,p,{...input,amount:1,review},true)).changed,false);
 assert.equal(writes,0);
 const result=await ops.rateWindow(actor,p,{...input,review},true);
 assert.equal(result.changed,false);
 assert.equal(result.current.total,22200);
 assert.equal(reads,4);
 assert.equal(writes,1);
});

test('departure keeps the checkout action and follows the reviewed booking when work is open',async()=>{
 const stay={id:stayId,bookingId,valid:false,departure:board.today,orders:{requested:1,accepted:2,resolved:532}};
 const occupied={...board,rooms:[{...room,status:'occupied',stay,arrival:null}]};
 const html=view(occupied);
 assert.match(html,/Accepted · 2/);
 assert.match(html,/Resolved · 532/);
 assert.match(html,/checkout"/);
 assert.ok(html.includes('/services?reservation='+bookingId));
 assert.ok(!html.includes(stayId));
 const fields={action:'checkout',roomId,bookingId,version:'2',confirm:'yes',csrf:'csrf'};
 const result=await roomAction(path,p,async(action,input)=>{
  if(action==='room.board')return occupied;
  if(action==='commerce.desk'){
   assert.deepEqual(input,{reservation:bookingId,queue:'open',page:1});
   return {closed:true,counts:stay.orders};
  }
  assert.equal(action,'stay.checkout');
  assert.deepEqual(input,{version:2,bookingId});
  return {stayId};
 },fields,origin);
 assert.equal(result.location,'/team/'+p+'/services?reservation='+bookingId);
 stay.orders={requested:0,accepted:0,resolved:534};
 assert.ok(view(occupied).includes('reservation='+bookingId+'&amp;queue=resolved'));
 stay.orders=null;
 assert.doesNotMatch(view(occupied),/Review orders for this stay/);
});

test('a final order between room review and checkout is found after commit without retrying checkout',async()=>{
 const stay={id:stayId,bookingId,valid:false,departure:board.today,orders:{requested:0,accepted:0,resolved:0}};
 const occupied={...board,rooms:[{...room,status:'occupied',stay,arrival:null}]};
 for(const outcome of ['late','unavailable','empty']){
  const calls=[];
  const call=async action=>{
   calls.push(action);
   if(action==='room.board')return occupied;
   if(action==='stay.checkout')return {stayId};
   if(outcome==='unavailable')throw Error('offline');
   return {closed:true,counts:{requested:outcome==='late'?1:0,accepted:0}};
  };
  const result=await roomAction(path,p,call,{action:'checkout',roomId,bookingId,version:'2',confirm:'yes',csrf:'csrf'},origin);
  assert.deepEqual(calls.slice(0,3),['room.board','stay.checkout','commerce.desk']);
  assert.equal(calls.filter(x=>x==='stay.checkout').length,1);
  assert.equal(result.location,outcome==='empty'?path+'?view=all#room-'+roomId:'/team/'+p+'/services?reservation='+bookingId);
 }
});
