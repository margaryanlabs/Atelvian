import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('MAJESTY M01 preserves separate editorial, statement and product hierarchy',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const scope=css.slice(css.indexOf('/* MAJESTY M01'));
 for(const rhythm of ['editorial','statement','product'])assert.ok(scope.includes('data-imperial-rhythm="'+rhythm+'"'));
 assert.match(scope,/text-wrap:balance/);
 assert.match(scope,/font-size:clamp\(1rem,1\.2vw,1\.125rem\)/);
 assert.match(scope,/@media\(max-width:699px\)/);
});

test('MAJESTY mastheads share one metadata band without hiding chapter or label',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const start=css.indexOf('/* MAJESTY M01 — editorial masthead');
 const end=css.indexOf('/* MAJESTY M02',start);
 const scope=css.slice(start,end<0?undefined:end);
 assert.match(scope,/grid-template-areas:"chapter label" "headline headline"/);
 assert.match(scope,/max-width:1440px/);
 assert.match(scope,/grid-area:chapter/);
 assert.match(scope,/grid-area:label/);
 assert.match(scope,/grid-area:headline/);
 assert.match(scope,/font-size:\.75rem/);
 assert.doesNotMatch(scope,/display:none|visibility:hidden/);
 const browser=await readFile(new URL('../scripts/verify-magnum-browser.mjs',import.meta.url),'utf8');
 assert.match(browser,/mastheads\.length===19/);
});
