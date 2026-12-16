import test from 'node:test';
import assert from 'node:assert/strict';
import {collections} from '../src/collections.mjs';
import {brandIdentity,brandMark,brandPalette,brandAsset,physicalContext,renderBrandStudio} from '../src/brand-studio.mjs';
import {renderBrandShowcase,renderPhysicalShowcase} from '../src/renaissance-guest.mjs';
import {verifyLocalQR,verifyPublicPreviewQR} from '../src/physical-entry.mjs';
import {readFile} from 'node:fs/promises';
const kinds=['welcome','room-sign','reception','dining-card','guest-guide'];
test('I10 twelve identities use distinct geometries and actual palette values in generated specimens',()=>{
 const identities=collections.map(c=>brandIdentity(c.id));
 assert.equal(new Set(identities.map(b=>b.geometry)).size,12);
 const geometries=identities.map(b=>brandMark(b.collection).match(/<g [^>]+>([^]*?)<\/g>/)[1]);
 assert.equal(new Set(geometries).size,12);
 for(const b of identities){
  assert.ok(b.materials&&b.typography&&b.character);
  for(const k of ['paper','ink','primary','accent'])assert.ok(brandPalette(b.collection).includes(b.palette[k]));
  for(const kind of kinds)assert.ok(brandAsset(b.collection,kind).svg.includes(geometries[identities.indexOf(b)]));
 }
 assert.throws(()=>brandIdentity('__proto__'));
});
test('I10 all twelve landing identities link to original editable assets and standalone studio',()=>{
 const h=renderBrandShowcase();
 assert.equal((h.match(/name="r2-brand"/g)||[]).length,12);
 assert.equal((h.match(/name="r2-brand"[^>]* checked>/g)||[]).length,1);
 for(const c of collections){
  assert.ok(h.includes('for="r2-brand-'+c.id+'"'));
  assert.ok(h.includes('/brand-demo?collection='+c.id));
  for(const k of kinds)assert.ok(h.includes('/brand-assets/'+c.id+'/'+k+'.svg'));
  const studio=renderBrandStudio('collection='+c.id);
  assert.match(studio,/class="im-brand-editorial"/);
  assert.equal((studio.match(/DIGITAL MOCKUP/g)||[]).length,5);
  assert.match(studio,/not a photograph of this fictional hotel/);
 }
 assert.doesNotMatch(h,/<script|method="post"/);
});
test('I10 context mockups preserve original downloadable SVG and public QR isolation',()=>{
 const h=renderPhysicalShowcase();
 assert.equal((h.match(/DIGITAL MOCKUP/g)||[]).length,5);
 for(const k of kinds){
  assert.ok(h.includes(physicalContext('signature',k)));
  assert.ok(h.includes('/brand-assets/signature/'+k+'.svg'));
 }
 assert.match(h,/never grants access/);
 assert.equal(verifyLocalQR(),true);assert.equal(verifyPublicPreviewQR(),true);
 assert.throws(()=>physicalContext('signature','unknown'));
});
test('I10 responsive collection controls expose all twelve choices and support printing original artwork',async()=>{
 const css=(await readFile(new URL('../public/styles.css',import.meta.url),'utf8')).split('/* IMPERIAL I10')[1];
 for(const c of collections){
  assert.ok(css.includes('#r2-brand-'+c.id+':checked~.r2-choice-content .r2-brand-'+c.id));
  assert.ok(css.includes('#r2-brand-'+c.id+':focus-visible'));
 }
 assert.match(css,/@media print/);
});
