import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from '../src/server.mjs';
import {createPrivateStudio} from '../src/private-studio.mjs';
import {onboardingCopy} from '../src/acquisition.mjs';

const id='10000000-0000-4000-8000-000000000001',csrf='x'.repeat(43),raw='s'.repeat(43);
const hotel={id,dna:{name:'Courtyard',city:'Tbilisi',roomCount:2,currency:'GEL',locale:'en'}};
const profile={state:'active',propertyId:id,revision:'a'.repeat(32),languages:['ru','en'],
 slots:{interior:'suite'},photos:[{name:'suite',url:'/private-suite.webp',width:900,height:600,variants:[],alt:'First light'}],
 stay:[{key:'breakfast',lang:'en',value:'First meal'},{key:'breakfast',lang:'ru',value:'Завтрак'}],
 content:{'story.en':{value:'In the valley',source:'Author & owner'}},
 contacts:[],rooms:[{name:'Oak & Linen',guests:2,night:300}]};
async function setup(t){
 const state={allowed:true,profile:structuredClone(profile),writes:0,draft:{propertyId:id,version:1,collection:'signature',
  pages:[{slug:'home',title:'Home',body:'A quiet place.'},{slug:'rooms',title:'Rooms',body:onboardingCopy.rooms}]}};
 const application={mode:'persistent_candidate',async execute(token,{action,propertyId,input}){
  assert.equal(token,raw);
  if(action==='hotel.projects')return state.allowed?[hotel]:[];
  if(propertyId!==id)throw Error();
  if(action==='hotel.get')return hotel;
  if(action==='site.get')return structuredClone(state.draft);
  if(action==='site.save'){
   assert.equal(input.version,state.draft.version);
   if(state.conflict)throw Error('version conflict');
   state.writes++;
   state.draft={...input.spec,propertyId:id,version:input.version+1};
   return structuredClone(state.draft);
  }
  throw Error('Unexpected action');
 }};
 let handler;
 const server=createServer({privateStudio:(req,res)=>handler(req,res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 t.after(()=>new Promise(r=>server.close(r)));
 const host='127.0.0.1:'+server.address().port,origin='https://'+host;
 const base='http://'+host+'/studio/project/'+id,route=base+'/sections';
 handler=createPrivateStudio({application,origin,resolveSession:async()=>({raw,csrf}),newRequestId:()=>id,
  factoryProfiles:{inspect:async()=>state.profile,media:async()=>null}});
 const get=(q='')=>fetch(route+q);
 const post=(fields,from=origin)=>fetch(route,{method:'POST',redirect:'manual',headers:{Origin:from},body:new URLSearchParams(fields)});
 const tokens=async(page='home')=>{
  const response=await get('?page='+page+'&add=text');
  assert.equal(response.status,200);
  assert.equal(response.headers.get('cache-control'),'no-store');
  const scope=(await response.text()).match(/name="scope" value="([a-f0-9]{64})"/)[1];
  return {csrf,scope,page,version:String(state.draft.version)};
 };
 return {state,base,get,post,tokens};
}

test('private preview is transient, escaped and version checked, including concurrent writes',async t=>{
 const {state,base,post,tokens}=await setup(t);
 const input={...await tokens(),action:'preview',kind:'text',title:'Salt & "light"',body:'Two < three'};
 const trial=await post(input);
 assert.equal(trial.status,200);
 assert.match(await trial.text(),/Salt &amp; &quot;light&quot;[\s\S]*Two &lt; three/);
 assert.equal(state.writes,0);
 const save={...input,action:'save'};
 state.conflict=true;
 assert.equal((await post(save)).status,409);
 state.conflict=false;
 const result=await post(save);
 assert.equal(result.status,303);
 assert.ok(result.headers.get('location').endsWith('#order-'+state.draft.pages[0].sections[0].id));
 assert.equal((await post(save)).status,409);
 assert.equal(state.writes,1);
 const proof=await (await fetch(base+'?page=home&proof=2&collection=alpine')).text();
 assert.match(proof,/class="sb-stream alpine"/);
 assert.match(proof,/Two &lt; three/);
});
test('refuse unlisted actors, bad scope, unknown source, wrong page, extra and duplicate fields',async t=>{
 const {state,get,post,tokens}=await setup(t);
 const save={...await tokens(),kind:'text',title:'Morning',body:'Quiet.',action:'save'};
 for(const [params,status] of [[{csrf:'bad'},403],[{scope:'bad'},409],[{page:'rooms'},409],[{url:'https://example.org'},400],
  [{kind:'__proto__'},422],[{kind:'link',target:'home'},422],[{kind:'feature',subject:'hero'},422],
  [{kind:'feature',subject:'../file'},422],[{body:'<script>alert(1)</script>'},422],[{action:'remove'},400]]){
  assert.equal((await post({...save,...params})).status,status);
 }
 assert.equal((await post(save,'null')).status,403);
 assert.equal((await post([...Object.entries(save),['page','home']])).status,400);
 assert.equal((await get('?add=story&add=text')).status,400);
 assert.equal((await get('?add=contact&page=rooms')).status,422);
 assert.equal((await get('?add=toString')).status,422);
 state.profile.propertyId='other';
 assert.equal((await get()).status,403);
 state.profile=null;
 state.allowed=false;
 assert.equal((await post(save)).status,403);
 assert.equal((await get()).status,403);
 assert.equal(state.writes,0);
});
test('current grants and property locale determine what can be placed, shown and previewed',async t=>{
 const {state,base,get,post,tokens}=await setup(t);
 const add=async kind=>post({...await tokens(),action:'save',kind,title:'A chapter'});
 assert.equal((await add('story')).status,303);
 assert.equal((await add('story')).status,422);
 assert.equal((await add('restaurant')).status,303);
 const photo={...await tokens(),action:'save',kind:'feature',subject:'interior',title:'Suite',body:'By the window.'};
 state.profile.photos=[];
 assert.equal((await post(photo)).status,409);
 state.profile.photos=profile.photos;
 assert.equal((await post(photo)).status,303);
 const html=await (await get()).text();
 assert.match(html,/In the valley/);
 assert.match(html,/First meal/);
 assert.doesNotMatch(html,/Завтрак/);
 assert.match(html,/private-suite.webp/);
 assert.doesNotMatch(JSON.stringify(state.draft),/private-suite|In the valley|First meal/);
 state.profile={state:'unavailable'};
 const proof=await (await fetch(base+'?page=home&proof=4')).text();
 assert.doesNotMatch(proof,/private-suite|In the valley|First meal/);
 assert.equal(proof.match(/class="sb-absent"/g).length,3);
 const row=state.draft.pages[0].sections[0];
 const visibility=async action=>post({...await tokens(),id:row.id,action});
 assert.equal((await visibility('hide')).status,303);
 assert.equal((await visibility('show')).status,422);
 assert.equal((await visibility('remove')).status,422);
 assert.equal(state.writes,4);
});
test('a hidden room section also suppresses automatic room details and the original placeholder in proofs',async t=>{
 const {get,state,post,tokens}=await setup(t);
 const rooms=async()=>(await (await get('?page=rooms')).text());
 assert.match(await rooms(),/Oak &amp; Linen/);
 assert.equal((await post({...await tokens('rooms'),action:'save',kind:'rooms',title:'Stay'})).status,303);
 assert.equal((await rooms()).match(/Oak &amp; Linen/g).length,1);
 const row=state.draft.pages[1].sections[0];
 assert.equal((await post({...await tokens('rooms'),id:row.id,action:'hide'})).status,303);
 assert.doesNotMatch(await rooms(),/Oak &amp; Linen|will be supplied/);
 assert.equal(state.draft.pages[1].body,onboardingCopy.rooms);
});

test('all eleven home section types coexist without duplicating profile values in storage',async t=>{
 const {state,post,tokens,base}=await setup(t);
 state.profile.contacts=[{key:'email',value:'courtyard@example.org'}];
 state.profile.stay.push(...[
  ['location','Historic district'],['policy','No smoking'],['checkout','Until noon'],['service-0','On request']
 ].map(([key,value])=>({key,value,lang:'en',...(key==='service-0'?{title:'Transfer',price:40}:{})})));
 for(const kind of ['story','rooms','policies','restaurant','location','contact','services','question','link','feature','text']){
  const data={...await tokens(),action:'save',kind,title:'Heading '+kind};
  if(['text','feature','question','link'].includes(kind))data.body='Editorial passage';
  if(kind==='feature')data.subject='interior';
  if(kind==='link')data.target='rooms';
  assert.equal((await post(data)).status,303);
 }
 assert.equal(state.writes,11);
 const proof=await (await fetch(base+'?page=home&proof=12&collection=coastal')).text();
 assert.equal(proof.match(/class="sb-block /g).length,11);
 assert.match(proof,/page=rooms&amp;proof=12&amp;collection=coastal/);
 for(const value of ['In the valley','GEL 300','No smoking','Until noon','First meal','Historic district','courtyard@example.org','Transfer · GEL 40','First light']){
  assert.ok(proof.includes(value),value);
  assert.ok(!JSON.stringify(state.draft).includes(value));
 }
});

test('versioned launch links recheck approval and cannot open a changed draft',async t=>{
 const {state,get}=await setup(t);
 const link='?page=home&add=restaurant&version=1';
 assert.equal((await get(link)).status,200);
 assert.equal((await get(link+'&version=1')).status,400);
 state.profile.stay=[];
 assert.equal((await get(link)).status,422);
 state.draft.version++;
 assert.equal((await get(link)).status,409);
 assert.equal(state.writes,0);
});
