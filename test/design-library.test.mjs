import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {openings,navigation,resolveNavigation} from '../src/design-library.mjs';
import {architectPreview,architectURL} from '../src/architect-preview.mjs';
import {conceptFor} from '../src/acquisition.mjs';
import {themeManifest} from '../src/theme-manifest.mjs';
import {normalizeSiteSpec} from '../src/site-spec.mjs';
import {compareSites} from '../src/site-history.mjs';
import {parseEdit} from '../src/private-studio.mjs';
import {websiteCSS,renderWebsite} from '../src/factory-website-view.mjs';

const id=randomUUID(),hotel={id,dna:{name:'Juniper Court',city:'Tbilisi',locale:'en',currency:'GEL',country:'GE'}};
const draft={...conceptFor(hotel.dna,'signature'),propertyId:id,version:1};
const active={state:'active',propertyId:id,contacts:[],stay:[],rooms:[],reviewedPages:['home'],
 slots:{hero:'villa',rooms:'suite',interior:'suite'},
 photos:['villa','suite'].map(name=>({name,alt:name,focus:'left',url:'/private/'+name,variants:[]}))};
const preview=(extra='',d=draft,p=active)=>architectPreview(hotel,d,p,new URLSearchParams('version=1'+extra));
test('library projections retain independent page and website choices in every collection',()=>{
 const saved=structuredClone(draft);
 assert.equal(Object.keys(openings).length,12);
 assert.equal(Object.keys(navigation).length,6);
 for(const {id} of themeManifest.collections)for(const layout of Object.keys(openings))for(const nav of Object.keys(navigation)){
  const v=preview('&collection='+id+'&layout='+layout+'&navigation='+nav+'&lang=ru');
  assert.equal(v.components.web.hero,layout==='split'?'editorial':layout);
  assert.equal(v.components.web.navigation,nav);
  assert.equal(v.components.guest.navigation,'guide');
  assert.equal(v.site.photos.length,['gallery','diptych'].includes(layout)?2:1);
  assert.equal(v.proposed.navigation,nav);
  assert.deepEqual(v.proposed.pages.slice(1),normalizeSiteSpec(draft).pages.slice(1));
  assert.equal(v.site.copyChecked,false);
  const path=architectURL(v,{surface:'website',read:'rooms'});
  const r=architectPreview(hotel,draft,active,new URL(path,'https://private.invalid').searchParams);
  assert.deepEqual(r.selection,v.selection);
  assert.equal(r.site.current.slug,'rooms');
  assert.equal(r.current.slug,'home');
  assert.equal(r.site.navigation,nav);
 }
 assert.deepEqual(draft,saved);
});
test('default v2 and G21 bytes stay stable, navigation changes alone are recoverable',()=>{
 const plain=normalizeSiteSpec(draft);
 const expected={schemaVersion:2,collection:draft.collection,pages:draft.pages.map(p=>({...p,layout:p.layout??'editorial'}))};
 assert.deepEqual(plain,expected);
 assert.deepEqual(normalizeSiteSpec({...plain,navigation:'auto'}),plain);
 assert.equal(createHash('sha256').update(websiteCSS).digest('hex'),'4e298734d23edefdd35dd913298998aa9e08397859eab6d41dfbf61828cfd78c');
 assert.doesNotMatch(renderWebsite(preview().site,active),/library-/);
 const v=preview('&navigation=rail');
 assert.equal(v.changed,true);
 assert.equal(v.changeLayout,false);
 const comparison=compareSites(id,2,1,[v.proposed,plain].map((spec,i)=>({propertyId:id,version:2-i,spec})));
 assert.ok(comparison.changed);
 assert.equal(comparison.count,0);
 assert.deepEqual(preview('&navigation=auto',{...draft,navigation:'rail'}).proposed,plain);
});
test('selection is strict and ordinary editing preserves a restricted opening',()=>{
 for(const s of ['&navigation=__proto__','&navigation=rail&navigation=menu','&layout=constructor','&layout=type-only'])
  assert.equal(preview(s).status,400);
 for(const navigation of [null,['menu'],{},'evil','saved'])assert.throws(()=>normalizeSiteSpec({...draft,navigation}));
 const proposed=preview('&layout=terrace&navigation=index').proposed;
 const source={...proposed,version:1},edit={version:'1',page:'home',title:'New title',body:'New text',layout:'terrace'};
 assert.throws(()=>parseEdit(edit,draft));
 assert.throws(()=>parseEdit({...edit,layout:'gallery'},source));
 const {spec}=parseEdit(edit,source);
 assert.equal(spec.pages[0].layout,'terrace');
 assert.equal(spec.navigation,'index');
 assert.equal(spec.pages[0].title,edit.title);
});
test('an unavailable subject never substitutes unapproved media and large menus stay reachable',()=>{
 const v=preview('&layout=terrace&navigation=rail',draft,null);
 assert.equal(v.components.web.hero,'type-only');
 assert.doesNotMatch(renderWebsite(v.site,null),/<img/);
 const duplicate=structuredClone(active);
 duplicate.photos[1].duplicateOf='villa';
 assert.equal(preview('&layout=diptych',draft,duplicate).site.photos.length,1);
 for(const nav of ['inline','centered']){
  assert.equal(resolveNavigation(nav,['a'.repeat(80)],x=>x),'menu');
  assert.equal(resolveNavigation(nav,Array(30).fill('Home'),x=>x),'menu');
 }
});

test('G21 retains existing candidate HTML bytes and binds new CSS and media inside the candidate',async()=>{
 const {releasePage}=await import('../src/factory-release.mjs');
 const {libraryPath,libraryCSS}=await import('../src/design-library-view.mjs');
 const propertyId='00000000-0000-4000-8000-000000000052';
 const ctx={hotel:{...hotel,id:propertyId},draft:{...draft,propertyId},
  profile:{...active,propertyId,reviewedPages:draft.pages.map(p=>p.slug)}};
 const pages=()=>ctx.draft.pages.map(p=>releasePage(ctx,'candidate',p.slug));
 const sha=x=>createHash('sha256').update(x).digest('hex');
 // Same fixed Juniper Court fixture on parent 38302c3.
 assert.equal(sha(pages().join('')),'32657a7e746800a533ac6196236e34fe78bc083f3a258c7fa6c56e2e673841a8');
 assert.ok(libraryPath.includes(sha(libraryCSS)));
 ctx.draft={...ctx.draft,...preview('&layout=diptych&navigation=index').proposed};
 const rendered=pages();
 assert.match(rendered[0],/data-scene="diptych"/);
 assert.equal(rendered[0].match(/release=candidate&amp;asset=/g).length,2);
 for(const html of rendered){
  assert.ok(html.includes(libraryPath));
  assert.match(html,/mast directory/);
  assert.doesNotMatch(html,/\/private\/|\/architect|<script|<form|https?:\/\//);
 }
});
test('library controls escape authored text, reuse current menu labels and limit selection to local IDs',async()=>{
 const {architectRequest}=await import('../src/architect-http.mjs');
 const custom=structuredClone(draft);
 custom.pages[0].title='</h1><img src="https://example.org">';
 const view=await architectRequest({id,call:async action=>({'hotel.projects':[{id}],'hotel.get':hotel,'site.get':custom})[action],
  profiles:{inspect:async()=>active},params:new URLSearchParams('version=1&layout=dusk&navigation=inline&surface=library'),
  res:{setHeader(){}},send:(status,html)=>({status,html})});
 assert.equal(view.status,200);
 assert.match(view.html,/&lt;\/h1&gt;&lt;img/);
 assert.doesNotMatch(view.html,/<img src="https|<script|method="post"|name="csrf"/);
 assert.equal(preview('&surface=library&read=rooms').status,400);
 assert.equal(preview('&surface=library&style=https://example.org').status,400);
});

test('Journal is an optional SiteSpec detail with strict preview, reset and version comparison',async()=>{
 const plain=normalizeSiteSpec(draft);
 for(const edition of ['saved','constructor','__proto__','https://example.org',null,[]])
  assert.throws(()=>normalizeSiteSpec({...draft,edition}));
 for(const query of ['&edition=constructor','&edition=journal&edition=classic','&edition='])
  assert.equal(preview(query).status,400);
 const proposal=preview('&edition=journal');
 assert.deepEqual(proposal.proposed,{...plain,edition:'journal'});
 assert.equal(proposal.changed,true);
 assert.doesNotMatch(architectURL(proposal,{edition:'saved'}),/edition=/);
 assert.equal(preview('&edition=classic',{...draft,edition:'journal'}).changed,true);
 assert.deepEqual(normalizeSiteSpec({...draft,edition:'classic'}),plain);
 const view=compareSites(id,2,1,[plain,proposal.proposed].map((spec,i)=>({propertyId:id,version:2-i,spec})));
 assert.equal(view.count,0);
 assert.ok(view.changed);
 const {restoreDecision}=await import('../src/architect-permission.mjs');
 const pending=async()=>({billingMode:'manual_candidate',enrolled:false,version:0,limits:{roomLimit:0,features:[]},
  plan:'preview',state:'preview',effectiveState:'preview',expiresAt:null});
 await assert.rejects(restoreDecision(null,pending,{id,dna:{roomCount:3}},view),/coverage/);
 assert.deepEqual(await restoreDecision(null,pending,hotel,{...view,current:view.selected,selected:plain}),{stamp:view.stamp});
});

test('Journal keeps captions in order, omits repeated subjects and uses only scoped candidate media',async()=>{
 const {releasePage}=await import('../src/factory-release.mjs');
 const {journalPath,journalCSS}=await import('../src/design-library-view.mjs');
 assert.ok(journalPath.includes(createHash('sha256').update(journalCSS).digest('hex')));
 const spec=structuredClone({...draft,edition:'journal'});
 const feature=(title,subject)=>({id:randomUUID(),kind:'feature',hidden:false,title,subject,body:'Light & shade'});
 spec.pages[1].sections=[feature('Already shown','interior'),feature('New view','hero'),feature('Repeat','hero')];
 const profile={...active,rooms:[{name:'Courtyard',night:0,guests:2}],reviewedPages:spec.pages.map(p=>p.slug)};
 const html=releasePage({hotel,draft:spec,profile},'candidate','rooms');
 assert.ok(html.includes(journalPath));
 assert.equal(html.match(/release=candidate&amp;asset=/g).length,2);
 assert.match(html,/GEL 0[\s\S]*Already shown[\s\S]*New view[\s\S]*Repeat/);
 assert.doesNotMatch(html,/\/private\/|<script|<form|https?:\/\//);
 assert.doesNotMatch(html.split('journal-register')[1].split('</section>')[0],/<a /);
});

test('room editions bind visible approved category images and gallery captions to the release',async()=>{
 const {roomEditions}=await import('../src/design-library.mjs');
 const {roomPath}=await import('../src/design-library-view.mjs');
 const {releasePage}=await import('../src/factory-release.mjs');
 const p=structuredClone(active);
 p.slots['category-0']='suite';
 p.slots['category-1']='loft';
 p.photos.push({...p.photos[0],name:'loft',url:'/private/loft'});
 p.rooms=['Courtyard','Loft'].map(name=>({name,guests:2,night:145}));
 const spec=structuredClone(draft);
 p.reviewedPages=spec.pages.map(page=>page.slug);
 const rooms=spec.pages.find(page=>page.slug==='rooms');
 rooms.sections=[{id:randomUUID(),kind:'feature',hidden:false,title:'The terrace',subject:'hero',body:'Quiet evenings'}];
 for(const edition of Object.keys(roomEditions)){
  const v=preview('&page=rooms&edition='+edition,spec,p);
  assert.equal(v.components.web.rooms,edition);
  assert.equal(v.components.web.gallery,edition);
  const render=()=>releasePage({hotel,draft:{...spec,edition},profile:p},'review','rooms');
  const html=render();
  assert.ok(html.includes(roomPath));
  assert.equal(html.match(/release=review&amp;asset=/g).length,3);
  assert.match(html,/source-rooms[\s\S]*Courtyard[\s\S]*asset=loft[\s\S]*Loft[\s\S]*The terrace/);
  assert.doesNotMatch(html,/\/private\/|<form|<script/);
  rooms.sections.push({id:randomUUID(),kind:'rooms',hidden:true,title:'Rooms'});
  assert.doesNotMatch(render(),/source-rooms|asset=loft|Courtyard/);
  rooms.sections.pop();
 }
});
