import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {ownerActions,inspectHotelArtifacts} from '../src/growth-observatory.mjs';
import {parseEvidenceCandidate} from '../src/promptence-evidence.mjs';
import {growthPreviewData,renderGrowthExperience} from '../src/growth-experience.mjs';
import {discoveryResearchPlan} from '../src/magnum-growth-evidence.mjs';
import {scenarioComparison,directEconomics,economicsSensitivity,renderROI} from '../src/experience.mjs';

test('R07 project guidance contains five static local references and their notices',async()=>{
 const dir=new URL('../.agents/skills/atelvian-design/',import.meta.url);
 const routing=await readFile(new URL('SKILL.md',dir),'utf8');
 const files=await readdir(new URL('references/',dir));
 assert.equal(files.length,11);
 for(const name of ['taste','critique','cinema','ux','motion']){
  assert.ok(routing.includes('references/'+name+'.md'));
  assert.ok(files.includes(name+'.LICENSE'));
  const ref=await readFile(new URL('references/'+name+'.md',dir),'utf8');
  assert.doesNotMatch(routing+ref,/https?:|<script|\bhooks:|\bnpx\b|\$\(|!\[/i);
 }
 assert.ok(files.includes('critique.NOTICE'));
});

test('R07 sample action dependencies and unavailable metrics',()=>{
 const {passport,inspection}=growthPreviewData();
 const items=ownerActions(passport);
 assert.deepEqual(items.map(x=>x.id),['identity','content','domain','publication','booking']);
 assert.equal(items[3].status,'Waiting for release checks');
 for(const action of items)for(const key of ['next','reason','status','priority','owner','effect','hours','difficulty'])assert.ok(action[key]);
 const ready=passport.checks.map(c=>({...c,ready:true}));
 assert.deepEqual(ownerActions({checks:ready}),[]);
 assert.equal(inspection.schema,null);
 assert.equal(inspection.sitemap,null);
 const h=renderGrowthExperience('view=seo');
 for(const label of ['Private preview','Search Console','Google Business Profile','Core Web Vitals','Withheld until approval'])assert.ok(h.includes(label));
 assert.match(renderGrowthExperience('view=report'),/No verified reporting periods/);
});
test('R07 native Hotel profile checks reject missing locality, malformed phones and wrong canonical locations',()=>{
 const url='https://fixture.example';
 const schema={'@context':'https://schema.org','@type':'Hotel',name:'Test',url,telephone:'+995555000000',
  address:{'@type':'PostalAddress',addressCountry:'GE',addressLocality:'Tbilisi',streetAddress:'Test'}};
 const data={structuredData:schema,pages:[{slug:'home',canonical:url+'/'}],sitemap:'<urlset><url><loc>'+url+'/</loc></url></urlset>'};
 assert.deepEqual(inspectHotelArtifacts(data),{schema:true,sitemap:true,missing:[],liveIndexing:null,visibility:null,coreWebVitals:null});
 for(const value of [null,'','http://fixture.example','https://a:b@fixture.example'])assert.equal(inspectHotelArtifacts({...data,structuredData:{...schema,url:value}}).schema,false);
 assert.deepEqual(inspectHotelArtifacts({...data,structuredData:{...schema,telephone:'123',address:{...schema.address,addressLocality:' '}}}).missing,['telephone','addressLocality']);
 for(const sitemap of [null,'',data.sitemap.repeat(2),data.sitemap.replace('fixture','other')])assert.equal(inspectHotelArtifacts({...data,sitemap}).sitemap,false);
});

test('R07 API metadata remains unverified and never substitutes a consumer surface',()=>{
 const row={schemaVersion:2,source:'promptence',propertyId:'a',api:'openai_responses',model:'test',locale:'en-GB',
  cohortRef:'cohort',runRef:'run',evidenceRef:'reference',completedAt:100,status:'completed',answers:1,mentions:0,citations:null,recommendations:0};
 const parse=patch=>parseEvidenceCandidate({...row,...patch},{propertyId:'a',now:110});
 assert.equal(parse({}).verification,'unverified_import');
 assert.equal(parse({}).citations,null);
 assert.equal(parse({citations:0}).citations,0);
 for(const patch of [{propertyId:'b'},{api:'chatgpt'},{api:'copilot'},{api:'gemini_api',citations:0},{schemaVersion:1},
  {model:''},{locale:'../../'},{status:'pending'},{rawAnswer:'x'},{completedAt:111},{answers:0},{mentions:2},{citations:1},
  {recommendations:1},{answers:1.5},{mentions:-1},{evidenceRef:''}])assert.throws(()=>parse(patch));
});
test('R07 all authored local queries survive selection without observations',()=>{
 for(const row of discoveryResearchPlan()){
  const html=renderGrowthExperience(new URLSearchParams({view:'discovery',provider:row.provider,intent:row.intent,locale:row.locale}));
  assert.ok(html.includes(row.draft));
  assert.ok(html.includes('lang="'+row.locale+'">'+row.draft));
  assert.match(html,/No response collected/);
  assert.doesNotMatch(html,/<script|<iframe|method="post"/i);
 }
});

const cases=[
 [{},707],[{otaShare:0},-49],[{occupancy:0},-49],[{occupancy:100},1031],
 [{shift:0},-49],[{shift:100},3731],[{commission:0},-49],[{commission:'bad'},707],
 [{shift:-5},-49],[{occupancy:130},1031],[{shift:20.5},725.9],[{directCostRate:3,extraMonthlyCost:100},455.8],
 [{directCostRate:20},-301],[{directCostRate:15},-49],[{adr:0},-49],[{extraMonthlyCost:'Infinity'},707]
];
for(const [input,net] of cases)test('R07 original USD sensitivity '+JSON.stringify(input),()=>{
 const base=directEconomics(input),rows=scenarioComparison(input);
 assert.ok(Math.abs(base.net-net)<1e-8);
 assert.ok(Math.abs(base.firstYearNet-(net*12-499))<1e-8);
 assert.deepEqual(rows.map(({labels,...row})=>row),economicsSensitivity(input));
 const get=label=>rows.find(r=>r.labels.includes(label));
 assert.equal(get('Base').net,base.net);
 assert.ok(get('Conservative').net<=base.net+1e-8);
 assert.ok(get('Optimistic').net>=base.net-1e-8);
 assert.equal(base.paybackMonths,net>0?499/base.net:null);
 assert.match(renderROI(new URLSearchParams(input)),/Formulas and scenario assumptions/);
});
