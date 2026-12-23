import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderMajestyNavigation,renderMajestyActEntry,majestyChapters} from '../src/majesty-navigation.mjs';
import {renderFlagship} from '../src/experience.mjs';
import {renderCommercialPage} from '../src/commercial-experience.mjs';
test('MAJESTY four acts cover exactly twenty original scenes in order',()=>{
 const expected=Array.from({length:20},(_,i)=>'l'+String(i+1).padStart(2,'0'));
 expected.splice(4,0,...expected.splice(2,1));
 assert.deepEqual(majestyChapters.flatMap(c=>c.scenes.map(s=>s[0])),expected);
 const h=renderMajestyNavigation();
 assert.match(h,/<details class="mj-chapter-index">/);
 for(const id of expected)assert.ok(h.includes('href="#'+id+'"'));
 assert.doesNotMatch(h,/<script|onclick=/);
 for(const id of ['l08','l15','l17'])assert.match(renderMajestyActEntry(id),/href="#mj-chapter-directory"/);
 assert.equal(renderMajestyActEntry('l02'),'');
});
test('MAJESTY directory appears only on flagship, after arrival and before transformation',()=>{
 const h=renderFlagship();
 assert.ok(h.indexOf('id="l01"')<h.indexOf('id="mj-chapter-directory"'));
 assert.ok(h.indexOf('id="mj-chapter-directory"')<h.indexOf('id="l02"'));
 assert.equal((h.match(/class="mj-act-entry"/g)||[]).length,3);
 for(const route of ['/pricing','/experience'])assert.doesNotMatch(renderCommercialPage(route),/id="mj-chapter-directory"/);
});
test('MAJESTY optional scroll progress uses actual scroll timeline and reduced motion fallback',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const s=css.slice(css.indexOf('/* MAJESTY M03'));
 assert.match(s,/\.mj-scroll-progress\{display:none\}/);
 assert.match(s,/@supports \(animation-timeline:scroll\(root block\)\)/);
 assert.match(s,/@media\(prefers-reduced-motion:no-preference\)/);
 assert.match(s,/animation-timeline:scroll\(root block\)/);
});
