import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {webpSize} from './signature-media.mjs';

// Isolated from hotel photos and the complete photographic packs. Only serve
// the bytes that passed review, even if a file on disk subsequently changes.
export function reviewedEditions(manifest,read){
 const approved=new Map(),seen=new Set();
 for(const [name,item] of Object.entries(manifest)){
  const mark=/^mark-(google|overview|chatgpt|perplexity|local)\.webp$/.test(name);
  if(!/^[a-z][a-z0-9-]{0,32}\.webp$/.test(name)||!item?.rights?.trim?.()||
     item.origin!==(mark?'licensed':'original-generated')||item.approved!==true||
     seen.has(item.sha256))continue;
  try{
   const data=read(name),size=webpSize(data);
   if(!size||data.length>300000||createHash('sha256').update(data).digest('hex')!==item.sha256)continue;
   if(mark?size.some(v=>v<16||v>512):size[0]!==756||size[1]!==500)continue;
   approved.set(name,data);
   seen.add(item.sha256);
  }catch{ /* Keep the line drawing or channel symbol when artwork is unavailable. */ }
 }
 return approved;
}
const root=new URL('../../public/private-collection/studies/',import.meta.url);
const read=name=>readFileSync(new URL(name,root));
const editions=reviewedEditions(JSON.parse(read('manifest.json')),read);
export const editionData=name=>editions.get(name);
export const editionURL=name=>editions.has(name)?'/private-collection/assets/studies/'+name:null;
