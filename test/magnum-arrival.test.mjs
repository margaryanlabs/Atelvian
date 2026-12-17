import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderLanding} from '../src/render.mjs';

test('MAGNUM arrival preserves 20 scenes and linked product experiences',()=>{
 const html=renderLanding();
 for(let i=1;i<=20;i++)assert.equal((html.match(new RegExp('id="l'+String(i).padStart(2,'0')+'"','g'))??[]).length,1);
 assert.match(html,/class="[^"]*magnum-arrival/);
 assert.ok(html.indexOf('class="magnum-arrival-scene"')<html.indexOf('id="magnum-product"'));
 assert.match(html,/href="#magnum-product"/);
 const arrival=html.slice(html.indexOf('id="l01"'),html.indexOf('id="l02"'));
 for(const route of ['/welcome','/experience','/demo/ivory-house','/guest-demo','/composer-demo','#l03','#l08','#l15']){
   assert.ok(arrival.includes('href="'+route+'"'),route);
 }
 assert.match(arrival,/fetchpriority="high"/);
 assert.match(arrival,/Illustrative|ILLUSTRATIVE/);
 assert.match(html,/<meta name="robots" content="noindex,nofollow">/);
});
test('MAGNUM styling has scoped mobile and reduced motion rules',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const magnum=css.slice(css.indexOf('/* MAGNUM M01'));
 assert.match(magnum,/\.magnum-arrival/);
 assert.match(magnum,/@media\(max-width:760px\)/);
 assert.match(magnum,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(magnum,/animation:none!important/);
});
