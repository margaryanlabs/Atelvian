import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtemp,rm,writeFile,unlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createFactoryProfiles,prepareWebsiteReview} from '../src/factory-profiles.mjs';
import {fixtureProfile} from '../scripts/fixtures/genesis/profile.mjs';
import {qualityReport,qualitySelection,qualityURL} from '../src/factory-quality.mjs';
import {prepareQualityReview,qualityObservations} from '../src/factory-quality-review.mjs';
import {conceptFor} from '../src/acquisition.mjs';

const id=randomUUID(),hotel={id,dna:{name:'Juniper Court',city:'Tbilisi',country:'GE',roomCount:18,locale:'en',currency:'GEL',timezone:'Asia/Tbilisi'}};
const draft={propertyId:id,version:4,...conceptFor(hotel.dna,'signature')};
const section=(kind,fields={})=>({kind,title:'Private title',hidden:false,id:randomUUID(),...fields});
const at=Date.UTC(2026,11,1);
async function setup(t){
 const root=await mkdtemp(join(tmpdir(),'quality-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const f=await fixtureProfile(root,hotel,'signature',at);
 let clock=at;
 const reader=createFactoryProfiles({root,bindings:[f.binding],now:()=>clock});
 const inspect=(site=draft)=>reader.inspect(hotel,site);
 const file=join(f.dir,'studio-quality.json');
 return {...f,inspect,clock:n=>clock=n,file,write:record=>writeFile(file,JSON.stringify(record),{mode:0o600}),
  read:async()=>{
   const profile=await inspect();
   return reader.qualityReview(hotel,draft,profile.revision,prepareQualityReview(hotel,draft,profile));
  }};
}

test('structural and growth findings collapse by page and reason, with working editor paths',()=>{
 const v=qualityReport(hotel,{...draft,pages:[draft.pages[0]]},null);
 assert.equal(v.totals.blocker,3);
 assert.equal(v.findings.filter(x=>x.key==='home/unverified_content').length,1);
 assert.ok(v.findings.find(x=>x.key==='rooms/missing_page').href.endsWith('?new=rooms#page-editor'));
 assert.equal(v.findings[0].level,'blocker');
 assert.equal(v.publicationAuthorized,false);
 const many=Array.from({length:30},(_,i)=>({...draft.pages[0],slug:'p-'+i}));
 const full=qualityReport(hotel,{...draft,pages:many},null);
 assert.ok(full.findings.filter(x=>x.key.includes('missing_page')).every(x=>x.href.endsWith('#review')));
 assert.equal(full.findings.filter(x=>x.key.endsWith('duplicate_title')).length,29);
});
test('G12 projection distinguishes hidden rows, unavailable sources and unreviewed link destinations',async t=>{
 const f=await setup(t),profile=await f.inspect();
 const d=structuredClone(draft);
 d.pages[0].sections=[section('feature',{subject:'hero',body:'Secret'}),section('rooms'),section('story',{hidden:true}),section('link',{target:'rooms',body:'Visit'})];
 const inspect=p=>qualityReport(hotel,d,p).pages[0];
 const partial={...profile,reviewedPages:['home']};
 assert.deepEqual([inspect(partial).hidden,inspect(partial).missingLinks,inspect(partial).omitted],[1,1,0]);
 assert.equal(inspect({...partial,reviewedPages:['home','rooms']}).missingLinks,0);
 assert.equal(inspect({...partial,rooms:[],photos:[]}).omitted,2);
 assert.equal(inspect(null).omitted,2);
 assert.equal(inspect(null).reviewed,null);
});
test('private data stays out of reports while language, media and inventory withdrawals are visible',async t=>{
 const f=await setup(t);
 f.review.stay.ru.checkout.approved=false;
 f.review.media.villa.approved=false;
 f.review.inventory.approved=false;
 await f.save();
 const v=qualityReport(hotel,draft,await f.inspect());
 assert.equal(v.rooms,null);
 assert.deepEqual(v.languages.map(x=>x.missing),[[],['checkout']]);
 assert.ok(v.findings.some(x=>x.key==='cover'));
 assert.doesNotMatch(JSON.stringify(v),/qa-signature|example.org|QA fixture|Terrace suite|\.webp|access.json/);
 assert.throws(()=>qualityReport(hotel,draft,{state:'active',propertyId:'other'}));
 assert.throws(()=>qualityReport(hotel,{...draft,propertyId:'other'},null));
});
test('a complete automatic pass leaves human review separate and publication off',async t=>{
 const f=await setup(t);
 const d={...draft,pages:draft.pages.map(p=>({...p,body:'An original description for the hotel website that has enough detail for the structural audit.'}))};
 f.review.website=prepareWebsiteReview(hotel,d);
 for(const page of Object.values(f.review.website.pages))Object.assign(page,{approved:true,approvedAt:at,source:'Private'});
 await f.save();
 const v=qualityReport(hotel,d,await f.inspect(d));
 assert.equal(v.reviewed,3);
 assert.equal(v.totals.all,0);
 assert.equal(v.observations.status,'pending');
 assert.equal(v.publicationAuthorized,false);
});
test('device observations stay private and drop on expiry, removal, version or profile change',async t=>{
 const f=await setup(t);
 f.review.stay.en.checkout.expiresAt=at+100;
 await f.save();
 const profile=await f.inspect(),expected=prepareQualityReview(hotel,draft,profile);
 assert.equal((await f.read()).status,'pending');
 const record=structuredClone(expected);
 record.checks.tablet={result:'issue',checkedAt:at,evidence:'PRIVATE ISSUE'};
 await f.write(record);
 assert.deepEqual(await f.inspect(),profile);
 const obs=await f.read();
 assert.deepEqual(obs,{status:'reported',results:{tablet:{result:'issue'}}});
 assert.ok(qualityReport(hotel,draft,profile,obs).findings.some(x=>x.key==='tablet'));
 assert.equal(qualityObservations(prepareQualityReview(hotel,{...draft,version:5},profile),record,at).status,'invalid');
 for(const patch of [{scope:'changed'},{propertyId:'other'},{expiresAt:at},{expiresAt:profile.expires+1}]){
  assert.equal(qualityObservations(expected,{...record,...patch},at).status,'invalid');
 }
 f.clock(at+100);
 assert.equal((await f.read()).status,'invalid');
 await unlink(f.file);
 assert.equal((await f.read()).status,'pending');
});
test('only measured sessions with prepared assets count and the limit is strictly under 15 minutes',async t=>{
 const f=await setup(t),expected=prepareQualityReview(hotel,draft,await f.inspect());
 const check=patch=>qualityObservations(expected,{...expected,checks:{timing:{result:'measured',evidence:'PRIVATE',
  checkedAt:at,prepared:true,startedAt:at-900000,finishedAt:at,...patch}}},at);
 assert.equal(check({}).results.timing.result,'over');
 assert.equal(check({startedAt:at-899999}).results.timing.result,'under');
 for(const values of [{prepared:false},{startedAt:at},{finishedAt:at+1},{checkedAt:at+1},{result:'pass'},{evidence:''}])
  assert.equal(check(values).status,'invalid');
});
test('quality URLs reject ambiguous selections, stale versions and forged evidence',()=>{
 const read=q=>qualitySelection(new URLSearchParams(q),4);
 for(const q of ['view=owner','view=profile&filter=review','filter=ok','view=pages&view=pages','approved=1','version=4&version=4'])
  assert.equal(read(q).status,400);
 assert.equal(read('version=3').status,409);
 assert.equal(read('version=4&view=overview&filter=review').filter,'review');
 assert.equal(qualityURL('/studio',4,'profile'),'/studio/quality?version=4&view=profile');
});

import {renderQuality} from '../src/factory-quality-view.mjs';
test('rendered filters preserve counts and scope, escape draft labels and never display evidence references',async t=>{
 const f=await setup(t),profile=await f.inspect();
 const d=structuredClone(draft);
 d.pages[0].title='<script>PRIVATE</script>';
 const template=prepareQualityReview(hotel,d,profile);
 const record=structuredClone(template);
 record.checks.desktop={result:'pass',checkedAt:at,evidence:'PRIVATE REFERENCE'};
 const v=qualityReport(hotel,d,profile,qualityObservations(template,record,at));
 const render=(view,filter='all')=>renderQuality(v,{view,filter},profile,false,template);
 const blockers=render('overview','blocker');
 assert.match(blockers,/&lt;script&gt;PRIVATE/);
 assert.equal((blockers.match(/<li>/g)??[]).length,3);
 assert.doesNotMatch(blockers,/Owner overview|<script|<form|QA fixture|example.org|bookingUrl/);
 const evidence=render('evidence');
 assert.match(evidence,/Pass reported/);
 assert.doesNotMatch(evidence,/PRIVATE REFERENCE|<script|@example.org|\.webp|A bespoke website/);
 assert.match(render('pages'),/Copy pending/);
 assert.match(renderQuality(v,{view:'profile'},profile,true,template),/Owner overview/);
});
test('changed copy and other hotel scopes cannot reuse a reported pass',async t=>{
 const f=await setup(t),profile=await f.inspect();
 const record=prepareQualityReview(hotel,draft,profile);
 record.checks.visual={result:'pass',checkedAt:at,evidence:'Reviewed'};
 const copy=structuredClone(draft);
 copy.pages[0].body='Different';
 assert.equal(qualityObservations(prepareQualityReview(hotel,copy,profile),record,at).status,'invalid');
 assert.throws(()=>prepareQualityReview({...hotel,id:randomUUID()},draft,profile));
 assert.throws(()=>prepareQualityReview(hotel,draft,{state:'unavailable'}));
});

test('malformed operator files invalidate the whole observation set',async t=>{
 const f=await setup(t),expected=prepareQualityReview(hotel,draft,await f.inspect());
 const desktop={result:'pass',checkedAt:at,evidence:'PRIVATE'};
 for(const record of [null,...[[],false,'',null,{desktop,phone:false},{desktop,phone:null},{desktop,unknown:{}}]
  .map(checks=>({...expected,checks}))]){
  await f.write(record);
  assert.deepEqual(await f.read(),{status:'invalid',results:{}});
 }
});

test('independent review navigation discloses no evidence and withholds owner release links from managers',async()=>{
 const {renderQuality}=await import('../src/factory-quality-view.mjs');
 const v=qualityReport(hotel,draft,null);
 const show=owner=>renderQuality(v,{view:'evidence'},null,owner,null,'/publish?version=4');
 assert.match(show(false),/0 of 10 passed/);
 assert.match(show(false),/href="#check-desktop"/);
 const {manualChecks}=await import('../src/factory-quality-review.mjs');
 for(const key in manualChecks)if(key!=='recipient')v.observations.results[key]={result:key==='timing'?'under':'pass'};
 assert.match(show(true),/Review release checks/);
 assert.match(show(true),/id="check-recipient"[^>]*><dt>Recipient eligibility<\/dt><dd>Pending/);
 assert.doesNotMatch(show(false),/Review release checks|\/publish/);
});
