// Private working versions only. The web runtime reads offline packages but never
// edits them, executes the offline decoder, issues access or writes a SiteSpec.
import {isAbsolute,join,resolve,sep} from 'node:path';
import {mkdir,readdir,rmdir} from 'node:fs/promises';
import {privateDirectory,readPrivate} from './factory-profiles.mjs';
import {createFactoryIntake,photoLabels,replaceFile} from './factory-intake.mjs';
import {handoffIssues} from './factory-inventory.mjs';
import {createHotelDNA} from './foundation.mjs';
import {digest,encode,checklist,reviewed,assembleDraft,submittedCandidate} from './factory-projection.mjs';

const uuid=x=>typeof x==='string'&&/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/.test(x);
const requireValid=ok=>{if(!ok)throw Error('Private decision unavailable')};
const hash=x=>digest(JSON.stringify(x));
const filename=i=>'decision-'+String(i).padStart(10,'0')+'.json';
const revision=x=>Number.isSafeInteger(x)&&x>0;

async function history(dir,id,snapshot){
 const names=(await readdir(dir)).filter(n=>n.startsWith('decision-')&&n.endsWith('.json')).sort();
 const events=[],stack=[],accepted=new Set();
 let head=null,latestRevision=0;
 for(const name of names){
  requireValid(name===filename(events.length+1));
  const {checksum,...row}=JSON.parse(await readPrivate(join(dir,name),'utf8'));
  requireValid(row.propertyId===id&&row.previous===head&&checksum===hash(row)&&uuid(row.actor)&&revision(row.at));
  if(row.action==='accept'){
   requireValid(revision(row.revision)&&row.revision>latestRevision&&row.reviewer===row.actor&&
    uuid(row.submittedBy)&&row.submittedBy!==row.actor);
   latestRevision=row.revision;
   accepted.add(row.revision);
   stack.push(row);
  }else{
   requireValid(row.action==='rollback'&&stack.length>0);
   if(row.revision===null)stack.length=0;
   else{
    stack.pop();
    requireValid(stack.at(-1)?.revision===row.revision);
   }
  }
  events.push(row);
  head=checksum;
 }
 // Missing intake normally means an empty hotel. With a decision journal it
 // may instead mean a partial restore that lost later withdrawals.
 requireValid(snapshot.revision>=latestRevision);
 if(latestRevision&&snapshot.revision===latestRevision)requireValid(snapshot.submission?.approved===false);
 return {events,stack,accepted,head};
}

export function createFactoryAdoption({intakeRoot,outputRoot,bindings,now=Date.now}){
 requireValid([intakeRoot,outputRoot].every(isAbsolute)&&Array.isArray(bindings)&&typeof now==='function');
 const roots=[intakeRoot,outputRoot].map(x=>resolve(x)+sep);
 requireValid(!roots[0].startsWith(roots[1])&&!roots[1].startsWith(roots[0]));
 const reviewers=new Map();
 for(const {propertyId,reviewerIds} of bindings){
  requireValid(uuid(propertyId)&&!reviewers.has(propertyId)&&Array.isArray(reviewerIds)&&reviewerIds.length&&reviewerIds.every(uuid));
  reviewers.set(propertyId,new Set(reviewerIds));
 }
 const enabled=id=>reviewers.has(id);
 const intake=createFactoryIntake({root:intakeRoot,propertyIds:[...reviewers.keys()],now});

 async function readPackage(ctx,rev,prior=null,photo=null){
  const {property,draft,profile,snapshot,scope,actor}=ctx,id=property.id;
  requireValid(revision(rev)&&!snapshot.withdrawn?.includes(rev));
  const out=await privateDirectory(outputRoot,id);
  const dir=await privateDirectory(out,'revision-'+rev);
  const read=name=>readPrivate(join(dir,name));
  const data=await read('candidate.json'),bytes=await read('profile-draft.json'),proof=await read('review.json');
  const identity=hash([scope,digest(data),digest(bytes),digest(proof)]);
  const candidate=JSON.parse(data),record=JSON.parse(proof);
  requireValid(candidate.propertyId===id&&candidate.revision===rev&&candidate.siteVersion===draft.version&&
   candidate.collection===draft.collection&&candidate.approved===false&&candidate.state==='inactive');
  requireValid(reviewers.get(id).has(record.reviewer));
  if(prior){
   // Historical versions survive new edits only while their original bytes,
   // approval scope, reviewer binding and all deadlines are still current.
   requireValid(prior.identity===identity&&prior.reviewer===record.reviewer);
  }else{
   const receipt=snapshot.submission;
   requireValid(receipt?.stamp===snapshot.stamp&&receipt.approved===false&&revision(receipt.requestedAt)&&
    receipt.requestedAt<=now()&&snapshot.revision===rev&&record.reviewer===actor);
   requireValid(uuid(snapshot.submittedBy)&&snapshot.submittedBy!==actor);
   requireValid([...Object.values(snapshot.facts),...Object.values(snapshot.photos)].every(r=>uuid(r.author)&&r.author!==actor));
   requireValid(!handoffIssues(property,draft,profile,snapshot).length);
   const dna=createHotelDNA(property.dna);
   const expected=submittedCandidate(property,draft,profile,snapshot,dna);
   requireValid(data.equals(Buffer.from(encode(expected.candidate))));
   requireValid(bytes.equals(Buffer.from(encode(assembleDraft(expected.candidate,profile,expected.model,dna)))));
  }
  const images=Object.entries(candidate.photos);
  let media=null;
  for(const [slot,row] of images){
   requireValid(Object.hasOwn(photoLabels,slot));
   const image=await read(slot+'.webp');
   requireValid(digest(image)===row.sha256);
   if(!prior)requireValid(image.equals(await intake.media(property,draft,profile,snapshot.stamp,slot)));
   if(slot===photo)media=image;
  }
  reviewed(record,checklist(candidate,digest(data)),now(),candidate.requestedAt);
  return {identity,revision:rev,reviewer:record.reviewer,projection:JSON.parse(bytes),media};
 }
 async function context(id,authorize){
  requireValid(enabled(id));
  const {actor,property,draft,profile}=await authorize(id);
  requireValid(uuid(actor)&&property?.id===id&&draft?.propertyId===id&&revision(draft.version));
  requireValid(!profile||profile.state==='active'&&profile.propertyId===id);
  const snapshot=await intake.inspect(property,draft,profile);
  const scope=hash([id,createHotelDNA(property.dna),draft.version,draft.collection,profile??null]);
  return {actor,property,draft,profile,snapshot,scope};
 }
 async function state(dir,id,authorize){
  const ctx=await context(id,authorize);
  const {actor,snapshot,scope}=ctx;
  const {events,stack,head,accepted}=await history(dir,id,ctx.snapshot);
  const selected=stack.at(-1),prior=stack.at(-2);
  const canDecide=reviewers.get(id).has(actor);
  const attempt=async fn=>{try{return await fn()}catch{return null}};
  const current=selected?await attempt(()=>readPackage(ctx,selected.revision,selected)):null;
  const pending=canDecide&&snapshot.submission&&!accepted.has(snapshot.revision)?
   await attempt(()=>readPackage(ctx,snapshot.revision)):null;
  const previous=canDecide&&prior?await attempt(()=>readPackage(ctx,prior.revision,prior)):null;
  const stamp=hash([id,actor,head,scope,snapshot.stamp,current?.identity,pending?.identity,previous?.identity]);
  return {stamp,head,events,ctx,selected,current,pending,previous,canDecide};
 }
 async function inspect(id,authorize){
  requireValid(enabled(id));
  const dir=await privateDirectory(intakeRoot,id);
  const {stamp,events,ctx,selected,current,pending,previous,canDecide}=await state(dir,id,authorize);
  const {property,draft,snapshot}=ctx;
  return {stamp,name:property.dna.name,siteVersion:draft.version,requested:snapshot.submission?snapshot.revision:null,
   selected:selected?.revision??null,current:current?.projection??null,currentKey:current?.identity,
   pending:pending?.revision??null,previous:previous?.revision??null,canDecide,
   pendingDraft:pending?.projection,pendingKey:pending?.identity,previousDraft:previous?.projection,previousKey:previous?.identity,
   history:events.map(({action,revision,at,reason})=>({action,revision,at,reason}))};
 }
 async function media(id,authorize,identity,slot){
  requireValid(enabled(id)&&Object.hasOwn(photoLabels,slot));
  const dir=await privateDirectory(intakeRoot,id);
  const ctx=await context(id,authorize);
  const {stack,accepted}=await history(dir,id,ctx.snapshot);
  const canDecide=reviewers.get(id).has(ctx.actor);
  // Read only the requested revision. Archived images are limited to the
  // working selection and the reviewer's immediate restore point.
  const prior=stack.slice(canDecide?-2:-1).find(r=>r.identity===identity);
  requireValid(prior||canDecide&&ctx.snapshot.submission&&!accepted.has(ctx.snapshot.revision));
  const item=await readPackage(ctx,prior?.revision??ctx.snapshot.revision,prior??null,slot);
  requireValid(item.identity===identity);
  requireValid(item?.media);
  return item.media;
 }
 async function decide(id,authorize,{action,stamp,confirm,reason}){
  requireValid(confirm==='yes'&&['accept','rollback','reset'].includes(action)&&
   typeof reason==='string'&&reason.trim().length>=3&&reason.length<=240&&!/[\x00-\x1f\x7f]/.test(reason));
  requireValid(enabled(id));
  const initial=await authorize(id);
  requireValid(initial.property?.id===id&&initial.draft?.propertyId===id&&reviewers.get(id).has(initial.actor));
  const dir=await privateDirectory(intakeRoot,id),lock=join(dir,'.intake-lock');
  await mkdir(lock,{mode:0o700});
  try{
   const view=await state(dir,id,async()=>initial);
   requireValid(view.stamp===stamp&&view.canDecide);
   const {actor,scope,snapshot}=view.ctx;
   const row={propertyId:id,previous:view.head,actor,at:now(),reason:reason.trim()};
   if(action==='accept'){
    requireValid(view.pending);
    const {revision,identity,reviewer}=view.pending;
    Object.assign(row,{action,revision,identity,reviewer,submittedBy:snapshot.submittedBy});
   }else{
    requireValid(view.selected&&(action==='reset'||view.previous));
    Object.assign(row,{action:'rollback',revision:action==='reset'?null:view.previous.revision});
   }
   // Reauthorize after file I/O. The same lock is held by intake edits and withdrawals.
   const fresh=await context(id,authorize);
   requireValid(fresh.actor===actor&&fresh.scope===scope&&fresh.snapshot.stamp===snapshot.stamp);
   if(action!=='reset'){
    const expected=action==='accept'?view.pending:view.previous;
    const target=await readPackage(fresh,row.revision,action==='accept'?null:expected);
    requireValid(target.identity===expected.identity);
   }
   await replaceFile(join(dir,filename(view.events.length+1)),encode({...row,checksum:hash(row)}));
   return row.revision;
  }finally{await rmdir(lock)}
 }
 return Object.freeze({enabled,inspect,media,decide,intake});
}
