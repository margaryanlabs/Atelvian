import {createServer} from '../src/server.mjs';
import {createPrivateStudio} from '../src/private-studio.mjs';
import {renderGuestGuide} from '../src/factory-guest-view.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {guestGuide,guestTopic,guestURL,guestViews} from '../src/factory-guest.mjs';
import {supportedLocales} from '../src/locale.mjs';

const id=randomUUID(),hotel={id,dna:{name:'Juniper Court',city:'Tbilisi',currency:'GEL',locale:'en'}};
const draft={propertyId:id,version:3,collection:'signature',pages:[{body:'Secret draft text'}]};
const approvedAt=Date.UTC(2026,11,1);
const profile={state:'active',propertyId:id,languages:['en','ru'],slots:{},photos:[],
 stay:[
  {key:'breakfast',value:'On the terrace',lang:'en',source:'PRIVATE',approvedAt},
  {key:'breakfast',value:'На террасе',lang:'ru',approvedAt},
  {key:'policy',value:'No smoking',lang:'en',approvedAt},
  {key:'service-0',title:'Transfer',value:'Ask at reception',price:0,lang:'en',approvedAt},
  {key:'wifi_help',value:'Private code',lang:'en',approvedAt}
 ],
 content:{'story.en':{value:'At the arch',source:'PRIVATE'}},
 contacts:[{key:'email',value:'desk@example.org',source:'PRIVATE'}],rooms:[{name:'Private suite'}]};
const read=(q='',p=profile)=>guestGuide(hotel,draft,p,new URLSearchParams('version=3'+q));
const form={version:'3',lang:'ru',csrf:'test',question:'Когда завтрак?'};
const post=(f=form)=>guestGuide(hotel,draft,profile,new URLSearchParams(),f);

test('guide projects current localized facts without private notes, room or credential data',()=>{
 for(const lang of supportedLocales)for(const view of guestViews){
  const g=read('&lang='+lang+'&view='+view);
  assert.equal(g.status,200);
  assert.equal(g.lang,lang);
  assert.doesNotMatch(JSON.stringify(g),/Private suite|Secret draft|Private code|PRIVATE/);
  if(lang==='en'){
   assert.equal(g.services[0].price,0);
   assert.equal(g.story,'At the arch');
  }else{
   assert.equal(g.services.length,0);
   assert.equal(g.story,undefined);
   assert.doesNotMatch(JSON.stringify(g),/On the terrace|No smoking/);
  }
 }
 const answer='&view=concierge&lang=ru&topic=breakfast';
 assert.deepEqual(read(answer).answer,{value:'На террасе',approvedAt});
 for(const p of [null,{state:'unavailable'},{...profile,stay:[]}])assert.equal(read(answer,p).answer,null);
 assert.equal(read('&view=concierge&topic=wifi_help').answer,null);
 assert.throws(()=>read('',{...profile,propertyId:randomUUID()}));
});

test('guide routes exact native questions to bounded topics, never echoes free text or starts room operations',()=>{
 for(const [q,expected] of [['breakfast time','breakfast'],['  Когда завтрак?','breakfast'],['выезд','checkout'],['հասցե','location'],['კონტაქტი','reception'],
  ['cleaning','stay'],['статус','stay'],['request towels','stay'],['Do not request towels','unknown'],['wifi','wifi_help'],['parking','parking']]){
  assert.equal(guestTopic(q),expected);
  assert.equal(post({...form,question:q}).location,guestURL('/studio/project/'+id,3,'ru','concierge',expected)+'#answer');
 }
 assert.doesNotMatch(JSON.stringify(post({...form,question:'Private name 123 <b>'})),/Private|123 |<b>/);
 for(const patch of [{question:''},{question:'x'.repeat(501)},{stayId:id},{action:'guest.request'},{lang:'zz'}])
  assert.equal(post({...form,...patch}).status,400);
 assert.equal(post({...form,version:'2'}).status,409);
 for(const q of ['&topic=checkout','&view=concierge&topic=__proto__','&view=requests','&lang=ru&lang=en','&version=4','&question=raw','&stayId=1','&collection=alpine'])assert.equal(read(q).status,400);
});

test('guide renders all locales with safe context, escaped answers and no active stay controls',()=>{
 for(const lang of supportedLocales)for(const view of guestViews){
  const g=read('&lang='+lang+'&view='+view);
  const html=renderGuestGuide(g,profile,'csrf');
  assert.ok(html.includes('<html lang="'+lang+'">'));
  assert.equal(html.match(/aria-current="page"/g).length,1);
  assert.equal(html.match(/<h1>/g).length,1);
  assert.doesNotMatch(html,/PRIVATE|Private suite|Private code|Secret draft|undefined|<script|guest\.request|stayId|href="\/stay/);
 }
 const changed={...profile,stay:[{key:'checkout',lang:'en',value:'<script>Test</script>',approvedAt}]};
 const html=renderGuestGuide(read('&view=concierge&topic=checkout',changed),changed,'csrf');
 assert.match(html,/&lt;script&gt;Test/);
 assert.match(html,/2026-12-01T00:00:00/);
 assert.doesNotMatch(html,/<script>/);
 const missing=renderGuestGuide(read('&view=concierge&topic=checkout',null),null,'csrf');
 assert.match(missing,/No verified answer/);
});

test('studio questions reauthorize on POST and subsequent GET without writing or executing a guest action',async t=>{
 let signed=false,allowed=true,approved=profile,handler;
 const csrf='c'.repeat(43),calls=[];
 const application={mode:'persistent_candidate',async execute(raw,{action,propertyId}){
  calls.push(action);
  if(action==='hotel.projects')return allowed?[hotel]:[];
  if(propertyId!==id)throw Error();
  if(action==='hotel.get')return hotel;
  if(action==='site.get')return draft;
  throw Error('No other actions allowed');
 }};
 const server=createServer({privateStudio:(req,res)=>handler(req,res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 t.after(()=>new Promise(r=>server.close(r)));
 const host='127.0.0.1:'+server.address().port,origin='https://'+host;
 const root='http://'+host,path='/studio/project/'+id+'/guest';
 handler=createPrivateStudio({application,origin,resolveSession:async()=>signed?{raw:'s'.repeat(43),csrf}:null,
  newRequestId:randomUUID,factoryProfiles:{inspect:async()=>approved,media:async()=>null}});
 const fields={...form,csrf};
 const ask=(data=fields,from=origin,query='')=>fetch(root+path+query,{method:'POST',redirect:'manual',headers:{Origin:from},body:new URLSearchParams(data)});
 assert.equal((await ask()).status,401);
 signed=true;
 assert.equal((await ask(fields,'null')).status,403);
 assert.equal((await ask({...fields,csrf:'wrong'})).status,403);
 assert.equal((await ask([...Object.entries(fields),['lang','ru']])).status,400);
 assert.equal((await ask(fields,origin,'?topic=breakfast')).status,400);
 assert.equal((await ask({...fields,action:'guest.request'})).status,400);
 assert.equal((await ask({...fields,version:1})).status,409);
 assert.equal((await ask({...fields,question:'x'.repeat(33000)})).status,413);
 const response=await ask(),location=response.headers.get('location');
 assert.equal(response.status,303);
 assert.equal(location,path+'?version=3&lang=ru&view=concierge&topic=breakfast#answer');
 const get=()=>fetch(root+location);
 const result=await get();
 assert.equal(result.headers.get('cache-control'),'no-store');
 assert.match(await result.text(),/На террасе/);
 approved={state:'unavailable'};
 assert.doesNotMatch(await (await get()).text(),/На террасе|desk@example.org/);
 approved={...profile,propertyId:randomUUID()};
 assert.equal((await get()).status,403);
 assert.equal((await ask()).status,403);
 approved=profile;
 allowed=false;
 assert.equal((await get()).status,403);
 assert.equal((await ask()).status,403);
 signed=false;
 assert.equal((await get()).status,401);
 assert.deepEqual([...new Set(calls)],['hotel.projects','hotel.get','site.get']);
});
