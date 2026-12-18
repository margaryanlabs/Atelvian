import {preparePortfolio} from './promptence/auditPortfolio.mjs';
import {providerRuntimeRunnable} from './promptence/providerCapacity.mjs';
import {summarizeQueuedMeasurementRuns} from './promptence/measurementQueueDiagnostics.mjs';
import {engines} from './promptence/registry.mjs';

const short=x=>typeof x==='string'&&x.trim().length>0&&x.length<=160;
const registered=x=>typeof x==='string'&&Object.hasOwn(engines,x);

// English source templates only. This is a separate draft from any governed
// portfolio and cannot enqueue work, start a crawl or reserve budget.
export function prepareHotelAudit(dna,{season=null,guestSegment=null,services=[],existing=[]}={}){
 if(![dna?.name,dna?.city].every(short)||![season,guestSegment].every(x=>x===null||short(x))
   ||!Array.isArray(services)||services.length>20||!services.every(short)
   ||!Array.isArray(existing)||existing.length>5000||!existing.every(x=>typeof x?.text==='string'&&x.text.length<=1000))
  throw Error('Invalid portfolio context');
 const {desiredQueries,demandModel,missing}=preparePortfolio(
  {name:dna.name,city:dna.city,country:dna.country,vertical:'hotel'},
  {location:season?dna.city+' during '+season:dna.city,persona:guestSegment,target_services:services},existing);
 return {language:'en',status:'draft_only',questions:desiredQueries,summary:demandModel,newQuestions:missing};
}

// Diagnostic view of an existing operator export. Eligibility is capacity only,
// never proof of billing permission, credential access or a completed run.
export function reviewMeasurementQueue({providers,rows,total}){
 if(!Array.isArray(providers)||providers.length>Object.keys(engines).length||!Array.isArray(rows)
    ||rows.length>5000||!Number.isSafeInteger(total)||total<rows.length)throw Error('Invalid queue snapshot');
 const keys=new Set(),available=new Set();
 for(const p of providers){
  if(!registered(p.provider_key)||keys.has(p.provider_key)||typeof p.configured!=='boolean')throw Error('Invalid provider snapshot');
  keys.add(p.provider_key);
  if(providerRuntimeRunnable(p,p.configured))available.add(p.provider_key);
 }
 const input=rows.map(row=>({
  provider_key:row.provider_key,canonical_portfolio_id:row.canonical_portfolio_id??null,
  estimated_cost_usd:row.estimated_cost_usd??null,hard_cost_limit_usd:row.hard_cost_limit_usd??null
 }));
 const {eligibleForWorker,...counts}=summarizeQueuedMeasurementRuns(input,total,available);
 return {...counts,capacityCandidates:eligibleForWorker,dispatchEnabled:false};
}
