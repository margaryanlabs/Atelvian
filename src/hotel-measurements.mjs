// Server-side, offline projection only. A caller must supply its own trusted
// hotel-to-company mapping. Raw questions and answers never leave this boundary.
import {engines} from './promptence/registry.mjs';
import {apiMeasurementSurfaces} from './promptence/measurementProviders.mjs';
import {parseFrozenMeasurementQuerySet,assertComparableMeasurementQuerySets} from './promptence/measurementQuerySet.mjs';
import {verifyPersistedMeasurementEvidence} from './promptence/measurementCompletionEvidence.mjs';
import {entityMentioned,citationMatchesDomain} from './promptence/measurementEvidence.mjs';
import {isComparableObservation,observationClassification,summarizeObservations} from './promptence/measurementIntelligence.mjs';
import {compareObservedRates} from './promptence/measurementUncertainty.mjs';
import {buildAnswerPresenceSummary,buildDemandClusters} from './promptence/demandIntelligence.mjs';
import {aggregateObservedCompetitors} from './promptence/reportEvidence.mjs';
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
 const rowIds=new Set();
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
   if(!entityMentioned(name,{name:scope.name}))names.set(name.toLowerCase(),name);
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
 const report={
  verification:'unverified_import',propertyId:scope.propertyId,runRef:run.id,cohortRef:scope.cohortRef,
  api:run.provider_key,label:providers.get(run.provider_key),model:run.model,locale:run.locale,
  completedAt:completed,mode,strategy,answers:summary.repeats,comparable:summary.comparableRepeats,
  excluded:summary.repeats-summary.comparableRepeats,abstentions:summary.abstentions,
  mentions:summary.comparableRepeats?summary.mentions:null,interval:summary.mentionInterval,
  domainSourceMatches:hasSources&&summary.comparableRepeats?summary.citations:null,
  citations:hasCitations&&summary.comparableRepeats?summary.citations:null,
  recommendations:null,consumerVisibility:null,perQuestion,
  competitors:aggregateObservedCompetitors(comparable,scope.name),
  demand:{basis:'frozen_intent_weights',estimatedSearchVolume:null,
   weightedPresencePercent:presence.answerPresence,measuredClusters:presence.measuredClusters,
   intents:clusters.map(c=>({intent:c.cluster,comparable:c.repeats,mentions:c.repeats?c.ownMentions:null,
    answerPresencePercent:c.answerPresence,namedEntitySharePercent:c.namedEntityShare,
    opportunityEstimate:c.repeats?c.opportunityScore:null}))}
 };
 return {report,counts,rowIds};
}

export function analyzeHotelRun(bundle,scope,now=Date.now()){
 return evaluate(bundle,scope,now).report;
}

// A pair is comparable only within one market, season, locale and sampling design.
// Keep the original questions private, even when rejecting a misaligned run.
export function compareHotelRuns(previous,current,scope,now=Date.now()){
 const a=evaluate(previous,scope,now),b=evaluate(current,scope,now);
 assertComparableMeasurementQuerySets(previous.run,current.run);
 const fields=['provider_key','model','locale','measurement_mode','repeat_count','prompt_version','temperature','policy_hash'];
 requireThat(previous.run.id!==current.run.id&&a.report.completedAt<b.report.completedAt
  &&fields.every(k=>previous.run[k]===current.run[k])&&a.report.strategy==='fixed'&&b.report.strategy==='fixed'
  &&a.counts.every((n,i)=>n===b.counts[i])&&[...a.rowIds].every(id=>!b.rowIds.has(id)),'monitoring pair');
 return {previous:a.report,current:b.report,change:compareObservedRates({
  currentSuccesses:b.report.mentions??0,currentTotal:b.report.comparable,
  previousSuccesses:a.report.mentions??0,previousTotal:a.report.comparable
 })};
}
