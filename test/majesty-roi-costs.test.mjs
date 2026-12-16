import test from 'node:test';
import assert from 'node:assert/strict';
import {directEconomics,economicsSensitivity,estimateROI,renderROI} from '../src/experience.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b);
test('M10 incremental cost assumptions reconcile monthly and annual cost bridge',()=>{
 const r=directEconomics({directCostRate:3,extraMonthlyCost:100});
 near(r.variableDirectCost,151.2);
 near(r.net,455.8);
 near(r.firstYearNet,4970.6);
 near(r.paybackMonths,499/455.8);
 near(r.commissionBefore-r.commissionAfter-r.totalIncrementalCost,r.net);
 near(directEconomics({...r,shift:r.monthlyBreakEvenShift}).net,0);
 near(directEconomics({...r,shift:r.firstYearBreakEvenShift}).firstYearNet,0);
 for(const x of economicsSensitivity(r))near(x.net,directEconomics({...r,shift:x.shift}).net);
 assert.equal(directEconomics().firstYearNet,7985);
});
test('M10 cost bounds, unreachable thresholds and clear disclosure',()=>{
 const r=directEconomics({directCostRate:15});
 assert.equal(r.monthlyBreakEvenShift,null);
 assert.equal(r.firstYearBreakEvenShift,null);
 assert.equal(r.paybackMonths,null);
 assert.equal(estimateROI({directCostRate:101,extraMonthlyCost:-1}).directCostRate,100);
 assert.equal(estimateROI({extraMonthlyCost:-1}).extraMonthlyCost,0);
 const h=renderROI('directCostRate=3&extraMonthlyCost=100');
 assert.match(h,/name="directCostRate" value="3"/);
 assert.match(h,/name="extraMonthlyCost" value="100"/);
 assert.match(h,/\$456/);assert.match(h,/\$4,971/);
 assert.match(h,/Total modeled monthly cost after shift/);
});
