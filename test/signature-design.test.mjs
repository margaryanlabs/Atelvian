import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from '../src/server.mjs';
import {paletteContrast,studioThemeCSS} from '../src/studio-theme-css.mjs';
import {signatureArtwork} from '../src/signature-brand.mjs';
import {renderFlagship} from '../src/experience.mjs';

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
