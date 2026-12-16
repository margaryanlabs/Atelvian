import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderFlagship} from '../src/experience.mjs';
test('MAJESTY M02 arrival retains hero, clearly explains platform and has three product handoffs',()=>{
 const h=renderFlagship(),a=h.slice(h.indexOf('id="l01"'),h.indexOf('id="l02"'));
 assert.match(a,/one hospitality platform/);
 assert.match(a,/Sample room ready/);
 const links=a.match(/<div class="mj-arrival-handoffs"[^>]*>([\s\S]*?)<\/div>/)?.[1];
 assert.ok(links);
 for(const route of ['/demo/ivory-house','/guest-demo','/composer-demo'])assert.ok(links.includes('href="'+route+'"'));
 assert.match(a,/Free concept preview/);
});
test('MAJESTY M02 compact handoffs follow native selection with fallback',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const scope=css.slice(css.indexOf('/* MAJESTY M02'));
 for(const id of ['website','guest','architect'])assert.ok(scope.includes(':has(#im-product-'+id+':checked)'));
 assert.match(scope,/@supports not selector/);
 assert.match(scope,/min-height:64px/);
});
