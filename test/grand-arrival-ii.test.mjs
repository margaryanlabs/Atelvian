import test from 'node:test';
import assert from 'node:assert/strict';
import {reservePreview,renderReserveExperience} from '../src/reserve-experience.mjs';
import {renderLivingHotel} from '../src/living-hotel.mjs';
import {renderCommercialPage} from '../src/commercial-experience.mjs';
const dates='arrival=2027-01-01&departure=2027-01-04&guests=2';
test('sample quote integrity and capacity',()=>{
 assert.equal(reservePreview(dates+'&room=courtyard&rate=1').total,26700);
 assert.equal(reservePreview(dates.replace('guests=2','guests=6')+'&room=courtyard').stage,'rooms');
 assert.equal(reservePreview(dates.replace('guests=2','guests=6')).eligible.length,1);
 assert.equal(reservePreview(dates+'&room=bad').invalidSelection,true);
 for(const q of ['arrival=2027-02-30&departure=2027-03-04','arrival=2027-01-04&departure=2027-01-01','arrival=2027-01-01&departure=2027-03-01',dates.replace('guests=2','guests=1.5')])assert.equal(reservePreview(q).valid,false);
});
test('review is a sample and does not collect guest information',()=>{
 const h=renderReserveExperience(dates+'&room=courtyard');assert.match(h,/\$267\.00/);assert.match(h,/No inquiry was sent/);assert.doesNotMatch(h,/method="post"|name="email"|name="card"/);assert.doesNotMatch(renderReserveExperience('arrival=%3Cscript%3E'),/<script>/);
});
test('hotel explorer routes and selected state',()=>{
 for(const [id,href] of [['facade','/composer-demo'],['reception','/booking-demo'],['room','/guest-demo'],['service','/guest-demo?service=cleaning'],['command','/workspace-demo'],['identity','/brand-demo']]){
  const h=renderLivingHotel('space='+id);assert.ok(h.includes('href="'+href+'"'));assert.equal((h.match(/aria-current="true"/g)||[]).length,1);
 }
 assert.match(renderCommercialPage('/experience','space=reception'),/Your bookings, your guests/);
});
