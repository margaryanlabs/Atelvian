import test from 'node:test';
import assert from 'node:assert/strict';
import {renderIntelligenceCore,renderHotelStories} from '../src/renaissance-finale.mjs';
test('M11 one explicit input, reference experience and available output per engine',()=>{
 const h=renderIntelligenceCore(),ids=['architect','reserve','synapse','command','aurora','horizon'];
 assert.equal((h.match(/name="r2-core"/g)||[]).length,6);
 assert.equal((h.match(/ checked>/g)||[]).length,1);
 assert.equal((h.match(/<small>Input<\/small>/g)||[]).length,6);
 assert.equal((h.match(/<small>Reference experience<\/small>/g)||[]).length,6);
 assert.equal((h.match(/<small>Available output<\/small>/g)||[]).length,6);
 assert.equal((h.match(/Requires separate activation/g)||[]).length,6);
 for(const id of ids){
  assert.ok(h.includes('aria-controls="r2-core-panel-'+id+'"'));
  assert.ok(h.includes('id="r2-core-panel-'+id+'"'));
 }
 assert.match(h,/Research setup only; no measured mentions or citations/);
 assert.match(h,/not a live orchestration monitor/);
 assert.doesNotMatch(h,/class="magnum-core-trace"/);
});
test('M11 four fictional stories retain individual concept, relevant demo and studio handoffs',()=>{
 const h=renderHotelStories();
 for(const [id,slug,route] of [['signature','ivory-house','/booking-demo'],['heritage','heritage-court','/brand-demo?collection=heritage'],['metropolitan','metro-residence','/guest-demo?view=hotel'],['coastal','tide-house','/guest-demo']]){
  const article=h.match(new RegExp('data-story="'+id+'"[\\s\\S]*?<\\/article>'))?.[0];
  assert.ok(article);assert.ok(article.includes('href="/demo/'+slug+'"'));assert.ok(article.includes('href="'+route+'"'));assert.ok(article.includes('href="/composer-demo?collection='+id+'"'));assert.match(article,/Fictional concept/);
 }
 assert.equal((h.match(/class="mj-story-more"/g)||[]).length,4);
 assert.match(h,/not customer case studies/);
});
