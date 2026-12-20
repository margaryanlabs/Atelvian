import {test} from 'node:test';
import assert from 'node:assert/strict';
import {revenueBrief,revenueSelection,revenueEstimate,revenueURL} from '../src/factory-revenue.mjs';
import {directEconomics} from '../src/experience.mjs';
const hotel={id:'h',dna:{name:'QA <hotel>',currency:'GEL',timezone:'Asia/Tbilisi'}};
const draft={version:3,collection:'signature',propertyId:'h'};
const select=q=>revenueSelection(new URLSearchParams(q),3);
const period=select('version=3&view=return&from=2024-02-01&to=2024-02-29');
const row=(channel,total,paid,bookings=1,status='confirmed')=>({status,channel,total,paid,bookings,nights:2*bookings,currency:'GEL'});
const snapshot={propertyId:'h',currency:'GEL',asOf:'2025-01-01T00:00:00Z',from:period.from,to:period.to,
 services:[{currency:'GEL',requested:1,accepted:1,accepted_value:500,fulfilled:1,fulfilled_value:900}],
 groups:[row('ota',2520000,0,501),row('direct_phone',5000,3000),row('direct_website',2000,2000),
  row('walk_in',500,0),row('unknown',900,0),row('other',100,0),row('ota',10000,0,2,'requested'),
  row('ota',20000,20000,1,'completed'),row('ota',120000,0,1,'cancelled')]};
const brief=(patch={},evidence)=>revenueBrief(hotel,draft,{...snapshot,...patch},period,evidence);
const form={commission:'15',directCostRate:'0',fixed:'49',setup:'499',shift:'20',basis:'2520000'};
test('owner projection counts all confirmed rows, channel coverage, service orders and independent statuses',()=>{
 const v=brief();
 assert.deepEqual([v.mix.confirmedCount,v.mix.unknownCount,v.mix.directCount,v.mix.directShare],[506,1,3,3/506]);
 assert.deepEqual([v.confirmedBookingValue,v.cashRecorded,v.outstanding,v.ota,v.nights],[2528500,5000,2523500,2520000,1012]);
 assert.equal(v.orders.fulfilledValue,900);
 assert.equal(v.buckets.find(b=>b.status==='completed').value,20000);
 assert.equal(v.recognizedRevenue,null);
 assert.equal(brief({groups:[]}).mix.directShare,null);
 assert.equal(brief({groups:[row('ota',0,0)]}).mix.directShare,0);
});
test('scope, dates, grouped dimensions, unsafe sums, currency or evidence drift fail closed',()=>{
 for(const patch of [{propertyId:'p'},{currency:'EUR'},{from:null},{groups:[row('typo',1,0)]},
  {groups:[row('ota',100,200)]},{groups:[row('ota',1,1),row('ota',2,2)]},
  {groups:[row('ota',Number.MAX_SAFE_INTEGER,0),row('unknown',1,0)]},
  {groups:[{...row('ota',1,0),currency:'USD'}]},{services:[{...snapshot.services[0],currency:'USD'}]}])
  assert.throws(()=>brief(patch));
 assert.throws(()=>brief({},{propertyId:'h',paid:{propertyId:'h',currency:'GEL',verification:'unverified_import'},acquisition:{propertyId:'wrong'}}));
 assert.throws(()=>brief({},{propertyId:'other'}));
 for(const q of ['&from=2025-02-29&to=2025-03-01','&from=2025-03-01','&to=2025-01-01','&view=costs','&role=owner','&version=4','&from=2025-02-02&to=2025-02-01'])
  assert.equal(select('version=3'+q).status,400);
 assert.equal(select('version=1').status,409);
 assert.equal(revenueURL('/studio',3,'channels',period.from,period.to),'/studio/revenue?version=3&view=channels&from=2024-02-01&to=2024-02-29');
});
test('same OTA value and local cost inputs reproduce L16 without inferring currency or profit',()=>{
 const r=revenueEstimate(brief(),form),legacy=directEconomics();
 for(const k of ['shifted','saving','net','firstYearNet','paybackMonths'])assert.equal(r[k],legacy[k]);
 assert.equal(r.breakEven,legacy.monthlyBreakEvenShift);
 assert.equal(r.roi,(707-499)/(49+499));
 const all=revenueEstimate({...brief(),from:null,to:null},form);
 assert.deepEqual([all.monthly,all.firstYearNet,all.paybackMonths],[false,null,null]);
 const loss=revenueEstimate(brief(),{...form,directCostRate:'16'});
 assert.ok(loss.net<0);
 assert.equal(loss.breakEven,null);
 assert.equal(loss.paybackMonths,null);
 assert.equal(revenueEstimate(brief(),{...form,fixed:'0',setup:'0'}).roi,null);
});
test('refuse stale OTA basis, out of range prices, extra parameters and implicit assumptions',()=>{
 for(const patch of [{fixed:''},{setup:'1e3'},{commission:'100.01'},{shift:'-1'},{directCostRate:'0.001'},{currency:'USD'}])
  assert.equal(revenueEstimate(brief(),{...form,...patch}).status,400);
 assert.equal(revenueEstimate(brief(),{...form,basis:'42'}).status,409);
 assert.equal(revenueEstimate(brief({groups:[]}),{...form,basis:'0'}).status,409);
});

import {renderRevenue} from '../src/factory-revenue-view.mjs';
test('owner markup omits ledger identifiers, protects hotel names and displays losses with their sign',()=>{
 const secret='DO_NOT_RENDER';
 const v=brief({groups:snapshot.groups.map(g=>({...g,receipt:secret,guest:secret}))});
 const result=revenueEstimate(v,{...form,commission:'0',directCostRate:'10'});
 const html=renderRevenue(v,'test-csrf',result);
 assert.match(html,/GEL -1052.00/);
 assert.match(html,/QA &lt;hotel&gt;/);
 assert.doesNotMatch(html,/DO_NOT_RENDER|<hotel>|undefined|NaN|Infinity|USD/);
 assert.match(html,/No positive monthly change/);
});
test('single arrival day is displayed once and partial months are not annualized',()=>{
 const day='2025-02-01';
 const selection=select('version=3&view=return&from='+day+'&to='+day);
 const v=revenueBrief(hotel,draft,{...snapshot,from:day,to:day},selection);
 const result=revenueEstimate(v,form);
 assert.equal(result.firstYearNet,null);
 assert.doesNotMatch(renderRevenue(v,'csrf',result),/through 2025-02-01|If this month repeats/);
});
test('projected aggregate cannot carry another currency or tenant, even on the same latest snapshot',()=>{
 const paid={propertyId:'h',currency:'GEL',verification:'unverified_import'};
 for(const patch of [{propertyId:'other'},{currency:'USD'},{verification:'verified'}])
  assert.throws(()=>brief({},{propertyId:'h',paid,acquisition:{...paid,...patch}}));
});
