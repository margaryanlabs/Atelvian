import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderFlagship} from '../src/experience.mjs';
const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
const i03=css.slice(css.indexOf('/* IMPERIAL I03'),css.indexOf('/* IMPERIAL I04'));
test('I03 width-aware reference interfaces preserve existing native controls and use paired layouts',()=>{
 const h=renderFlagship();
 for(const className of ['ux-web-form','r2-web-controls','sovereign-guest-stage','sv-synapse-pair','r2-command-shell','r2-ops-pair','sv-search-layout','sv-discovery-layout','r2-core-choice'])assert.ok(h.includes(className));
 assert.match(i03,/@media\(min-width:700px\) and \(max-width:1100px\)/);
 for(const selector of ['.sovereign-studio .r2-studio-grid','.sovereign-guest-stage','.sv-synapse-pair','.sovereign-command .r2-command-shell','.sovereign-operations .r2-ops-pair','.sv-search-layout','.sovereign-core .r2-core-choice'])assert.ok(i03.includes(selector));
 assert.doesNotMatch(i03,/\.r2-choice-panel\s*\{/);
 assert.doesNotMatch(h,/<script\b/);
});
test('I03 standalone team and guest navigation remains visible with safe-area and short-height accommodation',()=>{
 assert.match(i03,/\.sovereign-team \.team-nav\{display:grid/);
 assert.match(i03,/\.sovereign-stay \.stay-nav\{overflow:visible/);
 assert.match(i03,/env\(safe-area-inset-bottom,0px\)/);
 assert.match(i03,/@media\(max-height:500px\) and \(max-width:1100px\)/);
 assert.match(i03,/\.sovereign-stay \.stay-nav\{position:static\}/);
});
test('I03 browser acceptance exercises native selection through folded-width simulation',async()=>{
 const script=await readFile(new URL('../scripts/verify-magnum-browser.mjs',import.meta.url),'utf8');
 assert.match(script,/I03 paired layouts/);
 assert.match(script,/I03 narrow layouts/);
 assert.match(script,/I03 all role or guest actions visible/);
 assert.match(script,/\[829,390\]/);
 assert.match(script,/JSON.stringify\(before\)===JSON.stringify\(after\)/);
});
