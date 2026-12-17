import test from 'node:test';import assert from 'node:assert/strict';
import {renderCommandShowcase,renderOperationsShowcase,renderCommerceShowcase,renderGrowthShowcase} from '../src/renaissance-command.mjs';
import {replayStaffExperience} from '../src/staff-experience-adapter.mjs';
import {growthPreviewData} from '../src/growth-experience.mjs';
import {renderFlagship,renderROI} from '../src/experience.mjs';
test('command uses actual reference engine metrics and separates payment',()=>{
 const h=renderCommandShowcase(),d=replayStaffExperience({role:'manager',step:0,dnd:false});assert.ok(h.includes('<strong>'+d.summary.open+'</strong>'));assert.match(h,/Payment: unpaid/);assert.match(h,/Booking value, not revenue/);assert.match(h,/No live hotel/);
});
test('operations stages and privacy are backed by isolated staff replay',()=>{
 const h=renderOperationsShowcase();for(const id of ['assigned','accepted','progress','complete','privacy'])assert.ok(h.includes('for="r2-ops-'+id+'"'));assert.match(h,/Privacy mode prevents/);assert.match(h,/role=housekeeping&amp;step=2&amp;dnd=1/);
 const d=replayStaffExperience({role:'housekeeping',step:2,dnd:true});assert.equal(d.tasks[0].status,'accepted');
});
test('commerce shows sample engine order and existing routes',()=>{
 const h=renderCommerceShowcase();assert.match(h,/GEL 45\.00/);assert.match(h,/item=transfer/);assert.match(h,/No real order/);
});
test('growth explains search and AI evidence without fabricated rankings',()=>{
 const h=renderGrowthShowcase(),{passport:p,distribution:d}=growthPreviewData();assert.ok(h.includes(p.readyCount+' / '+p.totalChecks));assert.ok(h.includes(Math.round(d.directShare*100)+'%'));assert.match(h,/Not an actual Google result/);assert.match(h,/No response collected/);assert.match(h,/External evidence source not connected/);assert.doesNotMatch(h,/<script|method="post"/);
});
test('economics preserves ROI calculation and all stable scene identifiers',()=>{
 const h=renderROI('rooms=20&occupancy=50&adr=100','l16');assert.match(h,/\$30,000/);assert.match(h,/RevPAR/);assert.match(h,/action="\/#l16"/);
 const landing=renderFlagship();for(let i=1;i<=20;i++)assert.equal(landing.split('id="l'+String(i).padStart(2,'0')+'"').length,2);
 for(const k of ['r2-command-stage','r2-operations-stage','r2-commerce-grid','r2-growth-stage','r2-economics-summary'])assert.ok(landing.includes(k));
});
