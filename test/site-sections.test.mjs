import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {normalizeSiteSpec,applyPageEdit,inspectSite} from '../src/site-spec.mjs';
import {changeSections,sectionLimit,sectionTypes,compatible} from '../src/site-sections.mjs';
import {auditSEO} from '../src/growth.mjs';
import {parseEdit} from '../src/private-studio.mjs';
import {collectionIds} from '../src/collections.mjs';

const home={slug:'home',title:'House',body:'By the water.',layout:'editorial'};
const spec={schemaVersion:2,collection:'signature',pages:[home,{...home,slug:'rooms',title:'Stay'},{...home,slug:'contact',title:'Visit'}]};
const slugs=new Set(spec.pages.map(p=>p.slug));
const text={kind:'text',title:'Arrival',body:'Enter the courtyard.'};
const row={id:randomUUID(),...text,hidden:false};
const withRows=sections=>({...spec,pages:[{...home,sections},...spec.pages.slice(1)]});
const command=(rows,c,id)=>changeSections({...home,sections:rows},slugs,c,id);

test('v2 round trips preserve old drafts and section order across page and collection changes',()=>{
 assert.deepEqual(normalizeSiteSpec(spec),spec);
 assert.deepEqual(normalizeSiteSpec(withRows([])),spec);
 const rows=[row,{kind:'rooms',id:randomUUID(),title:'Suites',hidden:true}];
 for(const collection of collectionIds){
  const original={...withRows(rows),collection};
  const edited=applyPageEdit(original,'home',{title:'Changed',layout:'gallery'});
  const moved=parseEdit({version:'2',page:'home',title:'New',body:'Text',layout:'immersive',operation:'later'},{...edited,version:2});
  assert.deepEqual(moved.spec.pages[1].sections,rows);
  assert.deepEqual(normalizeSiteSpec(JSON.parse(JSON.stringify(moved.spec))),moved.spec);
  assert.equal(original.pages[0].title,'House');
 }
});
test('a section stays identified when moved, hidden, edited, shown and explicitly removed',()=>{
 const original=[row],id=randomUUID();
 const add=command(original,{action:'add',fields:{...text,kind:'question'}},id);
 const earlier=command(add,{action:'earlier',id});
 const hidden=command(earlier,{action:'hide',id});
 const edit=command(hidden,{action:'edit',id,fields:{...text,kind:'question',title:'When?'}});
 assert.deepEqual(edit[0],{...text,id,kind:'question',title:'When?',hidden:true});
 const later=command(command(edit,{action:'show',id}),{action:'later',id});
 assert.equal(later[1].id,id);
 assert.equal(later[1].hidden,false);
 assert.deepEqual(command(later,{action:'remove',id,confirm:'yes'}),original);
 assert.deepEqual(original,[row]);
 for(const action of ['later','earlier','remove','show','bogus'])assert.throws(()=>command(original,{action,id:row.id}));
 assert.throws(()=>command(original,{action:'hide',id}));
 assert.throws(()=>command(original,{action:'edit',id:row.id,fields:{...text,kind:'question'}}));
});
test('reject incompatible sources, unknown fields, invalid targets and unbounded lists',()=>{
 assert.ok(Object.keys(sectionTypes).every(kind=>compatible(kind,'home')));
 assert.ok(!compatible('rooms','contact'));
 const rooms={kind:'rooms',title:'Rates',hidden:false,id:randomUUID()};
 assert.throws(()=>normalizeSiteSpec({...spec,pages:[{...home,slug:'contact',sections:[rooms]}]}));
 for(const rows of [null,{},[null],[row,row],[rooms,{...rooms,id:randomUUID()}],[{...rooms,body:'unverified'}],
  ...[{hidden:'false'},{body:''},{title:'X'.repeat(121)},{kind:'__proto__'},{kind:'script'},{body:'<iframe src="/">'},
   {kind:'feature',subject:'../../remote'},{kind:'link',target:'home'},{kind:'link',target:'https://example.org'},
   {kind:'link',target:'missing'},{mediaUrl:'https://example.org'},{approved:true},{id:'other'},{body:'x'.repeat(1401)}].map(x=>[{...row,...x}])
 ])assert.throws(()=>normalizeSiteSpec(withRows(rows)));
 const full=Array.from({length:sectionLimit},()=>({...row,id:randomUUID()}));
 assert.equal(normalizeSiteSpec(withRows(full)).pages[0].sections.length,sectionLimit);
 assert.throws(()=>command(full,{action:'add',fields:text},randomUUID()));
});
test('structural checks include only visible additional copy',()=>{
 const draft=withRows([{...row,body:'Placeholder for review'}]);
 assert.equal(inspectSite(draft).ready,false);
 assert.ok(auditSEO(draft).findings.some(f=>f.code==='unverified_content'));
 draft.pages[0].sections[0].hidden=true;
 assert.equal(inspectSite(draft).ready,true);
 assert.ok(!auditSEO(draft).findings.some(f=>f.code==='unverified_content'));
});
