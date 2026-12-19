import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createFactoryProfiles,prepareWebsiteReview} from '../src/factory-profiles.mjs';
import {fixtureProfile} from '../scripts/fixtures/genesis/profile.mjs';
import {composeWebsite} from '../src/factory-website.mjs';
import {collectionIds} from '../src/collections.mjs';
import {conceptFor} from '../src/acquisition.mjs';

const id=randomUUID(),hotel={id,dna:{name:'Juniper Court',city:'Tbilisi',country:'GE',roomCount:18,locale:'en',currency:'GEL',timezone:'Asia/Tbilisi'}};
const row=(kind,fields={})=>({kind,title:'Heading '+kind,hidden:false,id:randomUUID(),...fields});
const draft={propertyId:id,version:4,...conceptFor(hotel.dna,'signature')};
draft.pages[0].sections=[row('feature',{body:'A quiet interior',subject:'interior'}),row('rooms'),row('text',{body:'Hidden passage',hidden:true}),row('link',{body:'Come inside',target:'rooms'})];
const project=(p,query='',d=draft)=>composeWebsite(hotel,d,p,new URLSearchParams('page=home&version=4'+query));
const start=Date.UTC(2026,11,1);
async function setup(t){
 const root=await mkdtemp(join(tmpdir(),'genesis-website-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const fixture=await fixtureProfile(root,hotel,'signature',start);
 let clock=start;
 const profiles=createFactoryProfiles({root,bindings:[fixture.binding],now:()=>clock});
 return {...fixture,profiles,inspect:(d=draft)=>profiles.inspect(hotel,d),tick:ms=>clock+=ms};
}

test('approved page copy binds property, version, locale and normalized page including hidden rows',async t=>{
 const {inspect,review,save,tick}=await setup(t);
 const receipt=prepareWebsiteReview(hotel,draft);
 assert.ok(Object.values(receipt.pages).every(r=>!r.approved));
 assert.doesNotMatch(JSON.stringify(receipt),/Hidden passage|Juniper|quiet interior/);
 assert.throws(()=>prepareWebsiteReview({...hotel,id:randomUUID()},draft));
 assert.notEqual(prepareWebsiteReview({...hotel,dna:{...hotel.dna,locale:'ru'}},draft).pages.home.sha256,receipt.pages.home.sha256);
 review.website=receipt;
 await save();
 assert.equal(project(await inspect(),'&view=reviewed').status,404);
 const stamp={approved:true,source:'QA copy',approvedAt:start,expiresAt:start+500};
 Object.assign(receipt.pages.home,stamp);
 await save();
 const first=await inspect(),only=project(first,'&view=reviewed');
 assert.deepEqual(only.pages.map(p=>p.slug),['home']);
 assert.deepEqual(only.blocks.map(b=>b.kind),['feature','rooms']);
 assert.equal(only.omitted,1);
 assert.doesNotMatch(JSON.stringify(only),/Accommodation|Hidden passage|QA copy/);
 assert.equal((await inspect({...draft,version:5})).reviewedPages,undefined);
 const change=structuredClone(draft);
 change.pages[0].sections[2].hidden=false;
 assert.equal((await inspect(change)).reviewedPages,undefined);
 Object.assign(receipt.pages.rooms,stamp);
 await save();
 const all=project(await inspect(),'&view=reviewed&collection=heritage');
 assert.ok(all.blocks.at(-1).target.href.endsWith('?page=rooms&version=4&collection=heritage&view=reviewed'));
 receipt.pages.home.approved=false;
 await save();
 assert.equal(project(await inspect(),'&view=reviewed').status,404);
 tick(500);
 assert.equal((await inspect()).reviewedPages,undefined);
});

test('current inventory, room copy and media permissions govern the projection independently',async t=>{
 const {inspect,review,save}=await setup(t);
 Object.assign(review.content['roomcopy.0.en'],{approved:true,approvedAt:start,source:'QA'});
 await save();
 const full=project(await inspect());
 assert.equal(full.body,'');
 assert.deepEqual(full.blocks.map(b=>b.kind),['feature','rooms','link']);
 assert.ok(full.blocks[1].values[0].description);
 assert.equal(full.copyChecked,false);
 review.inventory.approved=false;
 review.media.suite.approved=false;
 await save();
 const limited=project(await inspect());
 assert.deepEqual(limited.blocks.map(b=>b.kind),['link']);
 assert.equal(limited.omitted,2);
 assert.doesNotMatch(JSON.stringify(limited),/quiet interior|Terrace suite|reference rates/);
});

test('all collection and layout combinations preserve routing, keep missing media empty and reject ambiguous state',async t=>{
 const {inspect}=await setup(t),p=await inspect();
 for(const collection of collectionIds)for(const layout of ['editorial','immersive','gallery']){
  const d=structuredClone(draft);
  d.pages[0].layout=layout;
  const v=project(p,'&collection='+collection,d);
  assert.equal(v.collection,collection);
  if(layout!=='editorial')assert.equal(v.layout,layout);
  assert.equal(v.photos.length,v.layout==='gallery'?2:1);
  assert.deepEqual(project(null,'&collection='+collection,d).photos,[]);
  assert.ok(v.pages.every(x=>x.href.startsWith('/studio/project/'+id+'/website?')));
 }
 for(const query of ['&page=rooms','&version=4','&collection=bad','&view=public','&approved=true'])assert.equal(project(p,query).status,400);
 assert.equal(project(p,'',{...draft,version:5}).status,409);
 assert.throws(()=>project({...p,propertyId:randomUUID()}));
 assert.throws(()=>project(p,'',{...draft,propertyId:randomUUID()}));
});
