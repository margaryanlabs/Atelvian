import test from 'node:test';
import assert from 'node:assert/strict';
import {parseEdit,renderProject} from '../src/private-studio.mjs';
import {pageCatalog} from '../src/design-engine.mjs';
import {collections} from '../src/collections.mjs';

const hotel={id:'sample',dna:{name:'Juniper Court',city:'Tbilisi',roomCount:18}};
const home={slug:'home',title:'Juniper Court',body:'Private placeholder',layout:'editorial'};
const draft={collection:'signature',version:1,pages:[home]};
const add={version:'1',operation:'add',page:'rooms',title:'Suites',body:'Text for review',layout:'gallery'};

test('factory builds the complete authored catalogue without accepting property or collection overrides',()=>{
 let current=structuredClone(draft);
 for(const {slug} of pageCatalog.slice(1)){
  const next=parseEdit({...add,page:slug,version:String(current.version),propertyId:'other',collection:'alpine',spec:{}},current);
  assert.equal(next.spec.collection,draft.collection);
  assert.equal(next.spec.propertyId,undefined);
  assert.equal(next.version,current.version);
  assert.equal(next.spec.pages.length,current.pages.length+1);
  current={...next.spec,version:next.version+1};
 }
 assert.deepEqual(current.pages.map(x=>x.slug),pageCatalog.map(x=>x.slug));
 assert.doesNotMatch(renderProject(hotel,current,'csrf'),/class="factory-add"/);
});
test('malformed, duplicate, over-limit and stale changes do not alter the source',()=>{
 const original=structuredClone(draft);
 for(const patch of [{page:'home'},{page:'unknown'},{page:' rooms '},{title:' '},{body:' '},{body:'a'.repeat(5001)},{layout:'hidden'},{operation:'remove'},{version:'01'},{version:1},{version:'2'}]){
  assert.throws(()=>parseEdit({...add,...patch},draft));
 }
 const full={...draft,pages:Array.from({length:30},(_,i)=>({...home,slug:'item-'+i}))};
 assert.throws(()=>parseEdit(add,full));
 assert.deepEqual(draft,original);
});
test('reordering saves pending edits and refuses to wrap past either end',()=>{
 const current={...parseEdit(add,draft).spec,version:2};
 const earlier={...add,version:'2',operation:'earlier',title:'Updated'};
 assert.throws(()=>parseEdit({...earlier,page:'home'},current));
 assert.throws(()=>parseEdit({...earlier,operation:'later'},current));
 const moved=parseEdit(earlier,current);
 assert.deepEqual(moved.spec.pages.map(p=>p.title),['Updated',home.title]);
 assert.deepEqual(current.pages.map(p=>p.title),[home.title,add.title]);
 const back=parseEdit({...earlier,operation:'later',version:'3'},{...moved.spec,version:3});
 assert.equal(back.spec.pages[0].slug,'home');
});
test('review links target missing pages and saved content, escaping authored fields',()=>{
 const html=renderProject(hotel,{...draft,pages:[{...home,title:'<script>bad()</script>',body:'</textarea> placeholder'}]},'csrf');
 assert.match(html,/new=rooms#page-editor/);
 assert.match(html,/page=home#page-editor/);
 assert.match(html,/Replace draft text/);
 assert.match(html,/Not supplied/);
 assert.match(html,/&lt;\/textarea&gt; placeholder/);
 assert.doesNotMatch(html,/<script>|undefined/);
 assert.match(renderProject(hotel,draft,'csrf',null,'rooms'),/value="rooms" selected/);
 assert.doesNotMatch(renderProject(hotel,draft,'csrf',null,'home'),/value="add"/);
});
test('each collection uses authored references, private labels and a distinct gallery pair',()=>{
 for(const {id} of collections){
  for(const layout of ['editorial','immersive','gallery']){
   const html=renderProject(hotel,{...draft,collection:id,pages:[{...home,layout}]},'csrf');
   const keys=Array.from(html.matchAll(/data-media-key="([^"]+)"/g),m=>m[1]);
   assert.equal(new Set(keys).size,layout==='gallery'?2:1);
   assert.ok(html.includes('data-composition="'+layout+'"'));
   assert.match(html,/noindex,nofollow/);
   assert.match(html,/referrerpolicy="no-referrer"/);
   assert.match(html,/SAVED PREVIEW/);
  }
 }
});
