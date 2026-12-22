import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {renderProjects} from '../src/private-studio.mjs';
import {timingPanel,readyForReview,finishTiming} from '../src/factory-timing.mjs';
import {createFoundationBridge} from '../src/foundation-bridge.mjs';

const p=randomUUID(),scope='a'.repeat(64);
const v={base:'/studio/project/'+p,version:3,active:true,totals:{blocker:0},reviewed:3,pages:[1,2,3],rooms:17,declared:17,contacts:1,photoCount:4};
const template={propertyId:p,version:3,scope};
const startedAt='2026-12-21T09:00:00.000Z';

test('prepared timing is optional and withheld until content is ready for independent review',()=>{
 assert.doesNotMatch(renderProjects([],'csrf',p),/Start timed project/);
 assert.match(renderProjects([],'csrf',p,null,true,true),/Start timed project/);
 assert.equal(timingPanel(v,template,{},'csrf'),'');
 assert.match(timingPanel(v,template,{startedAt},'csrf'),/Finish timing/);
 for(const delta of [{active:false},{totals:{blocker:1}},{reviewed:2},{pages:[]},{rooms:18},{photoCount:0},{contacts:0}]){
  const report={...v,...delta};
  assert.equal(readyForReview(report),false);
  assert.doesNotMatch(timingPanel(report,template,{startedAt},'csrf'),/Finish timing/);
 }
});
test('a measurement never grants an operator approval and stays bound to the exact review',()=>{
 const measured={startedAt,scope,version:3,finishedAt:'2026-12-21T09:15:00.000Z'};
 const show=m=>timingPanel(v,template,{...measured,...m},'csrf');
 assert.match(show({}),/Target missed/);
 assert.match(show({finishedAt:'2026-12-21T09:14:59.999Z'}),/Under 15 minutes/);
 assert.doesNotMatch(show({}),/Finish timing|"result"|csrf/);
 for(const patch of [{version:4},{scope:'b'.repeat(64)}])assert.doesNotMatch(show(patch),/data-elapsed|Finish timing/);
});
test('timing rejects user clocks, JSON-only finish and lock-time withdrawal',async()=>{
 const log=[];
 const pool={connect:async()=>({query:async sql=>{log.push(sql);return {rows:[]}},release(){}})};
 const bridge=createFoundationBridge(pool),a={userId:randomUUID()};
 const input={scope,version:3,confirm:true,expiresAt:Date.now()+120000};
 assert.throws(()=>bridge.begin(a,{prepared:true,startedAt:0}));
 assert.throws(()=>bridge.finish(a,p,input));
 assert.equal(log.length,0);
 await assert.rejects(bridge.finish(a,p,{...input,recheck:async()=>false}),/expired/);
 assert.equal(log.at(-1),'ROLLBACK');
 assert.ok(log.some(s=>s.includes('site:')));
 assert.ok(!log.some(s=>s.includes('UPDATE')));
});
test('staff cannot stop a measurement using a valid review scope',async()=>{
 const calls=[];
 const result=await finishTiming({id:p,form:{confirm:'yes',csrf:'csrf',scope,version:'3'},
  call:async action=>{calls.push(action);return false},failure:s=>s});
 assert.equal(result,403);
 assert.deepEqual(calls,['owner.access']);
});

test('the directory resumes only an open measurement at its listed hotel and current version',()=>{
 const rows=[{id:p,name:'Juniper',preparingVersion:4},{id:randomUUID(),name:'Cedar'}];
 const list=enabled=>renderProjects(rows,'csrf',randomUUID(),null,true,enabled);
 assert.doesNotMatch(list(false),/Resume preparation/);
 assert.match(list(true),new RegExp(p+'/quality[?]version=4&amp;view=evidence#preparation'));
 assert.equal(list(true).match(/Resume preparation/g).length,1);
});

test('preparation shows only unmet checks and opens the first unreviewed proof',()=>{
 const report={...v,reviewed:1,pages:[{checked:true,proof:'old'},{checked:false,proof:'next&proof=3'}],contacts:0};
 const panel=timingPanel(report,template,{startedAt},'csrf');
 assert.match(panel,/4 of 6 checks complete/);
 assert.match(panel,/href="next&amp;proof=3"/);
 assert.match(panel,/Verify a hotel contact/);
 assert.doesNotMatch(panel,/old|inventory|permissions|Finish timing/);
 assert.match(timingPanel({...report,totals:{blocker:2}},template,{startedAt},'csrf'),/filter=blocker#findings/);
});
