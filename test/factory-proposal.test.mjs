import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile,writeFile,symlink,unlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createFactoryProfiles,prepareOfferReview,prepareReview} from '../src/factory-profiles.mjs';
import {issue} from '../src/private-collection/hotels.mjs';
import {fixtureProfile} from '../scripts/fixtures/genesis/profile.mjs';
import {proposalBrief,proposalSelection,proposalURL,terms} from '../src/factory-proposal.mjs';
import {publicPlans} from '../src/public-offers.mjs';

const id='10000000-0000-4000-8000-000000000005',now=Date.UTC(2026,11,1);
const property={id,dna:{name:'Juniper Court',city:'Tbilisi',country:'GE',roomCount:18,locale:'en',currency:'GEL',timezone:'Asia/Tbilisi'}};
const draft={propertyId:id,collection:'signature',version:3,pages:[{slug:'home',title:'Test',body:'PRIVATE COPY'}]};
const select=(q='')=>proposalSelection(new URLSearchParams('version=3'+q),3,'en');
const brief=(selection,profile=null,offer=null)=>proposalBrief(property,draft,profile,selection,offer);
async function fixture(t,edit){
 const root=await mkdtemp(join(tmpdir(),'proposal-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const f=await fixtureProfile(root,property,'signature',now);
 if(edit){
  const path=join(f.dir,'profile.json'),data=JSON.parse(await readFile(path));
  edit(data.offer);
  await writeFile(path,JSON.stringify(data));
  f.review.profileSha256=(await prepareReview(root,f.slug,id)).profileSha256;
  await f.save();
  await issue(f.dir,60000,now);
 }
 let clock=now;
 const reader=createFactoryProfiles({root,bindings:[f.binding],now:()=>clock});
 const inspect=()=>reader.inspect(property,draft);
 const profile=await inspect(),path=join(f.dir,'studio-offer.json');
 return {f,profile,path,inspect,clock:t=>clock=t,prepare:()=>prepareOfferReview(root,f.slug,id,clock),
  save:data=>writeFile(path,JSON.stringify(data),{mode:0o600}),
  get:(lang='en',revision=profile.revision)=>reader.ownerOffer(property,draft,revision,lang)};
}
const approve=row=>Object.assign(row,{approved:true,source:'SECRET REF',approvedAt:now,expiresAt:now+30000});

test('offer review is separate from the profile, bound to issuance and language',async t=>{
 const {f,profile,inspect,prepare,save,get}=await fixture(t);
 const grant=await prepare();
 assert.equal(await get(),null);
 assert.equal(grant.languages.en.approved,false);
 assert.doesNotMatch(JSON.stringify(grant),/Professional|USD|access.json/);
 approve(grant.languages.en);
 await save(grant);
 const offer=await get();
 assert.equal(offer.plan,'Professional');
 assert.equal(await get('ru'),null);
 assert.equal(await get('en','obsolete'),null);
 assert.equal(await get('__proto__'),null);
 assert.deepEqual(await inspect(),profile);
 assert.doesNotMatch(JSON.stringify(profile),/Professional|USD|SECRET REF/);
 assert.doesNotMatch(JSON.stringify(brief(select(),profile,offer)),/SECRET REF|PRIVATE COPY|Тбилиси|example.org/);
 await issue(f.dir,60000,now);
 assert.equal(await get('en',(await inspect()).revision),null);
});
test('withdrawal, expiry, wrong property, missing sources, symlinks and malformed approval fail closed',async t=>{
 const {prepare,save,get,clock,path}=await fixture(t);
 const grant=await prepare(),row=approve(grant.languages.en);
 for(const patch of [{propertyId:'wrong'},{kind:'site'},{schemaVersion:2},{binding:'other'}]){
  await save({...grant,...patch});
  assert.equal(await get(),null);
 }
 for(const patch of [{source:''},{approved:false},{approvedAt:now+1},{expiresAt:null},{expiresAt:now+60001}]){
  await save({...grant,languages:{en:{...row,...patch}}});
  assert.equal(await get(),null);
 }
 await save(grant);
 assert.ok(await get());
 clock(row.expiresAt);
 assert.equal(await get(),null);
 clock(now);
 await unlink(path);
 await writeFile(path+'.other',JSON.stringify(grant));
 await symlink(path+'.other',path);
 assert.equal(await get(),null);
});
test('inherited catalog amounts cannot become a reviewed offer',async t=>{
 const {profile,prepare,get}=await fixture(t,o=>{delete o.monthly;delete o.setup;delete o.currency});
 assert.equal(profile.state,'active');
 await assert.rejects(prepare);
 assert.equal(await get(),null);
});
test('preserve a negotiated zero and the offer currency independently of the hotel',async t=>{
 const {profile,prepare,get,save}=await fixture(t,o=>Object.assign(o,{setup:0,monthly:91,currency:'EUR'}));
 const grant=await prepare();
 approve(grant.languages.ru);
 await save(grant);
 const offer=await get('ru'),selection=select('&lang=ru&months=6');
 const v=brief(selection,profile,offer);
 assert.deepEqual([v.offer.setup,v.offer.recurring,v.offer.total,v.offer.currency],[0,546,546,'EUR']);
 for(const patch of [{lang:'en'},{propertyId:'other'},{revision:'other'},{setup:-1},{monthly:0.5},{currency:'$'}])
  assert.throws(()=>brief(selection,profile,{...offer,...patch}));
 assert.throws(()=>brief(select('&view=plans'),profile,offer));
});
test('catalog pairs match current public prices for every time horizon',()=>{
 for(const a of publicPlans)for(const b of publicPlans)for(const months of terms){
  const q=select('&view=plans&from='+a.id+'&to='+b.id+'&months='+months);
  const {catalog:c}=brief(q);
  assert.equal(c.left.total,a.setup+months*a.monthly);
  assert.equal(c.right.total,b.setup+months*b.monthly);
  assert.equal(c.difference,c.right.total-c.left.total);
  assert.equal(c.rows.length,5);
 }
});
test('no implicit substitution, custom pricing, old versions or query overrides',()=>{
 for(const q of ['&lang=ka','&months=01','&months=0','&view=plans&from=custom','&from=essential','&to=signature',
  '&setup=0','&view=proposal&view=plans','&currency=GEL','&role=owner','&months=3&months=6'])assert.equal(select(q).status,400);
 assert.equal(proposalSelection(new URLSearchParams('version=2'),3).status,409);
 assert.equal(brief(select()).offer,undefined);
 assert.equal(brief(select()).catalog,undefined);
 assert.equal(proposalURL('/x',3,{lang:'ru',from:'abc'}),'/x/proposal?version=3&view=proposal&lang=ru&months=12');
 assert.throws(()=>brief(select(),{state:'active',propertyId:'wrong'}));
});

import {renderProposal} from '../src/factory-proposal-view.mjs';
test('HTML escapes reviewed content and shows no amounts on an unavailable proposal',()=>{
 const profile={propertyId:id,state:'active',revision:'a',expires:now+1000,slots:{},photos:[]};
 const offer={propertyId:id,revision:'a',lang:'en',plan:'<b>Special</b>',terms:'<script>alert(1)</script>',scope:'A & B',
  setup:0,monthly:0,currency:'AMD',approvedAt:now-2000,expiresAt:now+1000};
 const html=renderProposal(brief(select(),profile,offer),profile);
 assert.match(html,/&lt;b&gt;Special/);
 assert.match(html,/A &amp; B/);
 assert.match(html,/AMD 0/);
 assert.doesNotMatch(html,/<script|PRIVATE COPY|USD|bookingUrl|undefined|NaN/);
 const pending=renderProposal(brief(select()),null);
 assert.match(pending,/Awaiting review/);
 assert.doesNotMatch(pending,/AMD|USD|Professional|<img|<form/);
});
test('catalog screen shows both sides with their public scope and a separate comparison',()=>{
 const q=select('&view=plans&from=signature&to=essential&months=3&lang=ru');
 const html=renderProposal(brief(q),null);
 assert.match(html,/Сравнить тарифы/);
 assert.match(html,/USD -960/);
 assert.doesNotMatch(html,/GEL|PRIVATE COPY|Professional is proposed|undefined|NaN/);
});
