// Server-side, offline projection only. A caller must supply its own trusted
// hotel-to-company mapping. Raw questions and answers never leave this boundary.
import {engines} from './promptence/registry.mjs';
import {apiMeasurementSurfaces} from './promptence/measurementProviders.mjs';
import {parseFrozenMeasurementQuerySet,assertComparableMeasurementQuerySets} from './promptence/measurementQuerySet.mjs';
import {verifyPersistedMeasurementEvidence} from './promptence/measurementCompletionEvidence.mjs';
import {entityMentioned,citationMatchesDomain} from './promptence/measurementEvidence.mjs';
import {isComparableObservation,observationClassification,summarizeObservations} from './promptence/measurementIntelligence.mjs';
import {compareObservedRates} from './promptence/measurementUncertainty.mjs';
import {buildAnswerPresenceSummary,buildShareOfDemandSummary,buildDemandClusters,rankRevenueOpportunities} from './promptence/demandIntelligence.mjs';
import {aggregateObservedCompetitors} from './promptence/reportEvidence.mjs';
import {inferRootCauseCandidates} from './promptence/rootCauseIntelligence.mjs';
import {recommendIntervention,recommendInterventionForDiagnosis} from './promptence/demandInterventions.mjs';
import {normalizeDomain} from './horizon.mjs';

const requireThat=(ok,kind)=>{if(!ok)throw Error('Invalid PROMPTENCE '+kind)};
const token=x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9.:_/-]{0,180}$/.test(x);
const label=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=160&&!/[\x00-\x1f\x7f]/.test(x);
const instant=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\dT.*(Z|[+-]\d\d:\d\d)$/.test(x)?Date.parse(x):NaN;
const providers=new Map(apiMeasurementSurfaces().map(x=>[x.providerKey,x.label]));
export const answerEngines=Object.freeze(Object.keys(engines).map(key=>{
 requireThat(providers.has(key),'registry');
 return Object.freeze({key,label:providers.get(key),...engines[key]});
}));

function evaluate(bundle,scope,now){
 const {run,observations}=bundle;
 requireThat([scope.propertyId,scope.companyId,scope.cohortRef].every(token)&&label(scope.name)
  &&label(scope.market)&&label(scope.season)&&typeof scope.locale==='string'&&/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(scope.locale)
  &&bundle.propertyId===scope.propertyId&&bundle.cohortRef===scope.cohortRef&&run.company_id===scope.companyId
  &&run.locale===scope.locale&&bundle.market===scope.market&&bundle.season===scope.season,'hotel scope');
 const domain=normalizeDomain(scope.domain);
 const rule=Object.hasOwn(engines,run.provider_key)&&engines[run.provider_key];
 const mode=run.measurement_mode;
 const completed=instant(run.completed_at);
 requireThat(rule&&token(run.provider_key)&&run.engine===rule.engine&&[run.id,run.audit_id,run.model,run.prompt_version].every(token)
  &&['grounded','recall'].includes(mode)&&(!rule.recallOnly||mode==='recall')
  &&run.status==='completed'&&run.source_quality==='observed'&&Number.isSafeInteger(now)&&completed>0&&completed<=now
  &&Number.isSafeInteger(run.repeat_count)&&run.repeat_count>=1&&run.repeat_count<=10,'run');
 requireThat(Array.isArray(run.query_set_snapshot)&&run.query_set_snapshot.length<=500
  &&Array.isArray(observations)&&observations.length<=5000&&observations.length===run.completed_repeats,'portfolio size');
 const queries=parseFrozenMeasurementQuerySet(run.query_set_snapshot,run.query_set_hash);
 const byId=new Map(queries.map(q=>[q.id,q]));
 const buckets=new Map(queries.map(q=>[q.id,[]]));
 const rowIds=new Set(),aliases=new Map();
 const strategy=observations[0]?.raw?.samplingStrategy;
 requireThat(['adaptive','fixed'].includes(strategy),'sampling');
 // Upstream OpenAI and Sonar flatten search results into the citation list.
 // Count domain-source matches separately from explicit annotations.
 const hasSources=mode==='grounded'&&run.provider_key!=='gemini_api';
 const hasCitations=hasSources&&(run.provider_key==='anthropic_messages'||
  (run.provider_key==='openrouter'&&!run.model.toLowerCase().startsWith('perplexity/sonar')));
 for(const row of observations){
  const raw=row.raw,query=byId.get(row.audit_query_id);
  requireThat(query&&token(row.id)&&!rowIds.has(row.id)&&row.measurement_run_id===run.id&&row.audit_id===run.audit_id
   &&row.provider_key===run.provider_key&&row.engine===run.engine&&row.model===run.model&&row.prompt_text===query.text
   &&raw?.querySetHash===run.query_set_hash&&raw.measurementMode===mode&&raw.consumerSurfaceMeasured===false
   &&raw.configuredMax===run.repeat_count&&raw.samplingStrategy===strategy
   &&raw.methodology==='entity-boundary-v4-frozen-query-set','observation scope');
  rowIds.add(row.id);
  const classification=observationClassification(row);
  requireThat(classification&&classification===raw.answerClassification&&raw.comparable===isComparableObservation(row)
   &&row.target_mentioned===(classification==='target_mentioned')
   &&(raw.comparable||row.competitor_mentions?.length===0)
   &&(row.target_position===null||row.target_mentioned&&Number.isSafeInteger(row.target_position)&&row.target_position>0)
   &&typeof row.raw_answer==='string'&&row.raw_answer.length<=200000
   &&Array.isArray(row.competitor_mentions)&&row.competitor_mentions.length<=100
   &&Array.isArray(row.citations)&&row.citations.length<=100,'classification');
  requireThat(row.citations.every(c=>typeof c?.url==='string'&&c.url.length<=4096)
   &&row.target_cited===row.citations.some(c=>citationMatchesDomain(c.url,domain)),'citation attribution');
  const names=new Map();
  for(const name of row.competitor_mentions){
   requireThat(label(name)&&!Object.hasOwn(Object.prototype,name),'competitor');
   const normalized=name.replace(/\s+/g,' ').slice(0,120).trim();
   requireThat(!Object.hasOwn(Object.prototype,normalized),'competitor alias');
   if(normalized.length>=2&&!entityMentioned(normalized,{name:scope.name})){
    const key=normalized.toLowerCase();
    if(!aliases.has(key))aliases.set(key,normalized);
    names.set(key,aliases.get(key));
   }
  }
  buckets.get(query.id).push({...row,competitor_mentions:[...names.values()]});
 }
 verifyPersistedMeasurementEvidence(queries,mode,observations,run.repeat_count);
 if(strategy==='fixed')requireThat(observations.length===queries.length*run.repeat_count,'fixed sampling');
 const comparable=[...buckets.values()].flat().filter(isComparableObservation);
 const demandQueries=queries.map(q=>{
  const weight=q.commercial_weight??q.weight??1;
  requireThat(weight>=0&&weight<=1e6&&(!q.intent||label(q.intent)),'intent');
  return {id:q.id,cluster:q.intent||'Unclustered',intent:q.intent,funnelStage:q.funnel_stage,weight};
 });
 const clusters=buildDemandClusters(demandQueries,comparable.map(r=>({
  queryId:r.audit_query_id,targetMentioned:r.target_mentioned,competitors:r.competitor_mentions
 })));
 const presence=buildAnswerPresenceSummary(clusters);
 const summary=summarizeObservations([...buckets.values()].flat());
 const counts=[...buckets.values()].map(rows=>rows.filter(isComparableObservation).length);
 const perQuestion=[...buckets.values()].map(rows=>{
  const s=summarizeObservations(rows);
  return {answers:s.repeats,comparable:s.comparableRepeats,mentions:s.mentions,interval:s.mentionInterval,
   repeatability:s.repeatabilityScore,citations:hasCitations&&s.comparableRepeats?s.citations:null};
 });
 // Normalize the pinned engine's percentage to the intervention contract's fraction.
 // Do not repeat generic marketing claims or expose the original query text.
 const reviews=rankRevenueOpportunities(clusters.filter(c=>c.repeats>=5&&c.ownMentions<c.repeats&&c.namedEntityShare!==null),5)
  .map(c=>({intent:c.cluster,score:c.opportunityScore,type:recommendIntervention({...c,commercialIntentShare:c.commercialIntentShare/100}).type}));
 const report={
  verification:'unverified_import',propertyId:scope.propertyId,runRef:run.id,cohortRef:scope.cohortRef,
  market:scope.market,season:scope.season,reviews,api:run.provider_key,label:providers.get(run.provider_key),model:run.model,locale:run.locale,
  completedAt:completed,mode,strategy,answers:summary.repeats,comparable:summary.comparableRepeats,
  excluded:summary.repeats-summary.comparableRepeats,abstentions:summary.abstentions,
  mentions:summary.comparableRepeats?summary.mentions:null,interval:summary.mentionInterval,
  domainSourceMatches:hasSources&&summary.comparableRepeats?summary.citations:null,
  citations:hasCitations&&summary.comparableRepeats?summary.citations:null,
  recommendations:null,consumerVisibility:null,perQuestion,
  competitors:aggregateObservedCompetitors(comparable,scope.name),
  demand:{basis:'frozen_intent_weights',estimatedSearchVolume:null,
   weightedPresencePercent:presence.answerPresence,weightedNamedSharePercent:buildShareOfDemandSummary(clusters).shareOfDemand,
   measuredClusters:presence.measuredClusters,
   intents:clusters.map(c=>({intent:c.cluster,comparable:c.repeats,mentions:c.repeats?c.ownMentions:null,
    answerPresencePercent:c.answerPresence,namedEntitySharePercent:c.namedEntityShare,
    opportunityEstimate:c.repeats?c.opportunityScore:null}))}
 };
 return {report,counts,rowIds,queries,signals:comparable.map(r=>({
  queryId:r.audit_query_id,measurementMode:mode,provider:run.provider_key,model:run.model,
  mentioned:r.target_mentioned,competitors:r.competitor_mentions
 }))};
}

export function analyzeHotelRun(bundle,scope,now=Date.now()){
 return evaluate(bundle,scope,now).report;
}

const freshness=7*86400000;
const rateChange=(a,b)=>compareObservedRates({
 currentSuccesses:b.mentions??0,currentTotal:b.comparable,
 previousSuccesses:a.mentions??0,previousTotal:a.comparable
});
function matched(a,b,base,other,peer){
 assertComparableMeasurementQuerySets(base,other);
 const fields=['locale','measurement_mode','repeat_count','prompt_version','temperature','policy_hash'];
 if(!peer)fields.push('provider_key','model');
 requireThat(fields.every(k=>base[k]===other[k])&&a.report.strategy==='fixed'&&b.report.strategy==='fixed'
  &&a.counts.every((n,i)=>n===b.counts[i]),'cohort comparability');
}

// Only test disagreement across distinct current APIs. A single mode without
// verified first-party pages cannot explain a coverage gap or site-wide cause.
function disagreement(panel,now){
 const fresh=panel.filter(x=>x.report.comparable>=5&&now-x.report.completedAt<=freshness);
 if(fresh.length<2)return null;
 const queries=fresh[0].queries.map(q=>({id:q.id,text:q.text,weight:q.commercial_weight??q.weight,
  intent:q.intent,funnelStage:q.funnel_stage}));
 const observations=fresh.flatMap(x=>x.signals);
 const candidate=inferRootCauseCandidates({queries,observations}).find(x=>x.key==='provider_specific_visibility_gap');
 if(!candidate)return null;
 const blueprint=recommendInterventionForDiagnosis({cluster:'hotel discovery'},candidate);
 return {type:blueprint.type,spread:candidate.providerDisagreementPct,check:blueprint.actions[0],
  falsification:candidate.falsification,expiresAt:Math.min(...fresh.map(x=>x.report.completedAt))+freshness};
}

// Keep repeat comparisons and simultaneous API comparisons on separate axes.
// Earlier runs are supplied oldest first. Never reorder a suspect sequence.
export function hotelMonitoring({current,previous,history,peers=[]},scope,now=Date.now()){
 const prior=history===undefined?(previous==null?[]:[previous]):history;
 requireThat(!(history!==undefined&&previous!=null)&&Array.isArray(prior)&&prior.length<=11&&
  Array.isArray(peers)&&peers.length<answerEngines.length&&current,'monitoring window');
 const seen=new Set(),rows=new Set(),providers=new Set();
 const read=bundle=>{
  const item=evaluate(bundle,scope,now);
  requireThat(!seen.has(item.report.runRef),'replayed run');
  seen.add(item.report.runRef);
  for(const id of item.rowIds){
   requireThat(!rows.has(id),'replayed observation');
   rows.add(id);
  }
  return item;
 };
 const main=read(current);
 providers.add(main.report.api);
 const timeline=[];
 const point=({propertyId,completedAt,answers,comparable,mentions,interval},change)=>({
  propertyId,completedAt,answers,comparable,mentions,interval,change
 });
 let last=null;
 for(const bundle of prior){
  const item=read(bundle);
  matched(main,item,current.run,bundle.run,false);
  const r=item.report;
  requireThat((!last||last.completedAt<r.completedAt)&&r.completedAt<main.report.completedAt,'monitoring order');
  timeline.push(point(r,last?rateChange(last,r):null));
  last=r;
 }
 const change=last?rateChange(last,main.report):null;
 timeline.push(point(main.report,change));
 const panel=[main];
 for(const bundle of peers){
  const item=read(bundle);
  matched(main,item,current.run,bundle.run,true);
  requireThat(!providers.has(item.report.api),'duplicate API');
  providers.add(item.report.api);
  panel.push(item);
 }
 return {api:main.report,previous:last,change,timeline,peers:panel.slice(1).map(x=>x.report),diagnosis:disagreement(panel,now)};
}

export function compareHotelRuns(previous,current,scope,now=Date.now()){
 requireThat(previous,'previous run');
 const result=hotelMonitoring({previous,current},scope,now);
 return {previous:result.previous,current:result.api,change:result.change};
}

// Age the projection at every read, even when the operator index stays in memory.
export function currentHotelEvidence(report,now=Date.now()){
 if(!report)return null;
 const copy=structuredClone(report);
 for(const item of [copy.api,copy.previous,...(copy.peers??[])])if(item){
  item.stale=!(now>=item.completedAt&&now-item.completedAt<=freshness);
  if(item.stale)item.reviews=[];
 }
 if(copy.diagnosis&&now>copy.diagnosis.expiresAt)copy.diagnosis=null;
 return copy;
}
