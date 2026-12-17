import test from 'node:test';
import assert from 'node:assert/strict';
import {reserveCatalog,reservePreview,renderReserveExperience} from '../src/reserve-experience.mjs';
import {renderReserveShowcase} from '../src/renaissance-worlds.mjs';
import {directEconomics,renderROI} from '../src/experience.mjs';

test('M04 shared room catalog and valid reservation review',()=>{
 const catalog=reserveCatalog();
 assert.equal(catalog.length,3);
 for(const room of catalog)assert.ok(renderReserveShowcase().includes(room.name));
 const q='arrival=2027-01-10&departure=2027-01-13&guests=2&room=courtyard';
 const r=reservePreview(q);
 assert.equal(r.stage,'review');
 assert.equal(r.total,26700);
 assert.match(renderReserveExperience(q),/\$267\.00/);
 assert.match(renderReserveExperience(q),/No payment is collected/);
 assert.match(renderReserveExperience(q),/No inquiry was sent/);
});
test('M04 invalid date and capacity cannot enter review',()=>{
 assert.equal(reservePreview('arrival=2027-02-30&departure=2027-03-04&guests=2').valid,false);
 assert.equal(reservePreview('arrival=2027-01-01&departure=2027-02-01&guests=2').valid,false);
 const r=reservePreview('arrival=2027-01-10&departure=2027-01-13&guests=6&room=courtyard');
 assert.equal(r.stage,'rooms');
 assert.equal(r.invalidSelection,true);
 assert.equal(r.eligible.length,1);
});
test('M04 economics reconciles current and modeled commission and setup costs',()=>{
 const r=directEconomics();
 assert.equal(r.revenue,42000);
 assert.equal(r.saving,756);
 assert.equal(r.net,707);
 assert.equal(r.directBefore,40);
 assert.equal(r.directAfter,52);
 assert.equal(r.commissionBefore-r.commissionAfter,r.saving);
 assert.equal(r.firstYearNet,7985);
 assert.ok(Math.abs(r.paybackMonths-499/707)<1e-9);
 const zero=directEconomics({shift:0});
 assert.equal(zero.net,-49);
 assert.equal(zero.paybackMonths,null);
 assert.equal(zero.firstYearNet,-1087);
 assert.match(renderROI('shift=0','l07'),/Not reached/);
 assert.match(renderROI('','l07'),/\$7,985/);
});
