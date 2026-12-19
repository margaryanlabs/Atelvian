import test from 'node:test';
import assert from 'node:assert/strict';
import {editorialMediaCatalog,royaleDirection,royalePhoto,reserveRoomPhoto} from '../src/collections-royale.mjs';
import {renderWebsiteShowcase,renderReserveShowcase} from '../src/renaissance-worlds.mjs';
import {renderCommerceShowcase} from '../src/renaissance-command.mjs';
import {commerceMedia} from '../src/commerce-presentation.mjs';
import {arrivalPhoto} from '../src/grand-arrival.mjs';
test('I05 source-reviewed additions have unique identifiers, authors and source URLs',()=>{
 const catalog=editorialMediaCatalog();
 assert.ok(catalog.length>=21);assert.equal(new Set(catalog.map(x=>x.id)).size,catalog.length);
 const reviewed=catalog.filter(x=>x.review==='source-and-image-reviewed');
 assert.equal(reviewed.length,8);
 for(const item of reviewed){
  assert.ok(item.author);assert.match(item.source,/^https:\/\/unsplash\.com\/photos\//);
  const h=royalePhoto(item.key);assert.ok(h.includes(item.id));assert.ok(h.includes(item.source));assert.match(h,/loading="lazy"/);
 }
 assert.ok(arrivalPhoto.url.includes(catalog.find(x=>x.key==='resortSunset').id));
});
test('I05 dining and accommodation show subject-matched media; remaining shared references disclosed',()=>{
 assert.match(renderWebsiteShowcase(),/data-media-key="diningHall"/);
 assert.match(renderWebsiteShowcase(),/data-media-key="quietCourt"/);
 assert.equal(royaleDirection('metropolitan').interior,'urbanRoom');
 assert.equal(royaleDirection('heritage').interior,'classicRoom');
 assert.equal(royaleDirection('nordic').interior,'minimalRoom');
 assert.equal(reserveRoomPhoto('residence'),'urbanRoom');
 assert.match(renderReserveShowcase(),/data-media-key="urbanRoom"/);
});
test('I05 services use three editorial references with offline-readable original vector alternative',()=>{
 const h=renderCommerceShowcase();
 for(const key of ['morningTable','transferArrival','suite'])assert.ok(h.includes('data-media-key="'+key+'"'));
 for(const key of ['breakfast','transfer','late_checkout']){
  const media=commerceMedia(key);assert.match(media,/Not the actual service, vehicle or room/);
  assert.match(media,/View original service illustration/);assert.match(media,/<svg/);
 }
 assert.throws(()=>commerceMedia('__proto__'));
 assert.match(h,/No real order/);
});
test('R09 informative studio subjects retain source limits and decorative alternatives',()=>{
 for(const item of editorialMediaCatalog()){
  assert.ok(item.subject?.trim());
  assert.equal(item.propertyRights,'not confirmed');
  assert.match(royalePhoto(item.key),/alt=""/);
  const html=royalePhoto(item.key,{describe:true});
  assert.match(html,/alt="Editorial reference — [^"]+"/);
  assert.doesNotMatch(html,/undefined|onerror=|<script/i);
 }
 const preview=renderWebsiteShowcase();
 assert.equal((preview.match(/alt="Editorial reference — /g)??[]).length,18);
 assert.match(preview,/formaction="\/#l04">Retry preview/);
});
