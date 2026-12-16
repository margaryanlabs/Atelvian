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
test('M09 pricing and flagship display all four offers with full first-year arithmetic',()=>{
 for(const html of [renderCommercialPage('/pricing'),renderFlagship()]){
  for(const p of publicPlans){
   assert.ok(html.includes('$'+p.setup+' one-time implementation'));
   assert.ok(html.includes('$'+p.monthly+'<small> / month</small>'));
   assert.ok(html.includes('$'+(p.setup+12*p.monthly)));
  }
  assert.match(html,/No live subscription checkout/);
  assert.match(html,/href="\/request-demo"/);
 }
});
