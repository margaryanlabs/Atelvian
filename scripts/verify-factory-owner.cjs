// Only called in the isolated PostgreSQL verifier. All records are fictional.
const assert=require('node:assert/strict');
module.exports=async function verifyOwner({application,session,manager,other,propertyId}){
 const call=(token,action,input={})=>application.execute(token,{propertyId,action,input});
 const read=(action,input)=>call(session.token,action,input);
 assert.equal(await read('owner.access'),true);
 for(const actor of [manager,other]){
  assert.equal(await call(actor.session.token,'owner.access'),false);
  await assert.rejects(call(actor.session.token,'owner.snapshot',{role:'owner'}),/Access denied/);
 }
 const empty=await read('owner.snapshot');
 assert.deepEqual(empty.reservations,[]);
 assert.equal(empty.rooms.total,0);
 const type=await read('booking.type',{name:'QA courtyard',capacity:2,baseRate:18500});
 const room=await read('room.register',{typeId:type.id,label:'QA room A'});
 await read('room.inspect',{roomId:room.id,version:room.version});
 await read('room.register',{typeId:type.id,label:'QA room B'});
 const date=n=>new Date(Date.now()+86400000*n).toISOString().slice(0,10);
 const reserve=(n,channel)=>read('booking.request',{typeId:type.id,arrival:date(n),departure:date(n+2),guests:2,requestKey:'qa-'+n,channel});
 const first=await reserve(21,'direct_website');
 await read('booking.confirm',{bookingId:first.id,version:first.version});
 const confirmed=(await read('booking.list')).find(x=>x.id===first.id);
 await read('booking.cash',{bookingId:first.id,version:confirmed.version,receiptId:'QA private receipt',amount:11000});
 await reserve(28,'ota');
 const snapshot=await read('owner.snapshot');
 assert.equal(snapshot.propertyId,propertyId);
 assert.deepEqual(snapshot.rooms,{total:2,ready:1,inspection:1,occupied:0,dirty:0});
 assert.equal(snapshot.pulse.scope,'property');
 assert.equal(snapshot.reservations.length,2);
 const booking=snapshot.reservations.find(r=>r.status==='confirmed');
 assert.equal(booking.total,37000);
 assert.equal(booking.paid,11000);
 assert.deepEqual(Object.keys(booking).sort(),['arrival','currency','departure','paid','status','total']);
 console.log('PASS · G14 · SQL owner gate, manager and unrelated identity denied, empty hotel, room inspection, request, confirmation and partial cash receipt');
};
