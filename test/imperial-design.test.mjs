import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderFlagship} from '../src/experience.mjs';
import {renderCommercialPage} from '../src/commercial-experience.mjs';
const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
const i02=css.slice(css.indexOf('/* IMPERIAL I02'),css.indexOf('/* IMPERIAL I03'));
test('I02 all twenty scenes have distinct editorial rhythm roles and retain original anchors',()=>{
 const h=renderFlagship();
 const actual=[...h.matchAll(/<section id="(l\d{2})" class="[^"]*" data-imperial-rhythm="([^"]+)"/g)].map(x=>[x[1],x[2]]);
 const expected=['cinematic','statement','product','product','editorial','product','statement','product','product','editorial','editorial','product','product','editorial','product','statement','product','editorial','editorial','cinematic'].map((r,i)=>['l'+String(i+1).padStart(2,'0'),r]);
 assert.deepEqual(actual,[1,2,4,5,3,10,11,15,8,9,7,6,16,12,13,14,17,18,19,20].map(i=>expected[i-1]));
 assert.equal((h.match(/class="sovereign-scene-heading"/g)||[]).length,19);
 assert.match(renderCommercialPage('/pricing'),/data-imperial-rhythm="editorial"/);
 assert.match(renderCommercialPage('/experience'),/data-imperial-rhythm="product"/);
 assert.doesNotMatch(h,/<script\b|method="post"/i);
});
test('I02 scoped visual tokens preserve approved palette and native system font fallback',()=>{
 for(const [name,value] of Object.entries({obsidian:'101412',forest:'142c25',champagne:'c5aa7d',porcelain:'f6f3ed',travertine:'ddd1bf',ink:'20241f',bronze:'937657',ivory:'fffcf6',olive:'788273',muted:'526157',botanical:'e9eee6',night:'0c1d17'}))assert.ok(i02.includes('--im-'+name+':#'+value));
 assert.match(i02,/--im-display:Georgia/);
 assert.match(i02,/--im-ui:system-ui/);
 assert.match(i02,/--im-control:48px/);
 assert.match(i02,/min-height:var\(--im-control\)/);
 assert.doesNotMatch(i02,/@import|@font-face|url\(/);
});
test('I02 editorial and product layouts use distinct responsive spacing without overriding selected panel visibility',()=>{
 for(const rhythm of ['editorial','product','statement','cinematic'])assert.ok(i02.includes('data-imperial-rhythm="'+rhythm+'"'));
 assert.match(i02,/@media\(max-width:760px\)/);
 assert.match(i02,/@media\(prefers-reduced-motion:reduce\)/);
 assert.doesNotMatch(i02,/\.r2-choice-panel\s*\{/);
 assert.match(css,/\.sovereign \.sovereign-operations \.sv-room-policy p\{color:#fffdf8\}/);
});
