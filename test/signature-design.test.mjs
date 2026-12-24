import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from '../src/server.mjs';
import {paletteContrast,studioThemeCSS} from '../src/studio-theme-css.mjs';
import {signatureArtwork} from '../src/signature-brand.mjs';
import {renderFlagship} from '../src/experience.mjs';

import {renderCommercialPage} from '../src/commercial-experience.mjs';
import {collections} from '../src/collections.mjs';
import {findPublicHotel} from '../src/hotels.mjs';

test('Signature tokens ship in the existing style bundle with accessible foreground pairs',()=>{
 const css=studioThemeCSS();
 const palette=Object.fromEntries([...css.matchAll(/--av-([a-z]+):(#[0-9A-F]{6});/g)].map(([,k,v])=>[k,v]));
 assert.deepEqual(palette,{ivory:'#F7F4EF',carbon:'#22251F',olive:'#555F4B',stone:'#E6E0D4',sage:'#A6A98F'});
 for(const color of [palette.olive,palette.carbon])assert.ok(paletteContrast(color,palette.ivory)>=4.5);
 for(const cols of [4,8,12])assert.ok(css.includes('--av-cols:'+cols+';'));
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/:focus-visible/);
 assert.doesNotMatch(css,/@import|url\(https?:/);
});

test('The public artwork is available via the existing SVG handler, without expanding hotel exports',async t=>{
 const s=createServer();
 await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve));
 t.after(()=>new Promise(resolve=>s.close(resolve)));
 const base='http://127.0.0.1:'+s.address().port;
 const html=renderFlagship();
 for(const kind of ['mark','social']){
  const path='/brand-assets/atelvian/'+kind+'.svg';
  assert.ok(html.includes(path));
  const response=await fetch(base+path);
  assert.equal(response.status,200);
  assert.match(response.headers.get('content-type'),/^image\/svg\+xml/);
  const svg=await response.text();
  assert.equal(svg,signatureArtwork(kind).svg);
  assert.doesNotMatch(svg,/<script|foreignObject|href=/i);
 }
 assert.equal((await fetch(base+'/brand-assets/atelvian/welcome.svg')).status,404);
 assert.equal((await fetch(base+'/brand-assets/signature/social.svg')).status,404);
 assert.equal(readFileSync(new URL('../public/private-collection/mark.svg',import.meta.url),'utf8').trim(),signatureArtwork('mark').svg);
 for(const n of [192,512]){
  const icon=readFileSync(new URL('../public/stay-'+n+'.png',import.meta.url));
  assert.equal(icon.readUInt32BE(16),n);
  assert.equal(icon.readUInt32BE(20),n);
 }
});

test('Signature comparison keeps one hotel, the same editorial images and an operable destination',()=>{
 const html=renderFlagship(),hotel=findPublicHotel('ivory-house');
 const proofs=[...html.matchAll(/<div class="av-proof">([\s\S]*?)<details class="av-more">/g)];
 assert.equal(proofs.length,2);
 assert.equal(proofs[0][1],proofs[1][1]);
 for(const fact of [hotel.name,hotel.city,hotel.tagline,'href="/demo/'+hotel.slug+'"','data-media-key="lounge"','data-media-key="suite"'])assert.ok(proofs[0][1].includes(fact));
 for(const side of ['before','after'])assert.ok(html.includes('for="magnum-compare-'+side+'"'));
 assert.match(html,/Illustrative comparison of a fictional hotel/);
 assert.match(html,/Card concept/);
});

test('Signature cover edit, complete collection and saved collection links remain separate',()=>{
 const home=renderFlagship();
 const ids=h=>[...h.matchAll(/id="world-([^"]+)"/g)].map(m=>m[1]);
 const pick=['signature','heritage','metropolitan','mediterranean'];
 assert.deepEqual(ids(home),pick);
 assert.ok(!home.includes('class="magnum-world-index"'));
 assert.match(home,/href="\/experience\?studio=collection#l05"/);
 const covers=home.split('class="av-selection"')[1].split('class="av-all"')[0];
 for(const id of pick)assert.ok(covers.includes('href="/demo/'+collections.find(c=>c.id===id).slug+'">Open concept'));
 const library=renderCommercialPage('/experience','studio=collection&world=heritage');
 assert.deepEqual(ids(library).sort(),collections.map(c=>c.id).sort());
 assert.match(library,/id="im-world-heritage" checked/);
 assert.deepEqual(ids(renderFlagship('world=alpine')),['alpine']);
 assert.deepEqual(ids(renderFlagship('world=unknown')),['signature']);
});

test('ARCHITECT presents the brief on the Flagship and keeps the interactive inspector in the studio',()=>{
 const home=renderFlagship(),studio=renderCommercialPage('/experience','studio=architect');
 assert.match(home,/Your hotel\. Your identity\./);
 assert.match(home,/href="\/composer-demo\?collection=signature&amp;direction=editorial&amp;page=home/);
 assert.match(home,/href="\/experience\?studio=architect#l03"/);
 assert.doesNotMatch(home,/class="r2-studio-grid"/);
 assert.match(studio,/class="r2-studio-grid"/);
 assert.match(studio,/href="\/#l03"/);
 assert.equal((studio.match(/name="li-architect"/g)||[]).length,3);
 assert.doesNotMatch(home+studio,/<iframe|<script|method="post"/i);
});
