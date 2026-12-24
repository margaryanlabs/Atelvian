import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import {architectPreview,architectURL} from '../src/architect-preview.mjs';
import {themeManifest,themeFor,componentsFor,heroLayout} from '../src/theme-manifest.mjs';
import {studioThemeCSS,websiteThemeCSS} from '../src/studio-theme-css.mjs';
import {collectionIds} from '../src/collections.mjs';
import {conceptFor} from '../src/acquisition.mjs';

const id=randomUUID();
const hotel={id,dna:{name:'Birch & Lake',city:'Tbilisi',country:'GE',locale:'en',currency:'GEL',roomCount:12}};
const draft={propertyId:id,version:8,...conceptFor(hotel.dna,'signature')};
draft.pages[0].sections=[
 {id:randomUUID(),kind:'link',title:'See rooms',body:'Explore',hidden:false,target:'rooms'},
 {id:randomUUID(),kind:'text',title:'Hidden',body:'Private note',hidden:true}
];
const profile={state:'active',propertyId:id,revision:'v1',rooms:[],contacts:[],reviewedPages:['home'],
 slots:{hero:'villa',interior:'suite'},photos:['villa','suite'].map(name=>({name,variants:[],url:'/media/'+name+'.webp'})),
 stay:[{lang:'en',key:'breakfast',value:'At the terrace'}]};
const preview=(extra='',source=profile)=>architectPreview(hotel,draft,source,new URLSearchParams('version=8'+extra));

test('manifest covers the twelve authored themes, including the distinct Avant-Garde reference',()=>{
 assert.deepEqual(themeManifest.collections.map(r=>r.id),collectionIds);
 assert.equal(collectionIds.length,12);
 assert.equal(new Set(themeManifest.collections.map(r=>JSON.stringify(r.composition))).size,12);
 assert.equal(themeFor('avant-garde').reference,'offset');
 assert.equal(themeFor('avant-garde').composition.family,'gallery');
 assert.throws(()=>themeFor('__proto__'));
 assert.throws(()=>themeFor('heritage').palette.primary='#ffffff');
 assert.throws(()=>heroLayout('imperial','custom'));
 assert.match(themeManifest.revision,/^[0-9a-f]{64}$/);
 // G21 fingerprints the stylesheet. Updating these requires an explicit design review.
 const hash=s=>createHash('sha256').update(s).digest('hex');
 assert.equal(hash(studioThemeCSS()),'e92e36cd138583c6c114771299805ecbe0a3f4b38e94f155c4d73256acc94626');
 assert.equal(hash(websiteThemeCSS()),'4c3764aaaf73c191dee03c97f230a69a827d244fb6e183faa35642dfc8ad4a25');
});
test('all 36 compositions project both private surfaces, keep hidden sections and suppress prior copy approvals',()=>{
 const before=structuredClone({draft,profile});
 for(const collection of collectionIds)for(const layout of ['editorial','gallery','immersive']){
  const v=preview('&collection='+collection+'&layout='+layout);
  assert.equal(v.guide.collection,collection);
  assert.equal(v.site.collection,collection);
  assert.equal(v.components.web.hero,heroLayout(collection,layout));
  assert.equal(v.components.web.gallery,v.site.layout==='gallery'?'pair':'single');
  assert.equal(v.components.guest.type,v.theme.type);
  assert.equal(v.site.copyChecked,false);
  assert.equal(v.site.blocks.length,1);
  assert.deepEqual(v.proposed.pages[0].sections,draft.pages[0].sections);
  const target=v.site.blocks[0].target.href;
  assert.equal(target,architectURL(v,{surface:'website',read:'rooms'}));
  assert.equal(v.guide.facts.breakfast.value,'At the terrace');
 }
 assert.deepEqual({draft,profile},before);
});
test('absence of approved media, localized copy and motion stays explicit',()=>{
 const v=preview('&lang=ka');
 assert.deepEqual(v.guide.facts,{});
 const unbound=preview('&collection=alpine',null);
 assert.equal(unbound.components.web.hero,'type-only');
 assert.equal(unbound.guestSlot,null);
 assert.equal(unbound.components.guest.motion,'still');
 const still=componentsFor(v.site,v.guide,{guestPhoto:true,reducedMotion:true,nav:'menu'});
 assert.equal(still.web.motion,'still');
 assert.equal(still.guest.motion,'still');
 assert.throws(()=>componentsFor(v.site,{...v.guide,base:'/other'},{nav:'inline'}));
});
test('strict selection denies stale, duplicate, mismatched and unrelated input',()=>{
 for(const q of ['&version=8','&collection=__proto__','&page=missing','&read=home','&surface=guide&view=pay',
  '&view=home','&lang=uk','&layout=toString','&surface=website&topic=stay','&css=red','&owner=1'])
  assert.equal(preview(q).status,400,q);
 assert.equal(preview('&surface=website&read=missing').status,404);
 assert.equal(architectPreview(hotel,draft,null,new URLSearchParams('version=7')).status,409);
 for(const p of [{...profile,propertyId:randomUUID()},{state:'unavailable'}])assert.throws(()=>preview('',p));
});

test('private preview escapes copy, omits hidden data and never carries approval into the trial',async()=>{
 const {renderArchitect}=await import('../src/architect-view.mjs');
 const altered=structuredClone(draft);
 altered.pages[0].title='<b>Birch & Lake</b>';
 const v=architectPreview(hotel,altered,profile,new URLSearchParams('version=8&collection=alpine'));
 const html=renderArchitect(v,profile,{});
 assert.ok(html.includes('&lt;b&gt;Birch &amp; Lake&lt;/b&gt;'));
 assert.doesNotMatch(html,/<b>Birch|Private note|method="post"|name="csrf"/);
 assert.equal(v.site.switchView,null);
});
test('an unchanged review has no confirmation and does not access the billing record',async()=>{
 const {architectRequest}=await import('../src/architect-http.mjs');
 const calls=[];
 const call=async action=>{
  calls.push(action);
  return {'hotel.projects':[{id}],'hotel.get':hotel,'site.get':draft}[action];
 };
 const response=await architectRequest({id,call,params:new URLSearchParams('version=8&surface=review'),
  res:{setHeader(){}},send:(status,html)=>({status,html})});
 assert.equal(response.status,200);
 assert.match(response.html,/already matches/);
 assert.doesNotMatch(response.html,/<form/);
 assert.deepEqual(calls,['hotel.projects','hotel.get','site.get']);
});
test('the bridge cannot take a browser-supplied decision, replacement copy or no-op',async()=>{
 const {saveDesign}=await import('../src/architect-bridge.mjs');
 const v=preview('&layout=immersive');
 const decision={version:8,source:v.original,page:'home',layout:'immersive',collection:'signature',grant:1,
  confirm:true,stamp:'a'.repeat(64),recheck:async()=>true};
 const write=change=>saveDesign(()=>assert.fail('unexpected SQL'),{},id,{...decision,...change});
 for(const bad of [JSON.parse(JSON.stringify({...decision,recheck:true})),{confirm:false},{grant:0},{page:'nonexistent'},
  {layout:v.current.layout},{stamp:'old'},{source:draft},{css:'red'},{title:'new copy'}])
  assert.throws(()=>write(bad),e=>e.code!=='ERR_ASSERTION');
 const next=saveDesign((actor,query,args)=>JSON.parse(args[3]),{},id,decision);
 assert.deepEqual(next,v.proposed);
});
