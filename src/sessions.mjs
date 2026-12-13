import {randomBytes,createHash} from 'node:crypto';
const hash=x=>createHash('sha256').update(x).digest('hex');
const deny=()=>{throw Error('Access denied')};
// Issuer is trusted server code only. No password login, OAuth, or public issuance.
export function createSessions({now=Date.now,token=()=>randomBytes(32).toString('base64url'),maxSessions=10000,maxPerActor=20}={}){
 if(!Number.isSafeInteger(maxSessions)||maxSessions<1||!Number.isSafeInteger(maxPerActor)||maxPerActor<1)throw Error('Invalid session limits');
 const records=new Map();
 function issueVerifiedActor(actor,ttlMs=3600000){
  if(!actor||typeof actor.userId!=='string'||!actor.userId.trim()||actor.userId.length>160||!Number.isSafeInteger(ttlMs)||ttlMs<=0||ttlMs>86400000)deny();
  purge();if(records.size>=maxSessions||[...records.values()].filter(r=>r.userId===actor.userId).length>=maxPerActor)throw Error('Session capacity reached');
  const raw=token();if(typeof raw!=='string'||!/^[A-Za-z0-9_-]{32,128}$/.test(raw))deny();
  const key=hash(raw);if(records.has(key))throw Error('Token collision');
  const expiresAt=now()+ttlMs;records.set(key,{userId:actor.userId,expiresAt});return {token:raw,expiresAt}
 }
 function resolve(raw){
  if(typeof raw!=='string'||!/^[A-Za-z0-9_-]{32,128}$/.test(raw))deny();
  const key=hash(raw),r=records.get(key);if(!r||now()>=r.expiresAt){records.delete(key);deny()}
  return {userId:r.userId}
 }
 function revoke(raw){resolve(raw);records.delete(hash(raw))}
 function purge(){for(const [key,r] of records)if(now()>=r.expiresAt)records.delete(key)}
 return Object.freeze({issueVerifiedActor,resolve,revoke,purge})
}
