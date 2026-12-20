import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareShifts,scenarioContext} from '../src/factory-scenarios.mjs';
import {revenueEstimate,revenueSelection,revenueURL} from '../src/factory-revenue.mjs';
import {scenarioComparison} from '../src/experience.mjs';

const v={view:'scenarios',base:'/studio/project/h',version:3,currency:'GEL',ota:37000,from:'2024-02-01',to:'2024-02-29',plan:false};
const plan={...v,plan:true,from:null,to:null,ota:0};
const costs={shift:'50',commission:'18',directCostRate:'3',fixed:'5',setup:'10'};
const month={rooms:'25',adr:'80',occupancy:'70',otaShare:'60'};
const simulate=(view,patch={})=>compareShifts(view,{...costs,...(view.plan?month:{}),
 context:scenarioContext(view),basis:view.plan?'plan':String(view.ota),...patch});
const find=(r,label)=>r.points.find(p=>p.labels.includes(label));
test('G17 base is unchanged and required shift includes setup conservatively',()=>{
 const r=simulate(v);
 const single=revenueEstimate({...v,view:'return'},{...costs,basis:'37000'});
 for(const k of ['shifted','saving','variable','net','afterSetup','roi','firstYearNet','paybackMonths'])
  assert.equal(r.base[k],single[k]);
 assert.equal(r.base.afterSetup.toFixed(2),'12.75');
 assert.equal(r.base.firstYearNet.toFixed(2),'263.00');
 assert.equal(r.minimum,27.03);
 assert.equal(simulate({...v,ota:100000},{fixed:'5',setup:'10'}).minimum,10);
 assert.equal(simulate(v,{fixed:'0',setup:'0'}).minimum,0);
 assert.equal(simulate(v,{setup:'10000'}).minimum,null);
 for(const patch of [{from:null,to:null},{from:'2024-02-02'},{to:'2024-02-28'}]){
  const partial=simulate({...v,...patch});
  assert.ok(partial.points.every(p=>p.firstYearNet===null&&p.paybackMonths===null));
 }
});
test('30-day assumptions match public L16 without borrowing USD fees or hotel sales',()=>{
 for(const shift of [0,0.01,20,66.67,100])for(const directCostRate of [0,15,30]){
  const r=simulate(plan,{commission:'15',fixed:'49',setup:'499',shift:String(shift),directCostRate:String(directCostRate)});
  assert.equal(r.ota,25200);
  assert.deepEqual(r.points.map(({shift,net,firstYearNet,selected,labels})=>({shift,net,firstYearNet,selected,labels})),
   scenarioComparison({shift,directCostRate}));
  assert.equal(r.points.filter(p=>p.selected).length,1);
  assert.ok(find(r,'Conservative').afterSetup<=r.base.afterSetup+1e-9);
  assert.ok(find(r,'Optimistic').afterSetup>=r.base.afterSetup-1e-9);
 }
 assert.deepEqual(simulate({...plan,ota:99000}),simulate(plan));
 assert.equal(simulate(plan,{rooms:'1',occupancy:'100',adr:'10',otaShare:'100'}).minimum,33.34);
 assert.equal(simulate(plan,{occupancy:'0'}).minimum,null);
});
test('bounds, reversals, ties and coincident scenarios stay explicit',()=>{
 const r=simulate(v,{directCostRate:'23',lower:'14',upper:'90'});
 assert.equal(find(r,'Conservative').shift,90);
 assert.equal(find(r,'Optimistic').shift,14);
 assert.equal(r.minimum,null);
 assert.ok(r.points.every(x=>x.paybackMonths===null));
 const tied=simulate(v,{lower:'50',upper:'50'});
 assert.deepEqual(tied.base.labels,['Conservative','Base','Optimistic']);
 assert.equal(tied.points.length,3);
 assert.equal(simulate(v,{shift:'0',setup:'0',fixed:'0'}).base.roi,null);
 assert.equal(simulate(v,{commission:'3'}).minimum,null);
 assert.equal(simulate(v,{shift:'0.01'}).points[1].shift,.005);
});
test('reject bad values, accidental plan blending, unknown query and stale context',()=>{
 for(const patch of [{lower:'50.01'},{upper:'49.99'},{lower:'-1'},{upper:'101'},{lower:'2e1'},
  {directCostRate:''},{setup:'0.123'},{rooms:'1'},{ota:'300'},{paid:'1'}])assert.equal(simulate(v,patch).status,400);
 for(const patch of [{rooms:'2.5'},{rooms:'0'},{otaShare:'101'},{adr:'100001'},{occupancy:''}])
  assert.equal(simulate(plan,patch).status,400);
 for(const patch of [{basis:'36999'},{context:'bad'},{context:scenarioContext(plan)}])assert.equal(simulate(v,patch).status,409);
 for(const patch of [{currency:'AMD'},{from:'2024-01-01'},{base:'/studio/project/other'},{version:5},{ota:0}])
  assert.equal(simulate({...v,...patch},{context:scenarioContext(v)}).status,409);
 for(const q of ['view=scenarios&model=other','view=return&model=plan','view=scenarios&model=plan&from=2024-01-01','view=scenarios&shift=2'])
  assert.equal(revenueSelection(new URLSearchParams('version=3&'+q),3).status,400);
 assert.equal(revenueURL(v.base,3,'scenarios',v.from,v.to,true),v.base+'/revenue?version=3&view=scenarios&model=plan');
});

import {renderRevenue} from '../src/factory-revenue-view.mjs';
test('SSR compares private assumptions, keeps signs visible and omits keys and other evidence',()=>{
 const context={...v,name:'Test <owner>',city:'QA',timezone:'UTC',asOf:'today',collection:'signature',
  paid:{snapshotRef:'HIDDEN'},acquisition:{periods:['HIDDEN']}};
 const html=renderRevenue(context,'csrf',simulate(v));
 assert.match(html,/Test &lt;owner&gt;/);
 assert.match(html,/GEL -1\.13/);
 assert.match(html,/GEL 12.75/);
 assert.match(html,/GEL -13\.88 vs base/);
 assert.match(html,/GEL 13\.88 vs base/);
 assert.match(html,/GEL 263.00/);
 assert.match(html,/27.03%/);
 assert.equal((html.match(/<svg aria-hidden="true"/g)??[]).length,3);
 assert.doesNotMatch(html,/HIDDEN|undefined|NaN|Infinity|<owner>|USD|<script|[?&]commission=/);
 const empty=renderRevenue({...context,ota:0},'csrf');
 assert.doesNotMatch(empty,/name="setup"|<svg/);
 const error=renderRevenue(context,'csrf',null,{form:{...costs,upper:'<script>'},message:'Check bounds'});
 assert.match(error,/role="alert"/);
 assert.doesNotMatch(error,/<script>|<svg/);
});
test('setup threshold is the smallest feasible hundredth of a percent at over 100 cost combinations',()=>{
 for(const fixed of ['0','0.01','4.02','120.41','2500'])for(const commission of ['1.13','10','99.99','100'])
 for(const basis of [1,101,55000,990001,999900009,2333444]){
  const r=simulate({...v,ota:basis},{fixed,commission,directCostRate:'0',setup:'0'});
  const covers=rate=>basis/100*Number(commission)*rate/10000+1e-9>=Number(fixed);
  if(r.minimum===null)assert.ok(!covers(100));
  else{
   assert.ok(covers(r.minimum));
   if(r.minimum>0)assert.ok(!covers(r.minimum-.01));
  }
 }
});
test('exact break-even never invents positive cash flow or a setup recovery date',()=>{
 const r=simulate({...v,ota:1700},{shift:'100',fixed:'2.55',setup:'1'});
 assert.equal(r.base.net,0);
 assert.equal(r.base.paybackMonths,null);
 assert.equal(r.base.firstYearNet,-1);
 assert.equal(r.minimum,null);
 assert.ok(simulate({...v,ota:1700},{shift:'100',fixed:'2.54',setup:'1'}).base.paybackMonths>0);
});
