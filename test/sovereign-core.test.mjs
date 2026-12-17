import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderIntelligenceCore} from '../src/renaissance-finale.mjs';
test('S11 six selectable engines each have a connection and a distinct reference specimen',()=>{
 const h=renderIntelligenceCore();
 assert.equal((h.match(/class="sv-core-connection sv-core-line-/g)||[]).length,6);
 assert.equal((h.match(/class="sv-core-specimen"/g)||[]).length,6);
 assert.equal((h.match(/class="sv-core-trace-steps"/g)||[]).length,6);
 for(const id of ['architect','reserve','synapse','command','aurora','horizon']){
  assert.ok(h.includes('sv-core-line-'+id));
  assert.ok(h.includes('for="r2-core-'+id+'"'));
  assert.ok(h.includes('r2-choice-panel r2-core-'+id));
 }
 assert.match(h,/CONCEPTUAL CORE/);
 assert.match(h,/Evidence capture \(planned\)/);
 assert.match(h,/live model orchestration/);
 assert.doesNotMatch(h,/<script|<iframe|method="post"/);
});
test('S11 selected relationship highlights are available for every native radio control',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const scope=css.slice(css.indexOf('/* SOVEREIGN S11'));
 for(const id of ['architect','reserve','synapse','command','aurora','horizon']){
  assert.ok(scope.includes('#r2-core-'+id+':checked~.sv-core-map .sv-core-line-'+id));
 }
 assert.match(scope,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(scope,/animation:none!important/);
 assert.match(scope,/@media\(max-width:760px\)/);
});
