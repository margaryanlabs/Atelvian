// Only the trusted composition root associates a property with a private directory.
// The request supplies neither a slug nor a storage path.
import {constants} from 'node:fs';
import {open,realpath,stat} from 'node:fs/promises';
import {isAbsolute,join,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {access,hotel,validSlug} from './private-collection/hotels.mjs';
import {themeFor,themeManifest} from './theme-manifest.mjs';
import {normalizeSiteSpec} from './site-spec.mjs';
import {qualityObservations} from './factory-quality-review.mjs';
import {webpSize} from './private-collection/webp-size.mjs';

const repo=fileURLToPath(new URL('../',import.meta.url));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const check=ok=>{if(!ok)throw Error('Private profile unavailable')};
const label=x=>typeof x==='string'&&x.trim()&&x.length<=240&&!/[\x00-\x1f\x7f]/.test(x);
const own=(obj,key)=>obj&&Object.hasOwn(obj,key)?obj[key]:null;
const id=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x);
const stem=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,50}$/.test(x);
const contactFields=['phone','email','website'];
const isApproved=(row,now)=>row?.approved===true&&label(row.source)&&Number.isSafeInteger(row.approvedAt)
 &&row.approvedAt>0&&row.approvedAt<=now&&(row.expiresAt==null||Number.isSafeInteger(row.expiresAt)&&row.expiresAt>now);

export async function privateDirectory(root,slug){
 check(isAbsolute(root)&&typeof slug==='string'&&validSlug(slug));
 const base=resolve(root),folder=join(base,slug);
 check(await realpath(base)===base&&!(base+sep).startsWith(repo)&&!(folder+sep).startsWith(repo));
 check(await realpath(folder)===folder);
 for(const path of [base,folder]){
  const s=await stat(path);
  check(s.isDirectory()&&(s.mode&0o077)===0);
 }
 return folder;
}
export async function readPrivate(path,encoding){
 const directory=resolve(path,'..');
 check(await realpath(directory)===directory);
 const file=await open(path,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
 try{
  const s=await file.stat();
  check(s.isFile()&&s.nlink===1&&s.size>0&&s.size<=(path.endsWith('.webp')?2*1024*1024:512*1024));
  const data=await file.readFile();
  check(data.length===s.size);
  return encoding?data.toString(encoding):data;
 }finally{await file.close()}
}
const widths=[640,1280];
async function image(folder,name,width=null){
 check(stem(name)&&(width===null||widths.includes(width)));
 const suffix=width===null?'':'.'+width;
 const bytes=await readPrivate(join(folder,'media',name+suffix+'.webp'));
 const size=webpSize(bytes);
 check(size&&size.every(n=>n>0&&n<=8192)&&size[0]*size[1]<=24000000);
 return {bytes,sha256:digest(bytes),width:size[0],height:size[1]};
}
async function variant(folder,name,base,width){
 check(widths.includes(width)&&width<base.width);
 const file=await image(folder,name,width);
 check(file.width===width&&file.height>=200&&file.height<=2500&&
  Math.abs(file.height-base.height*width/base.width)<=1);
 return file;
}
async function reviewVariants(folder,name,base){
 const result={};
 for(const width of widths){
  if(width>=base.width)continue;
  try{
   const {height,sha256}=await variant(folder,name,base,width);
   result[width]={approved:false,height,sha256};
  }catch{/* Optional sizes are never synthesized at request time. */}
 }
 return result;
}
async function approvedVariant(folder,name,r,width){
 const v=own(r.variants,width);
 check(v?.approved===true);
 const photo=await variant(folder,name,r,width);
 check(photo.sha256===v.sha256&&photo.height===v.height);
 return photo;
}
// This is an allowlist. In particular, do not bring guest Wi-Fi instructions,
// booking links, sales terms or AI answers into public-facing draft content.
function stayFields(h,lang){
 const fields={
  location:h.location[lang],policy:h.policy[lang],
  breakfast:h.facts.breakfast[lang],checkout:h.facts.checkout[lang]
 };
 return Object.entries(fields).map(([key,value])=>({key,value})).concat(
  h.services.map((service,i)=>({key:'service-'+i,title:service.name[lang],value:service.detail[lang],price:service.price}))
 );
}
function stayDetails(h,review,t){
 return h.languages.flatMap(lang=>stayFields(h,lang).flatMap(field=>{
  const row=own(own(review.stay,lang),field.key);
  return isApproved(row,t)?[{...field,lang,source:row.source,approvedAt:row.approvedAt}]:[];
 }));
}
function contentFields(h){
 return Object.fromEntries(h.languages.flatMap(lang=>[
  ['story.'+lang,{value:h.brand.story[lang]}],
  ...h.rooms.map((r,i)=>['roomcopy.'+i+'.'+lang,{value:r.description[lang],category:r.name}])
 ]));
}
function approvedContent(h,review,t,inventory){
 const content={};
 for(const [key,row] of Object.entries(contentFields(h))){
  const grant=own(review.content,key);
  if(isApproved(grant,t)&&(!row.category||inventory))content[key]={...row,source:grant.source,approvedAt:grant.approvedAt};
 }
 // Omit the extension entirely for legacy scopes and revision hashes.
 return Object.keys(content).length?{content}:{};
}
const pending=()=>({approved:false,source:'',approvedAt:null,expiresAt:null});
// Optional operator review of authored page copy. A digest identifies the exact
// page the operator read. Only the protected review file can grant approval.
export function prepareWebsiteReview(property,draft){
 check(id(property.id)&&property.id===draft.propertyId&&Number.isSafeInteger(draft.version)&&draft.version>0);
 const spec=normalizeSiteSpec(draft);
 const {name,city,country,locale,currency}=property.dna;
 const context=[property.id,draft.version,spec.collection,name,city,country,locale,currency];
 const pages=Object.fromEntries(spec.pages.map(page=>[page.slug,{
  ...pending(),sha256:digest(JSON.stringify([context,page]))
 }]));
 return {version:draft.version,pages};
}
function reviewedCopy(property,draft,review,t){
 if(!review.website||review.website.version!==draft.version||!Array.isArray(draft.pages))return {};
 const pendingPages=prepareWebsiteReview(property,draft).pages;
 const reviewedPages=Object.keys(pendingPages).filter(slug=>{
  const grant=own(review.website.pages,slug);
  return isApproved(grant,t)&&grant.sha256===pendingPages[slug].sha256;
 });
 return reviewedPages.length?{reviewedPages}:{};
}
export async function prepareReview(root,slug,propertyId){
 check(id(propertyId));
 const folder=await privateDirectory(root,slug);
 const raw=await readPrivate(join(folder,'profile.json'));
 const h=hotel(JSON.parse(raw));
 const contacts=Object.fromEntries(contactFields.filter(k=>h.contacts?.[k]).map(k=>[k,pending()]));
 const stay=Object.fromEntries(h.languages.map(lang=>[lang,
  Object.fromEntries(stayFields(h,lang).map(x=>[x.key,pending()]))
 ]));
 const media=Object.create(null);
 for(const name of h.media){
  try{
   const {width,height,sha256}=await image(folder,name);
   const variants=await reviewVariants(folder,name,{width,height});
   media[name]={...pending(),width,height,sha256,variants,alt:'',rights:'',origin:'',focus:'center'};
  }catch{media[name]={...pending(),sha256:null,alt:'',rights:'',origin:'',focus:'center'}}
 }
 return {schemaVersion:1,propertyId,profileSha256:digest(raw),inventory:pending(),contacts,stay,media,
  content:Object.fromEntries(Object.keys(contentFields(h)).map(k=>[k,pending()]))};
}

// Commercial disclosure has its own file. Editing it must not change profile
// revisions, invalidate intake receipts or expose offers to ordinary inspect().
function explicitPrice(config){
 return ['setup','monthly','currency'].every(k=>Object.hasOwn(config.offer,k));
}
function offerBinding(propertyId,pass){
 return digest(JSON.stringify(['owner-offer-v1',propertyId,pass.profile,pass.hash]));
}
export async function prepareOfferReview(root,slug,propertyId,at=Date.now()){
 check(id(propertyId)&&Number.isSafeInteger(at)&&at>0);
 const folder=await privateDirectory(root,slug);
 const pass=await access(folder,at,readPrivate);
 check(pass);
 const config=JSON.parse(pass.raw),h=hotel(config);
 check(explicitPrice(config));
 return {schemaVersion:1,kind:'private-owner-offer',propertyId,binding:offerBinding(propertyId,pass),
  languages:Object.fromEntries(h.languages.map(lang=>[lang,{...pending(),expiresAt:pass.expires}]))};
}

// A target permits the existing profile to be presented in one additional
// authored collection. It never supplies a second set of facts or media.
function designIdentity(propertyId,profile,base,collection){
 const theme=themeFor(collection);
 check(id(propertyId)&&base!==collection);
 return {schemaVersion:1,kind:'profile-design',propertyId,profileSha256:profile,base,collection,
  recipe:digest(JSON.stringify([themeManifest.schemaVersion,theme.revision]))};
}
export async function prepareDesignReview(root,slug,propertyId,collection){
 const folder=await privateDirectory(root,slug);
 const raw=await readPrivate(join(folder,'profile.json'));
 const h=hotel(JSON.parse(raw));
 const identity=designIdentity(propertyId,digest(raw),h.brand.design,collection);
 const review=JSON.parse(await readPrivate(join(folder,'studio-review.json')));
 check(review.schemaVersion===1&&review.propertyId===propertyId&&review.profileSha256===identity.profileSha256);
 return {...identity,...pending()};
}
async function designAccess(folder,propertyId,pass,base,collection,t){
 if(base===collection)return {kind:'base',expires:pass.expires};
 const expected=designIdentity(propertyId,pass.profile,base,collection);
 // themeFor validated the ID against the authored registry before any I/O.
 const bytes=await readPrivate(join(folder,'studio-design-'+collection+'.json'));
 const record=JSON.parse(bytes);
 check(Object.entries(expected).every(([k,v])=>record[k]===v)&&isApproved(record,t)&&
  Number.isSafeInteger(record.expiresAt)&&record.expiresAt<=8640000000000000);
 return {kind:'approved',expires:Math.min(pass.expires,record.expiresAt),digest:digest(bytes)};
}
function matching(h,property,draft){
 return draft.propertyId===property.id&&
  ['name','city','country','currency','timezone','roomCount','locale'].every(k=>h[k]===property.dna[k]);
}
function record(review,name,now){
 const r=own(review.media,name);
 return isApproved(r,now)&&label(r.rights)&&label(r.alt)&&['licensed','owner-provided','original-generated'].includes(r.origin)
  &&typeof r.sha256==='string'&&/^[a-f0-9]{64}$/.test(r.sha256)?r:null;
}
async function approvedPhoto(folder,name,r){
 const file=await image(folder,name);
 check(file.sha256===r.sha256&&file.width===r.width&&file.height===r.height);
 return file;
}
function previewSlots(h,inventory){
 // Bind room-specific media to the same approved inventory order as room copy.
 const categories=inventory?Object.fromEntries(h.rooms.map((r,i)=>['category-'+i,r.photo])):{};
 return {hero:h.photos.hero,compact:h.photos.compact,rooms:h.rooms[0].photo,interior:h.photos.interior,
    exterior:h.photos.exterior,restaurant:h.photos.dining,services:h.services[0]?.photo,logo:h.logoPhoto,...categories};
}
export function createFactoryProfiles({root,bindings,now=Date.now}){
 check(isAbsolute(root)&&Array.isArray(bindings)&&typeof now==='function');
 const byId=new Map(),slugs=new Set();
 for(const {propertyId,slug} of bindings){
  check(id(propertyId)&&typeof slug==='string'&&validSlug(slug)&&!byId.has(propertyId)&&!slugs.has(slug));
  byId.set(propertyId,slug);slugs.add(slug);
 }
 async function load(property,draft){
  const slug=byId.get(property.id);
  const folder=await privateDirectory(root,slug);
  const t=now();
  check(Number.isSafeInteger(t)&&t>0);
  const pass=await access(folder,t,readPrivate);
  check(pass);
  const config=JSON.parse(pass.raw),h=hotel(config);
  check(matching(h,property,draft));
  const raw=await readPrivate(join(folder,'studio-review.json'));
  const review=JSON.parse(raw);
  check(review.schemaVersion===1&&review.propertyId===property.id&&review.profileSha256===pass.profile);
  const design=await designAccess(folder,property.id,pass,h.brand.design,draft.collection,t);
  const parts=[property.id,draft.version,pass.hash,pass.profile,digest(raw)];
  if(design.digest)parts.push(design.digest);
  const revision=digest(JSON.stringify(parts)).slice(0,32);
  return {folder,t,h,review,revision,expires:design.expires,kind:design.kind,
   offerKey:explicitPrice(config)?offerBinding(property.id,pass):null};
 }
 // An absent binding and a failed approval are deliberately distinct.
 async function designTarget(property,draft){
  if(!byId.has(property.id))return null;
  const {kind,revision,expires}=await load(property,draft);
  return {kind,revision,expires};
 }
 async function inspect(property,draft){
  if(!byId.has(property.id))return null;
  try{
   const {folder,t,h,review,revision,expires}=await load(property,draft);
   const contacts=contactFields.flatMap(key=>{
    const r=own(review.contacts,key);
    if(!h.contacts?.[key]||!isApproved(r,t))return [];
    return [{key,value:h.contacts[key],source:r.source,approvedAt:r.approvedAt}];
   });
   const inventory=isApproved(review.inventory,t);
   const rooms=inventory?h.rooms.map(({name,count,guests,night,area})=>({name,count,guests,night,area})):[];
   const photos=[],seen=new Map();
   const slots=previewSlots(h,inventory);
   for(const name of new Set(Object.values(slots).filter(Boolean))){
    const r=record(review,name,t);
    if(!r)continue;
    try{
     const {width,height}=await approvedPhoto(folder,name,r);
     const focus=['left','right','top','bottom'].includes(r.focus)?r.focus:'center';
     const duplicateOf=seen.get(r.sha256)??null;
     if(!duplicateOf)seen.set(r.sha256,name);
     const path='/studio/project/'+property.id+'/media/'+revision+'/'+name;
     const variants=[];
     for(const w of widths){
      if(!own(r.variants,w)?.approved)continue;
      try{
       await approvedVariant(folder,name,r,w);
       variants.push({width:w,url:path+'.'+w+'.webp'});
      }catch{/* A bad derivative does not invalidate its approved original. */}
     }
     photos.push({name,width,height,focus,duplicateOf,alt:r.alt,origin:r.origin,source:r.source,approvedAt:r.approvedAt,
      url:path+'.webp',variants});
    }catch{/* Unavailable media never becomes a public fallback. */}
   }
   return {state:'active',propertyId:property.id,expires,revision,languages:h.languages,slots,photos,stay:stayDetails(h,review,t),
    required:new Set(Object.values(slots).filter(Boolean)).size,contacts,inventory,rooms,
    ...approvedContent(h,review,t,inventory),...reviewedCopy(property,draft,review,t),inventorySource:inventory?review.inventory.source:null};
  }catch{return {state:'unavailable'}}
 }
 async function media(property,draft,revision,name,width=null){
  try{
   const data=await load(property,draft);
   check(revision===data.revision&&data.h.media.has(name)&&Object.values(previewSlots(data.h,isApproved(data.review.inventory,data.t))).includes(name));
   const r=record(data.review,name,data.t);
   check(r);
   const base=await approvedPhoto(data.folder,name,r);
   if(width===null)return base.bytes;
   return (await approvedVariant(data.folder,name,r,width)).bytes;
  }catch{return null}
 }
 // Only the owner-authorized route may request this separate projection.
 async function ownerOffer(property,draft,revision,lang){
  try{
   const {folder,t,h,revision:current,expires,offerKey}=await load(property,draft);
   check(offerKey&&revision===current&&h.languages.includes(lang));
   const grant=JSON.parse(await readPrivate(join(folder,'studio-offer.json')));
   check(grant.schemaVersion===1&&grant.kind==='private-owner-offer'&&grant.propertyId===property.id&&grant.binding===offerKey);
   const row=own(grant.languages,lang);
   check(isApproved(row,t)&&Number.isSafeInteger(row.expiresAt)&&row.expiresAt<=expires);
   const {plan,setup,monthly,currency,scope,terms}=h.offer;
   return {propertyId:property.id,revision,lang,plan,setup,monthly,currency,
    scope:scope[lang],terms:terms[lang],approvedAt:row.approvedAt,expiresAt:row.expiresAt};
  }catch{return null}
 }
 // Keep the evidence file outside the profile revision and intake flow.
 async function qualityReview(property,draft,revision,expected){
  try{
   const {folder,t,revision:current}=await load(property,draft);
   check(revision===current);
   let raw;
   try{raw=await readPrivate(join(folder,'studio-quality.json'))}
   catch(error){if(error.code==='ENOENT')return qualityObservations(null);throw error}
   return qualityObservations(expected,JSON.parse(raw),t);
  }catch{return {status:'invalid',results:{}}}
 }
 // Trusted publishing controller only. Never serialize evidence references to the studio.
 async function releaseEvidence(property,draft,revision){
  const {folder,revision:current}=await load(property,draft);
  check(revision===current);
  async function record(name){
   try{return JSON.parse(await readPrivate(join(folder,name)))}
   catch(error){return error.code==='ENOENT'?undefined:null}
  }
  const quality=await record('studio-quality.json');
  const release=await record('studio-release.json');
  return {quality,release};
 }
 // Check the original invitation again after loading the owner projections.
 async function activationReview(property,draft,revision){
  const {folder,t,revision:current,review,expires,h}=await load(property,draft);
  check(revision===current);
  const until=row=>isApproved(row,t)?row.expiresAt??expires:0;
  const contacts=['phone','email'].map(key=>h.contacts?.[key]?until(own(review.contacts,key)):0);
  const validUntil=Math.min(expires,until(review.inventory),Math.max(...contacts));
  let record;
  try{record=JSON.parse(await readPrivate(join(folder,'studio-activation.json')))}
  catch(error){if(error.code!=='ENOENT')record=null}
  return {now:t,validUntil,record};
 }
 return Object.freeze({inspect,media,designTarget,ownerOffer,qualityReview,releaseEvidence,activationReview});
}
