import test from 'node:test';
import assert from 'node:assert/strict';
import {renderFlagship} from '../src/experience.mjs';
import {renderArrival,renderTransformationComparison} from '../src/grand-arrival.mjs';
import {renderLivingArchitect} from '../src/landing-intelligence.mjs';
test('Renaissance 2 arrival connects three real preview destinations and preserves credited fallback',()=>{
 const h=renderArrival({fallback:'<svg></svg>',link:(url,label)=>'<a href="'+url+'">'+label+'</a>'});
 assert.match(h,/<h1><span>The art of <em>hospitality\.<\/em><\/span><span>The intelligence behind it\.<\/span><\/h1>/);
 for(const route of ['/demo/ivory-house','/guest-demo','/composer-demo','/welcome','/experience','#magnum-product'])assert.ok(h.includes('href="'+route+'"'),route);
 // Chapter jumps moved to the single chapter directory, rather than a duplicate hero band.
 assert.doesNotMatch(h,/r2-arrival-band/);
 const landing=renderFlagship();
 for(const route of ['#l03','#l08','#l15'])assert.ok(landing.includes('href="'+route+'"'),route);
 assert.match(h,/ILLUSTRATIVE CONCEPT/);assert.match(h,/fetchpriority="high"/);assert.doesNotMatch(h,/<script|method="post"/);
});
test('transformation is an explicitly fictional comparison and routes to the real demo pages',()=>{
 const h=renderTransformationComparison();assert.match(h,/Not a customer redesign/);
 for(const route of ['/demo/ivory-house','/booking-demo','/guest-demo','/workspace-demo'])assert.ok(h.includes('href="'+route+'"'));
});
test('Architect direction controls have unique ids and associated labels',()=>{
 const h=renderLivingArchitect();
 for(const id of ['signature','heritage','metropolitan']){
  assert.ok(h.includes('id="r2-direction-'+id+'"'));assert.ok(h.includes('for="r2-direction-'+id+'"'));assert.ok(h.includes('r2-canvas-'+id));
 }
 assert.equal((h.match(/name="li-architect"[^>]* checked>/g)||[]).length,1);assert.match(h,/No live AI response/);
 const landing=renderFlagship();assert.match(landing,/r2-arrival-stage/);assert.match(landing,/magnum-comparison/);assert.match(landing,/av-atelier/);assert.match(h,/r2-studio-grid/);
});
