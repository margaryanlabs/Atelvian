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
