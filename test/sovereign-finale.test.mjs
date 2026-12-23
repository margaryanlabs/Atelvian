import test from 'node:test';
import assert from 'node:assert/strict';
import {renderFlagship} from '../src/experience.mjs';
import {renderCommercialPage} from '../src/commercial-experience.mjs';
import {renderHotelStories,renderFinale} from '../src/renaissance-finale.mjs';
import {publicPlans} from '../src/public-offers.mjs';
test('S12 property concepts preserve fiction disclosure and offer guided studio handoff',()=>{
 const h=renderHotelStories();
 assert.equal((h.match(/class="sv-story-number"/g)||[]).length,4);
 for(const id of ['signature','metropolitan','heritage','coastal'])assert.ok(h.includes('href="/composer-demo?collection='+id+'"'));
 assert.match(h,/not customer case studies/);
});
test('M12 dedicated pricing: all four proposed plans require a quote and retain preview scope',()=>{
 for(const h of [renderCommercialPage('/pricing')]){
  const totals=[...h.matchAll(/class="sv-offer-total"><small>First 12 months<\/small><strong>\$(\d+)/g)].map(x=>Number(x[1]));
  assert.deepEqual(totals,[]);
  for(const p of publicPlans)assert.ok(h.includes('id="offer-'+p.id+'"'));
  assert.match(h,/Quote on request/);
  assert.match(h,/No live subscription checkout/);
  assert.match(h,/class="ga-footer sovereign-footer"/);
  for(const route of ['/composer-demo','/booking-demo','/guest-demo','/workspace-demo','/staff-demo','/growth-demo','/brand-demo','/pricing','/request-demo'])assert.ok(h.includes('href="'+route+'"'));
 }
});
test('S12 closing scene preserves all twenty chapter IDs and clearly separates preview from activation',()=>{
 const h=renderFlagship();
 for(let i=1;i<=20;i++)assert.equal(h.split('id="l'+String(i).padStart(2,'0')+'"').length,2);
 const finale=renderFinale();
 assert.match(finale,/sovereign-finale/);
 assert.match(finale,/No card · No live transactions/);
 assert.match(finale,/What happens after the free concept/);
 assert.match(finale,/Not through this preview/);
 assert.doesNotMatch(finale,/<script|method="post"/);
});
