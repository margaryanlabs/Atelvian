import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('I15 browser gate explicitly covers all scenes, Fold dimensions and visible media',async()=>{
 const source=await readFile(new URL('../scripts/verify-magnum-browser.mjs',import.meta.url),'utf8');
 assert.match(source,/i<=20/);
 assert.match(source,/\[390,829,1440\]/);
 assert.match(source,/width===829\?690/);
 assert.match(source,/captureBeyondViewport:true/);
 assert.match(source,/x\.decode\(\)/);
 assert.match(source,/Input\.dispatchKeyEvent/);
 assert.match(source,/Runtime\.exceptionThrown/);
 assert.match(source,/no INP claim/);
});
