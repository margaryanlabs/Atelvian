import {discoveryPreview,launchReview,operationalReview,previewFindings} from "../src/factory-launch.mjs";
import {readActivation} from "../src/factory-activation-http.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {mkdir,mkdtemp,readFile,writeFile,rm,unlink,stat,symlink} from 'node:fs/promises';
import {createFactoryProfiles} from '../src/factory-profiles.mjs';
import {issue} from '../src/private-collection/hotels.mjs';
import {conceptFor} from '../src/acquisition.mjs';
import {releaseAssessment,releasePage,requiredGrants} from '../src/factory-release.mjs';
import {createFactoryPublishing} from '../src/factory-publishing.mjs';
import {fixtureProfile} from '../scripts/fixtures/genesis/profile.mjs';
import {reviewPages,reviewSession,reviewedSite,releaseFixture} from '../scripts/fixtures/genesis/release.mjs';

const at=1800000000000;
async function setup(t){
 const base=await mkdtemp(join(tmpdir(),'private-release-'));
 t.after(()=>rm(base,{recursive:true,force:true}));
 const id=randomUUID(),actor=randomUUID(),hotel={id,dna:{name:'Juniper Court',city:'Tbilisi',country:'GE',
  currency:'GEL',locale:'en',timezone:'Asia/Tbilisi',roomCount:18}};
 const draft=reviewedSite({propertyId:id,version:1,...conceptFor(hotel.dna,'signature')});
 const f=await fixtureProfile(base,hotel,'signature',at);
 f.review.website=reviewPages(hotel,draft,at);
 await f.save();
 const root=join(base,'journal'),dir=join(root,id);
 await mkdir(dir,{recursive:true,mode:0o700});
 let clock=at;
 const now=()=>clock;
 const profiles=createFactoryProfiles({root:base,bindings:[f.binding],now});
 const config={root,propertyIds:[id],now};
 const store=createFactoryPublishing(config);
 const read=async()=>{
  const profile=await profiles.inspect(hotel,draft);
  const proof=profile.state==='active'?await profiles.releaseEvidence(hotel,draft,profile.revision):{};
  return {owner:true,actor,hotel,draft,profile,...proof};
 };
 const inspect=()=>store.inspect(id,read);
 const decide=(stamp,action='stage')=>store.decide(id,read,{stamp,action,confirm:'yes'});
 const quality=reviewSession(hotel,draft,await profiles.inspect(hotel,draft),at);
 const proof=join(f.dir,'studio-release.json');
 await writeFile(join(f.dir,'studio-quality.json'),JSON.stringify(quality));
 const record=releaseFixture((await inspect()).assessment.template,at);
 await writeFile(proof,JSON.stringify(record));
 return {id,store,read,inspect,decide,proof,record,config,clock:n=>clock=n,...f,dir,collection:f.dir};
}

test('each independent attestation, exact host, evidence, dates and scope are required',async t=>{
 const f=await setup(t),ctx=await f.read(),r=ctx.release;
 const ready=release=>releaseAssessment({...ctx,release},at).ready;
 assert.equal(ready(r),true);
 for(const key of Object.keys(requiredGrants)){
  const x=structuredClone(r);
  for(const change of [{host:'another.example.org'},{approved:false},{approvedAt:at+1},{evidence:' '}])
   assert.equal(ready({...x,grants:{...x.grants,[key]:{...x.grants[key],...change}}}),false);
 }
 for(const patch of [{version:2},{scope:'old'},{propertyId:randomUUID()},{expiresAt:at},{expiresAt:r.expiresAt+1},{grants:null}])
  assert.equal(ready({...r,...patch}),false);
 for(const host of ['http://bad.test','a.test/','a.test:443','127.0.0.1','a..test','a.test@other.test']){
  const x=structuredClone(r);
  x.host=host;
  for(const row of Object.values(x.grants))row.host=host;
  assert.equal(ready(x),false);
 }
 assert.equal(releaseAssessment(ctx,at).publicAccess,false);
 assert.equal(releaseAssessment({...ctx,quality:undefined},at).template,null);
 ctx.draft.pages[0].body='Placeholder';
 assert.equal(releaseAssessment(ctx,at).ready,false);
});
test('the candidate survives restart, uses bound URLs and revocation cannot be replayed',async t=>{
 const f=await setup(t),v=await f.inspect();
 assert.equal(v.status,'ready');
 await f.decide(v.stamp);
 await assert.rejects(f.decide(v.stamp));
 const active=await createFactoryPublishing(f.config).inspect(f.id,f.read);
 assert.equal(active.status,'active');
 const html=releasePage(active.ctx,active.release,'home');
 assert.ok(html.includes('release='+active.release+'&amp;page=rooms'));
 assert.ok(html.includes('release='+active.release+'&amp;asset='));
 assert.doesNotMatch(html,/PRIVATE TEST|\/media\/|Edit this page|Show all draft pages|<form|<script/);
 await f.decide(active.stamp,'revoke');
 await assert.rejects(f.decide(active.stamp,'revoke'));
 const fresh=await f.inspect();
 assert.equal(fresh.release,null);
 await f.decide(fresh.stamp);
 assert.notEqual((await f.inspect()).release,active.release);
 assert.equal((await stat(join(f.dir,'release-0000000001.json'))).mode&0o777,0o600);
});
test('invalid or missing proof and grant rotation suspend the release, which remains revocable',async t=>{
 const f=await setup(t);
 await f.decide((await f.inspect()).stamp);
 await unlink(f.proof);
 assert.equal((await f.inspect()).status,'suspended');
 await symlink(join(f.collection,'studio-review.json'),f.proof);
 assert.equal((await f.inspect()).release,null);
 await unlink(f.proof);
 await writeFile(f.proof,JSON.stringify(f.record));
 await issue(f.collection,60000,at);
 assert.equal((await f.inspect()).status,'suspended');
 f.clock(at+60000);
 const expired=await f.inspect();
 assert.equal(expired.status,'expired');
 await f.decide(expired.stamp,'revoke');
 assert.equal((await f.inspect()).status,'pending');
});
test('owner scope, property, confirmation and a fresh second authorization are mandatory',async t=>{
 const f=await setup(t),{stamp}=await f.inspect();
 await assert.rejects(f.store.inspect(randomUUID(),f.read));
 for(const override of [{owner:false},{actor:null},{hotel:{id:randomUUID()}}])
  await assert.rejects(f.store.inspect(f.id,async()=>({...await f.read(),...override})));
 await assert.rejects(f.store.decide(f.id,f.read,{action:'stage',stamp}));
 let reads=0;
 await assert.rejects(f.store.decide(f.id,async()=>({...await f.read(),owner:++reads===1}),{stamp,action:'stage',confirm:'yes'}));
 assert.equal((await f.inspect()).events.length,0);
});
test('concurrent staging commits once and corrupt journals fail closed',async t=>{
 const f=await setup(t),{stamp}=await f.inspect();
 const attempts=await Promise.allSettled([f.decide(stamp),f.decide(stamp)]);
 assert.equal(attempts.filter(x=>x.status==='fulfilled').length,1);
 const path=join(f.dir,'release-0000000001.json');
 const row=JSON.parse(await readFile(path));
 await writeFile(path,JSON.stringify({...row,version:2}));
 await assert.rejects(f.inspect());
});
test('withdrawing an individual approval changes the effective projection',async t=>{
 const f=await setup(t);
 await f.decide((await f.inspect()).stamp);
 f.review.contacts.phone.approved=false;
 await f.save();
 assert.equal((await f.inspect()).release,null);
});

test('a missing tail or a partially committed journal cannot restore revoked access',async t=>{
 const f=await setup(t);
 await f.decide((await f.inspect()).stamp);
 const first=await f.inspect();
 await f.decide(first.stamp,'revoke');
 const latest=join(f.dir,'release-0000000002.json');
 const bytes=await readFile(latest);
 await unlink(latest);
 await assert.rejects(f.inspect());
 await writeFile(latest,bytes);
 assert.equal((await f.inspect()).release,null);
 await unlink(join(f.dir,'publishing-head.json'));
 await assert.rejects(f.inspect());
});
test('earlier release deadline closes a candidate while the invitation remains valid',async t=>{
 const f=await setup(t);
 await writeFile(f.proof,JSON.stringify({...f.record,expiresAt:at+200}));
 const v=await f.inspect();
 await f.decide(v.stamp);
 f.clock(at+199);
 assert.equal((await f.inspect()).status,'active');
 f.clock(at+200);
 const expired=await f.inspect();
 assert.equal(expired.ctx.profile.state,'active');
 assert.equal(expired.status,'expired');
 assert.equal(expired.release,null);
});

test('information-only release needs fresh evidence and cannot inherit or expand the normal website review',async t=>{
 const f=await setup(t);
 const full=await f.inspect();
 assert.equal(full.assessment.ready,true);
 const options={...f.config,informationOnly:[f.id]};
 const limited=createFactoryPublishing(options);
 options.informationOnly.length=0;
 assert.throws(()=>createFactoryPublishing({...f.config,informationOnly:[randomUUID()]}));
 const inspect=()=>limited.inspect(f.id,f.read);
 const initial=await inspect();
 assert.equal(initial.assessment.ready,false);
 assert.notEqual(initial.assessment.template.scope,full.assessment.template.scope);
 assert.equal(initial.ctx.informationOnly,true);
 await assert.rejects(limited.decide(f.id,f.read,{action:'stage',stamp:full.stamp,confirm:'yes'}));
 await writeFile(f.proof,JSON.stringify(releaseFixture(initial.assessment.template,at)));
 const v=await inspect();
 assert.equal(v.assessment.ready,true);
 await limited.decide(f.id,f.read,{action:'stage',stamp:v.stamp,confirm:'yes'});
 const active=await inspect();
 assert.equal(active.status,'active');
 assert.equal((await f.inspect()).status,'suspended');
 const preview=await launchReview(active,null,()=>assert.fail("Commercial read for information only"));
 assert.deepEqual(preview.preview.pages.map(x=>x.slug),["home"]);
 assert.doesNotMatch(JSON.stringify(preview),/shaded terrace|rooms|PRIVATE TEST/);
 const html=releasePage(active.ctx,active.release,'home');
 assert.match(html,/Hotel contacts/);
 assert.match(html,/qa-signature@example.org/);
 assert.match(html,/\+1 202 555 0101/);
 assert.doesNotMatch(html,/mailto:|tel:|<script|<form|<button|example.org\/qa|breakfast|book now/i);
 assert.throws(()=>releasePage(active.ctx,active.release,'contact'));
 assert.throws(()=>releasePage(active.ctx,active.release,'rooms'));
 const current=active.ctx.profile;
 for(const key of ['phone','email']){
  const profile={...current,contacts:current.contacts.filter(c=>c.key!==key)};
  assert.equal(releaseAssessment({...active.ctx,profile},at).ready,false);
 }
});

test('contact card only accepts one approved phone and email for an active profile',async()=>{
 const {approvedContacts}=await import('../src/factory-information.mjs');
 const phone={key:'phone',value:'+1 202 555 0101'},email={key:'email',value:'qa@example.invalid'};
 assert.deepEqual(approvedContacts({state:'active',contacts:[phone,email]}),{phone:phone.value,email:email.value});
 for(const contacts of [[email],[phone],[phone,email,phone],[email,{...phone,value:'<script>'}],[phone,{...email,value:'q@x.y\n'}]])
  assert.equal(approvedContacts({state:'active',contacts}),null);
 assert.equal(approvedContacts({state:'expired',contacts:[phone,email]}),null);
});

test('launch review requires a staged candidate and current price, plan and coverage evidence',async t=>{
 const f=await setup(t),v=await f.inspect();
 assert.equal(discoveryPreview(v),null);
 await f.decide(v.stamp);
 const active=await f.inspect();
 const {hotel,draft,profile}=active.ctx;
 const preview=discoveryPreview(active);
 assert.equal(preview.pages.length,3);
 assert.equal(preview.pages[0].title,'Juniper Court · Tbilisi');
 assert.match(preview.structuredData.telephone,/^\+/);
 assert.equal(preview.pages[1].canonical,'https://juniper.example.org/rooms');
 assert.match(preview.pages[0].description,/shaded terrace/);
 assert.ok(preview.missing.includes('streetAddress'));
 assert.doesNotMatch(JSON.stringify(preview),/PRIVATE TEST|propertyId|sourceRef|revision|evidenceRef/);
 const expires=at+60000;
 const billing={plan:'professional',state:'active',effectiveState:'active',version:1,enrolled:true,
  billingMode:'manual_candidate',expiresAt:new Date(expires).toISOString(),limits:{features:['website','operations'],roomLimit:40}};
 const call=async(action,id)=>{
  assert.equal(id,f.id);
  if(action==='owner.snapshot')return null;
  assert.equal(action,'billing.get');
  return billing;
 };
 let record;
 const profiles={
  ownerOffer:async()=>({propertyId:f.id,revision:profile.revision,lang:'en',plan:'Private',scope:'Stay',terms:'Proposal',currency:'USD',
   setup:30,monthly:4,approvedAt:at-10,expiresAt:expires}),
  qualityReview:async()=>({results:{facts:{result:'pass'},rights:{result:'pass'}}}),
  activationReview:async()=>({record,now:at,validUntil:expires})
 };
 assert.equal((await launchReview(active,profiles,call)).current,false);
 record=(await readActivation(hotel,draft,profile,profiles,call)).brief.template;
 for(const row of Object.values(record.checks))Object.assign(row,{approved:true,checkedAt:at,evidence:'PRIVATE TEST'});
 Object.assign(record.checks.price,{setup:30,monthly:4,currency:'USD'});
 Object.assign(record.checks.planFit,{plan:'professional',modules:['website','operations']});
 assert.equal((await launchReview(active,profiles,call)).current,true);
 record.checks.price.monthly=5;
 assert.equal((await launchReview(active,profiles,call)).current,false);
 record.checks.price.monthly=4;
 record.checks.planFit.modules.pop();
 assert.equal((await launchReview(active,profiles,call)).current,false);
 await f.decide(active.stamp,'revoke');
 assert.equal(discoveryPreview(await f.inspect()),null);
});

test('launch reports inventory differences and roster coverage without exposing ledger or staff data',()=>{
 const hotel={id:randomUUID(),dna:{currency:'GEL',roomCount:2}};
 const profile={propertyId:hotel.id,state:'active',inventory:true,rooms:[{name:'Suite',count:2,guests:3,night:120}]};
 const room={name:'Suite',count:2,capacity:3,rate:12000};
 const snapshot={propertyId:hotel.id,currency:'GEL',pulse:{scope:'property',asOf:new Date(at).toISOString()},
  inventory:[room],rooms:{total:2,ready:1,occupied:0,dirty:0,inspection:1},
  staffing:{housekeeping:1,maintenance:0,worker:'PRIVATE'},reservations:['SECRET']};
 const read=changes=>operationalReview(hotel,profile,{...snapshot,...changes});
 const v=read();
 assert.equal(v.at,at);
 assert.equal(v.aligned,true);
 assert.equal(v.inspection,1);
 assert.equal(v.maintenance,0);
 assert.doesNotMatch(JSON.stringify(v),/Suite|PRIVATE|SECRET|propertyId/);
 assert.equal(read({inventory:[{...room,rate:11999}]}).differences,1);
 for(const change of [{inventory:[]},{staffing:null},{currency:'EUR'},{propertyId:randomUUID()},
   {pulse:{scope:'assigned_tasks'}},{rooms:{...snapshot.rooms,total:10}}])assert.equal(read(change),null);
});

test('AURORA flags repeated final excerpts on both pages without duplicating existing alerts',()=>{
 const title='Room '.repeat(14);
 const original=[{page:'home',severity:'advisory',code:'long_title'}];
 const findings=previewFindings([{slug:'home',title,description:'A   Terrace'},
  {slug:'rooms',title:'Rooms',description:'a terrace '},{slug:'contact',title:'Call',description:''}],original);
 assert.equal(original.length,1);
 assert.deepEqual(findings.map(x=>x.code).sort(),['duplicate_description','duplicate_description','long_title','missing_description']);
 assert.deepEqual(findings.filter(x=>x.code==='duplicate_description').map(x=>x.page),['home','rooms']);
});

test('HORIZON cites visible approved sections and drops telephone if contact placement is hidden',async t=>{
 const f=await setup(t),v=await f.inspect();
 await f.decide(v.stamp);
 const active=await f.inspect();
 const draft=structuredClone(active.ctx.draft);
 const read=()=>discoveryPreview({...active,ctx:{...active.ctx,draft}});
 const sources=key=>read().answers.find(row=>row.key===key).sources.map(s=>s.slug);
 assert.deepEqual(sources('phone'),['contact']);
 assert.deepEqual(sources('rooms'),['rooms']);
 assert.deepEqual(sources('breakfast'),[]);
 draft.pages.find(p=>p.slug==='contact').sections=[{id:randomUUID(),kind:'contact',title:'Contact us',hidden:true}];
 assert.deepEqual(sources('phone'),[]);
 assert.equal(read().structuredData.telephone,undefined);
 assert.ok(read().missing.includes('telephone'));
 draft.pages.find(p=>p.slug==='home').sections=[{id:randomUUID(),kind:'contact',title:'Contact us',hidden:false}];
 assert.deepEqual(sources('phone'),['home']);
 assert.doesNotMatch(JSON.stringify(read().answers),/qa-signature|PRIVATE TEST|sourceRef|@/);
});

test('service launch totals require the pilot and property, redact names and distinguish unavailable and missing translations',()=>{
 const hotel={id:randomUUID(),dna:{currency:'GEL',roomCount:1,locale:'en'}};
 const stay=['One','Two','Three','Four'].map((title,i)=>({title,lang:'en',key:'service-'+i,price:88}));
 stay.push({title:'Секрет',lang:'ru',key:'service-4',price:90});
 const profile={propertyId:hotel.id,state:'active',stay};
 const catalogue=['One','Two','Two','Three','Five'].map(name=>({name,price:9900,active:name!=='Three'}));
 const snapshot={propertyId:hotel.id,currency:'GEL',catalogue,pulse:{scope:'property',asOf:new Date(at).toISOString()},
  inventory:[],rooms:{total:0,ready:0,occupied:0,dirty:0,inspection:0},staffing:{housekeeping:0,maintenance:0}};
 assert.equal(operationalReview(hotel,profile,snapshot).services,undefined);
 const review=operationalReview(hotel,profile,snapshot,true);
 assert.deepEqual(review.services,{groups:5,differences:5,prices:1,ambiguous:1,hidden:1,missing:1,outside:1,untranslated:1});
 assert.doesNotMatch(JSON.stringify(review),/Three|9900|Секрет/);
 assert.equal(operationalReview(hotel,profile,{...snapshot,catalogue:Array(501).fill(catalogue[0])},true).services,null);
 assert.equal(operationalReview(hotel,profile,{...snapshot,propertyId:randomUUID()},true),null);
});

test('traveler repairs distinguish missing approvals, hidden placements and compatible space',async t=>{
 const f=await setup(t);
 await f.decide((await f.inspect()).stamp);
 const v=await f.inspect(),{draft,profile}=v.ctx;
 const gap=key=>discoveryPreview(v).answers.find(a=>a.key===key).repair;
 assert.deepEqual(gap('breakfast'),{action:'add',slug:'home',kind:'restaurant'});
 assert.equal(gap('phone'),undefined);
 const hidden={id:randomUUID(),kind:'restaurant',hidden:true,title:'Internal heading'};
 draft.pages[1].sections=[hidden];
 assert.deepEqual(gap('breakfast'),{action:'show',slug:'rooms',kind:'restaurant'});
 hidden.hidden=false;
 assert.equal(gap('breakfast'),undefined);
 const full=()=>Array.from({length:16},()=>({id:randomUUID(),kind:'text',hidden:false,title:'Detail',body:'Reviewed copy'}));
 draft.pages[0].sections=full();
 draft.pages[1].sections=full();
 assert.deepEqual(gap('breakfast'),{action:'space',slug:'home'});
 profile.stay=profile.stay.filter(r=>r.key!=='breakfast'||r.lang!=='en');
 assert.deepEqual(gap('breakfast'),{action:'approval'});
 profile.contacts=profile.contacts.filter(r=>r.key!=='email');
 assert.deepEqual(gap('email'),{action:'approval'});
 assert.doesNotMatch(JSON.stringify(discoveryPreview(v).answers),/Internal heading|Reviewed copy|@|sourceRef|PRIVATE TEST/);
});

test('release review prioritizes issues and missed timing over pending observations, keeping recipients separate',async t=>{
 const ctx=await (await setup(t)).read();
 const checks=ctx.quality.checks;
 const assess=()=>releaseAssessment(ctx,at);
 checks.recipient.result='issue';
 assert.equal(assess().nextCheck,null);
 assert.ok(assess().template);
 assert.equal(assess().ready,false,'changed evidence requires fresh release approval');
 checks.desktop.result='pending';
 checks.phone.result='issue';
 checks.timing.startedAt=at-900000;
 assert.equal(assess().nextCheck,'phone');
 assert.equal(assess().template,null);
 checks.phone.result='pass';
 assert.equal(assess().nextCheck,'timing');
 checks.timing.startedAt++;
 assert.equal(assess().nextCheck,'desktop');
 checks.desktop.result='pass';
 assert.equal(assess().nextCheck,null);
 ctx.quality.scope='stale';
 assert.equal(assess().nextCheck,'desktop');
 assert.equal(assess().template,null);
});

test('AURORA groups peers separately for final titles and excerpts without duplicate warnings',()=>{
 const earlier={page:'rooms',code:'duplicate_title',severity:'warning'};
 const findings=previewFindings([
  {slug:'home',title:'Ｓｔａｙ',description:'A terrace'},
  {slug:'rooms',title:'stay',description:'A garden'},
  {slug:'gallery',title:' Stay ',description:'A   terrace'},
  {slug:'contact',title:'Call',description:'a garden'}
 ],[earlier]);
 assert.equal(findings.length,7);
 assert.deepEqual(findings.filter(f=>f.page==='rooms').map(f=>f.matches),[['home','gallery'],['contact']]);
 assert.deepEqual(findings.find(f=>f.page==='home'&&f.code==='duplicate_description').matches,['gallery']);
 assert.ok(!Object.hasOwn(earlier,'matches'));
});

test('each cited source targets one visible release section in classic and Journal',async t=>{
 const f=await setup(t),v=await f.inspect();
 await f.decide(v.stamp);
 const active=await f.inspect();
 for(const edition of ['classic','journal']){
  const ctx=structuredClone(active.ctx);
  ctx.draft.edition=edition;
  const place=(slug,kind,hidden)=>ctx.draft.pages.find(p=>p.slug===slug).sections=[
   {id:randomUUID(),kind,title:'Profile details',hidden}];
  place('home','contact',false);
  place('contact','contact',true);
  const {answers}=discoveryPreview({...active,ctx});
  assert.deepEqual(answers.find(a=>a.key==='phone').sources,[{slug:'home',kind:'contact'}]);
  assert.doesNotMatch(releasePage(ctx,active.release,'contact'),/id="source-contact"/);
  for(const {sources} of answers)for(const {slug,kind} of sources){
   const html=releasePage(ctx,active.release,slug);
   assert.equal(html.split('id="source-'+kind+'" tabindex="-1"').length,2);
  }
 }
});
