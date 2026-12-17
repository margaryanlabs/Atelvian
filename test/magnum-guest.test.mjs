import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderGuestShowcase,renderConciergeShowcase,renderPhysicalShowcase,renderBrandShowcase} from '../src/renaissance-guest.mjs';
import {guestPreviewState} from '../src/guest-experience.mjs';
import {verifyLocalQR,demoEntry} from '../src/physical-entry.mjs';

test('M05 guest experience exposes five navigation choices and privacy route',()=>{
 const html=renderGuestShowcase();
 for(const key of ['home','concierge','dining','requests','hotel']){
  assert.ok(html.includes('id="r2-guest-'+key+'"'));
  assert.ok(html.includes('for="r2-guest-'+key+'"'));
  assert.ok(html.includes('r2-choice-panel r2-guest-'+key+'"'));
 }
 assert.equal(guestPreviewState('view=home&dnd=1').dnd,true);
 assert.match(html,/view=home&amp;dnd=1/);
 assert.match(html,/No guest identity or real service requests/);
});
test('M05 Synapse presents five linked example stages, not live notifications',()=>{
 const html=renderConciergeShowcase();
 for(let i=0;i<5;i++)assert.ok(html.includes('view=requests&amp;service=cleaning&amp;step='+i));
 assert.match(html,/SYNAPSE · SCRIPTED EXAMPLE/);
 assert.match(html,/No live AI/);
});
test('M05 printed materials preserve isolated entry and collection routes',()=>{
 const physical=renderPhysicalShowcase(),brand=renderBrandShowcase();
 assert.equal(verifyLocalQR(),true);
 assert.equal(demoEntry,'http://127.0.0.1:3000/guest-entry');
 assert.match(physical,/not a phone-reachable hotel address/);
 assert.match(physical,/NFC and physical scan testing remain pending/);
 for(const id of ['signature','heritage','metropolitan']){
  for(const kind of ['welcome','room-sign','reception'])assert.ok(brand.includes('/brand-assets/'+id+'/'+kind+'.svg'));
  assert.ok(brand.includes('/brand-demo?collection='+id));
 }
});
test('M05 guide tab has visibility and keyboard focus rules',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 assert.match(css,/#r2-guest-hotel:checked/);
 assert.match(css,/#r2-guest-hotel:focus-visible/);
});
