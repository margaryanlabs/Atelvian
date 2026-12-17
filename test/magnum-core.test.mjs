import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderIntelligenceCore,renderHotelStories} from '../src/renaissance-finale.mjs';

test('M08 six engine nodes use consistent public destinations',()=>{
 const html=renderIntelligenceCore();
 const routes={architect:'/composer-demo',reserve:'/booking-demo',synapse:'/guest-demo?view=concierge',command:'/workspace-demo',aurora:'/growth-demo?view=seo',horizon:'/growth-demo?view=discovery'};
 for(const [id,route] of Object.entries(routes)){
  assert.ok(html.includes('id="r2-core-'+id+'"'));
  assert.ok(html.includes('for="r2-core-'+id+'"'));
  assert.ok(html.includes('href="'+route+'"'));
 }
 assert.equal((html.match(/name="r2-core"/g)??[]).length,6);
 assert.equal((html.match(/class="magnum-core-path"/g)??[]).length,3);
 assert.match(html,/Independent sample replays/);
 assert.match(html,/live model orchestration/);
});
test('M08 stories link to concepts, not verified customers',()=>{
 const html=renderHotelStories();
 for(const [slug,id] of [['ivory-house','signature'],['heritage-court','heritage'],['tide-house','coastal']]){
  assert.ok(html.includes('href="/demo/'+slug+'"'));
  assert.ok(html.includes('href="/welcome?collection='+id+'"'));
 }
 assert.match(html,/not customer case studies/);
 assert.match(html,/href="\/request-demo"/);
 assert.equal((html.match(/class="magnum-story-brief"/g)??[]).length,3);
 assert.doesNotMatch(html,/<a class="r2-story-image"/);
});
test('M08 Command selection and keyboard focus remain available',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 assert.match(css,/#r2-core-command:checked/);
 assert.match(css,/#r2-core-command:focus-visible/);
 assert.match(css,/prefers-reduced-motion:reduce/);
});
