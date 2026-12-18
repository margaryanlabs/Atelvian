import {test} from 'node:test';
import assert from 'node:assert/strict';
import {projectHotelEvidence} from '../src/hotel-growth-intake.mjs';
import {ownerDraftReport} from '../src/private-growth-report.mjs';
const scope={propertyId:'p',companyId:'c',currency:'GEL',conversionEvent:'confirmed_direct_booking'};
const snapshot={id:'ref',audit_id:'audit',source:'unit-test',provider:'test',company_id:'c',currency_code:'GEL',
 period_start:'2025-10-01',period_end:'2025-10-31',clicks:100,spend:200,conversions:4,conversion_value:1000};
const make=(patch={},extra={})=>projectHotelEvidence(scope,{propertyId:'p',paid:{propertyId:'p',snapshot:{...snapshot,...patch},...extra}});
test('paid snapshot produces attributed booking economics without a spend decision or channel joins',()=>{
 const evidence=make({},{customers:{newCustomers:3,allAcquisitionCosts:240},targets:{maxCpa:25,targetRoas:5}});
 const p=evidence.paid;
 assert.deepEqual([p.cpc,p.cpa,p.roas,p.cac,p.conversionRate,p.efficiency],[2,50,5,80,0.04,0.75]);
 assert.equal(p.profit,null);
 assert.equal(p.spendAuthorized,false);
 const hotel={id:'p',dna:{name:'Study',currency:'GEL'}};
 const draft={propertyId:'p',version:1,collection:'signature',pages:[{slug:'home',title:'Study',body:'Draft'}]};
 const html=ownerDraftReport(hotel,draft,'csrf',null,evidence);
 assert.match(html,/GEL 80.00/);
 assert.match(html,/5.00×/);
 assert.throws(()=>ownerDraftReport({...hotel,dna:{currency:'EUR'}},draft,'csrf',null,evidence));
});
test('missing denominators, zero return and no configured target stay distinct',()=>{
 assert.equal(make().paid.efficiency,null);
 assert.equal(make().paid.cac,null);
 const x=make({conversions:0,conversion_value:0},{targets:{maxCpc:2}}).paid;
 assert.deepEqual([x.roas,x.cpa,x.conversionRate,x.efficiency],[0,null,0,null]);
 assert.equal(make({conversion_value:null}).paid.roas,null);
 const y=make({spend:0,clicks:0,conversions:0,conversion_value:null}).paid;
 assert.deepEqual([y.cpc,y.roas,y.conversionRate],[null,null,null]);
});
test('rejects foreign, inconsistent, unbounded and cross-currency attribution',()=>{
 for(const patch of [{company_id:'else'},{currency_code:'USD'},{clicks:2},{period_start:'2025-02-29'},{spend:-1},{clicks:null},{conversions:0}])assert.throws(()=>make(patch));
 assert.throws(()=>make({},{customers:{newCustomers:5,allAcquisitionCosts:245}}));
 assert.throws(()=>make({},{targets:{targetConversionRate:2}}));
 assert.throws(()=>make({},{targets:{spend:1}}));
});
