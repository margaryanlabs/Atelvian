import test from 'node:test';
import assert from 'node:assert/strict';
import {studioState,renderArchitectStudio} from '../src/architect-studio.mjs';
import {renderLivingArchitect} from '../src/landing-intelligence.mjs';
test('M05 structured brief is validated and follows all studio links',()=>{
 const q='property=resort&goal=direct&collection=heritage&page=rooms&title=Sample&device=mobile&view=compare';
 const s=studioState(q),h=renderArchitectStudio(q);
 assert.equal(s.brief.property,'resort');assert.equal(s.brief.goal,'direct');
 assert.match(s.brief.guidance,/Review Rooms and Reservations/);
 assert.match(h,/class="mj-studio-summary"/);
 assert.match(h,/name="property"/);assert.match(h,/name="goal"/);
 assert.match(h,/Resort concept/);assert.match(h,/Direct reservations/);
 for(const m of h.matchAll(/href="(\/composer-demo\?[^"]+)"/g)){
  const u=new URL(m[1].replaceAll('&amp;','&'),'https://example.test');
  assert.equal(u.searchParams.get('property'),'resort');
  assert.equal(u.searchParams.get('goal'),'direct');
 }
 const invalid=studioState('property=__proto__&goal=invalid');
 assert.equal(invalid.brief.property,'boutique');assert.equal(invalid.brief.goal,'identity');
 assert.doesNotMatch(h,/<script|method="post"/);
});
test('M05 landing remains guided and full studio uses collection-specific media',()=>{
 const h=renderLivingArchitect();
 assert.match(h,/Edit brief in Architect Studio/);
 assert.match(h,/No live AI response/);
 const restaurant=renderArchitectStudio('collection=imperial&page=restaurant');
 assert.match(restaurant,/data-media-key="grandDining"/);
 const gallery=renderArchitectStudio('collection=desert&page=gallery');
 assert.match(gallery,/data-media-key="desertCourt"/);
});
