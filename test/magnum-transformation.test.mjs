import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderTransformationComparison} from '../src/grand-arrival.mjs';
import {renderLivingArchitect} from '../src/landing-intelligence.mjs';

test('MAGNUM M02 comparison exposes two native choices and retained demo destinations',()=>{
 const html=renderTransformationComparison();
 for(const key of ['before','after']){
  assert.ok(html.includes('id="magnum-compare-'+key+'"'));
  assert.ok(html.includes('for="magnum-compare-'+key+'"'));
 }
 assert.equal((html.match(/name="magnum-transformation"[^>]* checked/g)??[]).length,1);
 assert.equal((html.match(/name="sc-page"[^>]* checked/g)??[]).length,1);
 assert.equal((html.match(/name="sc-page"/g)??[]).length,6);
 for(const route of ['/demo/ivory-house','/booking-demo','/guest-demo','/workspace-demo'])assert.ok(html.includes('href="'+route+'"'));
 assert.match(html,/fictional hotel/);
});
test('MAGNUM M02 Architect exposes three directions, four swatches per direction and guided handoff',()=>{
 const html=renderLivingArchitect();
 for(const key of ['signature','heritage','metropolitan']){
  assert.ok(html.includes('id="r2-direction-'+key+'"'));
  assert.ok(html.includes('for="r2-direction-'+key+'"'));
  for(let i=0;i<4;i++)assert.ok(html.includes(key+'-swatch-'+i));
  assert.ok(html.includes('collection='+key));
 }
 assert.equal((html.match(/name="li-architect"[^>]* checked>/g)??[]).length,1);
 assert.match(html,/Scripted demonstration/);
 assert.match(html,/No live AI response/);
 assert.match(html,/href="\/composer-demo"/);
});
test('MAGNUM M02 styles link native controls and retain motion and narrow viewport safeguards',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const part=css.slice(css.indexOf('/* MAGNUM M02'));
 for(const key of ['before','after']){
  assert.ok(part.includes('#magnum-compare-'+key+':checked'));
  assert.ok(part.includes('#magnum-compare-'+key+':focus-visible'));
 }
 assert.match(part,/@media\(max-width:760px\)/);
 assert.match(part,/@media\(prefers-reduced-motion:reduce\)/);
});
