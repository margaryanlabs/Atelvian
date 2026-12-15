import test from 'node:test';
import assert from 'node:assert/strict';
import {hotels} from '../src/hotels.mjs';
import {renderHotel,renderLanding} from '../src/render.mjs';
import {royaleDirection,royalePhoto} from '../src/collections-royale.mjs';
import {renderReserveExperience,reservePreview} from '../src/reserve-experience.mjs';
test('twelve concepts preserve fourteen pages and all three compositions',()=>{
 assert.equal(hotels.length,12);
 for(const h of hotels)for(const variant of ['editorial','immersive','gallery']){
  const html=renderHotel(h,'page=rooms&variant='+variant);
  assert.ok(html.includes('class="'+h.style+'"'));
  assert.match(html,/All 14 pages/);assert.match(html,/Editorial inspiration/);assert.match(html,/FICTIONAL CONCEPT/);
  assert.match(html,/No real reservations or payments/);assert.ok(html.includes('variant-'+variant));
  assert.equal((html.match(/aria-label="All concept pages"/g)||[]).length,1);
 }
});
test('photo references restricted to known assets and safe paths',()=>{
 assert.throws(()=>royalePhoto('../secret'));assert.throws(()=>royaleDirection('__proto__'));
 assert.match(royalePhoto('suite'),/referrerpolicy="no-referrer"/);
 assert.equal((renderLanding().match(/class="ga-collection"/g)||[]).length,12);
});
test('booking visuals preserve sample price and no transaction',()=>{
 const query='arrival=2027-01-01&departure=2027-01-04&guests=2&room=courtyard';
 assert.equal(reservePreview(query).total,26700);
 const html=renderReserveExperience(query);assert.match(html,/\$267\.00/);assert.match(html,/Editorial inspiration/);assert.match(html,/No inquiry was sent/);assert.doesNotMatch(html,/method="post"|name="card"/);
});
