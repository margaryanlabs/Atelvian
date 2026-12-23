import test from 'node:test';import assert from 'node:assert/strict';
import {renderIntelligenceCore,renderHotelStories,renderMembershipShowcase,renderFinale} from '../src/renaissance-finale.mjs';
import {publicPlans} from '../src/public-offers.mjs';
import {renderFlagship} from '../src/experience.mjs';
test('core offers six accessible engine choices and existing demo routes',()=>{
 const h=renderIntelligenceCore();for(const id of ['architect','reserve','synapse','command','aurora','horizon']){assert.ok(h.includes('id="r2-core-'+id+'"'));assert.ok(h.includes('for="r2-core-'+id+'"'))}
 for(const route of ['/composer-demo','/booking-demo','/guest-demo?view=concierge','/workspace-demo','/growth-demo?view=seo','/growth-demo?view=discovery'])assert.ok(h.includes('href="'+route+'"'));
 assert.match(h,/Conceptual relationship map/);assert.doesNotMatch(h,/<script|method="post"/);
});
test('stories are fictional concepts with honest editorial attribution',()=>{
 const h=renderHotelStories();for(const id of ['ivory-house','metro-residence','heritage-court','tide-house'])assert.ok(h.includes('/demo/'+id));
 assert.match(h,/not customer case studies/);assert.match(h,/Editorial inspiration/);assert.doesNotMatch(h,/<a[^>]+>[^<]*&lt;figure/);
});
test('membership reuses source plan and contains no checkout',()=>{
 const h=renderMembershipShowcase(publicPlans);
 assert.match(h,/Pricing on request/);assert.doesNotMatch(h,/\$\d/);assert.match(h,/No live subscription checkout/);assert.match(h,/one-time implementation/i);assert.match(h,/href="\/request-demo"/);assert.doesNotMatch(h,/method="post"/);
});
test('finale and complete landing preserve destinations and stable scene identifiers',()=>{
 const h=renderFinale();assert.match(h,/href="\/welcome"/);assert.match(h,/href="\/request-demo"/);assert.match(h,/payment services are not enabled/);
 const landing=renderFlagship();for(let i=1;i<=20;i++)assert.equal(landing.split('id="l'+String(i).padStart(2,'0')+'"').length,2);
 for(const k of ['r2-core-stage','r2-stories-grid','r2-membership','r2-finale'])assert.ok(landing.includes(k));
 assert.equal((landing.match(/id="world-/g)||[]).length,4);
});
