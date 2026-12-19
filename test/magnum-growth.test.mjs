import test from 'node:test';
import assert from 'node:assert/strict';
import {renderSearchAnatomy,renderDiscoveryAnatomy,renderEvidenceContract} from '../src/magnum-growth-evidence.mjs';
import {renderGrowthShowcase} from '../src/renaissance-command.mjs';
import {growthPreviewData,renderGrowthExperience} from '../src/growth-experience.mjs';
import {directEconomics,renderROI} from '../src/experience.mjs';

test('M07 search and discovery are explicitly educational and do not fabricate observations',()=>{
 assert.match(renderSearchAnatomy(),/Not an actual Google result/);
 const ai=renderDiscoveryAnatomy();
 for(const provider of ['Google AI','Gemini','ChatGPT','Perplexity','Microsoft Copilot'])assert.ok(ai.includes(provider));
 assert.match(ai,/No response collected/);
 assert.equal((ai.match(/Not measured/g)??[]).length,5);
 assert.match(renderEvidenceContract(),/unverified until reviewed/);
 const data=growthPreviewData();
 assert.equal(data.observations.length,0);
 assert.equal(data.fusionConnected,false);
 assert.equal(data.passport.ranking,null);
 assert.equal(data.distribution.directCount,3);
 assert.equal(data.distribution.confirmedCount,5);
 assert.equal(data.distribution.unknownCount,1);
});
test('M07 shared evidence renders in landing and individual growth views',()=>{
 const landing=renderGrowthShowcase();
 for(const id of ['search','ai','direct','actions'])assert.ok(landing.includes('id="r2-growth-'+id+'"'));
 assert.ok(landing.includes(renderSearchAnatomy()));
 assert.ok(landing.includes(renderDiscoveryAnatomy()));
 assert.ok(renderGrowthExperience('view=seo').includes(renderSearchAnatomy()));
 assert.ok(renderGrowthExperience('view=discovery').includes(renderDiscoveryAnatomy()));
});
test('M07 break-even thresholds are bounded and economically reconciled',()=>{
 const r=directEconomics();
 assert.ok(Math.abs(r.monthlyBreakEvenShift-49/3780*100)<1e-9);
 assert.ok(Math.abs(r.firstYearBreakEvenShift-(49+499/12)/3780*100)<1e-9);
 assert.equal(directEconomics({commission:0}).monthlyBreakEvenShift,null);
 assert.equal(directEconomics({rooms:1,adr:1}).firstYearBreakEvenShift,null);
 assert.match(renderROI('commission=0','l16'),/Not reachable/);
 assert.match(renderROI('','l16'),/Break-even under these assumptions/);
});
