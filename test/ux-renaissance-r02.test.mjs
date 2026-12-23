import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderFlagship} from '../src/experience.mjs';
import {renderCommercialPage} from '../src/commercial-experience.mjs';
import {renderMajestyNavigation} from '../src/majesty-navigation.mjs';

test('Signature opens with one discovery link, then philosophy and both product routes',()=>{
 const h=renderFlagship(),hero=h.slice(h.indexOf('class="magnum-arrival-scene"'),h.indexOf('id="magnum-product"'));
 assert.equal((hero.match(/<h1>/g)||[]).length,1);
 const copy=hero.slice(hero.indexOf('class="ga-hero-copy'),hero.indexOf('id="philosophy"'));
 assert.deepEqual([...copy.matchAll(/href="([^"]+)"/g)].map(x=>x[1]),['#philosophy']);
 assert.ok(copy.includes('A new digital standard for independent hotels.'));
 assert.ok(copy.includes('Discover ATELVIAN'));
 assert.ok(hero.includes('Exceptional hotels deserve <em>exceptional digital experiences.</em>'));
 assert.match(hero,/data-media-key="stone"[\s\S]*loading="lazy"/);
 const product=h.slice(h.indexOf('id="magnum-product"'),h.indexOf('id="l02"'));
 const actions=product.match(/<div class="ga-actions">([\s\S]*?)<\/div>/)[1];
 assert.deepEqual([...actions.matchAll(/href="([^"]+)"/g)].map(x=>x[1]),['/welcome','/experience']);
 assert.match(hero,/href="#magnum-product"/);
 assert.doesNotMatch(hero,/sovereign-hero-coordinate|magnum-arrival-index/);
 assert.doesNotMatch(h,/class="[^"]*r2-arrival-band/);
 assert.match(hero,/fetchpriority="high"/);
 assert.match(hero,/Roberto Nickson/);
});
test('R02 chapter actions lead forwards to design, operations, growth and discovery, while index retains all 20',()=>{
 const h=renderMajestyNavigation(),acts=h.match(/<nav class="mj-chapter-acts"[^>]*>([\s\S]*?)<\/nav>/)[1];
 assert.deepEqual([...acts.matchAll(/href="([^"]+)"/g)].map(x=>x[1]),['#l03','#l15','#l08','#l17']);
 const index=h.match(/<nav aria-label="All twenty sections"[^>]*>([\s\S]*?)<\/nav>/)[1];
 assert.deepEqual([...index.matchAll(/href="([^"]+)"/g)].map(x=>x[1]),[...renderFlagship().matchAll(/<section id="(l\d{2})"/g)].map(m=>'#'+m[1]));
 assert.match(h,/href="\/experience"/);
});
test('R02 experience hub exposes all eight direct route cards before the guided hotel tour',()=>{
 const h=renderCommercialPage('/experience');
 const nav=h.match(/<nav class="ux-experience-grid"[^>]*>([\s\S]*?)<\/nav>/)[1];
 const links=[...nav.matchAll(/href="([^"]+)"/g)].map(x=>x[1]);
 assert.deepEqual(links,['/composer-demo','/demo/ivory-house','/booking-demo','/brand-demo','/guest-demo','/workspace-demo','/staff-demo','/growth-demo']);
 assert.ok(h.indexOf('class="ux-experience-grid"')<h.indexOf('id="living-hotel"'));
 assert.equal((h.match(/<h1>/g)||[]).length,1);
 assert.match(h,/fictional hotel data; no live bookings, payments or service requests/);
 assert.match(h,/href="#living-hotel"/);
 assert.doesNotMatch(h,/<script|<form[^>]+method="post"/);
});
test('R02 guided tour preserves query selection, and public preview does not advertise disabled account',()=>{
 const h=renderCommercialPage('/experience','?space=service');
 // Original renderer controls its own selection; compare the exact selected link on both approaches.
 assert.match(h,/class="living-selector"/);
 assert.match(h,/href="\/experience\?space=service#living-hotel" aria-current="true"/);
 assert.match(h,/From request to room ready\./);
 assert.doesNotMatch(h,/href="\/account\/login"/);
 assert.match(renderCommercialPage('/experience','',{accountEnabled:true}),/href="\/account\/login"/);
});
test('R02 styles remain scoped, adapt for narrow and unfolded widths and respect reduced motion',async()=>{
 const css=await readFile(new URL('../public/ux-refinement.css',import.meta.url),'utf8');
 const r=css.slice(css.indexOf('/* UX R02'));
 assert.match(r,/\.sovereign \.sovereign-arrival/);
 assert.match(r,/@media\(max-width:960px\)/);
 assert.match(r,/@media\(max-width:699px\)/);
 assert.match(r,/@media\(max-width:420px\)/);
 assert.match(r,/min-height:52px/);
 assert.match(r,/focus-visible/);
 assert.match(r,/@media\(prefers-reduced-motion:reduce\)/);
});
