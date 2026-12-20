import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {answerEngines,analyzeHotelRun,compareHotelRuns,currentHotelEvidence} from '../src/hotel-measurements.mjs';

// Non-linguistic test tokens only. No provider answer or measured hotel data.
const scope={propertyId:'p1',companyId:'c1',cohortRef:'winter-1',market:'GE',season:'winter',
 name:'QA property',domain:'example.org',locale:'ka'};
const query={id:'q1',text:'QUERY_TOKEN',intent:'transactional',funnel_stage:'decision',weight:1,commercial_weight:null,
 is_benchmark:false,portfolio_status:null,portfolio_priority:null};
const now=Date.UTC(2026,1,4);
function data(day=1,classes=['target_mentioned','other_companies_named','abstained','no_companies_named'],provider='openai_responses',mode='grounded'){
 const run={id:'r'+day,audit_id:'audit',company_id:'c1',locale:'ka',prompt_version:'v4',provider_key:provider,
  engine:answerEngines.find(x=>x.key===provider).engine,model:'test-model',status:'completed',measurement_mode:mode,
  source_quality:'observed',completed_at:new Date(Date.UTC(2026,1,day)).toISOString(),
  query_set_hash:'a'.repeat(64),query_set_snapshot:[{...query}],repeat_count:classes.length,completed_repeats:classes.length};
 const observations=classes.map((key,i)=>{
  const target=key==='target_mentioned',competitor=key==='other_companies_named';
  const raw_answer='TEST_TOKEN_'+day+'_'+i;
  return {id:run.id+'-o'+i,measurement_run_id:run.id,audit_id:run.audit_id,audit_query_id:query.id,
   engine:run.engine,model:run.model,provider_key:provider,repeat_index:i+1,prompt_text:query.text,raw_answer,
   answer_hash:createHash('sha256').update(raw_answer).digest('hex'),source_quality:'observed',target_mentioned:target,
   target_position:null,competitor_mentions:competitor?['Example','example','QA property']:[],
   citations:mode==='recall'?[]:[{url:target?'https://example.org':'https://example.net'}],target_cited:target&&mode!=='recall',
   raw:{answerClassification:key,consumerSurfaceMeasured:false,comparable:target||competitor,querySetHash:run.query_set_hash,
    measurementMode:mode,methodology:'entity-boundary-v4-frozen-query-set',samplingStrategy:'fixed',configuredMax:run.repeat_count}};
 });
 return {propertyId:'p1',cohortRef:'winter-1',market:'GE',season:'winter',run,observations};
}
test('comparable denominator, intent and measured absence stay distinct from no evidence',()=>{
 const x=analyzeHotelRun(data(),scope,now);
 assert.equal(x.verification,'unverified_import');
 assert.deepEqual([x.answers,x.comparable,x.mentions,x.domainSourceMatches,x.abstentions,x.excluded],[4,2,1,1,1,2]);
 assert.equal(x.citations,null);
 assert.equal(analyzeHotelRun(data(1,undefined,'anthropic_messages'),scope,now).citations,1);
 assert.equal(x.interval.rate,0.5);
 assert.equal(x.perQuestion[0].interval.method,'wilson-95');
 assert.equal(x.demand.weightedPresencePercent,50);
 assert.equal(x.demand.intents[0].namedEntitySharePercent,50);
 assert.equal(x.competitors[0].observations,1);
 assert.equal(x.competitors.length,1);
 assert.doesNotMatch(JSON.stringify(x),/TEST_TOKEN|QUERY_TOKEN|https:|answer_hash/);
 const empty=analyzeHotelRun(data(1,['abstained','no_companies_named']),scope,now);
 for(const value of [empty.mentions,empty.citations,empty.interval.rate,empty.demand.weightedPresencePercent,empty.demand.intents[0].opportunityEstimate])assert.equal(value,null);
 assert.equal(analyzeHotelRun(data(1,['other_companies_named']),scope,now).interval.rate,0);
});
test('provider limitations, recall and consumer surfaces',()=>{
 assert.equal(answerEngines.length,6);
 for(const {key} of answerEngines){
  const x=analyzeHotelRun(data(1,undefined,key,'recall'),scope,now);
  assert.equal(x.citations,null);
  assert.equal(x.recommendations,null);
  assert.equal(x.consumerVisibility,null);
 }
 assert.equal(analyzeHotelRun(data(1,undefined,'gemini_api'),scope,now).citations,null);
 assert.throws(()=>analyzeHotelRun(data(1,undefined,'yandex_gpt'),scope,now));
});
test('reject cross-hotel, drift, provenance gaps and inconsistent evidence',()=>{
 for(const mutate of [
  d=>d.propertyId='p2',d=>d.cohortRef='x',d=>d.market='DE',d=>d.season='summer',d=>d.run.company_id='c2',
  d=>d.run.locale='ru',d=>d.run.status='pending',d=>d.run.completed_repeats=1,d=>d.run.provider_key='chatgpt',
  d=>d.run.completed_at='2028-01-01T00:00:00Z',d=>d.run.query_set_hash='malformed',
  (d,r)=>r.model='x',(d,r)=>r.measurement_run_id='other',(d,r)=>r.prompt_text='other',(d,r)=>r.target_cited=false,
  (d,r)=>r.raw.answerClassification='other_companies_named',(d,r)=>r.raw.comparable=false,
  (d,r)=>r.raw.consumerSurfaceMeasured=true,(d,r)=>r.answer_hash='x',(d,r)=>r.repeat_index=2,
  (d,r)=>r.citations=[], (d,r)=>r.competitor_mentions=['__proto__'],
  (d,r)=>r.source_quality='estimated',d=>{d.observations.pop();d.run.completed_repeats--}
 ]){
  const d=data();mutate(d,d.observations[0]);assert.throws(()=>analyzeHotelRun(d,scope,now),String(mutate));
 }
});
test('monitoring rejects replay, reversed chronology, uneven coverage, changed prompts, sampling or model',()=>{
 const first=data(),next=data(2);
 const pair=compareHotelRuns(first,next,scope,now);
 assert.equal(pair.change.direction,'inconclusive');
 assert.equal(pair.change.delta,0);
 for(const mutate of [
  d=>d.run.id='r1',d=>d.observations[1].id='r1-o1',
  d=>d.run.completed_at=first.run.completed_at,d=>d.run.prompt_version='v5',
  d=>d.run.query_set_snapshot[0].weight=2,
  d=>d.observations.forEach(r=>r.raw.samplingStrategy='adaptive'),
  d=>{d.run.model='other';d.observations.forEach(r=>r.model='other')},
  d=>{d.observations[1].raw.answerClassification='abstained';d.observations[1].raw.comparable=false}
 ]){
  const d=data(2);mutate(d);assert.throws(()=>compareHotelRuns(first,d,scope,now));
 }
});

import {projectHotelEvidence} from '../src/hotel-growth-intake.mjs';
import {ownerDraftReport} from '../src/private-growth-report.mjs';
test('owner view reports historical coverage without exposing questions, answers, sources or claiming consumer measurement',()=>{
 const evidence=projectHotelEvidence(scope,{propertyId:'p1',current:data(2),previous:data()},now);
 const draft={version:1,propertyId:'p1',collection:'signature',pages:[{slug:'home',title:'Hotel',body:'Text'}]};
 const html=ownerDraftReport({id:'p1',dna:{name:scope.name}},draft,'csrf',null,evidence);
 assert.match(html,/Unverified import/);
 assert.match(html,/2 excluded out of 4/);
 assert.match(html,/Explicit citations · Unavailable/);
 assert.match(html,/inconclusive/);
 assert.doesNotMatch(html,/TEST_TOKEN|QUERY_TOKEN|example.org|example.net|No provider observations supplied/);
});

const monitor=(overrides={})=>projectHotelEvidence(scope,{propertyId:'p1',current:data(3),history:[data(),data(2)],...overrides},now);
test('monitoring keeps ordered, compact match points and rejects non-adjacent drift or replay',()=>{
 const report=monitor();
 assert.deepEqual(report.timeline.map(p=>p.change?.delta),[undefined,0,0]);
 assert.equal(report.previous.runRef,'r2');
 assert.doesNotMatch(JSON.stringify(report.timeline),/TEST_TOKEN|QUERY_TOKEN|intent|example|runRef/i);
 const replay=data(3);replay.observations[1].id='r1-o3';
 for(const bad of [{history:[data(2),data()]},{history:null},{history:Array(12).fill(data())},
  {peers:null},{current:replay},{previous:data()},{peers:[data(4)]},
  {peers:[data(4,undefined,'anthropic_messages'),data(2,undefined,'anthropic_messages')]},
  {peers:[data(4,['target_mentioned'],'anthropic_messages')]}])assert.throws(()=>monitor(bad));
});
test('PROMPTENCE isolates a fresh API disagreement and selects a hotel review only with comparable evidence',()=>{
 const current=data(3,Array(6).fill('other_companies_named'));
 current.observations[0].competitor_mentions=['EXAMPLE'];
 const peer=data(4,Array(6).fill('target_mentioned'),'anthropic_messages');
 const x=monitor({current,history:[],peers:[peer]});
 assert.equal(x.diagnosis.spread,100);
 assert.equal(x.api.competitors[0].observations,6);
 assert.equal(x.api.reviews[0].type,'conversion');
 assert.deepEqual(x.peers[0].reviews,[]);
 assert.equal(x.change,null);
 assert.doesNotMatch(JSON.stringify(x),/TEST_TOKEN|QUERY_TOKEN|example.org/);
 const aged=currentHotelEvidence(x,now+7*86400000);
 assert.equal(aged.diagnosis,null);
 assert.deepEqual(aged.api.reviews,[]);
 assert.equal(aged.peers[0].stale,false);
 assert.equal(x.api.reviews.length,1);
 assert.deepEqual(monitor({current:data(3,Array(6).fill('abstained')),history:[]}).api.reviews,[]);
 assert.equal(monitor({peers:[data(4,undefined,'anthropic_messages')]}).diagnosis,null);
});

import {growthSelection,renderGrowth} from '../src/factory-growth-view.mjs';
import {structuralHistory} from '../src/growth-history.mjs';
const hotel={id:'p1',dna:{name:'Test <hotel>',city:'Test city',currency:'EUR',locale:'en'}};
const draft={version:3,propertyId:'p1',collection:'signature',pages:[{slug:'home',title:'Private title',body:'Private text'}]};
const extended={...draft,version:2,pages:[...draft.pages,{slug:'rooms',title:'Rooms',body:'x'.repeat(81)}]};
const history=structuralHistory('p1',[draft,extended,{...draft,version:1}]);
test('history follows page + rule identity without retaining private page copy or attributing impact',()=>{
 assert.deepEqual(history[0].changes,{added:[],removed:[],returned:['rooms/missing_page']});
 assert.deepEqual(history[1].changes.removed,['rooms/missing_page']);
 assert.equal(history[2].changes,null);
 assert.doesNotMatch(JSON.stringify(history),/Private|title|body/);
 for(const invalid of [[draft,{...extended,propertyId:'p2'}],[draft,draft],[draft,{...extended,version:1}],[]])
  assert.throws(()=>structuralHistory('p1',invalid));
});
test('growth view restricts scope, version, query keys and HTML from imported names',()=>{
 const current=data(3,Array(6).fill('other_companies_named'));
 current.observations[1].competitor_mentions=['<script>bad</script>'];
 const peer=data(4,Array(6).fill('target_mentioned'),'anthropic_messages');
 const evidence=monitor({current,history:[],peers:[peer]});
 const view=(view,extra={})=>renderGrowth({hotel,draft,history,view,evidence,now,...extra});
 const html=view('horizon');
 assert.match(html,/&lt;script&gt;bad/);
 assert.match(html,/100 percentage points/);
 assert.match(html,/Share of named mentions/);
 assert.match(view('actions'),/Compare API samples/);
 assert.match(view('actions'),/Review transactional coverage/);
 assert.doesNotMatch(view('actions',{now:now+8*86400000}),/Review transactional coverage|Compare API samples/);
 assert.match(view('history',{evidence:monitor()}),/0.0 pp · inconclusive/);
 for(const k of ['overview','aurora','horizon','actions','history'])
  assert.doesNotMatch(view(k),/<script>|TEST_TOKEN|QUERY_TOKEN|example.org|<hotel>|undefined|NaN/);
 for(const k of ['peers','timeline'])assert.throws(()=>view('history',{evidence:{...evidence,[k]:[{propertyId:'p2'}]}}));
 assert.throws(()=>view('history',{history:[{version:3,propertyId:'p2'}]}));
 assert.throws(()=>view('overview',{profile:{state:'active',propertyId:'p2'}}));
 for(const q of ['view=history','version=2','version=3&view=__proto__','version=3&view=actions&view=history','version=3&scope=p2'])
  assert.notEqual(growthSelection(new URLSearchParams(q),3).status,200);
});

test('weighted presence and named share use different denominators and accept the legacy nullable previous',()=>{
 const current=data(3);
 current.observations[0].competitor_mentions=['Example','EXAMPLE','Another'];
 const {api,timeline}=projectHotelEvidence(scope,{propertyId:'p1',current,previous:null},now);
 assert.equal(timeline.length,1);
 assert.equal(api.demand.weightedPresencePercent,50);
 assert.equal(api.demand.weightedNamedSharePercent,25);
 const absent=data(3,['abstained']);
 assert.equal(analyzeHotelRun(absent,scope,now).demand.weightedNamedSharePercent,null);
});
