// Independent operator observations. No grant, publication or readiness flag.
import {createHash} from 'node:crypto';
import {normalizeSiteSpec} from './site-spec.mjs';

export const deviceChecks=Object.freeze({
 desktop:'Desktop',laptop:'Laptop',tablet:'Tablet',phone:'Phone',
 foldClosed:'Galaxy Z Fold · closed',foldOpen:'Galaxy Z Fold · open'
});
export const manualChecks=Object.freeze({...deviceChecks,
 visual:'Visual and keyboard review',facts:'Hotel facts and translations',
 rights:'Image and brand rights',recipient:'Recipient eligibility',timing:'Prepared-assets session'
});
const ids=Object.keys(manualChecks);
// Recipient eligibility governs a particular handoff, independently of G21.
export function reviewProgress({results}){
 const pending=[],issues=[],passed=[];
 for(const key of ids){
  if(key==='recipient')continue;
  const result=results[key]?.result;
  if(result===(key==='timing'?'under':'pass'))passed.push(key);
  else if(result)issues.push(key);
  else pending.push(key);
 }
 return {pending,issues,passed,total:ids.length-1,next:issues[0]??pending[0]??null};
}
const reference=x=>typeof x==='string'&&x.trim().length>0&&x.length<=240&&!/[\x00-\x1f\x7f]/.test(x);
const timestamp=x=>Number.isSafeInteger(x)&&x>0;
export function prepareQualityReview(hotel,draft,profile){
 if(!hotel.id||hotel.id!==draft.propertyId||!Number.isSafeInteger(draft.version)||draft.version<1||
  profile?.state!=='active'||profile.propertyId!==hotel.id||!profile.revision||!timestamp(profile.expires))
  throw Error('Invalid quality review scope');
 // The effective projection also changes when a single approval expires or a
 // previously readable asset disappears without a change to the review file.
 const {name,city,country,locale,timezone,currency,roomCount}=hotel.dna;
 const scope=[hotel.id,draft.version,name,city,country,locale,timezone,currency,roomCount,normalizeSiteSpec(draft),profile];
 return {kind:'private-factory-quality',schemaVersion:1,propertyId:hotel.id,version:draft.version,
  scope:createHash('sha256').update(JSON.stringify(scope)).digest('hex'),expiresAt:profile.expires,
  checks:Object.fromEntries(ids.map(k=>[k,{result:'pending',checkedAt:null,evidence:'',
   ...(k==='timing'?{prepared:false,startedAt:null,finishedAt:null}:{})}]))};
}
export function qualityObservations(expected,record,now){
 const pending={status:'pending',results:{}};
 if(!expected)return pending;
 const invalid={status:'invalid',results:{}};
 if(!record||!timestamp(now)||!['schemaVersion','kind','propertyId','version','scope'].every(k=>record[k]===expected[k])||
    !timestamp(record.expiresAt)||record.expiresAt>expected.expiresAt||record.expiresAt<=now||
    !record.checks||typeof record.checks!=='object'||Array.isArray(record.checks)||
    Object.keys(record.checks).some(k=>!ids.includes(k)))return invalid;
 const results={};
 for(const key of ids){
  const row=record.checks[key];
  if(row===undefined)continue;
  if(!row||typeof row!=='object'||Array.isArray(row))return invalid;
  if(row.result==='pending')continue;
  if(!reference(row.evidence)||!timestamp(row.checkedAt)||row.checkedAt>now)return invalid;
  if(key==='timing'){
   if(row.result!=='measured'||row.prepared!==true||!timestamp(row.startedAt)||!timestamp(row.finishedAt)||
      row.startedAt>=row.finishedAt||row.finishedAt>row.checkedAt)return invalid;
   const ms=row.finishedAt-row.startedAt;
   results[key]={ms,result:ms<900000?'under':'over'};
  }else{
   if(!['pass','issue'].includes(row.result))return invalid;
   results[key]={result:row.result};
  }
 }
 return Object.keys(results).length?{status:'reported',results}:pending;
}
