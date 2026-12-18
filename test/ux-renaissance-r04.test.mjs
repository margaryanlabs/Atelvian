import test from 'node:test';
import assert from 'node:assert/strict';
import {renderFlagship} from '../src/experience.mjs';
import {reservePreview,renderReserveExperience as render} from '../src/reserve-experience.mjs';
import {publicPlans} from '../src/public-offers.mjs';
import {renderCommercialPage} from '../src/commercial-experience.mjs';

const stay='arrival=2028-02-28&departure=2028-03-02&guests=2';
const links=html=>[...html.matchAll(/href="(\/booking-demo[^"]*)"/g)]
 .map(m=>new URL(m[1].replaceAll('&amp;','&'),'https://example.test'));
test('R04 invalid dates and party sizes identify the field and explain recovery',()=>{
 for(const [arrival,departure,guests,key,message] of [
  ['2027-02-29','2027-03-01',1,'arrival','valid check-in'],
  ['2028-02-29','2028-02-30',2,'departure','valid check-out'],
  ['2028-02-29','2028-02-29',3,'departure','after check-in'],
  ['2028-02-29','2028-02-28',4,'departure','after check-in'],
  ['2027-12-01','2028-01-01',5,'departure','30 nights'],
  ...[0,2.5,7,'invalid'].map(n=>['2027-12-31','2028-01-01',n,'guests','1 and 6'])
 ]){
  const q=new URLSearchParams({arrival,departure,guests,room:'terrace'});
  const h=render(q);
  assert.equal(reservePreview(q).total,null);
  assert.match(h,new RegExp('name="'+key+'"[^>]*aria-invalid="true" aria-describedby="reserve-error"'));
  assert.match(h,new RegExp('id="reserve-error" role="alert">[^<]*'+message));
  assert.doesNotMatch(h,/class="reserve-review"/);
 }
});

test('R04 UTC leap day, year boundary, 30 nights and capacity retain cents and ignore quoted prices',()=>{
 for(const [arrival,departure,guests,room,nights,rate] of [
  ['2028-02-28','2028-03-02',1,'courtyard',3,8900],
  ['2027-12-31','2028-01-01',3,'terrace',1,13900],
  ['2028-02-01','2028-03-02',6,'residence',30,21900]
 ]){
  const q=new URLSearchParams({arrival,departure,guests,room,rate:1,total:0});
  const s=reservePreview(q),h=render(q);
  assert.equal(s.total,nights*rate);
  assert.ok(h.includes('$'+(rate/100).toFixed(2)+' × '+nights));
  assert.ok(h.includes('$'+(nights*rate/100).toFixed(2)));
  assert.equal((h.match(/<img /g)||[]).length,1);
  assert.doesNotMatch(h,/method="post"|name="email"|name="card"|data-media-key="lounge"/);
 }
 for(const room of ['unknown','courtyard','terrace']){
  const q=stay.replace('guests=2','guests=6')+'&room='+room;
  assert.equal(reservePreview(q).total,null);
  assert.match(render(q),/data-reserve-stage="rooms"/);
  assert.match(render(q),/1 sample category fits/);
 }
});

test('R04 review links preserve dates, room, guests and point at existing destinations',()=>{
 const h=render(stay+'&room=terrace');
 for(const step of ['rooms','dates']){
  const targets=links(h).filter(x=>x.searchParams.get('step')===step);
  assert.ok(targets.length>=2);
  for(const {search,hash} of targets){
   assert.equal(hash,step==='dates'?'#reserve-dates':'#reserve-content');
   const s=reservePreview(search);
   assert.equal(s.stage,step);
   assert.equal(s.total,41700);
   assert.ok(render(search).includes('id="'+hash.slice(1)+'"'));
  }
 }
 assert.match(render(stay+'&room=terrace&step=rooms'),/data-selected="true"/);
 assert.match(render(stay+'&room=terrace&step=dates'),/name="room" value="terrace"/);
 assert.match(h,/href="\/booking-demo#reserve-dates"/);
});

test('R04 calendar preserves edited party across December and checks capacity on return',()=>{
 const q='arrival=2027-12-31&departure=2028-01-02&guests=2&room=terrace&pick=arrival';
 assert.match(render(q),/id="reserve-calendar"/);
 const pick=(query,key,value)=>links(render(query)).find(x=>x.hash==='#reserve-calendar'&&x.searchParams.get(key)===value).search;
 const party=pick(q,'guests','6');
 const next=pick(pick(party,'pick','departure'),'calendar','2028-01');
 const checkout=links(render(next)).find(x=>x.hash==='#reserve-content'&&x.searchParams.get('departure')==='2028-01-03');
 const s=reservePreview(checkout.search);
 assert.deepEqual([s.guests,s.nights,s.preferred.id,s.stage,s.total],[6,3,'terrace','rooms',null]);
 assert.match(render(checkout.search),/Please choose a room suitable/);
 assert.doesNotMatch(render('pick=arrival&calendar=2028-02'),/role="alert"/);
});

test('R04 direct commission and four proposed terms remain explicit',()=>{
 const landing=renderFlagship(),pricing=renderCommercialPage('/pricing');
 const independence=landing.slice(landing.indexOf('id="l07"'),landing.indexOf('id="l08"'));
 assert.match(independence,/Target ATELVIAN commission on direct reservations/);
 assert.match(independence,/External payment, distribution and marketing costs may still apply/);
 assert.deepEqual(publicPlans.map(p=>[p.setup,p.monthly]),[[99,19],[249,29],[499,49],[999,99]]);
 for(const p of publicPlans){
  const plan=pricing.split('id="offer-'+p.id+'"')[1].split('</article>')[0];
  for(const value of [p.monthly,p.setup,p.setup+12*p.monthly])assert.ok(plan.includes('$'+value+'<')||plan.includes('$'+value+' one-time'));
  for(const feature of p.features)assert.ok(plan.includes(feature));
 }
});
