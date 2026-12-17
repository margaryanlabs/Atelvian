import test from 'node:test';
import assert from 'node:assert/strict';
import {discoveryResearchPlan,renderDiscoveryResearchPlan,attributionCoverage,renderAttributionCoverage} from '../src/magnum-growth-evidence.mjs';
import {growthPreviewData,renderGrowthExperience} from '../src/growth-experience.mjs';
import {renderGrowthShowcase} from '../src/renaissance-command.mjs';
test('M09.1 research plan contains exactly 36 unique unexecuted combinations',()=>{
 const rows=discoveryResearchPlan();
 assert.equal(rows.length,36);
 assert.equal(new Set(rows.map(x=>[x.provider,x.intent,x.locale].join('/'))).size,36);
 assert.ok(rows.every(x=>x.status==='not_collected'));
 const h=renderDiscoveryResearchPlan();
 assert.equal((h.match(/#discovery-lab"/g)||[]).length,36);
 assert.match(h,/No translated or executed query/i);
 assert.ok(renderGrowthExperience('view=discovery').includes(h));
 assert.ok(renderGrowthShowcase().includes(h));
});
test('M09.1 source coverage preserves unknown in confirmed denominator',()=>{
 const {distribution:d}=growthPreviewData();
 assert.deepEqual(attributionCoverage(d),{known:4,unknown:1,total:5,coverage:.8,directShare:.6});
 assert.equal(attributionCoverage({confirmedCount:0,unknownCount:0,directShare:null}).coverage,null);
 const h=renderAttributionCoverage(d);
 assert.match(h,/80%/);assert.match(h,/60%/);assert.match(h,/Unknown stays in the denominator/);
 assert.ok(renderGrowthExperience('view=direct').includes(h));
 assert.ok(renderGrowthShowcase().includes(h));
});
