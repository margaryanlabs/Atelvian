import test from 'node:test';
import assert from 'node:assert/strict';
import {collections} from '../src/collections.mjs';
import {brandAsset,renderBrandStudio} from '../src/brand-studio.mjs';
import {publicPreviewEntry,publicPreviewSpecimen,verifyPublicPreviewQR,verifyLocalQR} from '../src/physical-entry.mjs';
import {renderPhysicalShowcase} from '../src/renaissance-guest.mjs';
import {createServer} from '../src/server.mjs';
test('S07 all 60 A5 vector assets are distinct and use the selected collection',()=>{
 const assets=[];
 for(const c of collections)for(const k of ['welcome','room-sign','reception','dining-card','guest-guide']){
  const a=brandAsset(c.id,k);assets.push(a.svg);
  assert.match(a.svg,/width="148mm" height="210mm"/);
  assert.match(a.svg,/FICTIONAL DESIGN SPECIMEN/);
  assert.equal(a.filename,c.id+'-'+k+'.svg');
  assert.doesNotMatch(a.svg,/<script|<foreignObject|https?:\/\/(?!www\.w3\.org)/);
 }
 assert.equal(assets.length,60);assert.equal(new Set(assets).size,60);
 assert.throws(()=>brandAsset('signature','unknown'));
 assert.match(renderBrandStudio('collection=heritage'),/\/brand-assets\/heritage\/guest-guide\.svg/);
});
test('S07 fixed HTTPS public QR matches independent reference; local retained',()=>{
 assert.equal(publicPreviewEntry,'https://atelvian-magnum-rc01.onrender.com/guest-entry');
 assert.equal(verifyPublicPreviewQR(),true);assert.equal(verifyLocalQR(),true);
 assert.match(publicPreviewSpecimen().svg,/viewBox="0 0 37 37"/);
 const h=renderPhysicalShowcase();
 assert.match(h,/public-preview-entry-qr\.svg/);assert.match(h,/local-entry-qr\.svg/);
 assert.match(h,/never grants access/);
});
test('S07 public QR and new specimens served as SVG, no private pairing',async()=>{
 const s=createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));
 try{
  const b='http://127.0.0.1:'+s.address().port;
  for(const path of ['/brand-assets/public-preview-entry-qr.svg','/brand-assets/signature/guest-guide.svg','/brand-assets/heritage/dining-card.svg']){
   const r=await fetch(b+path);assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/image\/svg\+xml/);assert.match(await r.text(),/<svg/);
  }
  const entry=await fetch(b+'/guest-entry');assert.match(await entry.text(),/No live pairing endpoint/);
 }finally{await new Promise(r=>s.close(r))}
});
