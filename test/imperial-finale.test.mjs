import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderIntelligenceCore,renderHotelStories,renderFinale} from '../src/renaissance-finale.mjs';
import {renderCommercialGuidance,commercialComparison} from '../src/commercial-guidance.mjs';
import {renderCommercialPage} from '../src/commercial-experience.mjs';
import {renderFlagship} from '../src/experience.mjs';
test('I14 six module panels distinguish preview and activation',()=>{
 const h=renderIntelligenceCore();
 assert.equal((h.match(/class="im-core-boundary"/g)||[]).length,6);
 assert.equal((h.match(/Requires separate activation/g)||[]).length,6);
 assert.match(h,/not a live orchestration monitor/);
});
test('I14 commercial stories remain fictional and link to reference experiences',()=>{
 const h=renderHotelStories();
 assert.equal((h.match(/COMMERCIAL SCENARIO \/ CONCEPT/g)||[]).length,4);
 assert.match(h,/not customer case studies/);
 assert.match(h,/href="\/booking-demo"/);
 assert.match(h,/href="\/guest-demo"/);
});
test('M12 full scope comparison belongs to pricing, not entitlements',()=>{
 assert.equal(commercialComparison.length,5);
 assert.ok(commercialComparison.every(x=>x.values.length===4));
 const h=renderCommercialGuidance();
 assert.match(h,/None of these labels activates a feature/);
 const pricing=renderCommercialPage('/pricing'),landing=renderFlagship();
 assert.ok(pricing.includes(h));
 assert.ok(!landing.includes(h));
 assert.match(landing,/href="\/pricing"/);
 for(const html of [landing,pricing])assert.match(html,/No live subscription checkout/);
});
test('I14 finale preserves routes and transparent next steps',async()=>{
 const h=renderFinale();
 assert.match(h,/Your hotel\. <em>An extraordinary future\./);
 for(const step of ['The Introduction','The Vision','The Creation','The Arrival','The Partnership'])assert.ok(renderFlagship().includes('<h3>'+step+'</h3>'));
 for(const route of ['/welcome','/pricing#compare-plans','/request-demo']) assert.ok(h.includes('href="'+route+'"'));
 assert.match(h,/No live transactions/);
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 assert.match(css,/\.im-offer-capabilities dl\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
});
