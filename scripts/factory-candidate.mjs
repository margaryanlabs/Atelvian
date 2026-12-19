// Offline reviewer utility. No server route or automatic promotion.
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir,writeFile,rm} from 'node:fs/promises';
import {join,resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createFactoryProfiles,privateDirectory,readPrivate} from '../src/factory-profiles.mjs';
import {createFactoryIntake,contactLabels,stayLabels} from '../src/factory-intake.mjs';
import {catalog,handoffIssues} from '../src/factory-inventory.mjs';
import {createHotelDNA} from '../src/foundation.mjs';

const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const encode=value=>JSON.stringify(value,null,2)+'\n';
const check=(ok,message='Candidate does not match the current request.')=>{if(!ok)throw Error(message)};
const put=(path,bytes)=>writeFile(path,bytes,{flag:'wx',mode:0o600});
const ref=value=>typeof value==='string'&&value.trim()&&value.length<=240&&!/[\x00-\x1f\x7f]/.test(value);
const decode=`
from io import BytesIO
from sys import stdin, argv
from PIL import Image
with Image.open(BytesIO(stdin.buffer.read()),formats=["WEBP"]) as im:
    if im.size != (int(argv[1]),int(argv[2])) or im.n_frames != 1:
        raise ValueError("invalid image")
    im.load()
    if im.getexif() or im.info.get("xmp") or im.info.get("icc_profile"):
        raise ValueError("unexpected metadata")
`;
function decodeFile(row,bytes){
 const result=spawnSync('python3',['-I','-c',decode,String(row.width),String(row.height)],{input:bytes,timeout:15000});
 check(result.status===0&&!result.error,'Full WebP decode failed. Check Pillow and the candidate image.');
}
function checklist(candidate,sha){
 return {candidateSha256:sha,reviewer:'',checks:Object.fromEntries([
  ...Object.keys(candidate.facts).map(key=>[key,{sourceReference:'',checkedAt:null,expiresAt:null}]),
  ...Object.keys(candidate.photos).map(key=>[key,{sourceReference:'',rightsReference:'',checkedAt:null,expiresAt:null}])
 ])};
}
function reviewed(record,expected,at,requestedAt){
 check(record.candidateSha256===expected.candidateSha256&&ref(record.reviewer),'Independent review is missing or mismatched.');
 check(Object.keys(record.checks).length===Object.keys(expected.checks).length);
 for(const [key,template] of Object.entries(expected.checks)){
  const r=record.checks[key];
  check(r&&ref(r.sourceReference)&&(!Object.hasOwn(template,'rightsReference')||ref(r.rightsReference))&&
   Number.isSafeInteger(r.checkedAt)&&r.checkedAt>=requestedAt&&r.checkedAt<=at&&
   (r.expiresAt===null||Number.isSafeInteger(r.expiresAt)&&r.expiresAt>at),'Missing, invalid or expired source or rights check.');
 }
}
// This inactive document is scoped to the fields the studio can review.
// No invitation, guest instructions, commercial offer, booking URLs, provider data
// or raw collection templates are carried over.
function assembleDraft(candidate,profile,model,dna){
 const contacts={},stay={},services=new Map();
 const proposed=candidate.facts;
 const field=(value,source,changed)=>({value,source,changed,approved:false});
 for(const c of profile?.contacts??[])contacts[c.key]=field(c.value,c.source,false);
 for(const s of profile?.stay??[]){
  if(!Object.hasOwn(stayLabels,s.key))continue;
  (stay[s.lang]??={})[s.key]=field(s.value,s.source,false);
 }
 for(const [key,row] of Object.entries(proposed)){
  if(Object.hasOwn(contactLabels,key))contacts[key]=field(row.value,row.source,true);
  else{
   const [lang,name]=key.split('.');
   if(['en','ru'].includes(lang)&&Object.hasOwn(stayLabels,name)){
    (stay[lang]??={})[name]=field(row.value,row.source,true);
   }
  }
 }
 const rooms=model.rooms.map(({index,key,value:r})=>({index,name:r.name,count:r.count,guests:r.guests,area:r.area,
  night:r.night,source:r.source,changed:Object.hasOwn(proposed,key),approved:false}));
 for(const {index,key,lang,value:s} of model.services){
  const row=services.get(index)??{index,price:s.price,translations:{},approved:false};
  check(row.price===s.price,'Review the price across translations.');
  row.translations[lang]={name:s.name,detail:s.detail,source:s.source,changed:Object.hasOwn(proposed,key),approved:false};
  services.set(index,row);
 }
 const proposedMedia=Object.fromEntries(Object.entries(candidate.photos).map(([slot,p])=>[slot,{
  file:slot+'.webp',alt:p.alt,focus:p.focus,source:p.source,origin:p.origin,sha256:p.sha256,approved:false
 }]));
 return {schemaVersion:1,kind:'private-profile-draft',state:'inactive',approved:false,
  propertyId:candidate.propertyId,siteVersion:candidate.siteVersion,collection:candidate.collection,
  request:candidate.request,candidateSha256:digest(encode(candidate)),dna,contacts,stay,
  inventoryComplete:rooms.length>0&&model.total===dna.roomCount,rooms,services:[...services.values()],proposedMedia};
}

export async function candidateReview({action,propertyId,siteVersion,slug,intakeRoot,collectionRoot,outputRoot,now=Date.now}){
 check(['prepare','verify','assemble','verify-draft'].includes(action)&&Number.isSafeInteger(siteVersion)&&siteVersion>0);
 const paths=[intakeRoot,outputRoot,...(slug?[collectionRoot]:[])].map(p=>resolve(p)+sep);
 check(paths.every((p,i)=>paths.every((q,j)=>i===j||!p.startsWith(q))),'Use independent private directories.');
 const dir=await privateDirectory(intakeRoot,propertyId);
 const out=await privateDirectory(outputRoot,propertyId);
 const intake=createFactoryIntake({root:intakeRoot,propertyIds:[propertyId],now});
 const profiles=slug?createFactoryProfiles({root:collectionRoot,bindings:[{slug,propertyId}],now}):null;
 const initial=JSON.parse(await readPrivate(join(dir,'intake.json'),'utf8'));
 const receipt=initial.submission;
 check(receipt&&receipt.approved===false&&Number.isSafeInteger(receipt.requestedAt)&&receipt.requestedAt<=now(),'No current request for private review.');
 const {property,draft}=receipt;
 check(property.id===propertyId&&draft.propertyId===propertyId&&draft.version===siteVersion);
 const dna=createHotelDNA(property.dna);
 const load=async()=>{
  const profile=await profiles?.inspect(property,draft);
  if(profiles)check(profile?.state==='active','Private collection access is closed.');
  const snapshot=await intake.inspect(property,draft,profile);
  check(snapshot.stamp===receipt.stamp&&snapshot.submission?.stamp===receipt.stamp);
  check(!handoffIssues(property,draft,profile,snapshot).length);
  return {profile,snapshot};
 };
 const {profile,snapshot}=await load();
 const model=catalog(property,profile,snapshot.facts);
 const {total,expected,proposals}=model;
 const candidate={schemaVersion:1,state:'inactive',approved:false,propertyId,siteVersion,
  collection:draft.collection,revision:snapshot.revision,request:receipt.stamp,requestedAt:receipt.requestedAt,
  currency:dna.currency,roomCount:expected,
  proposedRoomTotal:Object.keys(proposals).some(k=>k.startsWith('room.'))?total:null,
  facts:snapshot.facts,photos:snapshot.photos};
 const data=encode(candidate);
 check(Buffer.byteLength(data)<=512*1024);
 const expectedChecks=checklist(candidate,digest(data));
 const folder=join(out,'revision-'+snapshot.revision);
 const preparing=action==='prepare';
 if(preparing)await mkdir(folder,{mode:0o700});
 try{
  await privateDirectory(out,'revision-'+snapshot.revision);
  if(!preparing)check(await readPrivate(join(folder,'candidate.json'),'utf8')===data);
  for(const [key,row] of Object.entries(snapshot.photos)){
   const bytes=await intake.media(property,draft,profile,snapshot.stamp,key);
   check(bytes&&digest(bytes)===row.sha256,'Missing or changed image.');
   const file=join(folder,key+'.webp');
   if(!preparing)check((await readPrivate(file)).equals(bytes),'Changed review image.');
   decodeFile(row,bytes);
   if(preparing)await put(file,bytes);
  }
  if(preparing)await put(join(folder,'review.json'),encode(expectedChecks));
  else reviewed(JSON.parse(await readPrivate(join(folder,'review.json'),'utf8')),expectedChecks,now(),receipt.requestedAt);
  const checkingDraft=action==='verify-draft';
  let projection;
  const draftFile=join(folder,'profile-draft.json');
  if(action==='assemble'||checkingDraft){
   projection=encode(assembleDraft(candidate,profile,model,dna));
   check(Buffer.byteLength(projection)<=512*1024);
   if(checkingDraft)check((await readPrivate(draftFile)).equals(Buffer.from(projection)),
    'Private draft differs from the reviewed projection.');
  }
  await load();
  if(preparing)await put(join(folder,'candidate.json'),data);
  if(action==='assemble')await put(draftFile,projection);
  return {revision:snapshot.revision,changes:Object.keys(candidate.facts).length+Object.keys(candidate.photos).length,
   state:'inactive',reviewChecked:!preparing,...(checkingDraft?{draftSha256:digest(projection)}:{})};
 }catch(err){
  // Only this invocation's newly created directory is eligible for cleanup.
  if(preparing)await rm(folder,{recursive:true,force:true});
  throw err;
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [action,propertyId,version,source,...extra]=process.argv.slice(2);
 if(extra.length||!source||!/^\d+$/.test(version??'')){
  console.error('Usage: node scripts/factory-candidate.mjs prepare|verify|assemble|verify-draft PROPERTY_UUID SITE_VERSION SLUG|--unbound');
  process.exitCode=1;
 }else{
  try{
   const result=await candidateReview({action,propertyId,siteVersion:Number(version),slug:source==='--unbound'?null:source,
    intakeRoot:process.env.ATELVIAN_INTAKE_DIR,collectionRoot:process.env.ATELVIAN_COLLECTION_DIR,outputRoot:process.env.ATELVIAN_CANDIDATE_DIR});
   console.log(JSON.stringify(result));
  }catch(err){
   console.error(err.code==='EEXIST'?'Candidate already exists. Existing files preserved.':'Check current submission, access, private directories, evidence and WebP decoding. No approval granted.');
   process.exitCode=1;
  }
 }
}
