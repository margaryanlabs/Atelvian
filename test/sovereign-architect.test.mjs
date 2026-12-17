import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderLivingArchitect} from '../src/landing-intelligence.mjs';
import {renderTransformationComparison} from '../src/grand-arrival.mjs';
import {studioState} from '../src/architect-studio.mjs';
import {royaleDirection} from '../src/collections-royale.mjs';

test('S03 every direction has an independent composition, design board and exact desktop/mobile handoff',()=>{
 const html=renderLivingArchitect();
 for(const [collection,direction,composition] of [['signature','editorial','Editorial split'],['heritage','immersive','Framed courtyard'],['metropolitan','gallery','Asymmetric gallery']]){
  assert.ok(html.includes(composition));
  const links=[...html.matchAll(/href="(\/composer-demo\?[^"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&'));
  const matches=links.filter(url=>new URL(url,'https://example.test').searchParams.get('collection')===collection);
  assert.equal(matches.length,3);
  for(const url of matches){
   const state=studioState(new URL(url,'https://example.test').search);
   assert.equal(state.collection,collection);
   assert.equal(state.layout,direction);
   assert.equal(state.title,royaleDirection(collection).headline);
  }
  assert.ok(matches.some(url=>url.includes('device=mobile')));
 }
 assert.equal((html.match(/class="sovereign-canvas-secondary"/g)||[]).length,3);
 assert.equal((html.match(/class="sovereign-design-spec"/g)||[]).length,3);
 assert.match(html,/Scripted demonstration/);
 assert.match(html,/No draft is saved or published/);
 assert.doesNotMatch(html,/<script|method="post"/);
});
test('S03 connected journey preserves actual destinations, native choices and motion guard',async()=>{
 const h=renderTransformationComparison();
 assert.match(h,/sovereign-fragments/);
 assert.match(h,/sovereign-connected-trace/);
 assert.match(h,/href="#l03"/);
 for(const route of ['/demo/ivory-house','/booking-demo','/guest-demo','/workspace-demo'])assert.ok(h.includes('href="'+route+'"'));
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const s=css.slice(css.indexOf('/* SOVEREIGN S03'));
 for(const c of ['signature','heritage','metropolitan'])assert.ok(s.includes('.sovereign-direction.r2-canvas-'+c));
 assert.match(s,/@media\(prefers-reduced-motion:reduce\)/);
});
