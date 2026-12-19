import {randomBytes,randomUUID,createHash} from 'node:crypto';
import {createHotelDNA} from './foundation.mjs';
import {collectionIds as collections} from './collections.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex');
const copy=structuredClone;
const deny=()=>{throw new Error('Access denied')};
const str=(x,max=160)=>{if(typeof x!=='string'||!x.trim()||x.trim().length>max)throw new TypeError('Invalid field');return x.trim()};
export const onboardingCopy=Object.freeze({
 rooms:'Room details and availability will be supplied by the hotel.',
 contact:'Official contact details will be supplied by the hotel.'
});
export const onboardingHome=dna=>'Explore a concept for '+dna.name+' in '+dna.city+'. All details require owner approval.';
export function conceptFor(dna,collection){
 if(!collections.includes(collection))throw new TypeError('Unknown collection');
 return {collection,pages:[{slug:'home',title:dna.name,body:onboardingHome(dna)},{slug:'rooms',title:'Accommodation',body:onboardingCopy.rooms},{slug:'contact',title:'Contact',body:onboardingCopy.contact}]};
}
// Trusted server actors and verification decisions only; never bind request JSON to them.
// Memory adapter: development use only, no persistence, no external messages.
export function createAcquisition({foundation,founderIds,now=Date.now,id=randomUUID,token=()=>randomBytes(32).toString('base64url')}){
 const allowed=new Set(founderIds),leads=new Map(),links=new Map(),claims=new Map();
 function founder(actor){if(!actor||!allowed.has(actor.userId))deny()}
 function leadFor(key){const l=leads.get(key);if(!l)deny();return l}
 function addLead(actor,input){founder(actor);const dna=createHotelDNA(input.dna);const lead={id:id(),dna,collection:input.collection,status:'identified',sourceNote:str(input.sourceNote,500),createdAt:now()};conceptFor(dna,lead.collection);leads.set(lead.id,lead);return copy(lead)}
 function list(actor){founder(actor);return [...leads.values()].map(x=>copy(x))}
 function revokeLinks(leadId){for(const link of links.values())if(link.leadId===leadId)link.revoked=true}
 function issuePreview(actor,leadId,ttlMs=86400000){
  founder(actor);const l=leadFor(leadId);
  if(!['identified','preview_ready'].includes(l.status)||!Number.isSafeInteger(ttlMs)||ttlMs<=0||ttlMs>7*86400000)throw new Error('Invalid preview');
  const raw=token();if(!/^[A-Za-z0-9_-]{32,128}$/.test(raw))throw new Error('Invalid token generator');
  const key=hash(raw);if(links.has(key))throw new Error('Token collision');
  const expiresAt=now()+ttlMs;revokeLinks(leadId);links.set(key,{leadId,expiresAt,revoked:false});l.status='preview_ready';return {token:raw,expiresAt};
 }
 function resolve(raw){if(typeof raw!=='string'||!/^[A-Za-z0-9_-]{32,128}$/.test(raw))deny();const link=links.get(hash(raw));if(!link||link.revoked||now()>=link.expiresAt)deny();return leadFor(link.leadId)}
 function preview(raw){const l=resolve(raw);return {name:l.dna.name,city:l.dna.city,spec:conceptFor(l.dna,l.collection),notice:'Private unofficial concept. Not a hotel website or reservation service.'}}
 function requestClaim(actor,raw){
  if(!actor||typeof actor.userId!=='string'||!actor.userId)deny();const l=resolve(raw);
  if(l.status!=='preview_ready')throw new Error('Claim already pending');
  const claim={id:id(),leadId:l.id,userId:actor.userId,status:'pending'};claims.set(claim.id,claim);l.status='claim_pending';l.pendingClaimId=claim.id;return copy(claim);
 }
 function decideClaim(actor,claimId,{approved,evidenceRef}){
  founder(actor);const c=claims.get(claimId);if(!c||c.status!=='pending')deny();
  if(typeof approved!=='boolean')throw new TypeError('Decision required');const evidence=str(evidenceRef,500);const l=leadFor(c.leadId);if(l.status!=='claim_pending'||l.pendingClaimId!==c.id)deny();
  if(!approved){c.status='rejected';c.evidenceRef=evidence;l.status='preview_ready';delete l.pendingClaimId;return {status:c.status}}
  // Synchronous memory adapter; durable implementation must wrap claim + hotel + draft in a transaction.
  const owner={userId:c.userId};const created=foundation.bootstrap(owner,l.dna.name,l.dna);
  const draft=foundation.saveDraft(owner,created.property.id,conceptFor(l.dna,l.collection),0);
  c.status='approved';c.evidenceRef=evidence;l.status='claimed';delete l.pendingClaimId;l.propertyId=created.property.id;revokeLinks(l.id);
  return {status:c.status,propertyId:created.property.id,draftVersion:draft.version};
 }
 function revoke(actor,leadId){founder(actor);const l=leadFor(leadId);if(l.status==='claim_pending')throw new Error('Resolve pending claim first');revokeLinks(leadId);if(l.status!=='claimed')l.status='identified'}
 return Object.freeze({addLead,list,issuePreview,preview,requestClaim,decideClaim,revoke});
}
