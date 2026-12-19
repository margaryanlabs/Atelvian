import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {createFactoryAdoption} from '../src/factory-adoption.mjs';
import {candidateReview} from '../scripts/factory-candidate.mjs';

async function setup(t){
 const root=await mkdtemp(join(tmpdir(),'genesis-decisions-'));
 t.after(()=>rm(root,{force:true,recursive:true}));
 const [intakeRoot,outputRoot]=['intake','review'].map(n=>join(root,n));
 const id=randomUUID(),editor=randomUUID(),reviewer=randomUUID(),other=randomUUID();
 for(const path of [intakeRoot,outputRoot])await mkdir(join(path,id),{mode:0o700,recursive:true});
 const property={id,dna:{name:'Juniper Court',city:'Tbilisi',country:'GE',currency:'GEL',timezone:'Asia/Tbilisi',locale:'en',roomCount:18}};
 const draft={propertyId:id,version:4,collection:'signature'};
 let at=Date.UTC(2026,11,1);
 const now=()=>at;
 const config={intakeRoot,outputRoot,now,bindings:[{propertyId:id,reviewerIds:[reviewer,editor]}]};
 const service=createFactoryAdoption(config);
 const authorize=async()=>({actor:reviewer,property,draft});
 const inspect=(auth=authorize)=>service.inspect(id,auth);
 const save=async(fields,actor=editor)=>{
  const {stamp}=await service.intake.inspect(property,draft);
  return service.intake.save(property,draft,null,{key:'review',confirm:'yes',stamp,...fields},null,actor);
 };
 const submit=async(value,author=editor,requestor=editor,who=reviewer)=>{
  await save({action:'propose',key:'email',value,source:'QA registry'},author);
  const revision=await save({action:'submit'},requestor);
  const run=action=>candidateReview({action,propertyId:id,siteVersion:draft.version,intakeRoot,outputRoot,now});
  await run('prepare');
  const folder=join(outputRoot,id,'revision-'+revision);
  const path=join(folder,'review.json'),record=JSON.parse(await readFile(path));
  record.reviewer=who;
  record.checks.email={sourceReference:'Independent QA check',checkedAt:at,expiresAt:at+1000};
  await writeFile(path,JSON.stringify(record));
  await run('assemble');
  return folder;
 };
 const decide=(view,action='accept',auth=authorize,extra={})=>service.decide(id,auth,
  {stamp:view.stamp,action,reason:'QA decision',confirm:'yes',...extra});
 return {service,id,editor,reviewer,other,submit,save,inspect,decide,authorize,config,draft,property,advance:n=>at+=n};
}

test('accept twice, restore prior bytes across restart, then return to the baseline with history',async t=>{
 const {id,submit,inspect,decide,authorize,config}=await setup(t);
 await submit('first@example.org');
 const form=await inspect();
 assert.equal(form.pending,2);
 assert.equal(await decide(form),2);
 await assert.rejects(decide(form));
 await submit('second@example.org');
 const next=await inspect();
 assert.equal(next.current.contacts.email.value,'first@example.org');
 assert.equal(await decide(next),4);
 const later=await createFactoryAdoption(config).inspect(id,authorize);
 assert.equal(later.current.contacts.email.value,'second@example.org');
 assert.equal(later.previous,2);
 assert.equal(await decide(later,'rollback'),2);
 const restored=await inspect();
 assert.deepEqual(restored.current,next.current);
 assert.equal(restored.pending,null);
 assert.equal(restored.current.approved,false);
 assert.equal(await decide(restored,'reset'),null);
 const last=await inspect();
 assert.equal(last.current,null);
 assert.deepEqual(last.history.map(e=>e.revision),[2,4,2,null]);
 await assert.rejects(decide(last));
});
test('editor, requester, unsigned legacy intake, wrong reviewer and foreign scope cannot adopt',async t=>{
 const {submit,editor,reviewer,other,authorize,inspect,decide}=await setup(t);
 for(const args of [[reviewer,editor],[editor,reviewer],[null,editor],[editor,null],[editor,editor,other]]){
  await submit('restricted@example.org',...args);
  const view=await inspect();
  assert.equal(view.pending,null);
  await assert.rejects(decide(view));
 }
 await submit('correct@example.org');
 const form=await inspect();
 for(const actor of [editor,other])await assert.rejects(decide(form,'accept',async()=>({...await authorize(),actor})));
 await assert.rejects(inspect(async()=>({...await authorize(),property:{id:randomUUID()}})));
 await assert.rejects(inspect(async()=>({...await authorize(),profile:{state:'unavailable'}})));
 await assert.rejects(decide(form,'accept',authorize,{confirm:'no'}));
 await assert.rejects(decide(form,'accept',authorize,{reason:' '}));
});
test('exact evidence, site version, property and withdrawal govern both acceptance and continued access',async t=>{
 const {submit,inspect,decide,save,advance,draft,property}=await setup(t);
 const path=await submit('owner@example.org');
 const first=await inspect();
 const file=join(path,'review.json'),bytes=await readFile(file);
 await writeFile(file,Buffer.concat([bytes,Buffer.from(' ')]));
 await assert.rejects(decide(first));
 await writeFile(file,bytes);
 draft.version++;
 await assert.rejects(decide(first));
 draft.version--;
 await decide(first);
 property.dna.city='Batumi';
 assert.equal((await inspect()).current,null);
 property.dna.city='Tbilisi';
 assert.ok((await inspect()).current);
 await save({action:'withdraw'});
 assert.equal((await inspect()).current,null);
 await submit('owner2@example.org');
 await decide(await inspect());
 assert.equal((await inspect()).previous,null);
 advance(1000);
 assert.equal((await inspect()).current,null);
 await decide(await inspect(),'reset');
});
test('competing decisions, revoked access during save, changed exports and corrupted history fail closed',async t=>{
 const {id,submit,inspect,decide,authorize,config}=await setup(t);
 const first=await submit('one@example.org');
 const form=await inspect();
 let calls=0;
 await assert.rejects(decide(form,'accept',()=>{if(++calls===2)throw Error('revoked');return authorize()}));
 const results=await Promise.allSettled([decide(form),decide(form)]);
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
 await submit('two@example.org');
 await decide(await inspect());
 const before=await inspect();
 await writeFile(join(first,'profile-draft.json'),'{}');
 await assert.rejects(decide(before,'rollback'));
 assert.equal((await inspect()).current.contacts.email.value,'two@example.org');
 await writeFile(join(config.intakeRoot,id,'decision-0000000001.json'),'{}');
 await assert.rejects(inspect());
});

test('a missing or older intake cannot revive a withdrawn profile after partial recovery',async t=>{
 const {id,config,submit,inspect,decide,save}=await setup(t);
 const path=join(config.intakeRoot,id,'intake.json');
 await submit('one@example.org');
 await decide(await inspect());
 const old=await readFile(path);
 await submit('two@example.org');
 await decide(await inspect());
 const submitted=await readFile(path);
 await save({action:'withdraw'});
 const latest=await readFile(path);
 await rm(path);
 await assert.rejects(inspect());
 await writeFile(path,old);
 await assert.rejects(inspect());
 await writeFile(path,submitted);
 assert.equal((await inspect()).current,null);
 assert.equal((await inspect()).requested,null);
 await writeFile(path,latest);
 const recovered=await inspect();
 assert.equal(recovered.current,null);
 assert.equal(recovered.previous,2);
 await decide(recovered,'rollback');
 assert.equal((await inspect()).current.contacts.email.value,'one@example.org');
});

test('a revoked reviewer binding or lost journal entry closes the affected restore path',async t=>{
 const {id,config,submit,inspect,decide,authorize,editor}=await setup(t);
 await submit('one@example.org');
 await decide(await inspect());
 await submit('two@example.org');
 await decide(await inspect());
 const removed=createFactoryAdoption({...config,bindings:[{propertyId:id,reviewerIds:[editor]}]});
 const view=await removed.inspect(id,async()=>({...await authorize(),actor:editor}));
 assert.equal(view.current,null);
 assert.equal(view.previous,null);
 await rm(join(config.intakeRoot,id,'decision-0000000001.json'));
 await assert.rejects(inspect());
});
