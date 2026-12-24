import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderFlagship} from '../src/experience.mjs';
import {renderCommercialPage} from '../src/commercial-experience.mjs';

test('Sovereign S01 preserves the 20 scenes and establishes an editorial hierarchy',()=>{
 const html=renderFlagship();
 assert.match(html,/class="flagship grand-arrival sovereign"/);
 assert.equal((html.match(/class="sovereign-scene-heading"/g)||[]).length,19);
 for(let i=1;i<=20;i++)assert.equal(html.split('id="l'+String(i).padStart(2,'0')+'"').length,2);
 assert.match(html,/Create<\/span><span>02 \/ 20/);
 assert.match(html,/Discovery<\/span><span>10 \/ 20/);
 assert.match(html,/Hospitality<\/span><span>12 \/ 20/);
 assert.match(html,/Partnerships<\/span><span>20 \/ 20/);
 assert.match(html,/noindex,nofollow/);
 assert.doesNotMatch(html,/<script\b|method="post"/i);
 assert.doesNotMatch(renderCommercialPage('/pricing'),/class="sovereign-scene-heading"/);
});
test('S01 removes opacity animation from interactive panels but retains native selection',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const s=css.slice(css.indexOf('/* SOVEREIGN S01'));
 for(const selector of ['.r2-choice-panel','.r2-web-page','.r2-canvas-panel','.magnum-compare-panel'])assert.ok(s.includes('.sovereign '+selector));
 assert.match(s,/animation:none!important;transition:none!important;opacity:1!important/);
 assert.match(s,/min-height:48px/);
 assert.match(css,/#r2-ops-privacy:checked/);
 assert.match(css,/#r2-core-command:checked/);
 assert.match(s,/prefers-reduced-motion:reduce/);
});
