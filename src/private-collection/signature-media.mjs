import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

export const mediaRoles=Object.freeze(['hero','arrival','lobby','suite','deluxe','classic','bathroom','dining','grounds','experience','detail','evening']);
export const mediaSizes=Object.freeze([640,1280,1920]);
const validId=/^[a-z][a-z0-9-]{0,30}$/;
const hex=/^[a-f0-9]{64}$/;
const root=fileURLToPath(new URL('../../public/private-collection/concept-media/',import.meta.url));
const digest=b=>createHash('sha256').update(b).digest('hex');

// A real image, not a filename extension or an arbitrary externally hosted URL.
export function webpSize(b){
 if(b.length<30||b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP'||b.readUInt32LE(4)+8!==b.length)return null;
 const tag=b.toString('ascii',12,16),len=b.readUInt32LE(16);
 if(len>b.length-20)return null;
 if(tag==='VP8X'&&len>=10&&!(b[20]&2))return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];
 if(tag==='VP8L'&&len>=5&&b[20]===47){const v=b.readUInt32LE(21);return [(v&16383)+1,((v>>>14)&16383)+1]}
 if(tag==='VP8 '&&len>=10&&b[23]===157&&b[24]===1&&b[25]===42)return [b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];
 return null;
}
export function validatePack(id,pack,read){
 if(!validId.test(id)||!pack||pack.approved!==true||!['original-generated','licensed'].includes(pack.origin)||typeof pack.rights!=='string'||!pack.rights.trim()||!Array.isArray(pack.images)||pack.images.length!==mediaRoles.length)return null;
 const images=new Map(),hashes=new Set();
 for(const item of pack.images){
   if(!item||!mediaRoles.includes(item.role)||images.has(item.role)||!Array.isArray(item.variants)||item.variants.length!==mediaSizes.length)return null;
   const variants=new Map();let ratio;
   for(const v of item.variants){
     if(!v||!mediaSizes.includes(v.width)||variants.has(v.width)||!hex.test(v.sha256)||!Number.isInteger(v.height)||v.height<200||v.height>2500)return null;
     const name=id+'/'+item.role+'-'+v.width+'.webp';
     let bytes;try{bytes=read(name)}catch{return null}
     if(bytes.length>2*1024*1024||digest(bytes)!==v.sha256)return null;
     const size=webpSize(bytes);
     if(!size||size[0]!==v.width||size[1]!==v.height||hashes.has(v.sha256))return null;
     if(ratio&&Math.abs(size[0]/size[1]-ratio)>.02)return null;
     ratio=size[0]/size[1];hashes.add(v.sha256);variants.set(v.width,{name,width:v.width,height:v.height,sha256:v.sha256});
   }
   images.set(item.role,variants);
 }
 return {id,images,hashes,origin:pack.origin,rights:pack.rights};
}
export function buildCatalog(manifest,read){
 const catalog=new Map(),used=new Set(),files=new Map();
 for(const [id,pack] of Object.entries(manifest?.collections??{})){
   const checked=validatePack(id,pack,read);
   if(!checked||[...checked.hashes].some(h=>used.has(h)))continue;
   catalog.set(id,checked);
   for(const h of checked.hashes)used.add(h);
   for(const variants of checked.images.values())for(const v of variants.values())files.set(v.name,v);
 }
 return {catalog,files};
}
let manifest={collections:{}};
try{manifest=JSON.parse(readFileSync(join(root,'manifest.json'),'utf8'))}catch{}
const registry=buildCatalog(manifest,name=>readFileSync(join(root,name)));
export const conceptPack=id=>registry.catalog.get(id)??null;
export const conceptAsset=(id,file)=>{
 const entry=registry.files.get(id+'/'+file);
 return entry?join(root,entry.name):null;
};
