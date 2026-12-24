import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderWebsiteShowcase} from '../src/renaissance-worlds.mjs';
import {studioThemeCSS} from '../src/studio-theme-css.mjs';
import {collections} from '../src/collections.mjs';
import {designProfile} from '../src/design-engine.mjs';
import {findPublicHotel} from '../src/hotels.mjs';
test('M06 selected fictional property has matching palette, room references and full website handoff',()=>{
 const h=renderWebsiteShowcase();
 for(const id of ['signature','heritage','metropolitan']){
  const c=collections.find(x=>x.id===id),p=designProfile(id),hotel=findPublicHotel(c.slug);
  const start=h.indexOf('class="im-web-property im-web-property-'+id+'"');
  const next=h.indexOf('class="im-web-property im-web-property-',start+1);
  const part=h.slice(start,next<0?undefined:next);
  const rule=studioThemeCSS().split('\n').find(x=>x.startsWith('.sovereign .im-web-property-'+id+'{'));
  for(const k of ['paper','ink','primary','accent'])assert.ok(rule.includes('--mj-web-'+k+':'+p[k]));
  assert.doesNotMatch(part,/style="[^"]*--mj-web/);
  for(const room of hotel.rooms)assert.ok(part.includes(room.name));
  assert.ok(part.includes('href="/demo/'+c.slug+'">Visit '+c.hotel));
 }
 assert.equal((h.match(/class="mj-web-reserve-steps"/g)||[]).length,3);
 assert.match(h,/href="\/experience\?studio=collection#l05">Explore all twelve worlds/);
 assert.match(h,/Ivory House sample booking, not this hotel/);
 assert.doesNotMatch(h,/<script|method="post"/);
});
test('M06 page-specific compositions and responsive actions are scoped to the preview',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const s=css.slice(css.indexOf('/* MAJESTY M06.1'));
 assert.match(s,/#r2-web-restaurant:checked~#r2-web-desktop:checked/);
 assert.match(s,/#r2-web-gallery:checked~#r2-web-desktop:checked/);
 assert.match(s,/var\(--mj-web-paper\)/);
 assert.match(s,/@media\(max-width:699px\)/);
});
