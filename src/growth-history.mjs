import {auditSEO} from './growth.mjs';

// Compare page + rule identities. A disappearing flag can also mean a page
// was removed. It is never proof of approval, publication or traffic.
export function structuralHistory(propertyId,versions){
 if(!propertyId||!Array.isArray(versions)||!versions.length||versions.length>12)throw Error('History unavailable');
 const seen=new Set(),result=[];
 let previous;
 for(const row of versions.toReversed()){
  if(row.propertyId!==propertyId||!Number.isSafeInteger(row.version)||row.version<1||
    (previous&&row.version!==result.at(-1).version+1))throw Error('Invalid history');
  const {findings,pageCount}=auditSEO(row.spec??row);
  const keys=new Set(findings.map(f=>f.page+'/'+f.code));
  const added=[],returned=[],removed=[];
  if(previous){
   for(const key of keys)if(!previous.has(key))(seen.has(key)?returned:added).push(key);
   for(const key of previous)if(!keys.has(key))removed.push(key);
  }
  result.push({propertyId,version:row.version,at:row.at??null,pageCount,count:keys.size,
   blockers:findings.filter(f=>f.severity==='blocker').length,changes:previous?{added,returned,removed}:null});
  for(const key of keys)seen.add(key);
  previous=keys;
 }
 return result.reverse();
}
