import test from 'node:test';
import assert from 'node:assert/strict';
import {commandBridge,renderCommand} from '../src/founder-command.mjs';
import {createPersistentApplication} from '../src/persistent-application.mjs';

const at='2026-12-01T00:00:00.000Z';
const requests={received:7,qualified:3,ready:1,contacted:1,closed:4,unchecked:1,excluded:2,recent:8};
const terms={preview:2,active:1,trial:3,expired:1,suspended:1,due:1};

test('commercial overview has no property parameter, identifiers or user-selected query',()=>{
 const actor={userId:'founder'};
 let calls=0;
 const read=commandBridge((a,sql,args)=>{
  assert.equal(a,actor);
  assert.deepEqual(args,[]);
  assert.match(sql,/meridian_is_founder/);
  assert.doesNotMatch(sql,/hotel_name|contact_name|email|evidence_id|property_id|actor_id/);
  calls++;
 });
 for(const inputs of [[actor,'other',{}],[actor,null,{filter:'all'}],[actor,null,{probe:true}]])
  assert.throws(()=>read(...inputs));
 read(actor,null,{});
 assert.equal(calls,1);
});

test('disabled inbox blocks overview before any staff or commercial pool access',async()=>{
 const pool=()=>({connect(){assert.fail('unexpected connection')}});
 const app=createPersistentApplication({identityPool:pool(),foundationPool:pool(),operationsPool:pool(),commercialPool:pool()});
 await assert.rejects(app.execute('test',{action:'founder.command.v1'}),/Access denied/);
});

test('overview counts receipts separately from terms without implying collections or disclosing extra fields',()=>{
 const data={at,requests:{...requests,email:'ignored@example.invalid'},terms:{...terms,hotel:'Secret'}};
 const html=renderCommand(data);
 assert.match(html,/12 open/);
 assert.match(html,/8 enrolled/);
 assert.match(html,/1 trial or active term expires/);
 assert.doesNotMatch(html,/example.invalid|Secret|<script|<form|studio\/platform|MRR|ARR|\$/);
 assert.match(renderCommand(data,true),/studio\/platform/);
});

test('overview rejects inconsistent, missing, negative and unsafe counts',()=>{
 for(const change of [{received:-1},{recent:17},{unchecked:2},{qualified:null},{ready:'<img>'},{received:Number.MAX_SAFE_INTEGER+1}])
  assert.throws(()=>renderCommand({at,requests:{...requests,...change},terms}));
 for(const change of [{due:5},{preview:undefined},{active:1.1}])
  assert.throws(()=>renderCommand({at,requests,terms:{...terms,...change}}));
});

test('v2 adds a founder-only contact aggregate without expanding v1 or returning identifiers',()=>{
 const statements=[];
 const read=(actor,query)=>statements.push(query);
 commandBridge(read)({},null,{});
 commandBridge(read,true)({},null,{});
 assert.doesNotMatch(statements[0],/reply_outcomes|contact_held/);
 assert.match(statements[1],/reply_outcomes/);
 assert.match(statements[1],/contact_held/);
 assert.doesNotMatch(statements[1],/hotel_name|contact_name|email|evidence_id|property_id|actor_id|recorded_by/);
 assert.throws(()=>commandBridge(read,true)({},'hotel',{}));
 assert.throws(()=>commandBridge(read,true)({},null,{channel:'email'}));
});
test('an attested response does not require a delivery claim or introduce contact details',()=>{
 const contact={checked:1,held:1,sent:1,delivered:0,response:1,email:'hidden@example.invalid'};
 const render=patch=>renderCommand({at,requests:{...requests,excluded:1},terms,contact:{...contact,...patch}});
 assert.match(render({}),/Response received<\/dt><dd>1/);
 assert.match(render({}),/Delivered<\/dt><dd>0/);
 assert.doesNotMatch(render({}),/example.invalid|<form|<script/);
 for(const change of [{sent:2},{delivered:2},{response:2},{held:-1},{held:3},{checked:2},{response:undefined}])
  assert.throws(()=>render(change));
});

test('deadline checks require both opt-ins and accept only bounded, distinct owner references',async()=>{
 const {createCommercialBridge}=await import('../src/commercial-bridge.mjs');
 const pool=()=>({connect(){assert.fail('unexpected connection')}});
 const options={identityPool:pool(),foundationPool:pool(),operationsPool:pool(),commercialPool:pool(),commercialMode:true};
 for(const flags of [{settingsEnabled:true},{inboxEnabled:true},{}]){
  const app=createPersistentApplication({...options,...flags});
  for(const action of ['founder.deadlines.v1','founder.inactive.v1'])
   await assert.rejects(app.execute('session',{action,input:{properties:[]}}),/Access denied/);
 }
 const {deadlines:read,inactive}=createCommercialBridge(pool());
 assert.throws(()=>inactive({},null,{properties:[],status:'active'}),/Invalid/);
 assert.match(renderCommand({at,terms,requests},true),/platform\?deadlines=inactive/);
 const property='aaaaaaaa-1111-2222-3333-444444444444';
 for(const input of [{},{properties:null},{properties:[null]},{properties:['*']},{properties:[property,property.toUpperCase()]},
  {properties:Array(21).fill(property)},{properties:[],until:at}])assert.throws(()=>read({},null,input),/Invalid|Duplicate|Access denied/);
 assert.throws(()=>read({},property,{properties:[]}),/Invalid/);
 assert.doesNotMatch(renderCommand({at,terms,requests}),/platform\?deadlines=week/);
 assert.match(renderCommand({at,terms,requests},true),/platform\?deadlines=week/);
});

test('action counts keep owner deadlines distinct from term deadlines and historical responses',()=>{
 const work={handoffs:3,awaiting:1,approved:0,withdrawals:0,followup:1,evidence:2,due:1,removed:1,expired:1};
 const contact={checked:4,held:0,sent:3,delivered:0,response:2};
 const show=patch=>renderCommand({at,terms,requests:{...requests,qualified:7},contact,work:{...work,...patch}});
 for(const [key,size] of Object.entries(work))
  assert.match(show(),new RegExp('view='+key+'"></?span>[^<]+</span><strong>'+size+' →'));
 for(const patch of [{due:2},{awaiting:0},{approved:1},{withdrawals:-1},{removed:null},{expired:-1},{evidence:4},{followup:2},{handoffs:5}])
  assert.throws(()=>show(patch));
 assert.doesNotMatch(show({matches:23}),/23 →/);
});

test('only the extended snapshot reads owner links and the current approval for each channel',()=>{
 const read=extended=>commandBridge((actor,sql)=>sql,extended)({},null,{});
 assert.doesNotMatch(read(false),/presentation_handoffs|presentation_replies/);
 assert.match(read(true),/DISTINCT ON \(channel\)/);
 assert.match(read(true),/using\(request_id,revision\)/);
 assert.doesNotMatch(read(true),/email|hotel_name|property_id|evidence_id/);
});

test('every eligible link occupies one proposal or closed bucket and deadlines can overlap',()=>{
 const work={awaiting:1,approved:2,withdrawals:1,expired:1,removed:1,handoffs:6,due:4,followup:0,evidence:0};
 const contact={checked:6,held:0,sent:0,delivered:0,response:0};
 const show=patch=>renderCommand({at,terms,requests:{...requests,qualified:9},contact,work:{...work,...patch}});
 assert.match(show(),/Recorded proposal approvals<\/span><strong>2 →/);
 for(const patch of [{awaiting:2},{approved:1},{withdrawals:null},{expired:0},{due:5}])assert.throws(()=>show(patch));
});
