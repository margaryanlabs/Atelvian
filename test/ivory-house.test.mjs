import test from 'node:test';
import assert from 'node:assert/strict';
import {renderHotel} from '../src/render.mjs';
import {findPublicHotel,hotels} from '../src/hotels.mjs';
import {pageCatalog} from '../src/design-engine.mjs';
import {ivoryRooms} from '../src/ivory-house.mjs';
import {reserveCatalog,reservePreview} from '../src/reserve-experience.mjs';
import {guestPreviewState} from '../src/guest-experience.mjs';
import {sampleServices} from '../src/sample-services.mjs';
import {renderPrivilegeCard} from '../src/signature-return.mjs';

const hotel=findPublicHotel('ivory-house');
const page=renderHotel(hotel);
const between=(start,end)=>page.slice(page.indexOf(start),page.indexOf(end,page.indexOf(start)+start.length));

test('S06 opts in the editorial Ivory House home and leaves other concept views available',()=>{
 assert.equal(renderHotel(hotel,'page=home&variant=editorial'),page);
 for(const other of hotels.filter(h=>h!==hotel))assert.ok(!renderHotel(other).includes('ih-head'));
 for(const variant of ['immersive','gallery'])assert.ok(renderHotel(hotel,'variant='+variant).includes('variant-'+variant));
 for(const p of pageCatalog)assert.ok(page.includes('href="/demo/ivory-house?page='+p.slug+'"'));
 assert.match(page,/noindex,nofollow/);
 assert.doesNotMatch(page,/royale-controls|royale-variants|<script|<iframe|method="post"/i);
 assert.deepEqual([...page.matchAll(/<section [^>]*id="([^"]+)"/g)].map(m=>m[1]),['arrival','hotel','stay','dining','services','day','gallery','your-stay']);
 assert.equal((page.match(/<h1 /g)||[]).length,1);
 assert.equal((page.match(/fetchpriority="high"/g)||[]).length,1);
 assert.equal((between('id="hotel"','id="stay"').match(/<figure/g)||[]).length,2);
 assert.match(page,/Fictional concept/);
});

test('H03 attaches only exact sample categories and handles a missing or single room',()=>{
 const [court,suite]=ivoryRooms(hotel.rooms);
 assert.equal(court.preview,reserveCatalog().find(r=>r.name===court.name));
 assert.equal(suite.preview,undefined);
 const booking=page.match(/href="\/booking-demo\?([^"]+)"/)[1].replaceAll('&amp;','&');
 const view=reservePreview(booking);
 assert.equal(view.stage,'dates');
 assert.equal(view.preferred.name,court.name);
 assert.ok(page.includes(court.preview.area));
 assert.doesNotMatch(between('<h3>Signature Suite','</article>'),/USD|m²|Up to/);
 const none=renderHotel({...hotel,rooms:[]});
 assert.doesNotMatch(none,/href="#stay"|id="stay"|Compare rooms/);
 const single=renderHotel({...hotel,rooms:[{name:'A longer <name>',description:'Quiet & bright'}]});
 assert.doesNotMatch(single,/Compare rooms|<name>/);
 assert.match(single,/A longer &lt;name&gt;/);
 assert.match(single,/Quiet &amp; bright/);
});

test('H04–H06 use guest demo choices and an illustrated day without invented attractions',()=>{
 const story=between('id="dining"','id="gallery"');
 const choices=[...story.matchAll(/href="\/guest-demo\?([^"]+)"/g)].map(m=>guestPreviewState(m[1].replaceAll('&amp;','&')));
 assert.deepEqual(choices.filter(s=>s.item).map(s=>s.item),sampleServices.map(s=>s.key));
 assert.ok(choices.some(s=>s.view==='concierge'&&s.choice==='cleaning'));
 assert.ok(choices.some(s=>s.view==='home'&&s.dnd));
 assert.match(story,/Morning[\s\S]*Afternoon[\s\S]*Evening/);
 assert.equal(new Set([...story.matchAll(/data-media-key="([^"]+)"/g)].map(m=>m[1])).size,5);
 assert.doesNotMatch(story.replace(/<[^>]*>/g," "),/\bspa\b|guided tour|restaurant|[0-9] stars/i);
});

test('H07 four photos open on the selected frame with named controls, zoom and unique targets',()=>{
 const ids=[...page.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const [,target] of page.matchAll(/(?:href="#|commandfor=")([^"]+)"/g))assert.ok(ids.includes(target),target);
 const gallery=between('id="gallery"','id="your-stay"');
 const buttons=[...gallery.matchAll(/class="ih-open" commandfor="([^"]+)" command="show-modal"/g)];
 assert.equal(buttons.length,4);
 for(const [,id] of buttons){
  const piece=between('<dialog id="'+id+'"','</dialog>');
  const photos=[...piece.matchAll(/data-media-key="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(photos).size,4);
  assert.equal(photos[0],[...page.slice(0,page.indexOf('<dialog id="'+id+'"')).matchAll(/data-media-key="([^"]+)"/g)].at(-1)[1]);
  assert.ok(piece.includes('commandfor="'+id+'" command="close"'));
  for(const label of ['Zoom','Previous photograph','Next photograph','autofocus'])assert.ok(piece.includes(label));
 }
});

test('H08 reuses the GET preview and only a generic public return card',()=>{
 const stay=between('id="your-stay"','</main>');
 assert.match(stay,/method="get" action="\/booking-demo"/);
 for(const name of ['arrival','departure','guests'])assert.ok(stay.includes('name="'+name+'"'));
 assert.ok(stay.includes(renderPrivilegeCard()));
 assert.match(stay,/No membership is issued and no member rate applies/);
 assert.doesNotMatch(stay,/guestId|memberId|token=|\d+%|name="email"|type="hidden"/i);
});
