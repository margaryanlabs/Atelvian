import test from 'node:test';
import assert from 'node:assert/strict';
import {renderTransformation,renderTransformationComparison} from '../src/grand-arrival.mjs';
import {readFile} from 'node:fs/promises';
test('MAJESTY transformation has three native choices, independent comparison and real handoffs',()=>{
 const h=renderTransformation(),c=renderTransformationComparison();
 assert.equal((h.match(/name="mj-transform-direction"/g)||[]).length,3);
 assert.equal((h.match(/ checked>/g)||[]).length,1);
 assert.equal((h.match(/<li>/g)||[]).length,9);
 for(const id of ['create','operate','grow'])assert.ok(h.includes('for="mj-transform-'+id+'"'));
 for(const href of ['/composer-demo','/booking-demo','/guest-demo','/workspace-demo','/growth-demo','#l16'])assert.ok(h.includes('href="'+href+'"'));
 assert.doesNotMatch(c,/mj-transform-direction/);
 assert.match(h,/not live connected hotel activity/);
});
test('MAJESTY transformation style selects one panel and preserves native focus',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const s=css.slice(css.indexOf('/* MAJESTY M02.2'));
 for(const id of ['create','operate','grow']){
  assert.ok(s.includes('#mj-transform-'+id+':checked~.mj-transform-panels'));
  assert.ok(s.includes('#mj-transform-'+id+':focus-visible'));
 }
 assert.match(s,/min-height:56px/);
});
