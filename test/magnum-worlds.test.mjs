import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderWebsiteShowcase,renderWorlds} from '../src/renaissance-worlds.mjs';
import {collections} from '../src/collections.mjs';
import {findPublicHotel} from '../src/hotels.mjs';
import {renderHotel} from '../src/render.mjs';

test('MAGNUM M03 retains five page and two device controls',()=>{
 const html=renderWebsiteShowcase();
 for(const key of ['home','rooms','restaurant','experiences','reservations','desktop','mobile']){
  assert.ok(html.includes('id="r2-web-'+key+'"'));
  assert.ok(html.includes('for="r2-web-'+key+'"'));
 }
 assert.ok(html.includes('href="/booking-demo"'));
 assert.ok(html.includes('href="/demo/ivory-house"'));
 assert.equal((html.match(/ checked/g)??[]).length,3);
});
test('MAGNUM M03 twelve worlds link to distinct fictional hotel routes and guided setup',()=>{
 const html=renderWorlds(collections);
 assert.equal((html.match(/id="world-/g)??[]).length,12);
 for(const c of collections){
  assert.ok(html.includes('href="/?world='+c.id+'#l05"'));
  assert.ok(html.includes('href="/demo/'+c.slug+'"'));
  assert.ok(html.includes('href="/welcome?collection='+c.id+'"'));
  const hotel=findPublicHotel(c.slug);
  assert.ok(hotel);
  const page=renderHotel(hotel);
  assert.ok(page.includes('magnum-hotel-'+c.id));
  assert.ok(page.includes('href="/welcome?collection='+c.id+'"'));
  assert.ok(page.includes('No real reservations or payments'));
 }
 assert.match(html,/reused across some directions/);
});
test('MAGNUM M03 supplies a specific composition hook for every collection',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const part=css.slice(css.indexOf('/* MAGNUM M03'));
 for(const c of collections){
  assert.ok(part.includes('.magnum-hotel-'+c.id));
  assert.ok(part.includes('.r2-world-'+c.id));
 }
 assert.match(part,/#r2-web-reservations:checked/);
 assert.match(part,/#r2-web-reservations:focus-visible/);
 assert.match(part,/@media\(max-width:760px\)/);
});
