import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {collections} from '../src/collections.mjs';
import {designProfile} from '../src/design-engine.mjs';
import {studioThemeCSS} from '../src/studio-theme-css.mjs';
import {studioState,renderArchitectStudio} from '../src/architect-studio.mjs';
test('M05.2 real canvas uses all four matching collection tokens and fictional identity',()=>{
 for(const c of collections){
  const h=renderArchitectStudio('collection='+c.id),p=designProfile(c.id,'immersive');
  const rule=studioThemeCSS().split('\n').find(x=>x.startsWith('.im-full-studio .studio-hotel.'+c.id+'{'));
  assert.ok(h.includes('class="studio-hotel '+c.id+'"'));
  for(const k of ['paper','ink','primary','accent'])assert.ok(rule.includes('--mj-canvas-'+k+':'+p[k]),c.id);
  assert.doesNotMatch(h,/style="[^"]*--mj-canvas/);
  assert.ok(h.includes(c.hotel.toUpperCase()));
  assert.equal((h.match(/class="mj-token-swatch"/g)||[]).length,4);
 }
});
test('M05.2 current page retains draft on self-link; navigation and editing scope are explicit',()=>{
 const h=renderArchitectStudio('collection=heritage&page=rooms&title=Sample&layout=editorial');
 assert.match(h,/All 14 pages/);
 assert.match(h,/name="page" value="rooms"/);
 assert.match(h,/Changed: Heading · Composition/);
 const links=[...h.matchAll(/href="(\/composer-demo\?[^"]+)"[^>]*aria-current="true"/g)].map(m=>studioState(new URL(m[1].replaceAll('&amp;','&'),'https://example.test').search));
 assert.ok(links.length>=4);
 assert.ok(links.every(s=>s.slug==='rooms'&&s.title==='Sample'));
 assert.match(h,/Switching to another page opens its reference draft/);
});
test('M05.2 compact Fold workspace extends native focus controls while maintaining desktop grid',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const s=css.slice(css.indexOf('/* MAJESTY M05.2'));
 assert.match(s,/@media\(min-width:700px\) and \(max-width:1199px\)/);
 assert.match(s,/#im-full-preview:checked~\.studio-workspace/);
 assert.match(s,/var\(--mj-canvas-paper/);
});
