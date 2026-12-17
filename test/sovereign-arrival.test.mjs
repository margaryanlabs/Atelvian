import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderLanding} from '../src/render.mjs';

test('S02 cinematic stage preserves three working product destinations and honest reference labels',()=>{
 const html=renderLanding();
 const arrival=html.slice(html.indexOf('id="l01"'),html.indexOf('id="l02"'));
 for(const cls of ['sovereign-arrival','sovereign-hero-eyebrow','sovereign-laptop-screen','sovereign-laptop-base','sovereign-phone-status','sovereign-phone-home','sovereign-architect-palette','sovereign-stage-caption'])assert.ok(arrival.includes(cls),cls);
 for(const route of ['/demo/ivory-house','/guest-demo','/composer-demo','/welcome','/experience','#magnum-product'])assert.ok(arrival.includes('href="'+route+'"'),route);
 assert.match(arrival,/ivoryhouse\.example/);
 assert.match(arrival,/ILLUSTRATIVE CONCEPT/);
 assert.match(arrival,/Architectural inspiration/);
 assert.match(arrival,/fetchpriority="high"/);
 assert.doesNotMatch(arrival,/<script|<iframe|method="post"/);
});
test('S02 device composition uses responsive grid and reduced-motion guard',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const s=css.slice(css.indexOf('/* SOVEREIGN S02'));
 assert.match(s,/\.sovereign-laptop-base/);
 assert.match(s,/\.sovereign-phone-home/);
 assert.match(s,/@media\(max-width:760px\)/);
 assert.match(s,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(s,/grid-template-columns:minmax\(0,1fr\)/);
});
