import test from 'node:test';
import assert from 'node:assert/strict';
import {renderHotel} from '../src/render.mjs';
import {pageCatalog} from '../src/design-engine.mjs';
import {findPublicHotel,hotels} from '../src/hotels.mjs';
import {reservePreview} from '../src/reserve-experience.mjs';
import {guestPreviewState} from '../src/guest-experience.mjs';
import {renderPrivilegeCard} from '../src/signature-return.mjs';

const h=findPublicHotel('ivory-house');
const page=(selection,hotel=h)=>renderHotel(hotel,'page='+selection);
const body=html=>html.split('<main')[1].split('</main>')[0];
const room=i=>body(page('rooms&room='+i));

test('S07 keeps the fourteen public pages, unique IDs, local jump targets and isolated compositions',()=>{
 for(const {slug} of pageCatalog){
  const html=page(slug),ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,slug);
  for(const [,id] of html.matchAll(/(?:href="#|commandfor=")([^"]+)"/g))assert.ok(ids.includes(id),slug+' '+id);
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,slug);
  assert.match(html,/noindex,nofollow/);
  assert.doesNotMatch(html,/royale-controls|royale-variants|<script|<iframe|method="post"/i);
  for(const {slug:other} of pageCatalog)assert.ok(html.includes('href="/demo/ivory-house?page='+other+'"'),slug+' '+other);
  if(slug!=='home')assert.ok(html.includes('data-ivory-view="'+slug+'"'));
  for(const variant of ['gallery','immersive'])assert.match(page(slug+'&variant='+variant),/royale-controls/);
 }
 for(const hotel of hotels.filter(other=>other!==h))assert.doesNotMatch(page('rooms&room=1',hotel),/ih-inner-head/);
});

test('H10–H12 only a matched public room carries a price, capacity and preferred category',()=>{
 const listing=body(page('rooms'));
 assert.match(listing,/page=rooms&amp;view=compare/);
 const compare=body(page('rooms&view=compare'));
 for(const [i,r] of h.rooms.entries()){
  const dest='page=rooms&amp;room='+(i+1);
  assert.ok(listing.includes(dest)&&compare.includes(dest));
  const detail=room(i+1);
  assert.ok(detail.includes('<h1>'+r.name+'</h1>'));
  assert.equal((detail.match(/command="show-modal"/g)||[]).length,3);
  assert.equal((detail.match(/<dialog /g)||[]).length,3);
 }
 const query=room(1).match(/href="\/booking-demo\?([^"#]+)/)[1].replaceAll('&amp;','&');
 const state=reservePreview(query);
 assert.equal(state.stage,'dates');
 assert.equal(state.preferred.name,h.rooms[0].name);
 assert.ok(compare.includes(state.preferred.area));
 assert.doesNotMatch(room(2),/USD|m²|Up to|\/booking-demo\?room=/);
 assert.match(room(2),/No capacity or rate/);
 assert.match(body(page('rooms&room=99')),/data-ivory-view="rooms"/);
});

test('Unknown selections, missing rooms and long display text do not manufacture a room',()=>{
 const none={...h,rooms:[]};
 for(const choice of ['rooms','rooms&view=compare','rooms&room=1']){
  const html=body(page(choice,none));
  assert.match(html,/No room descriptions/);
  assert.doesNotMatch(html,/room=1|rate per night|command="show-modal"/);
 }
 const single={...h,rooms:[{name:'Room & <sun>'.repeat(12),description:'<example>'}]};
 assert.doesNotMatch(body(page('rooms&view=compare',single)),/ih-comparison|<sun>|<example>/);
 assert.match(body(page('rooms&room=1',single)),/Room &amp; &lt;sun&gt;/);
 assert.match(body(page('rooms&room=%3Cexample%3E')),/data-ivory-view="rooms"/);
});

test('H13–H16 guest choices and local filters use sample services and the public room list',()=>{
 const dining=body(page('restaurant')),care=body(page('services')),ideas=body(page('experiences'));
 assert.match(dining,/07:00.*10:00/);
 const links=[...(dining+care).matchAll(/href="\/guest-demo\?([^"]+)"/g)].map(m=>guestPreviewState(m[1].replaceAll('&amp;','&')));
 assert.deepEqual(links.map(s=>s.item).filter(Boolean).sort(),['breakfast','late_checkout','transfer']);
 assert.deepEqual(links.map(s=>s.choice).filter(Boolean),['cleaning','towels']);
 assert.ok(links.some(s=>s.dnd));
 assert.equal((ideas.match(/name="ih-interest"/g)||[]).length,4);
 for(const [,key] of ideas.matchAll(/data-idea="([^"]+)"/g))assert.ok(ideas.includes('for="ih-'+key+'"'));
 assert.doesNotMatch(body(page('experiences',{...h,rooms:[]})),/rooms&amp;room=/);
 assert.match(body(page('location')),/no verified street address or local itinerary/);
 assert.doesNotMatch(care,/\bspa\b/i);
});

test('H18–H21 keep a generic return card and hand dates directly to the existing GET preview',()=>{
 for(const id of ['offers','reservations']){
  const html=body(page(id));
  assert.ok(html.includes(renderPrivilegeCard()));
  assert.match(html,/No membership is issued and no member rate applies/);
  assert.doesNotMatch(html,/memberId|guestId|type="hidden"|\d+%|token=/i);
 }
 assert.match(body(page('offers')),/no active offers/);
 const dates=body(page('reservations'));
 assert.match(dates,/method="get" action="\/booking-demo"/);
 assert.deepEqual([...dates.matchAll(/ name="([^"]+)"/g)].map(m=>m[1]),['arrival','departure','guests']);
 assert.doesNotMatch(body(page('contact')),/tel:|mailto:|<iframe/);
 assert.match(body(page('reviews')),/no guest reviews/);
 assert.equal((body(page('faq')).match(/<details>/g)||[]).length,5);
});
