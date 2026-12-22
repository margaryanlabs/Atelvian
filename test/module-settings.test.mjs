import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createPersistentApplication} from '../src/persistent-application.mjs';
import {settingsDecision,renderSettings,settingsRequest} from '../src/module-settings.mjs';

const id=randomUUID(),now=Date.parse('2026-12-20T12:00:00Z');
const data={version:2,planVersion:1,hotel:['website'],platform:['operations'],features:['reservations'],
 history:[{version:2,layer:'hotel',disabled:['website']},{version:1,layer:'platform',disabled:['operations']}],
 term:{state:'trial',plan:'professional',rooms:40,included:['website','reservations','operations','commerce'],
 expiresAt:'2026-12-28T00:00:00Z'},trials:{starter:10,professional:40,intelligence:100}};
const form={csrf:'test',confirm:'yes',version:'2',planVersion:'1',operation:'set'};
const preview={...data,planVersion:0,version:0,term:{plan:'preview',state:'preview',included:[]}};
const trial={...form,version:'0',planVersion:'0',operation:'trial',until:'2026-12-27',plan:'professional',evidence:randomUUID()};

test('plan UI requires explicit commercial settings and a separate pool',async()=>{
 const pool=()=>({connect(){assert.fail()}});
 const options={identityPool:pool(),foundationPool:pool(),operationsPool:pool(),commercialPool:pool()};
 assert.throws(()=>createPersistentApplication({...options,settingsEnabled:true}),/commercial mode/);
 const app=createPersistentApplication({...options,commercialMode:true});
 assert.equal(app.settingsEnabled,false);
 await assert.rejects(app.execute('',{action:'founder.settings_access'}),/Access denied/);
});
test('only the platform can configure a trial with valid UTC deadline and evidence on preview',()=>{
 const decide=patch=>settingsDecision({...trial,...patch},preview,'platform',now);
 assert.deepEqual(decide({}),{state:'trial',expectedVersion:0,plan:'professional',expiresAt:Date.parse('2026-12-27'),evidenceRef:trial.evidence});
 for(const patch of [{state:'active'},{operation:'suspend'},{plan:'signature'},{plan:'constructor'},{evidence:'example.org'},
  {until:'2027-02-29'},{until:'2026-12-20'},{until:'2028-12-21'},{until:'12/28/26'},{confirm:'no'}])assert.equal(decide(patch),null);
 assert.equal(settingsDecision(trial,preview,'hotel',now),null);
 assert.equal(settingsDecision(trial,data,'platform',now),null);
 const suspend={...form,operation:'suspend',evidence:randomUUID()};
 assert.equal(settingsDecision(suspend,data,'platform',now).state,'suspended');
 assert.equal(settingsDecision(suspend,data,'hotel',now),null);
 assert.equal(settingsDecision({...suspend,plan:'starter'},data,'platform',now),null);
});
test('same-layer history, baseline restore, checked values and stale decisions',()=>{
 const decide=patch=>settingsDecision({...form,...patch},data,'hotel',now);
 assert.deepEqual(decide({growth:'off',website:'off'}).disabled,['website','growth']);
 assert.equal(decide({operation:'restore',restore:'0'}).restore,0);
 for(const patch of [{version:'1'},{planVersion:'2'},{layer:'platform'},{actor:'admin'},{website:'on'},
  {operation:'restore',restore:'1'},{operation:'restore',restore:'2'},{operation:'restore',restore:'00'}])assert.equal(decide(patch),null);
});
test('read-only hotel page escapes names, describes dependencies and omits platform controls',()=>{
 const html=renderSettings({id,layer:'hotel',writable:false,name:'Test <script>',data,csrf:'private'});
 assert.doesNotMatch(html,/<form|private|<script>|Suspend trial|monthlyUsd/);
 assert.match(html,/Requires Operations/);
 assert.match(html,/Test &lt;script&gt;/);
});
test('forged manager POST fails before a settings read or change',async()=>{
 const result=await settingsRequest({call:async action=>{assert.equal(action,'owner.access');return false},
  id,platform:false,form,params:new URLSearchParams(),csrf:'test',failure:code=>code,res:{setHeader(){}},isId:()=>true});
 assert.equal(result,403);
});

test('trial extensions lock the existing plan, require a later deadline and preserve restrictions',()=>{
 const extend={...form,operation:'extend',until:'2027-01-01',evidence:randomUUID()};
 const decide=(patch={},term=data.term)=>settingsDecision({...extend,...patch},{...data,term},'platform',now);
 assert.deepEqual(decide(),{state:'trial',plan:'professional',expiresAt:Date.parse('2027-01-01'),
  expectedVersion:1,extendPolicy:2,evidenceRef:extend.evidence});
 for(const patch of [{plan:'starter'},{plan:'professional'},{until:'2026-12-28'},{until:'2026-12-24'},
  {until:'2028-01-01'},{evidence:'invalid'},{confirm:'no'},{version:'1'}])assert.equal(decide(patch),null);
 for(const state of ['expired','active','suspended','preview'])assert.equal(decide({},{...data.term,state}),null);
 assert.equal(settingsDecision(extend,data,'hotel',now),null);
});

test('deadline report links only supplied matches, without looking up the rest or changing a term',async()=>{
 const other=randomUUID(),unknown=randomUUID(),calls=[];
 const call=async(action,property,input)=>{
  calls.push(action);
  if(action==='founder.settings_access')return true;
  assert.equal(action,'founder.deadlines.v1');
  assert.equal(property,null);
  assert.deepEqual(input.properties,[other,id]);
  return {at:now,until:now+168*3600000,days:[{day:'2026-12-21',trial:1,active:2}],
   matches:[{position:2,state:'trial',expires:now+86400000,property:unknown,email:'hidden@example.invalid'}]};
 };
 const request=(command,properties)=>settingsRequest({call,command,platform:true,params:new URLSearchParams('deadlines=week'),
  csrf:'test',form:{csrf:'test',properties},res:{setHeader(){}},isId:x=>[other,id].includes(x),
  send:(status,html)=>html,failure:code=>code});
 assert.equal(await request(false,id),400);
 assert.equal(await request(true,id+'\n'+id.toUpperCase()),400);
 assert.equal(await request(true,other+'\nmail@example.invalid'),400);
 const html=await request(true,' '+other+'\r\n'+id.toUpperCase()+' ');
 assert.ok(html.includes('href="/studio/platform?hotel='+id+'"'));
 assert.ok(!html.includes('hotel='+other)&&!html.includes(unknown));
 assert.doesNotMatch(html,/example.invalid|Extend trial|Suspend trial|name="operation"/);
 assert.equal(calls.filter(x=>x==='founder.deadlines.v1').length,1);
});

test('inactive terms limit plan links to supplied matches and reject inconsistent reports',async()=>{
 const other=randomUUID(),unused=randomUUID(),at=new Date(now).toISOString();
 const entry={position:2,state:'trial',expires:at,hotel:unused,evidence:'Hidden'};
 const run=(patch={},command=true)=>settingsRequest({command,platform:true,params:new URLSearchParams('deadlines=inactive'),
  csrf:'test',form:{csrf:'test',properties:other+'\n'+id},res:{setHeader(){}},isId:x=>[other,id].includes(x),
  call:async(action,p,input)=>{
   if(action==='founder.settings_access')return true;
   assert.equal(action,'founder.inactive.v1');
   assert.equal(p,null);
   assert.deepEqual(input,{properties:[other,id]});
   return {at,trial:1,active:0,suspended:2,matches:[entry],...patch};
  },send:(status,html)=>html,failure:code=>code});
 const html=await run();
 assert.match(html,/Expired trial/);
 assert.ok(html.includes('href="/studio/platform?hotel='+id+'"'));
 assert.ok(!html.includes('hotel='+other)&&!html.includes(unused));
 assert.doesNotMatch(html,/Hidden|name="operation"|name="plan"/);
 for(const patch of [{trial:0},{active:-1},{trial:2,matches:[entry,entry]},
  {matches:[{...entry,position:3}]},{matches:[{...entry,state:'preview'}]},
  {matches:[{...entry,expires:new Date(now+1).toISOString()}]}])assert.equal(await run(patch),403);
 assert.equal(await run({},false),400);
});
