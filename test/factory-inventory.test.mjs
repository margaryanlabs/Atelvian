import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createFactoryIntake,IntakeProblem} from '../src/factory-intake.mjs';
import {catalog,commercialKey,handoffIssues,compareServices} from '../src/factory-inventory.mjs';
const id='10000000-0000-4000-8000-000000000033';
const property={id,dna:{name:'Juniper Court',city:'Tbilisi',country:'GE',currency:'GEL',timezone:'Asia/Tbilisi',locale:'en',roomCount:18}};
const draft={propertyId:id,version:2,collection:'signature'};
const profile={state:'active',revision:'r1',propertyId:id,languages:['en','ru'],inventorySource:'QA only',rooms:[
 {name:'Terrace',night:300,guests:2,area:32,count:12},{name:'Loft',night:400,guests:3,area:45,count:6}
],stay:[{lang:'en',key:'service-0',title:'Breakfast',value:'Morning service',price:30,source:'QA'},
 {lang:'ru',key:'service-0',title:'Завтрак',value:'Утреннее меню',price:30,source:'QA'}]};
const room={key:'room.0',name:'Terrace suite',count:'12',night:'320',guests:'3',area:'35',source:'QA inventory'};
const service={key:'service.0.en',name:'Garden breakfast',detail:'From 8 to 11',price:'32',source:'QA menu'};
async function setup(t,approved=profile){
 const root=await mkdtemp(join(tmpdir(),'inventory-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const dir=join(root,id);await mkdir(dir,{mode:0o700});
 const intake=createFactoryIntake({root,propertyIds:[id]});
 const read=()=>intake.inspect(property,draft,approved);
 const save=async fields=>intake.save(property,draft,approved,{action:'propose',stamp:(await read()).stamp,...fields});
 const check=async()=>handoffIssues(property,draft,approved,await read());
 return {read,save,check,dir,intake,root};
}
test('rates use the hotel currency, preserve zero and validate counts without touching approved rows',async t=>{
 const {save,read,check}=await setup(t);
 await save({...room,night:'0',currency:'USD',approved:true});
 const snap=await read();
 assert.deepEqual([snap.facts[room.key].currency,snap.facts[room.key].night,snap.facts[room.key].approved],['GEL',0,false]);
 const model=catalog(property,profile,snap.facts);
 assert.equal(model.total,18);
 assert.equal(profile.rooms[0].night,300);
 assert.deepEqual(await check(),[]);
 for(const patch of [{count:'19'},{count:'0'},{night:'1e3'},{night:'-1'},{night:'2.5'},{night:'1000001'},{guests:'21'},{area:'0'},{source:''},{key:'room.3'},{key:'room.40'},{key:'room.00'}])
  await assert.rejects(save({...room,...patch}),IntakeProblem);
 assert.equal((await read()).revision,1);
});
test('category reconciliation blocks duplicates and quantity mismatches, allows a split and independent discard',async t=>{
 const {save,check,read}=await setup(t);
 await save({...room,count:'10'});
 assert.match((await check()).join(),/16 of 18/);
 await save({...room,key:'room.2',name:' Loft ',count:'2'});
 assert.match((await check()).join(),/distinct/);
 await save({...room,key:'room.2',name:'Garden',count:'2'});
 assert.deepEqual(await check(),[]);
 await save({action:'discard',key:'room.0',confirm:'yes'});
 assert.match((await check()).join(),/20 of 18/);
 assert.equal((await read()).facts['room.2'].name,'Garden');
});
test('service changes stay language-specific and reconcile their shared price before handoff',async t=>{
 const {save,check,read}=await setup(t);
 await save(service);
 assert.match((await check()).join(),/same price/);
 assert.equal((await read()).facts['service.0.ru'],undefined);
 await save({...service,key:'service.0.ru',name:'Завтрак в саду',detail:'С 8 до 11'});
 assert.deepEqual(await check(),[]);
 await save({...service,key:'service.1.en',name:'Tea',price:'0'});
 assert.match((await check()).join(),/RU details/);
 for(const patch of [{key:'service.20.en'},{key:'service.1.fr'},{price:''},{price:'0.1'},{name:''},{detail:''}]){
  await assert.rejects(save({...service,...patch}),IntakeProblem);
 }
 assert.equal(commercialKey('service.19.ru').index,19);
});
test('unbound properties start empty and can build a full inventory without a template',async t=>{
 const {save,check,read}=await setup(t,null);
 await save({...room,count:'18'});
 assert.deepEqual(await check(),[]);
 const snapshot=await read();
 assert.equal(catalog(property,null,snapshot.facts).rooms.length,1);
 assert.match(handoffIssues(property,{...draft,version:3},null,snapshot).join(),/Recheck/);
});
const request={key:'review',action:'submit',confirm:'yes'};
test('review freezes an exact pending revision, rejects stale forms and is withdrawn on edit',async t=>{
 const {save,read,intake}=await setup(t);
 await assert.rejects(save(request),IntakeProblem);
 await save({...room,count:'11'});
 await assert.rejects(save(request),IntakeProblem);
 await save(room);
 const before=await read();
 await assert.rejects(save({...request,confirm:'no'}),IntakeProblem);
 await save(request);
 const submitted=await read();
 assert.equal(submitted.submission.stamp,submitted.stamp);
 assert.equal(submitted.submission.approved,false);
 assert.notEqual(submitted.stamp,before.stamp);
 await assert.rejects(save({...room,stamp:before.stamp}));
 await assert.rejects(save(request),IntakeProblem);
 const changed=await intake.inspect(property,{...draft,version:3},profile);
 assert.notEqual(changed.stamp,submitted.stamp);
 await save({...request,action:'withdraw'});
 assert.equal((await read()).submission,undefined);
 assert.equal((await read()).facts[room.key].name,room.name);
 await save(request);
 await save({...room,night:'330'});
 assert.equal((await read()).submission,undefined);
});
test('large inventories keep all categories accessible and suppress unrelated approved data',async t=>{
 const {renderIntake}=await import('../src/factory-intake-view.mjs');
 const {read}=await setup(t);
 const many={...profile,photos:[],slots:{},rooms:Array.from({length:40},(_,i)=>({...profile.rooms[0],count:1,name:'Room '+i}))};
 const html=renderIntake({property:{id,dna:{...property.dna,roomCount:40}},draft,profile:many,snapshot:await read(),key:'room.39'});
 assert.match(html,/Choose entry · Room 39/);
 assert.match(html,/40 \/ 40/);
 assert.match(html,/Jump to the form/);
 assert.doesNotMatch(html,/Add category|Morning service/);
});

test('hotel story and amenity translations retain independent sources and consistent terms',async t=>{
 const {save,read,check}=await setup(t);
 const story={key:'story.en',value:'A courtyard by the river.',source:'Owner EN'};
 const pool={key:'amenity.0.en',name:'Pool',value:'Open in summer.',terms:'included',source:'Facilities EN'};
 await save(story);
 await assert.rejects(save(request),/RU copy/);
 await save({...story,key:'story.ru',value:'Двор у реки.',source:'Owner RU'});
 for(const patch of [{terms:'unspecified'},{key:'amenity.1.en'},{key:'amenity.00.en'},{key:'amenity.40.en'},{name:''},{value:'x'.repeat(701)},{source:''}]){
  await assert.rejects(save({...pool,...patch}),IntakeProblem);
 }
 await save(pool);
 await save({...pool,key:'amenity.0.ru',terms:'extra',name:'Бассейн',value:'Открыт летом.',source:'Facilities RU'});
 assert.match((await check()).join(),/matching terms/);
 await save({...pool,terms:'extra'});
 await save({...pool,key:'amenity.1.en',name:'  POOL '});
 assert.match((await check()).join(),/distinct/);
 await save({key:'amenity.1.en',action:'discard',confirm:'yes'});
 await save(request);
 const {facts}=await read();
 assert.equal(facts['amenity.0.ru'].source,'Facilities RU');
 assert.equal(facts['story.en'].approved,false);
 assert.equal(facts['amenity.0.en'].terms,'extra');
});
test('room material is attached to a real slot, rechecked after rename and never silently moved',async t=>{
 const {save,read,check,intake}=await setup(t);
 const text={key:'roomcopy.0.en',value:'Terrace in the courtyard.',source:'Site visit'};
 await assert.rejects(save({...text,key:'roomcopy.2.en'}),/room category/);
 await save(text);
 await save({...text,key:'roomcopy.0.ru',value:'Терраса во дворе.'});
 const photo={key:'category-0',source:'QA',origin:'owner-provided',rights:'Fixture only',focus:'center',alt:'Suite',confirm:'yes',action:'propose'};
 const bytes=await readFile(new URL('../scripts/fixtures/genesis/suite.webp',import.meta.url));
 await assert.rejects(intake.save(property,draft,profile,{...photo,key:'category-39',stamp:(await read()).stamp},bytes),/room category/);
 await intake.save(property,draft,profile,{...photo,stamp:(await read()).stamp},bytes);
 assert.deepEqual(await check(),[]);
 await save(room);
 assert.match((await check()).join(),/Terrace/);
 await assert.rejects(save(request),IntakeProblem);
 assert.equal((await read()).photos['category-0'].category,'Terrace');
 await save(text);
 await save({...text,key:'roomcopy.0.ru',value:'Терраса во дворе.'});
 await save(photo);
 await save(request);
 assert.equal((await read()).photos['category-0'].category,room.name);
});
test('an unbound hotel can submit a story in its primary language without sample translations',async t=>{
 const {save,read}=await setup(t,null);
 await save({key:'story.en',value:'A small inn',source:'QA'});
 await save(request);
 assert.deepEqual(Object.keys((await read()).facts),['story.en']);
});

test('amenity rendering escapes hotel text and keeps each translation in the correct language',async t=>{
 const {save,read}=await setup(t,null);
 const {renderIntake}=await import('../src/factory-intake-view.mjs');
 const amenity={key:'amenity.0.en',name:'Library <script>',terms:'included',value:'</textarea><script>alert(1)</script>',source:'QA & Co.'};
 await save(amenity);
 await save({...amenity,key:'amenity.0.ru',name:'Библиотека',value:'Для всех гостей.'});
 const opts={property,draft,profile:null,snapshot:await read(),csrf:'qa'};
 const ru=renderIntake({...opts,key:'amenity.0.ru'});
 assert.match(ru,/Включено в проживание · Для всех гостей/);
 assert.match(ru,/Included · &lt;\/textarea&gt;/);
 for(const key of ['amenity.0.en','amenity.0.ru','review']){
  const html=renderIntake({...opts,key});
  assert.doesNotMatch(html,/<script>/);
  assert.match(html,/QA &amp; Co\./);
 }
});
test('discarding a new category keeps dependent proposals visible until explicitly discarded',async t=>{
 const {save,read,check}=await setup(t,null);
 const {renderIntake}=await import('../src/factory-intake-view.mjs');
 await save({...room,count:'18'});
 await save({key:'roomcopy.0.en',value:'Overlooks the courtyard.',source:'QA'});
 await save({key:'room.0',action:'discard',confirm:'yes'});
 assert.match((await check()).join(),/Recheck or discard/);
 const html=renderIntake({property,draft,profile:null,snapshot:await read(),key:'roomcopy.0.en'});
 assert.match(html,/Terrace suite · Removed/);
 assert.match(html,/Confirm removal/);
 await save({key:'roomcopy.0.en',action:'discard',confirm:'yes'});
 assert.deepEqual((await read()).facts,{});
});

test('service review compares the chosen approved language and exact minor units only',()=>{
 const item={name:' Ｂreakfast ',price:3000,active:true,id:'not public'};
 const compare=(rows,lang='en')=>compareServices(profile,rows,lang,'GEL');
 const match=compare([item]);
 assert.equal(match.differences,0);
 assert.doesNotMatch(JSON.stringify(match),/private|QA|not public|detail|Завтрак/);
 assert.equal(compare([{...item,price:2999}]).rows[0].issue,'Price differs');
 assert.equal(compare([{...item,active:false}]).rows[0].issue,'Hidden at the desk');
 assert.equal(compare([item,item]).rows[0].issue,'Ambiguous name');
 assert.equal(compare([item,{...item,active:false}]).differences,0);
 assert.equal(compare([item],'ru').differences,2);
 assert.equal(compare([]).rows[0].issue,'Missing at the desk');
 assert.equal(compare(Array(501).fill(item)).limited,true);
 assert.equal(compareServices({...profile,state:'closed'},[item],'en','GEL'),null);
});
test('service comparison preserves zero and never treats unknown prices or currency conflicts as equal',()=>{
 const service=profile.stay[0],entry={name:'Breakfast',price:0,active:true};
 const check=patch=>compareServices({...profile,stay:[{...service,price:0,...patch}]},[entry],'en','GEL');
 assert.equal(check({}).differences,0);
 assert.equal(check({currency:'USD'}).rows[0].issue,'Currency differs');
 assert.equal(check({price:null}),null);
});
