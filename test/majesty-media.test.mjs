import test from 'node:test';
import assert from 'node:assert/strict';
import {editorialMediaCatalog,editorialCollectionCoverage,royalePhoto} from '../src/collections-royale.mjs';
test('MAJESTY M04 distinct primary interiors for all twelve worlds and source review separated from image acceptance',()=>{
 const coverage=editorialCollectionCoverage(),catalog=editorialMediaCatalog();
 assert.equal(coverage.length,12);
 assert.equal(new Set(coverage.map(x=>x.hero)).size,12);
 assert.equal(new Set(coverage.map(x=>x.interior)).size,12);
 assert.equal(catalog.length,35);
 const added=catalog.filter(x=>x.review==='source-page-reviewed-image-pending');
 assert.equal(added.length,14);
 for(const x of added){
  assert.match(x.source,/^https:\/\/unsplash\.com\/photos\//);
  assert.equal(x.sourceChecked,'2026-12-16');
  assert.equal(x.imageCheck,'pending');
  assert.equal(x.propertyRights,'not confirmed');
  assert.match(x.license,/Unsplash License/);
  assert.ok(royalePhoto(x.key).includes(x.id));
  assert.ok(royalePhoto(x.key).includes(x.source));
 }
});
