import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {collectionIds} from '../src/collections.mjs';
import {mediaRoles,mediaSizes,webpSize,buildCatalog} from '../src/private-collection/signature-media.mjs';

// Offline operator action. Approval and rights are explicit inputs, not automated claims.
const [id,origin,rights,approval,...extra]=process.argv.slice(2);
if(!collectionIds.includes(id)||!['original-generated','licensed'].includes(origin)||!rights?.trim()||approval!=='--approved'||extra.length){
 console.error('Usage: node scripts/register-concept-media.mjs <collection-id> <original-generated|licensed> "<rights/approval reference>" --approved');
 process.exit(1);
}
const root=fileURLToPath(new URL('../public/private-collection/concept-media/',import.meta.url));
const file=join(root,'manifest.json');
const manifest=JSON.parse(readFileSync(file,'utf8'));
if(manifest.version!==1||!manifest.collections||Array.isArray(manifest.collections))throw Error('Unsupported manifest');
const read=name=>readFileSync(join(root,name));
const images=mediaRoles.map(role=>({role,variants:mediaSizes.map(width=>{
 const name=id+'/'+role+'-'+width+'.webp',bytes=read(name),size=webpSize(bytes);
 if(!size||size[0]!==width)throw Error('Invalid WebP dimensions: '+name);
 return {width,height:size[1],sha256:createHash('sha256').update(bytes).digest('hex')};
})}));
const next={version:1,collections:{...manifest.collections,[id]:{origin,rights,approved:true,images}}};
const {catalog}=buildCatalog(next,read);
if(catalog.size!==Object.keys(next.collections).length||!catalog.has(id))throw Error('Incomplete, invalid or duplicate photographic collection; manifest unchanged');
writeFileSync(file+'.tmp',JSON.stringify(next,null,2)+'\n',{flag:'wx'});
renameSync(file+'.tmp',file);
console.log('Registered '+id+': '+images.length+' roles, '+(images.length*mediaSizes.length)+' local derivatives. Visual/browser review remains required.');
