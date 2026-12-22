import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inquiryContext,checkInquiry,renderInquiry} from '../src/factory-inquiry.mjs';

const now=Date.parse('2026-12-21T21:40:00Z'),expires=now+3600000;
const profile={propertyId:'hotel',revision:'rev',expires,state:'active',inventory:true,slots:{},
 contacts:[{key:'email',value:'private@example.org'}],rooms:[{name:'Cedar <Suite>',count:2,guests:3},{name:'Loft',count:1,guests:2}]};
const billing={plan:'professional',version:2,enrolled:true,billingMode:'manual_candidate',state:'trial',effectiveState:'trial',
 limits:{roomLimit:40,features:['website','reservations']},expiresAt:new Date(expires).toISOString()};
const v={status:'active',release:'release',version:1,selected:{expiresAt:expires},ctx:{actor:'owner',
 hotel:{id:'hotel',dna:{timezone:'Asia/Tbilisi',roomCount:3,name:'Private House'}},profile,
 draft:{propertyId:'hotel',collection:'signature',pages:[{slug:'rooms'},{slug:'contact'}]}}};
const context=inquiryContext(v,billing,now);
const form={arrival:'2026-12-22',departure:'2026-12-24',room:'0',guests:'3',contact:'guest@example.invalid',notes:'<script>',confirm:'yes'};
test('arrival respects hotel midnight and uses the existing 90-night rule',()=>{
 assert.equal(context.today,'2026-12-22');
 assert.equal(checkInquiry(context,form).nights,2);
 for(const patch of [{arrival:'2026-12-21'},{arrival:'2026-02-29'},{departure:'2026-12-22'},{departure:'2027-04-01'}])
  assert.equal(checkInquiry(context,{...form,...patch}).error,'dates');
});
test('only approved capacity and synthetic contacts accepted, no transport fields',()=>{
 for(const patch of [{guests:'0'},{guests:'2.5'},{guests:'4',room:'any'},{room:'01'},{room:'1'},{room:'-1'},
  {contact:'guest@example.org'},{notes:'a'.repeat(501)},{notes:'a\0'},{confirm:'no'},{send:'yes'},{recipient:'x'}])
  assert.ok(checkInquiry(context,{...form,...patch}).error);
 assert.equal(checkInquiry(context,{...form,room:'any'}).guests,3);
});
test('release, approved email, visible sections and both plan features are required',()=>{
 assert.equal(inquiryContext(v,billing,expires),null);
 assert.equal(inquiryContext({...v,release:null},billing,now),null);
 for(const patch of [{inventory:false},{state:'closed'},{contacts:[]},{propertyId:'other'}])
  assert.equal(inquiryContext({...v,ctx:{...v.ctx,profile:{...profile,...patch}}},billing,now),null);
 const hidden=structuredClone(v);
 hidden.ctx.draft.pages[0].sections=[{kind:'rooms',hidden:true}];
 assert.equal(inquiryContext(hidden,billing,now),null);
 for(const key of billing.limits.features)
  assert.equal(inquiryContext(v,{...billing,controls:{version:1,hotel:[key],platform:[],features:billing.limits.features.filter(k=>k!==key)}},now),null);
});
test('both language projections escape notes and room names and keep the destination private',()=>{
 for(const lang of ['en','ru']){
  const html=renderInquiry(v,context,'test',checkInquiry(context,form),lang);
  assert.match(html,/&lt;script&gt;/);
  assert.match(html,/Cedar &lt;Suite&gt;/);
  assert.doesNotMatch(html,/private@example.org|<form|<script|mailto:|tel:|https?:/);
 }
});

test('capacity correction keeps valid fictional details, resets consent and narrows room choices',()=>{
 const patch={...form,room:'1',notes:'</textarea><script>',contact:'guest42@example.invalid'};
 const result=checkInquiry(context,patch);
 const html=renderInquiry(v,context,'csrf',result,'en');
 assert.match(html,/value="2026-12-22"/);
 assert.match(html,/value="2026-12-24"/);
 assert.match(html,/guest42@example.invalid/);
 assert.match(html,/&lt;\/textarea&gt;&lt;script&gt;/);
 assert.match(html,/Cedar &lt;Suite&gt;/);
 assert.doesNotMatch(html,/Loft|<script|checked|inquiry-reply/);
 for(const invalid of [{contact:'guest@other.example'},{send:'yes'},{room:'02'},{guests:'4'},{confirm:'no'}])
  assert.equal(checkInquiry(context,{...patch,...invalid}).retry,undefined);
});

test('owner preview uses the exact approved category picture and keeps notes and prices out of the sample reply',()=>{
 const data=structuredClone(v),p=data.ctx.profile;
 data.ctx.hotel.dna.currency='GEL';
 p.slots={rooms:'cedar','category-0':'cedar','category-1':'loft'};
 p.photos=['cedar','loft'].map(name=>({name,variants:[],url:'/media/'+name,focus:'center',width:800,height:600,alt:name}));
 p.rooms[1].night=340;
 const render=()=>{
  const current=inquiryContext(data,billing,now);
  return renderInquiry(data,current,'csrf',checkInquiry(current,{...form,room:'1',guests:'2',notes:'Private note'}),'ru');
 };
 const html=render();
 assert.match(html,/src="\/media\/loft"/);
 assert.match(html,/GEL 340/);
 assert.doesNotMatch(html,/media\/cedar|Cedar &lt;/);
 const reply=html.split('class="inquiry-reply"')[1].split('</section>')[0];
 assert.match(reply,/Бронирование не оформлено/);
 assert.doesNotMatch(reply,/Private note|@|340/);
 p.photos.pop();
 assert.doesNotMatch(render(),/<img/);
});
