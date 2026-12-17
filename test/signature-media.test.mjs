import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {mediaRoles,mediaSizes,webpSize,validatePack,buildCatalog,conceptPack,conceptAsset} from '../src/private-collection/signature-media.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
// Structural header fixtures only. Browser decoding is a separate acceptance gate.
function header(w,h,index){
 const b=Buffer.alloc(32);
 b.write('RIFF',0);b.writeUInt32LE(24,4);b.write('WEBPVP8X',8);b.writeUInt32LE(12,16);
 b.writeUIntLE(w-1,24,3);b.writeUIntLE(h-1,27,3);b.writeUInt16LE(index,30);
 return b;
}
function fixture(){
 const files=new Map();let i=0;
 const images=mediaRoles.map(role=>({role,variants:mediaSizes.map(width=>{
  const height=width*3/4,b=header(width,height,++i);
  files.set('signature/'+role+'-'+width+'.webp',b);
  return {width,height,sha256:hash(b)};
 })}));
 return {pack:{approved:true,origin:'original-generated',rights:'Test fixture only',images},read:name=>{if(!files.has(name))throw Error('Missing');return files.get(name)}};
}
test('signature media checks existing WebP header and rejects nonimage input',()=>{
 const existing=readFileSync(new URL('../public/private-collection/villa.webp',import.meta.url));
 assert.ok(webpSize(existing)?.every(n=>n>0));
 assert.equal(webpSize(Buffer.from('not an image')),null);
 const animated=header(640,480,1);animated[20]=2;assert.equal(webpSize(animated),null);
});
test('signature media registration accepts only complete approved packs with matching sizes and hashes',()=>{
 const {pack,read}=fixture();
 assert.equal(validatePack('signature',pack,read).images.size,12);
 assert.equal(buildCatalog({collections:{signature:pack}},read).files.size,36);
 for(const mutate of [p=>p.approved=false,p=>p.rights='',p=>p.origin='unknown',p=>p.images.pop(),p=>p.images[0].role='bad',p=>p.images[0].variants.pop(),p=>p.images[0].variants[0].sha256='0'.repeat(64),p=>p.images[0].variants[0].height++,p=>p.images[1]=p.images[0]]){
  const invalid=structuredClone(pack);mutate(invalid);
  assert.equal(validatePack('signature',invalid,read),null);
 }
 assert.equal(validatePack('../escape',pack,read),null);
 assert.equal(validatePack('signature',pack,()=>{throw Error('missing')}),null);
 assert.equal(buildCatalog({collections:{signature:pack,imperial:pack}},name=>read(name.replace('imperial/','signature/'))).catalog.size,1);
 assert.equal(buildCatalog({collections:{}},read).files.size,0);
 assert.equal(conceptPack('../escape'),null);
 assert.equal(conceptAsset('signature','../manifest.json'),null);
});

import {reviewedEditions,editionData} from '../src/private-collection/editions.mjs';
import {conceptIds} from '../src/private-collection/renaissance-design.mjs';
test('Atelier artwork is separate from photography and requires a reviewed digest',()=>{
 const bytes=editionData('signature.webp');
 for(const id of conceptIds)assert.deepEqual(webpSize(editionData(id+'.webp')),[756,500]);
 const asset={origin:'original-generated',rights:'test',approved:true,sha256:hash(bytes)};
 assert.equal(reviewedEditions({'mark-google.webp':asset,'../a.webp':asset,'a.webp':{...asset,approved:false}},()=>bytes).size,0);
 assert.equal(reviewedEditions({'a.webp':asset},()=>editionData('alpine.webp')).size,0);
 assert.equal(editionData('manifest.json'),undefined);
});
