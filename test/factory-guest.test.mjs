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
