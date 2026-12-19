import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createFactoryIntake,IntakeProblem} from '../src/factory-intake.mjs';
import {catalog,commercialKey,handoffIssues} from '../src/factory-inventory.mjs';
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
