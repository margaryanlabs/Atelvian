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
 const f={action:'request',typeId,guests:'2',channel:'direct_phone',requestKey:randomUUID(),arrival:board.today,departure:'2027-01-09',confirm:'yes',csrf:'csrf'};
 const call=async(action,input)=>{
  if(action==='room.board')return board;
  if(action==='booking.list')return [{id:bookingId,status:'requested'}];
  assert.equal(action,'booking.request');
  assert.equal(input.requestKey,'desk:'+f.requestKey);
  return {id:bookingId};
 };
 assert.ok((await roomAction(path,p,call,f,origin)).location.endsWith('#request-'+bookingId));
 for(const patch of [{channel:'ota'},{guests:'3'},{departure:board.today},{requestKey:'bad'}])
  await assert.rejects(roomAction(path,p,call,{...f,...patch},origin));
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
