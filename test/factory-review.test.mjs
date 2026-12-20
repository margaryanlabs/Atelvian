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

test('private proof requires authorized current property, ignores unknown directions and never writes',async t=>{
 const {createServer}=await import('../src/server.mjs');
 const {createPrivateStudio}=await import('../src/private-studio.mjs');
 const id='10000000-0000-4000-8000-000000000001';
 let handler,session=null,propertyId=id;
 const actions=[];
 const application={mode:'persistent_candidate',execute:async(token,{action,propertyId:target})=>{
  assert.equal(target,id);
  actions.push(action);
  return action==='hotel.get'?{...hotel,id}:{...draft,propertyId};
 }};
 const server=createServer({privateStudio:(req,res)=>handler(req,res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 t.after(()=>new Promise(r=>server.close(r)));
 const host='127.0.0.1:'+server.address().port;
 handler=createPrivateStudio({origin:'https://'+host,application,newRequestId:()=>id,resolveSession:async()=>session});
 const get=q=>fetch('http://'+host+'/studio/project/'+id+'?page=home&'+q);
 assert.equal((await get('proof=1')).status,401);
 assert.equal(actions.length,0);
 session={raw:'x'.repeat(43),csrf:'y'.repeat(43)};
 for(const {id:collection} of collections){
  const response=await get('proof=1&collection='+collection);
  assert.equal(response.status,200);
  const html=await response.text();
  assert.ok(html.includes('class="activation-preview '+collection+'"'));
  assert.doesNotMatch(html,/method="post"|name="csrf"/);
  if(collection!=='signature')assert.match(html,/TEMPORARY DESIGN/);
 }
 for(const q of ['proof=1&collection=other','proof=1&collection=coastal&collection=alpine']){
  assert.match(await (await get(q)).text(),/activation-preview signature/);
 }
 for(const q of ['proof=2','proof=01','proof=1&proof=2']){
  assert.doesNotMatch(await (await get(q)).text(),/Private placeholder/);
 }
 propertyId='other';
 assert.equal((await get('proof=1')).status,403);
 assert.ok(actions.every(action=>['hotel.get','site.get'].includes(action)));
});

import {planningRate,ownerDraftReport} from '../src/private-growth-report.mjs';
test('owner report separates missing costs from zero, shows assumptions and never inserts sample activity',()=>{
 const property={...hotel,dna:{...hotel.dna,currency:'GEL',name:'<Private>'}};
 const saved={...draft,propertyId:hotel.id};
 const report=rate=>ownerDraftReport(property,saved,'csrf',planningRate(rate));
 assert.match(report(''),/Hourly rate or currency required/);
 assert.match(report('0'),/GEL 0.00–0.00/);
 const html=report('45.25');
 assert.match(html,/GEL 22.63–45.25/);
 assert.match(html,/GEL 90.50–181.00/);
 assert.match(html,/&lt;Private&gt;/);
 assert.match(html,/2 missing essentials/);
 assert.match(html,/No provider observations supplied/);
 assert.doesNotMatch(html,/Open in sample|fictional bookings|Ivory House|growth-demo|<Private>/);
 assert.throws(()=>ownerDraftReport(property,{...saved,propertyId:'other'},'csrf'));
 for(const value of ['0.001','-1','1e3','0005','10000000','NaN','Infinity',' ',null,5])assert.throws(()=>planningRate(value));
});
