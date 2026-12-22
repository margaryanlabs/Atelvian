// Owner decisions are independent from Studio profile approvals and SiteSpec.
import {mkdir,readdir,rmdir} from 'node:fs/promises';
import {isAbsolute,join} from 'node:path';
import {privateDirectory,readPrivate} from './factory-profiles.mjs';
import {replaceFile} from './factory-intake.mjs';
import {digest,encode} from './factory-projection.mjs';
import {releaseAssessment} from './factory-release.mjs';

const hash=x=>digest(JSON.stringify(x));
const sequence=n=>'release-'+String(n).padStart(10,'0')+'.json';
const uuid=s=>typeof s==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(s);
const token=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const positive=t=>Number.isSafeInteger(t)&&t>0;
const check=x=>{if(!x)throw Error('Reopen publishing to check this decision.')};

async function journal(dir,id){
 const files=(await readdir(dir)).filter(k=>k.startsWith('release-')&&k.endsWith('.json')).sort();
 const events=[];
 let head=null,selected=null;
 for(const file of files){
  check(file===sequence(events.length+1));
  const {checksum,...row}=JSON.parse(await readPrivate(join(dir,file)));
  check(row.propertyId===id&&row.previous===head&&uuid(row.actor)&&positive(row.version)&&positive(row.at)&&
    token(row.identity)&&positive(row.expiresAt)&&checksum===hash(row));
  if(row.action==='stage'){
   check(!selected&&row.expiresAt>row.at);
   selected=row;
  }else{
   check(row.action==='revoke'&&selected&&row.version===selected.version&&
    row.identity===selected.identity&&row.expiresAt===selected.expiresAt);
   selected=null;
  }
  head=checksum;
  events.push({action:row.action,version:row.version,at:row.at});
 }
 // A truncated journal must never restore an earlier, revoked candidate.
 // Reject a partial two-file commit until the operator reconciles it.
 let tip;
 try{tip=JSON.parse(await readPrivate(join(dir,'publishing-head.json')))}
 catch(error){if(error.code!=='ENOENT'||files.length)throw error}
 if(tip!==undefined)check(tip?.propertyId===id&&tip.sequence===events.length&&tip.head===head&&token(head));
 return {head,events,selected};
}

export function createFactoryPublishing({root,propertyIds,informationOnly=[],now=Date.now}){
 check(isAbsolute(root)&&Array.isArray(propertyIds)&&propertyIds.every(uuid)&&typeof now==='function');
 const ids=new Set(propertyIds);
 check(Array.isArray(informationOnly)&&informationOnly.every(id=>ids.has(id)));
 const limited=new Set(informationOnly);
 const enabled=id=>ids.has(id);
 async function state(dir,id,authorize){
  const ctx={...await authorize(id),informationOnly:limited.has(id)};
  check(ctx.owner===true&&ctx.hotel.id===id&&ctx.draft.propertyId===id&&uuid(ctx.actor));
  const {head,events,selected}=await journal(dir,id);
  const at=now(),version=ctx.draft.version;
  check(positive(at)&&positive(version));
  const assessment=releaseAssessment(ctx,at);
  const active=!!selected&&selected.identity===assessment.identity&&selected.version===version&&
   selected.expiresAt>at&&selected.at<=at;
  const stamp=hash([id,version,ctx.actor,head,selected?null:assessment.identity]);
  const status=active?'active':selected?selected.expiresAt<=at?'expired':'suspended':
   assessment.ready?'ready':'pending';
  return {ctx,version,head,events,selected,assessment,stamp,status,release:active?head:null};
 }
 async function inspect(id,authorize){
  check(enabled(id));
  return state(await privateDirectory(root,id),id,authorize);
 }
 async function decide(id,authorize,{action,stamp,confirm}){
  check(enabled(id)&&['stage','revoke'].includes(action)&&token(stamp)&&confirm==='yes');
  const dir=await privateDirectory(root,id),lock=join(dir,'.publishing-lock');
  await mkdir(lock,{mode:0o700});
  try{
   const first=await state(dir,id,authorize);
   check(first.stamp===stamp);
   const v=await state(dir,id,authorize);
   check(v.stamp===stamp&&(action==='stage'?v.status==='ready':!!v.selected));
   const {identity,expiresAt}=v.selected??v.assessment;
   const at=now();
   check(positive(at)&&(action==='revoke'||at<expiresAt));
   const row={propertyId:id,previous:v.head,actor:v.ctx.actor,at,action,
    version:v.selected?.version??v.version,identity,expiresAt};
   const checksum=hash(row),index=v.events.length+1;
   await replaceFile(join(dir,sequence(index)),encode({...row,checksum}));
   await replaceFile(join(dir,'publishing-head.json'),encode({propertyId:id,sequence:index,head:checksum}));
  }finally{await rmdir(lock)}
 }
 const fullSite=id=>enabled(id)&&!limited.has(id);
 return Object.freeze({enabled,inspect,decide,fullSite,reservationDesk:fullSite});
}
