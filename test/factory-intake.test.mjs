import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,rm,readFile,writeFile,stat,symlink,unlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createFactoryIntake,IntakeProblem} from '../src/factory-intake.mjs';
const id='10000000-0000-4000-8000-000000000001',other='10000000-0000-4000-8000-000000000002';
const property={id,dna:{name:'Juniper Court',city:'Tbilisi',roomCount:18}};
const draft={propertyId:id,version:1,collection:'signature'};
const profile={state:'active',propertyId:id,revision:'r1',contacts:[],photos:[],stay:[],slots:{}};
const photo={action:'propose',key:'hero',source:'QA',origin:'original-generated',focus:'right',alt:'A fictional villa',rights:'QA only',confirm:'yes'};
const fact={action:'propose',key:'en.breakfast',value:'08:00–11:00',source:'QA'};
const bytes=await readFile(new URL('../scripts/fixtures/genesis/villa.webp',import.meta.url));
async function setup(t){
 const root=await mkdtemp(join(tmpdir(),'factory-notes-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 for(const name of [id,other])await mkdir(join(root,name),{mode:0o700});
 const intake=createFactoryIntake({root,propertyIds:[id,other]});
 const inspect=()=>intake.inspect(property,draft,profile);
 const save=async(fields,b=null)=>intake.save(property,draft,profile,{stamp:(await inspect()).stamp,...fields},b);
 const image=(stamp)=>intake.media(property,draft,profile,stamp,'hero');
 return {root,dir:join(root,id),intake,inspect,save,image};
}
test('incomplete intake has no sample values and separates language, evidence and approval',async t=>{
 const {intake,inspect,save,dir}=await setup(t);
 const empty=await intake.inspect(property,draft,null);
 assert.deepEqual([empty.facts,empty.photos],[{},{}]);
 await save({...fact,approved:true});
 await save({...fact,key:'ru.breakfast',value:'Завтрак с 8 до 11'});
 const h=await inspect();
 assert.equal(h.facts['en.breakfast'].value,fact.value);
 assert.equal(h.facts['ru.breakfast'].approved,false);
 assert.equal(h.facts['en.breakfast'].approved,false);
 assert.equal((await stat(join(dir,'intake.json'))).mode&0o777,0o600);
 assert.deepEqual((await intake.inspect({id:other},{...draft,propertyId:other},null)).facts,{});
 await assert.rejects(intake.inspect(property,draft,{state:'unavailable'}));
 await assert.rejects(intake.inspect(property,{...draft,propertyId:other},null));
 await assert.rejects(intake.inspect(property,draft,{...profile,propertyId:other}));
 for(const change of [{source:''},{key:'offer'},{key:'wifi_help'},{key:'website',value:'http://example.org'},{key:'phone',value:'123'},{key:'email',value:'x'}]){
  await assert.rejects(save({...fact,...change}),IntakeProblem);
 }
 assert.equal((await inspect()).revision,2);
});
test('same-version concurrent submissions have one winner, stale forms and expired approvals close',async t=>{
 const {intake,inspect,save}=await setup(t);
 const {stamp}=await inspect();
 const calls=await Promise.allSettled([save({...fact,stamp}),save({...fact,stamp,value:'later'})]);
 assert.equal(calls.filter(r=>r.status==='fulfilled').length,1);
 await assert.rejects(save({...fact,stamp}));
 const fields={...fact,stamp:(await inspect()).stamp};
 await assert.rejects(intake.save(property,{...draft,version:2},profile,fields));
 await assert.rejects(intake.save(property,draft,{...profile,revision:'r2'},fields));
 assert.equal((await inspect()).revision,1);
});
test('staged WebP can be focused and discarded, with no approved image changes',async t=>{
 const {inspect,save,image,dir,intake}=await setup(t);
 for(const invalid of [bytes.subarray(0,20),Buffer.concat([bytes,Buffer.alloc(1)]),Buffer.alloc(2097153)])await assert.rejects(save(photo,invalid),IntakeProblem);
 for(const change of [{confirm:'no'},{key:'../secret'},{rights:''},{focus:'invalid'},{origin:'unknown'}])await assert.rejects(save({...photo,...change},bytes),IntakeProblem);
 await save(photo,bytes);
 const first=await inspect();
 assert.deepEqual(await image(first.stamp),bytes);
 assert.equal(first.photos.hero.approved,false);
 assert.equal(await intake.media({id:other},{...draft,propertyId:other},null,first.stamp,'hero'),null);
 await assert.rejects(save({...photo,key:'rooms'},bytes),IntakeProblem);
 await save({...photo,focus:'left'});
 const next=await inspect();
 assert.equal(next.photos.hero.focus,'left');
 assert.equal(await image(first.stamp),null);
 assert.deepEqual(await image(next.stamp),bytes);
 const file=join(dir,'candidate-'+next.photos.hero.sha256+'.webp');
 await writeFile(file,Buffer.from('invalid'));
 assert.equal(await image(next.stamp),null);
 await assert.rejects(save({action:'discard',key:'hero'}),IntakeProblem);
 await save({action:'discard',key:'hero',confirm:'yes'});
 assert.deepEqual((await inspect()).photos,{});
 await assert.rejects(stat(file),{code:'ENOENT'});
 assert.equal(await image(next.stamp),null);
});
test('no cross-directory alias or orphaned intake fallback',async t=>{
 const {dir,root,inspect,save}=await setup(t);
 await save(fact);
 const target=join(dir,'intake.json');
 await unlink(target);
 await symlink(join(root,other,'intake.json'),target);
 await assert.rejects(inspect());
 await unlink(target);
 await writeFile(target,JSON.stringify({...await inspect(),propertyId:other,revision:1}));
 await assert.rejects(inspect());
});
