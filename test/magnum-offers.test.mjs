import test from 'node:test';
import assert from 'node:assert/strict';
import {publicPlans,professionalOffer,offerLabel} from '../src/public-offers.mjs';
import {renderCommercialPage} from '../src/commercial-experience.mjs';
import {renderFlagship,directEconomics} from '../src/experience.mjs';
import {plans as runtimePlans} from '../src/entitlements.mjs';

test('M09 proposed offers retain approved public prices and separate activation contract',()=>{
 assert.deepEqual(publicPlans.map(p=>[p.id,p.setup,p.monthly]),[
  ['starter',99,19],['essential',249,29],['professional',499,49],['signature',999,99]
 ]);
 assert.equal(offerLabel(professionalOffer),'Professional · $499 setup + $49/month (proposed)');
 assert.equal(runtimePlans.starter.monthlyUsd,29);
 assert.equal(runtimePlans.intelligence.monthlyUsd,79);
 assert.equal(directEconomics().net,707);
});
test('M12 full pricing preserves all four offers and exact first-year arithmetic',()=>{
 const html=renderCommercialPage('/pricing');
 for(const p of publicPlans){
  assert.ok(html.includes('id="offer-'+p.id+'"'));
  assert.ok(html.includes('$'+p.setup+' one-time implementation'));
  assert.ok(html.includes('$'+p.monthly+'<small> / month</small>'));
  assert.ok(html.includes('$'+(p.setup+12*p.monthly)));
 }
 assert.match(html,/No live subscription checkout/);
 assert.match(html,/href="\/request-demo"/);
});
test('M12 flagship uses one primary Professional proposal and compact alternative links',()=>{
 const landing=renderFlagship();
 const h=landing.slice(landing.indexOf('id="l19"'),landing.indexOf('id="l20"'));
 assert.equal((h.match(/class="r2-member-card"/g)||[]).length,1);
 assert.match(h,/\$49/);assert.match(h,/\$499/);assert.match(h,/\$1,087/);
 for(const p of publicPlans.filter(x=>x.id!=='professional'))assert.ok(h.includes('href="/pricing#offer-'+p.id+'"'));
 assert.match(h,/No live subscription checkout/);
 assert.match(h,/No annual contract implied/);
 assert.match(h,/href="\/pricing"/);
 assert.match(h,/href="\/welcome"/);
 assert.match(h,/href="\/request-demo"/);
 assert.doesNotMatch(h,/magnum-price-grid|magnum-offer-compare|im-offer-capabilities|method="post"/);
});
