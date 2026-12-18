import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {auditHotelSite,prioritizeHotelDiscovery} from '../src/hotel-discovery.mjs';
import {createHotelEvidenceIndex,projectHotelEvidence} from '../src/hotel-growth-intake.mjs';
import {ownerDraftReport} from '../src/private-growth-report.mjs';
const propertyId='a1',origin='https://example.org';
const scope={propertyId,domain:'example.org',locale:'en-GB'};
const site={propertyId,origin,capturedAt:1000,
 html:'<html lang="en"><title>PRIVATE_TITLE</title><meta name="robots" content="noindex"><link rel="canonical" href="https://example.net"><script type="application/ld+json">{"@graph":[{"@type":"Hotel"}]}</script><h1>PRIVATE_HEADING</h1></html>'};
const packet={propertyId,site};
const hotel={id:propertyId,dna:{name:'Private project',currency:'GEL',city:'Test',country:'GE',roomCount:5,locale:'en'}};
const draft={version:1,propertyId,collection:'signature',pages:[{slug:'home',title:'Hotel',body:'Text'}]};
test('ZERO distinguishes absent inputs from missing files, noindex from indexing, and schema type from validity',()=>{
 const x=auditHotelSite(site,scope,1001);
 assert.deepEqual([x.observed,x.checked,x.robots,x.sitemap],[5,7,'not_checked','not_checked']);
 assert.equal(x.actions[0].id,'review_explicit_noindex');
 assert.equal(x.actions.some(a=>a.id.includes('sitemap')),false);
 assert.equal(x.canonicalSameOrigin,false);
 assert.equal(x.hotelType,true);
 assert.equal(x.languageMatches,true);
 assert.equal(x.indexed,null);
 assert.doesNotMatch(JSON.stringify(x),/PRIVATE_TITLE|PRIVATE_HEADING/);
 const missing=auditHotelSite({...site,robots:{status:404},sitemap:{status:404,url:origin+'/sitemap.xml'}},scope);
 assert.equal(missing.checked,9);
 assert.equal(missing.actions.some(a=>a.id==='review_sitemap_not_found'),true);
 const files=auditHotelSite({...site,robots:{status:200,body:'User-agent: *\nDisallow: /\nSitemap: '+origin+'/index.xml'},
  sitemap:{status:200,url:origin+'/index.xml',body:'<sitemapindex><sitemap><loc>https://example.org/sub.xml</loc></sitemap></sitemapindex>'}},scope);
 assert.equal(files.homepageAllowed,false);
 assert.equal(files.listedEntries,1);
 assert.equal(files.observed,7);
});
test('origin, document and property checks fail closed',()=>{
 for(const patch of [{propertyId:'other'},{capturedAt:1002},{origin:'https://example.net'},{html:' '},
  {robots:{status:403}},{robots:{status:200,body:'<html>oops'}},{sitemap:{status:200,url:origin+'/undeclared.xml',body:'<urlset/>'}},
  {sitemap:{status:404,url:'https://example.org.evil.com/sitemap.xml'}}])
  assert.throws(()=>auditHotelSite({...site,...patch},scope,1001));
 assert.throws(()=>projectHotelEvidence(scope,{propertyId,previous:{}}));
 assert.throws(()=>createHotelEvidenceIndex([{scope,packet},{scope,packet}]));
});
test('report is private, immutable between reads and scoped to one property',()=>{
 const find=createHotelEvidenceIndex([{scope,packet}]);
 const snapshot=find(propertyId);
 snapshot.site.signals.length=0;
 assert.equal(find(propertyId).site.signals.length,5);
 assert.equal(find('a2'),null);
 const html=ownerDraftReport(hotel,draft,'csrf',1000,find(propertyId));
 assert.match(html,/5 \/ 7/);
 assert.match(html,/Review the homepage noindex directive/);
 assert.match(html,/GEL 5.00–10.00/);
 assert.doesNotMatch(html,/PRIVATE_TITLE|PRIVATE_HEADING/);
 assert.throws(()=>ownerDraftReport(hotel,draft,'csrf',null,{...snapshot,propertyId:'a2'}));
});
test('discovery qualification is separate from observed site availability',()=>{
 const target={market:'Tbilisi',category:'Hotel'};
 const one={id:'p',name:'P',source:'manual_import',city:'Tbilisi',domain:'example.org',category:'Hotel'};
 const result=prioritizeHotelDiscovery([one,{...one,id:'q',website_status:'live'}],target);
 assert.equal(result[0].id,'q');
 assert.equal(result[1].basis,'sales_qualification_only');
 assert.equal(result[1].breakdown.website_readiness,45);
 assert.throws(()=>prioritizeHotelDiscovery([one,one],target));
});
test('offline command outputs projections only and never logs rejected input',()=>{
 const invoke=input=>spawnSync(process.execPath,['scripts/analyze-hotel-evidence.mjs'],{input,encoding:'utf8'});
 const success=invoke(JSON.stringify({operation:'report',scope,packet}));
 assert.equal(success.status,0);
 assert.equal(JSON.parse(success.stdout).site.checked,7);
 assert.doesNotMatch(success.stdout,/PRIVATE_TITLE/);
 const failure=invoke('PRIVATE_TOKEN');
 assert.equal(failure.status,1);
 assert.equal(failure.stdout,'');
 assert.doesNotMatch(failure.stderr,/PRIVATE_TOKEN/);
});

import {prepareHotelAudit,reviewMeasurementQueue} from '../src/hotel-audit-preflight.mjs';
test('audit orchestrator prepares seasonal questions, removes existing work and preserves provenance',()=>{
 const options={season:'winter',guestSegment:'families',services:['spa hotel','spa hotel']};
 const a=prepareHotelAudit(hotel.dna,options);
 assert.equal(a.status,'draft_only');
 assert.equal(a.summary.synthetic,true);
 assert.ok(a.questions.some(x=>x.text.includes('winter')&&x.text.includes('families')));
 const b=prepareHotelAudit(hotel.dna,{...options,existing:a.questions.map(q=>({text:q.text.toUpperCase()}))});
 assert.deepEqual(b.newQuestions,[]);
 assert.equal(prepareHotelAudit(hotel.dna,{services:Array.from({length:10},(_,i)=>'s'+i)}).questions.length,40);
 const markup=ownerDraftReport({...hotel,dna:{...hotel.dna,city:'<script>city</script>'}},draft,'csrf');
 assert.match(markup,/English research prompts/);
 assert.doesNotMatch(markup,/<script>/);
});
test('offline queue review does not imply authorization',()=>{
 const providers=[{provider_key:'openai_responses',configured:true,health_status:'healthy'},
  {provider_key:'perplexity_sonar',configured:true,health_status:'down'}];
 const rows=providers.concat({provider_key:'openrouter'});
 const result=reviewMeasurementQueue({providers,rows,total:5});
 assert.deepEqual(result,{total:5,inspected:3,uninspected:2,legacyWithoutCostGovernance:1,
  providerUnavailable:1,capacityCandidates:1,dispatchEnabled:false});
 assert.throws(()=>reviewMeasurementQueue({providers:[...providers,providers[0]],rows,total:3}));
});
