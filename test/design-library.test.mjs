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
