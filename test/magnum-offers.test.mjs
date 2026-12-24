import test from 'node:test';
import assert from 'node:assert/strict';
import {publicPlans,professionalOffer,offerLabel} from '../src/public-offers.mjs';
import {renderCommercialPage} from '../src/commercial-experience.mjs';
import {renderFlagship,directEconomics} from '../src/experience.mjs';
import {plans as runtimePlans} from '../src/entitlements.mjs';

test('M09 proposed offers retain internal reference figures and separate activation contract',()=>{
 assert.deepEqual(publicPlans.map(p=>p.id),['starter','essential','professional','signature']);
 for(const plan of publicPlans){
  assert.ok(Number.isFinite(plan.setup)&&plan.setup>0);
  assert.ok(Number.isFinite(plan.monthly)&&plan.monthly>0);
  assert.equal(offerLabel(plan),plan.name+' · $'+plan.setup+' setup + $'+plan.monthly+'/month (proposed)');
 }
 assert.notEqual(runtimePlans.starter.monthlyUsd,publicPlans[0].monthly);
 assert.ok(runtimePlans.intelligence.monthlyUsd>runtimePlans.starter.monthlyUsd);
 const model=directEconomics();
 assert.equal(model.totalIncrementalCost,model.variableDirectCost+model.extraMonthlyCost+professionalOffer.monthly);
 assert.equal(model.net,model.saving-model.totalIncrementalCost);
});
test('M12 full pricing preserves all four scopes without publishing proposal amounts',()=>{
 const html=renderCommercialPage('/pricing');
 for(const p of publicPlans){
  assert.ok(html.includes('id="offer-'+p.id+'"'));
  assert.ok(html.includes(p.description));
  for(const fee of [p.setup,p.monthly,p.setup+12*p.monthly])assert.ok(!html.includes('$'+fee));
 }
 assert.match(html,/No live subscription checkout/);
 assert.match(html,/href="\/request-demo"/);
});
test('M12 flagship uses one private proposal and compact alternative links',()=>{
 const landing=renderFlagship();
 const h=landing.slice(landing.indexOf('id="l19"'),landing.indexOf('id="l20"'));
 assert.equal((h.match(/class="r2-member-card"/g)||[]).length,1);
 assert.match(h,/Pricing on request/);assert.doesNotMatch(h,/\$\d/);
 for(const p of publicPlans.filter(x=>x.id!=='professional'))assert.ok(h.includes('href="/pricing#offer-'+p.id+'"'));
 assert.match(h,/No live subscription checkout/);
 assert.match(h,/No annual contract implied/);
 assert.match(h,/href="\/pricing"/);
 assert.match(h,/href="\/welcome"/);
 assert.match(h,/href="\/request-demo"/);
 assert.doesNotMatch(h,/magnum-price-grid|magnum-offer-compare|im-offer-capabilities|method="post"/);
});
