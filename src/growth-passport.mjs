import {auditSEO} from './growth.mjs';
// Readiness is a checklist, not an AI ranking or prediction. Trust only server-supplied evidence.
export function buildGrowthPassport({spec,profileVerified=false,domainVerified=false,published=false,bookingConnected=false}={}){
 const audit=auditSEO(spec),blockers=audit.findings.filter(x=>x.severity==='blocker'),missing=blockers.filter(x=>x.code==='missing_page'),unverified=blockers.filter(x=>x.code==='unverified_content');
 const checks=[
  {id:'structure',title:'Essential website pages',ready:missing.length===0,detail:missing.length?missing.length+' essential pages missing':'Home, rooms and contact are present'},
  {id:'content',title:'Content approval readiness',ready:unverified.length===0&&profileVerified===true,detail:unverified.length?unverified.length+' pages contain unverified content':profileVerified===true?'Profile evidence supplied; content approval still requires owner review':'Owner profile evidence required'},
  {id:'identity',title:'Hotel identity',ready:profileVerified===true,detail:profileVerified===true?'Verified profile supplied':'Verified address and hotel contact required'},
  {id:'domain',title:'Domain ownership',ready:domainVerified===true,detail:domainVerified===true?'Verified domain evidence supplied':'Domain verification required'},
  {id:'publication',title:'Public search access',ready:published===true&&domainVerified===true&&profileVerified===true&&blockers.length===0,detail:published===true?'Requires all release checks':'Private preview is not indexable'},
  {id:'booking',title:'Direct booking connection',ready:bookingConnected===true,detail:bookingConnected===true?'Verified booking connection supplied':'Connect and verify a reservation flow'}
 ];
 return {source:'structural_readiness_checklist',audit,checks,readyCount:checks.filter(x=>x.ready).length,totalChecks:checks.length,visibility:null,ranking:null,citations:null};
}
// Versioned contract for a future trusted PROMPTENCE adapter. No network transport or credentials.
export function validateFusionObservation(input,{propertyId,now=Date.now()}={}){
 const providers=['chatgpt','google_ai','gemini','perplexity','other'];
 if(typeof propertyId!=='string'||!propertyId||!input||input.propertyId!==propertyId||input.schemaVersion!==1||input.source!=='promptence'||!providers.includes(input.provider))throw Error('Invalid observation scope');
 const field=(v,max)=>{if(typeof v!=='string'||!v.trim()||v.length>max||/[\u0000-\u001f\u007f]/.test(v))throw Error('Invalid evidence field');return v.trim()};
 if(typeof input.mentioned!=='boolean'||typeof input.cited!=='boolean'||input.cited&&!input.mentioned||!Number.isSafeInteger(input.observedAt)||input.observedAt<=0||input.observedAt>now)throw Error('Invalid observation');
 const evidenceRef=field(input.evidenceRef,500),query=field(input.query,500),locale=field(input.locale,16);
 if(!/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}$/.test(locale))throw Error('Invalid locale');
 return {schemaVersion:1,propertyId,source:'promptence_candidate',provider:input.provider,query,locale,mentioned:input.mentioned,cited:input.cited,observedAt:input.observedAt,evidenceRef,verification:'unverified_import'};
}
