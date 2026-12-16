import test from 'node:test';
import assert from 'node:assert/strict';
import {reservePreview,renderReserveExperience,renderReserveCalendar} from '../src/reserve-experience.mjs';
import {renderFlagship} from '../src/experience.mjs';
const q='arrival=2027-01-30&departure=2027-02-03&guests=3&room=terrace';
test('I08 stage-specific reservation screens retain preferred room and validate capacity again',()=>{
 const r=reservePreview(q);assert.equal(r.stage,'review');assert.equal(r.total,55600);
 const dates=reservePreview(q+'&step=dates');assert.equal(dates.stage,'dates');assert.equal(dates.preferred.id,'terrace');
 const rooms=reservePreview(q+'&step=rooms');assert.equal(rooms.stage,'rooms');assert.equal(rooms.selected.id,'terrace');
 const invalid=reservePreview(q.replace('guests=3','guests=6'));assert.equal(invalid.stage,'rooms');assert.equal(invalid.selected,null);assert.equal(invalid.total,null);
 const h=renderReserveExperience(q+'&step=dates');assert.match(h,/name="room" value="terrace"/);assert.match(h,/Preferred category/);
 assert.doesNotMatch(renderReserveExperience(q),/class="reserve-search /);
 assert.match(renderReserveExperience(q),/data-reserve-stage="review"/);
 assert.match(renderReserveExperience(q+'&step=rooms'),/Previously selected category/);
});
test('I08 calendar retains preferred room during partial date changes',()=>{
 const s=reservePreview('arrival=2027-01-30&guests=3&room=terrace');
 assert.equal(s.preferred.id,'terrace');
 const h=renderReserveCalendar(s,'calendar=2027-02&pick=departure');
 const links=[...h.matchAll(/href="([^"]+)"/g)].map(x=>new URL(x[1].replaceAll('&amp;','&'),'https://example.test'));
 const checkout=links.find(x=>x.searchParams.get('departure')==='2027-02-03');
 assert.ok(checkout);assert.equal(checkout.searchParams.get('room'),'terrace');
 assert.equal(reservePreview(checkout.search).total,55600);
});
test('I08 room and review summary values reconcile, no real payment or guest details',()=>{
 const review=renderReserveExperience(q);assert.match(review,/class="im-reserve-quote"/);assert.match(review,/\$556\.00/);
 assert.match(review,/No payment is collected/);assert.doesNotMatch(review,/method="post"|name="card"|name="email"/);
 const rooms=renderReserveExperience(q+'&step=rooms');assert.match(rooms,/SAMPLE STAY FROM/);assert.match(rooms,/\$556\.00/);
});
test('I08 flagship has one financial calculator and direct-independence links to it',()=>{
 const h=renderFlagship();const l07=h.slice(h.indexOf('id="l07"'),h.indexOf('id="l08"'));
 assert.match(l07,/class="im-independence"/);assert.match(l07,/href="#l16"/);assert.doesNotMatch(l07,/class="roi-form"/);
 assert.equal((h.match(/class="roi-form"/g)||[]).length,1);
 assert.match(l07,/Target ATELVIAN commission/);assert.match(l07,/No guaranteed savings/);
});
