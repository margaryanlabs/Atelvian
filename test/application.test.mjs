import test from 'node:test';import assert from 'node:assert/strict';
import {createApplication} from '../src/application.mjs';import {createSessions} from '../src/sessions.mjs';import {createServer} from '../src/server.mjs';
const dna={name:'Test',city:'Tbilisi',country:'GE',currency:'GEL',timezone:'Asia/Tbilisi',locale:'en',roomCount:2};
const now=()=>Date.parse('2027-01-01T08:00:00Z');
async function setup(){
 const app=createApplication({now}),owner=app.issueVerifiedActor({userId:'owner'}).token,worker=app.issueVerifiedActor({userId:'worker'}).token,other=app.issueVerifiedActor({userId:'other'}).token;
 const call=(token,action,propertyId,input={})=>app.execute(token,{action,propertyId,input});
 const p=(await call(owner,'hotel.onboard',null,{dna,collection:'signature',confirmDraft:true})).property.id;
 await call(owner,'staff.grant',p,{userId:'worker',role:'housekeeping'});await call(owner,'booking.configure',p,{mode:'native'});
 const t=await call(owner,'booking.type',p,{name:'Double',capacity:2,inventory:1,baseRate:10000});
 const room=await call(owner,'room.register',p,{label:'204',typeId:t.id,date:'2027-01-01',nextDate:'2027-01-02'});
 await call(owner,'room.inspect',p,{roomId:room.id,version:1});
 const b=await call(owner,'booking.request',p,{typeId:t.id,arrival:'2027-01-01',departure:'2027-01-02',guests:2});
 await call(owner,'booking.confirm',p,{bookingId:b.id,version:1});
 return {app,owner,worker,other,call,p,room,b,t}
}
test('full reservation to service to checkout journey',async()=>{
 const {call,owner,worker,other,p,room,b}=await setup();
 const input={bookingId:b.id,roomId:room.id,version:2,endsAt:Date.parse('2027-01-02T08:00:00Z')};
 await assert.rejects(call(other,'stay.checkin',p,input));
 const s=await call(owner,'stay.checkin',p,input);
 await assert.rejects(call(owner,'stay.checkin',p,input));
 await assert.rejects(call(owner,'booking.cancel',p,{bookingId:b.id,version:2}));
 const guest=(await call(owner,'stay.access',p,{stayId:s.id})).token;
 const proposal=await call(guest,'guest.ask',null,{message:'cleaning'});
 const task=await call(guest,'guest.confirm',null,{proposalId:proposal.proposalId,approve:true});
 await call(owner,'task.assign',p,{taskId:task.requestId,workerId:'worker',version:1});
 await call(worker,'task.advance',p,{taskId:task.requestId,status:'accepted',version:2});
 await call(worker,'task.advance',p,{taskId:task.requestId,status:'in_progress',version:3});
 await call(worker,'task.advance',p,{taskId:task.requestId,status:'completed',version:4});
 assert.equal((await call(guest,'guest.view',null)).requests[0].status,'completed');
 await call(owner,'stay.checkout',p,{bookingId:b.id,version:3});
 await assert.rejects(call(guest,'guest.view',null));assert.equal((await call(owner,'task.list',p)).rooms[0].readiness,'dirty');
});
test('session expiry, revocation and forged actor denied',async()=>{let time=0;const s=createSessions({now:()=>time});const a=s.issueVerifiedActor({userId:'one'},100);assert.equal(s.resolve(a.token).userId,'one');time=100;assert.throws(()=>s.resolve(a.token));const b=s.issueVerifiedActor({userId:'two'});s.revoke(b.token);assert.throws(()=>s.resolve(b.token));const app=createApplication();await assert.rejects(app.execute('invalid',{action:'hotel.onboard',input:{actor:{userId:'owner'},dna,collection:'signature',confirmDraft:true}}))});
test('wrong room inventory, dates and role rejected',async()=>{const {call,owner,worker,p,room,b,t}=await setup();await assert.rejects(call(owner,'room.register',p,{label:'205',typeId:t.id,date:'2027-01-01',nextDate:'2027-01-02'}));await assert.rejects(call(owner,'stay.checkin',p,{bookingId:b.id,roomId:room.id,version:2,endsAt:Date.parse('2027-01-03T08:00:00Z')}));await assert.rejects(call(worker,'booking.list',p))});
test('internal API disabled by default and bearer scoped when injected',async()=>{const {app,owner,p}=await setup();for(const application of [null,app]){const server=createServer({application});await new Promise(r=>server.listen(0,'127.0.0.1',r));try{const u='http://127.0.0.1:'+server.address().port+'/internal/action';const options={method:'POST',headers:{authorization:'Bearer '+owner,'content-type':'application/json'},body:JSON.stringify({action:'hotel.get',propertyId:p})};const r=await fetch(u,options);assert.equal(r.status,application?200:404);if(application){assert.equal((await r.json()).result.id,p);assert.equal((await fetch(u,{...options,headers:{'content-type':'application/json'}})).status,401);assert.equal((await fetch(u,{...options,headers:{...options.headers,origin:'https://example.com'}})).status,403)}}finally{await new Promise(r=>server.close(r))}}});
