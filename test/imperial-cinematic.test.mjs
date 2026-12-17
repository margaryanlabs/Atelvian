import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderFlagship} from '../src/experience.mjs';
import {renderFinale} from '../src/renaissance-finale.mjs';
const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
const i04=css.slice(css.indexOf('/* IMPERIAL I04'));
test('I04 compact native menu retains desktop and mobile routes without scripts',()=>{
 const h=renderFlagship(),menu=h.match(/<details class="im-mobile-menu">([\s\S]*?)<\/details>/)?.[1];
 assert.ok(menu);assert.match(menu,/<summary>/);
 for(const href of ['/#l04','/#l08','/#l15','/#l17','/pricing','/experience'])assert.ok(menu.includes('href="'+href+'"'));
 assert.doesNotMatch(menu,/href="\/account\/login"/);
 const enabledMenu=renderFlagship('',{accountEnabled:true}).match(/<details class="im-mobile-menu">([\s\S]*?)<\/details>/)?.[1];
 assert.match(enabledMenu,/href="\/account\/login"/);
 assert.match(h,/href="\/welcome"/);assert.doesNotMatch(h,/<script\b/);
});
test('I04 three product selectors preserve real destinations and original hero image contract',()=>{
 const h=renderFlagship();const arrival=h.slice(h.indexOf('id="l01"'),h.indexOf('id="l02"'));
 for(const id of ['website','guest','architect']){
  assert.ok(arrival.includes('id="im-product-'+id+'"'));
  assert.ok(arrival.includes('for="im-product-'+id+'"'));
  assert.ok(i04.includes('#im-product-'+id+':checked~.r2-stage-devices'));
 }
 for(const href of ['/demo/ivory-house','/guest-demo','/composer-demo'])assert.ok(arrival.includes('href="'+href+'"'));
 assert.match(arrival,/fetchpriority="high"/);
 assert.match(arrival,/Architectural inspiration/);
 assert.match(i04,/@media\(prefers-reduced-motion:reduce\)/);
});
test('I04 closing manifesto preserves commercial disclosure and actions',()=>{
 const h=renderFinale();
 assert.match(h,/Your hotel\. Your identity\. <em>Your future\.<\/em>/);
 assert.match(h,/Independent by nature\. Intelligent by design\./);
 assert.match(h,/No card · No live transactions/);
 assert.match(h,/href="\/welcome"/);assert.match(h,/href="\/request-demo"/);
});
