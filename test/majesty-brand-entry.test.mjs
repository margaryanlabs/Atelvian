import test from 'node:test';
import assert from 'node:assert/strict';
import {collections} from '../src/collections.mjs';
import {brandSpecimenGuide,renderBrandStudio,brandAsset} from '../src/brand-studio.mjs';
import {renderPhysicalShowcase} from '../src/renaissance-guest.mjs';
import {renderGuestEntry,verifyPublicPreviewQR,verifyLocalQR} from '../src/physical-entry.mjs';
test('M08.2 specimen guidance identifies all five media without changing A5 artwork',()=>{
 const h=renderPhysicalShowcase(),s=renderBrandStudio('collection=heritage');
 for(const kind of ['welcome','room-sign','reception','dining-card','guest-guide']){
  const g=brandSpecimenGuide(kind);
  assert.ok(g.placement&&g.approval);assert.equal(g.format,'148 × 210 mm · SVG');
  assert.ok(h.includes(g.placement));assert.ok(s.includes(g.placement));
  assert.match(brandAsset('heritage',kind).svg,/width="148mm" height="210mm"/);
 }
 for(const c of collections)assert.ok(s.includes('href="/brand-demo?collection='+c.id+'"'));
 assert.match(s,/No bleed, CMYK profile, outlined fonts/);
 assert.throws(()=>brandSpecimenGuide('__proto__'));
});
test('M08.2 public entry explicitly separates QR and credentials, fixed QR unchanged',()=>{
 const h=renderGuestEntry();assert.match(h,/Public entry is not private access/);assert.match(h,/No credential is issued here/);assert.match(h,/No live pairing endpoint/);
 assert.equal(verifyPublicPreviewQR(),true);assert.equal(verifyLocalQR(),true);
 assert.doesNotMatch(h,/method="post"|name="code"/);
});
