import test from 'node:test';
import assert from 'node:assert/strict';
import {reserveScenarios,reservePreview,renderReserveExperience} from '../src/reserve-experience.mjs';
test('M06.3 sample scenarios are valid and deterministic with injected date',()=>{
 const scenarios=reserveScenarios(new Date('2027-01-25T00:00:00Z'));
 assert.deepEqual(scenarios.map(x=>[x.arrival,x.departure,x.guests]),[['2027-02-01','2027-02-03',2],['2027-02-01','2027-02-05',3],['2027-02-01','2027-02-06',4]]);
 for(const s of scenarios){
  const p=reservePreview(new URLSearchParams({arrival:s.arrival,departure:s.departure,guests:String(s.guests)}));
  assert.equal(p.valid,true);assert.equal(p.stage,'rooms');assert.equal(p.nights,s.nights);assert.ok(p.eligible.length);
 }
 const h=renderReserveExperience();
 assert.match(h,/mj-reserve-scenarios/);assert.match(h,/No availability has been checked/);
});
test('M06.3 calendar state and review preserve validation and transaction boundary',()=>{
 const h=renderReserveExperience('arrival=2027-01-30&guests=3&pick=departure');
 assert.match(h,/mj-calendar-selection/);assert.match(h,/Choose check-out/);assert.doesNotMatch(h,/role="alert"/);
 const review=renderReserveExperience('arrival=2027-01-30&departure=2027-02-03&guests=3&room=terrace');
 assert.match(review,/Accommodation calculation/);assert.match(review,/\$139\.00 × 4/);
 assert.match(review,/\$556\.00/);assert.match(review,/Start a new sample stay/);
 assert.match(review,/No inquiry was sent/);assert.doesNotMatch(review,/method="post"|name="card"|name="email"/);
});
