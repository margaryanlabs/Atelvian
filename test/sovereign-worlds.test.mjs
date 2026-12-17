import test from 'node:test';
import assert from 'node:assert/strict';
import {collections} from '../src/collections.mjs';
import {royaleDirection,royalePhoto} from '../src/collections-royale.mjs';
import {renderWorlds} from '../src/renaissance-worlds.mjs';
import {findPublicHotel} from '../src/hotels.mjs';
import {renderHotel} from '../src/render.mjs';
test('S04 every collection has a distinct credited cover and preserves the matching hotel hero',()=>{
 const keys=collections.map(c=>royaleDirection(c.id).hero);
 assert.equal(new Set(keys).size,12);
 const images=keys.map(k=>royalePhoto(k));
 const urls=images.map(h=>h.match(/<img src="([^"]+)"/)[1]);
 assert.equal(new Set(urls).size,12);
 for(const [i,c] of collections.entries()){
  const cover=images[i];
  assert.match(cover,/Editorial inspiration/);
  assert.match(cover,/https:\/\/unsplash\.com\/photos\//);
  const id=urls[i].split('?')[0];
  assert.ok(renderHotel(findPublicHotel(c.slug)).includes(id),c.id);
 }
});
test('S04 compact library keeps every collection and its optional design details',()=>{
 const html=renderWorlds(collections);
 assert.equal((html.match(/<details class="sovereign-world-notes">/g)||[]).length,12);
 assert.match(html,/Twelve distinct credited cover references/);
 for(const c of collections){
  assert.ok(html.includes('href="/demo/'+c.slug+'"'));
  assert.ok(html.includes('href="/welcome?collection='+c.id+'"'));
 }
});
