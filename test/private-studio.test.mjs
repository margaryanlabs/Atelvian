import test from 'node:test';import assert from 'node:assert/strict';
import {createPrivateStudio,parseEdit,parseCreation} from '../src/private-studio.mjs';
import {createServer} from '../src/server.mjs';
const p='10000000-0000-4000-8000-000000000001',key='10000000-0000-4000-8000-000000000002',raw='a'.repeat(43),csrf='b'.repeat(43);
const hotel={id:p,dna:{name:'Test hotel',city:'Tbilisi',roomCount:2}};
const base={propertyId:p,version:1,collection:'signature',pages:[{slug:'home',title:'Original',body:'Private draft',layout:'editorial'}]};
const creation={requestKey:key,confirm:'yes',collection:'signature',name:'Test hotel',city:'Tbilisi',country:'GE',currency:'GEL',timezone:'Asia/Tbilisi',locale:'en',roomCount:'2'};
test('input validation and immutable edits',()=>{assert.equal(parseCreation(creation).dna.roomCount,2);assert.throws(()=>parseCreation({...creation,confirm:'no'}));const edit=parseEdit({version:'1',page:'home',title:'New',body:'Content',layout:'gallery'},base);assert.equal(edit.spec.pages[0].title,'New');assert.equal(base.pages[0].title,'Original');assert.throws(()=>parseEdit({version:'2'},base))});
test('native HTTP private studio delegates writes only to persistent application',async t=>{
 let draft=structuredClone(base),calls=[],signedIn=true,origin;
 const application={mode:'persistent_candidate',async execute(token,{action,propertyId,input}){assert.equal(token,raw);calls.push(action);if(action==='hotel.projects')return [{id:p,name:'Test hotel',city:'Tbilisi',roomCount:2}];if(action==='hotel.onboard')return {property:hotel,state:'private_draft'};if(propertyId!==p)throw Error('Access denied');if(action==='hotel.get')return hotel;if(action==='site.get')return draft;if(action==='site.save'){draft={...input.spec,propertyId:p,version:draft.version+1};return draft}throw Error('Access denied')}};
 let handler;const s=createServer({privateStudio:(req,res)=>handler(req,res)});await new Promise(r=>s.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>s.close(r)));const url='http://127.0.0.1:'+s.address().port;origin='https://127.0.0.1:'+s.address().port;handler=createPrivateStudio({application,origin,resolveSession:async()=>signedIn?{raw,csrf}:null,newRequestId:()=>key});
 const post=(path,fields,from=origin)=>fetch(url+path,{method:'POST',redirect:'manual',headers:{Origin:from},body:new URLSearchParams(fields)});
 const loaded=await fetch(url+'/studio');
 assert.equal(loaded.headers.get('referrer-policy'),'same-origin');
 assert.equal((await fetch(url+'/')).headers.get('referrer-policy'),'no-referrer');
 assert.equal(loaded.status,200);signedIn=false;assert.equal((await fetch(url+'/studio')).status,401);signedIn=true;
 assert.equal((await post('/studio/create',{...creation,csrf},'null')).status,403);
 assert.equal((await post('/studio/create',{...creation,csrf:'bad'})).status,403);
 assert.equal((await post('/studio/create',{...creation,csrf},'https://wrong.invalid')).status,403);
 assert.equal((await post('/studio/create',{...creation,csrf})).headers.get('location'),'/studio/project/'+p);
 assert.equal((await post('/studio/project/'+p+'/save',{csrf,version:'1',page:'home',title:'New heading',body:'Content',layout:'gallery'})).status,303);
 assert.match(await (await fetch(url+'/studio/project/'+p)).text(),/New heading/);
 assert.equal((await post('/studio/project/'+p+'/save',{csrf,version:'1',page:'home',title:'Stale',body:'Content',layout:'gallery'})).status,409);
 const report='/studio/project/'+p+'/report';
 const fields={csrf,version:'2',rate:'28.45'};
 assert.equal((await post(report,{...fields,csrf:'bad'})).status,403);
 assert.equal((await post(report,{...fields,version:'1'})).status,409);
 assert.equal((await post(report,{...fields,rate:'-2'})).status,400);
 assert.equal((await post(report,fields)).status,200);
 assert.equal((await fetch(url+report)).headers.get('cache-control'),'no-store');
 assert.equal(calls.filter(x=>x==='site.save').length,1);
});
test('default server never mounts account access',async t=>{const s=createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>s.close(r)));assert.equal((await fetch('http://127.0.0.1:'+s.address().port+'/studio')).status,503)});

test('Studio creates translated, editable SiteSpec pages from prepared copy without granting rights',async()=>{
 const {reviewOnboarding,startPages}=await import('../src/onboarding.mjs');
 const {inspectSite}=await import('../src/site-spec.mjs');
 for(const locale of ['en','ru','ka','hy']){
  const input=parseCreation({...creation,locale,...Object.fromEntries(startPages.map(k=>['copy-'+k,k+'\r\nIntro']))});
  const {spec}=reviewOnboarding(input);
  assert.deepEqual(spec.pages.map(p=>p.slug),startPages);
  assert.ok(spec.pages.every(p=>p.title&&p.body===p.slug+'\nIntro'));
  assert.equal(spec.pages[2].layout,'gallery');
  assert.equal(inspectSite(spec).ready,true);
  assert.equal(spec.edition,undefined);
 }
 const plain=parseCreation({...creation,'copy-home':'   '});
 assert.deepEqual(plain,parseCreation(creation));
 const partial=reviewOnboarding({...plain,siteCopy:{home:'Welcome',services:'Breakfast'}});
 assert.deepEqual(partial.spec.pages.map(p=>p.slug),['home','rooms','services','contact']);
 assert.equal(inspectSite(partial.spec).ready,false);
 for(const siteCopy of [{plan:'paid'},{home:'<script>evil</script>'},{home:42},{rooms:'X'.repeat(451)},{sections:[]},[]])
  assert.throws(()=>reviewOnboarding({...plain,siteCopy}));
});
