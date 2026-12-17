import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderIntelligenceCore} from '../src/renaissance-finale.mjs';
test('Final Polish compact Core preserves six native choices and readable responsive styles',async()=>{
 const html=renderIntelligenceCore();
 assert.equal((html.match(/name="r2-core"/g)||[]).length,6);
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const scope=css.slice(css.indexOf('/* IMPERIAL FINAL POLISH'));
 assert.match(scope,/@media\(max-width:1100px\)/);
 assert.match(scope,/\.sv-core-network\{display:none\}/);
 assert.match(scope,/\.r2-core-node\{position:static;transform:none;[^}]*min-height:76px/);
 assert.match(scope,/\.r2-core-node strong\{font-size:1rem/);
 assert.match(scope,/\.r2-core-node small\{font-size:\.75rem/);
 assert.match(scope,/@media\(max-width:699px\)/);
});
