// Candidate edits are private operator notes, never approval records or SiteSpec input.
import {categorySlots,categoryName,contentKey,contentRows,terms} from './factory-content.mjs';
import {createHotelDNA} from './foundation.mjs';
import {createHash,randomUUID} from 'node:crypto';
import {writeFile,rename,unlink,mkdir,rmdir,readdir} from 'node:fs/promises';
import {join,isAbsolute} from 'node:path';
import {privateDirectory,readPrivate} from './factory-profiles.mjs';
import {webpSize} from './private-collection/webp-size.mjs';

const hash=x=>createHash('sha256').update(x).digest('hex');
const validId=id=>typeof id==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id);
const check=ok=>{if(!ok)throw Error('Private intake unavailable')};
import {IntakeProblem,requireField,commercialKey,commercialFields,catalog,handoffIssues} from './factory-inventory.mjs';
export {IntakeProblem};
export const contactLabels=Object.freeze({phone:'Phone',email:'Email',website:'Website'});
export const stayLabels=Object.freeze({location:'Location',policy:'Hotel policy',breakfast:'Breakfast',checkout:'Check-out'});
export const photoLabels=Object.freeze({hero:'Main cover',compact:'Mobile cover',rooms:'Rooms',interior:'Interior',exterior:'Exterior',restaurant:'Dining',services:'Services',logo:'Hotel logo',...categorySlots});
export const focalPoints=['center','left','right','top','bottom'];
const origins=['owner-provided','licensed','original-generated'];
const classes=[...Object.keys(contactLabels),...['en','ru'].flatMap(lang=>Object.keys(stayLabels).map(k=>lang+'.'+k))];
function clean(x,n,label){
 requireField(typeof x==='string'&&x.trim()&&x.trim().length<=n&&!/[\0-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(x),'Check '+label+' and its length.');
 return x.trim().replace(/\r\n?/g,'\n');
}
function factValue(key,raw){
 const v=clean(raw,700,'the proposed text');
 if(key==='email')requireField(v.length<=254&&/^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(v),'Enter a valid email address.');
 if(key==='phone')requireField(v.length<=36&&/^\+?[0-9 ()-]+$/.test(v)&&/^[0-9]{5,15}$/.test(v.replace(/\D/g,'')),'Enter a valid phone number.');
 if(key==='website'){
  let u;
  try{u=new URL(v)}catch{}
  requireField(/^https:\/\/[^\s\\]+$/i.test(v)&&u&&!u.username&&!u.password,'Use an HTTPS website address without credentials.');
 }
 return v;
}
function dimensions(bytes){
 const size=Buffer.isBuffer(bytes)&&bytes.length<=2097152&&webpSize(bytes);
 // Require one simple image chunk. No animation, EXIF, XMP, extra chunks or trailing data.
 const n=size&&bytes.readUInt32LE(16);
 requireField(size&&['VP8 ','VP8L'].includes(bytes.toString('latin1',12,16))&&20+n+(n%2)===bytes.length&&
  size[0]>=640&&size[0]<=8192&&size[1]>=200&&size[1]<=2500&&size[0]*size[1]<=24000000,
  'Choose a prepared, single-frame WebP without metadata, at least 640 pixels wide and up to 2 MiB.');
 return {width:size[0],height:size[1],sha256:hash(bytes)};
}
const photoPath=(dir,sha)=>{
 check(typeof sha==='string'&&/^[0-9a-f]{64}$/.test(sha));
 return join(dir,'candidate-'+sha+'.webp');
};
export async function replaceFile(path,bytes){
 const temp=path+'.'+randomUUID();
 await writeFile(temp,bytes,{flag:'wx',mode:0o600});
 try{await rename(temp,path)}finally{await unlink(temp).catch(()=>{})}
}
function empty(propertyId){return {schemaVersion:1,propertyId,revision:0,facts:{},photos:{}}}
async function readState(dir,id){
 let raw;
 try{raw=await readPrivate(join(dir,'intake.json'),'utf8')}catch(err){
  if(err.code==='ENOENT'){
   check(!(await readdir(dir)).some(n=>/^(decision|withdrawn)-[0-9]+\.json$/.test(n)));
   return empty(id);
  }
  throw err;
 }
 const data=JSON.parse(raw);
 check(data.schemaVersion===1&&data.propertyId===id&&Number.isSafeInteger(data.revision)&&data.revision>0);
 check(Object.keys(data.facts).every(k=>(classes.includes(k)||commercialKey(k)||contentKey(k))&&data.facts[k]?.approved===false));
 check(Object.keys(data.photos).every(k=>Object.hasOwn(photoLabels,k)&&data.photos[k]?.approved===false));
 // An attributed withdrawal wins over a restored intake.json, including a
 // crash between recording the withdrawal and replacing the proposal file.
 const markers=(await readdir(dir)).filter(n=>/^withdrawn-[1-9][0-9]*\.json$/.test(n));
 if(markers.length){
  const withdrawn=new Set(data.withdrawn??[]);
  for(const marker of markers){
   const revision=Number(marker.slice(10,-5));
   check(Number.isSafeInteger(revision)&&revision<=data.revision);
   withdrawn.add(revision);
  }
  data.withdrawn=[...withdrawn].sort((a,b)=>a-b);
  if(withdrawn.has(data.revision)){
   check(data.submission&&validId(data.submittedBy));
   delete data.submission;
   delete data.submittedBy;
   data.revision++;
  }
 }
 return data;
}
function update(data,f,bytes,at,siteVersion,property,profile){
 const profileRevision=profile?.revision??null;
 const item=commercialKey(f.key);
 const photo=Object.hasOwn(photoLabels,f.key),copy=contentKey(f.key);
 requireField(photo||item||copy||classes.includes(f.key),'Choose a property field or photo slot.');
 const group=photo?data.photos:data.facts;
 const previous=group[f.key];
 if(f.action==='discard'){
  requireField(previous&&f.confirm==='yes'&&!bytes,'Confirm removal of this proposal.');
  delete group[f.key];
 }else{
  requireField(f.action==='propose','Choose a supported action.');
  const entry={source:clean(f.source,240,'the source'),submittedAt:at,siteVersion,profileRevision,approved:false};
  if(copy?.kind==='roomcopy'||Object.hasOwn(categorySlots,f.key)){
   entry.category=categoryName(f.key,catalog(property,profile,data.facts));
   requireField(entry.category,'Save this room category first, or discard the dependent proposal.');
  }
  if(photo){
   requireField(focalPoints.includes(f.focus)&&origins.includes(f.origin)&&f.confirm==='yes','Check the origin, focus and private review permission.');
   requireField(bytes||previous,'Select a WebP to add this photograph.');
   const file=bytes?dimensions(bytes):{width:previous.width,height:previous.height,sha256:previous.sha256};
   requireField(!Object.entries(group).some(([key,r])=>key!==f.key&&r.sha256===file.sha256),'This exact photo already occupies another proposed slot.');
   group[f.key]={...entry,...file,focus:f.focus,origin:f.origin,rights:clean(f.rights,240,'the rights reference'),alt:clean(f.alt,240,'the image description')};
  }else{
   requireField(!bytes,'Choose a photo slot before uploading.');
   if(copy){
    if(copy.kind==='amenity'){
     const slots=contentRows(profile,catalog(property,profile,data.facts),data.facts).amenitySlots;
     requireField(slots.includes(copy.index),'Select an existing amenity or the next available position.');
     requireField(Object.hasOwn(terms,f.terms),'Choose the amenity terms.');
     entry.name=clean(f.name,100,'the amenity name');
     entry.terms=f.terms;
    }
    group[f.key]={...entry,value:clean(f.value,700,'the description')};
   }else if(item){
    const model=catalog(property,profile,data.facts);
    const slots=item.kind==='room'?model.roomSlots:model.serviceSlots;
    requireField(slots.includes(item.index),'Select an existing row or the next available position.');
    group[f.key]={...entry,...commercialFields(f.key,f,property.dna,clean)};
   }else group[f.key]={...entry,value:factValue(f.key,f.value)};
  }
 }
 data.revision++;
 return {previous,photo};
}

function revisionStamp(property,draft,profile,data){
 const {submission,...content}=data;
 const dna=property.dna;
 const identity=['name','city','country','currency','timezone','locale','roomCount'].map(k=>dna?.[k]);
 return hash(JSON.stringify([property.id,identity,draft.version,draft.collection,profile??null,content])).slice(0,32);
}
export function createFactoryIntake({root,propertyIds,now=Date.now}){
 check(isAbsolute(root)&&Array.isArray(propertyIds)&&propertyIds.every(validId)&&typeof now==='function');
 const allowed=new Set(propertyIds);
 const enabled=id=>allowed.has(id);
 async function state(property,draft,profile,dir){
  const id=property.id;
  check(enabled(id)&&draft.propertyId===id&&(!profile||profile.state==='active'&&profile.propertyId===id));
  const data=await readState(dir,id);
  // Removing a bound reader must not turn its existing work into unbound proposals.
  check(!data.requiresProfile||profile?.state==='active');
  if(profile)data.requiresProfile=true;
  // Expiring or rotated approvals invalidate forms and image URLs without copying approved values.
  const stamp=revisionStamp(property,draft,profile,data);
  return {...data,stamp};
 }
 async function inspect(property,draft,profile){
  check(enabled(property.id));
  return state(property,draft,profile,await privateDirectory(root,property.id));
 }
 async function save(property,draft,profile,fields,bytes=null,actor=null){
  check(actor===null||validId(actor));
  check(enabled(property.id));
  const dir=await privateDirectory(root,property.id),lock=join(dir,'.intake-lock');
  await mkdir(lock,{mode:0o700});
  try{
   const {stamp,...data}=await state(property,draft,profile,dir);
   if(stamp!==fields.stamp)throw Error('Review changed');
   if(fields.action==='submit'||fields.action==='withdraw'){
    requireField(fields.key==='review'&&fields.confirm==='yes'&&!bytes,'Confirm the review action.');
    if(fields.action==='submit'){
     const issues=handoffIssues(property,draft,profile,data);
     requireField(!issues.length,issues.join(' '));
     requireField(data.submission?.stamp!==stamp,'This revision was already submitted.');
     for(const key of Object.keys(data.photos)){
      requireField(await media(property,draft,profile,stamp,key),'Replace or discard the unreadable photograph.');
     }
     data.revision++;
     if(actor)data.submittedBy=actor;
     data.submission={property:{id:property.id,dna:createHotelDNA(property.dna)},
      draft:{propertyId:property.id,version:draft.version,collection:draft.collection},
      stamp:revisionStamp(property,draft,profile,data),requestedAt:now(),approved:false};
    }else{
     requireField(data.submission,'No pending review request.');
     if(data.submittedBy){
      await replaceFile(join(dir,'withdrawn-'+data.revision+'.json'),JSON.stringify({
       propertyId:property.id,revision:data.revision,at:now(),actor
      }));
      (data.withdrawn??=[]).push(data.revision);
     }
     delete data.submittedBy;
     delete data.submission;
     data.revision++;
    }
    const encoded=JSON.stringify(data,null,2)+'\n';
    requireField(Buffer.byteLength(encoded)<=512*1024,'The proposal file is full. Shorten the text before submitting.');
    await replaceFile(join(dir,'intake.json'),encoded);
    return data.revision;
   }
   delete data.submittedBy;
   delete data.submission;
   const {previous,photo}=update(data,fields,bytes,now(),draft.version,property,profile);
   if(actor&&fields.action==='propose')(photo?data.photos:data.facts)[fields.key].author=actor;
   const next=photo&&data.photos[fields.key];
   const encoded=JSON.stringify(data,null,2)+'\n';
   requireField(Buffer.byteLength(encoded)<=512*1024,'The proposal file is full. Shorten the text before saving.');
   if(bytes)await replaceFile(photoPath(dir,next.sha256),bytes);
   try{await replaceFile(join(dir,'intake.json'),encoded)}
   catch(error){
    if(bytes&&previous?.sha256!==next.sha256)await unlink(photoPath(dir,next.sha256)).catch(()=>{});
    throw error;
   }
   if(photo&&previous&&previous.sha256!==next?.sha256)await unlink(photoPath(dir,previous.sha256)).catch(err=>{if(err.code!=='ENOENT')throw err});
   return data.revision;
  }finally{await rmdir(lock)}
 }
 async function media(property,draft,profile,stamp,key){
  try{
   check(enabled(property.id)&&Object.hasOwn(photoLabels,key));
   const dir=await privateDirectory(root,property.id);
   const current=await state(property,draft,profile,dir);
   const row=current.photos[key];
   check(current.stamp===stamp&&row);
   const bytes=await readPrivate(photoPath(dir,row.sha256));
   const file=dimensions(bytes);
   check(file.sha256===row.sha256&&file.width===row.width&&file.height===row.height);
   return bytes;
  }catch{return null}
 }
 return Object.freeze({enabled,inspect,save,media});
}
