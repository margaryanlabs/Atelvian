import test from 'node:test';
import assert from 'node:assert/strict';
import {renderSearchAnatomy,renderDiscoveryAnatomy,renderGrowthActions} from '../src/magnum-growth-evidence.mjs';
import {growthPreviewData,renderGrowthExperience} from '../src/growth-experience.mjs';
import {renderGrowthShowcase} from '../src/renaissance-command.mjs';
import {directEconomics,economicsSensitivity,renderROI} from '../src/experience.mjs';
test('I13 five Growth views, no live provider or fabricated ranked result',()=>{
 const h=renderGrowthShowcase();
 for(const id of ['overview','search','ai','direct','actions'])assert.ok(h.includes('id="r2-growth-'+id+'"'));
 assert.match(renderSearchAnatomy(),/Not an actual Google result/);
 assert.match(renderSearchAnatomy(),/FICTIONAL SNIPPETS · NOT RANKED/);
 assert.match(renderDiscoveryAnatomy(),/No response collected/);
 for(const id of ['aurora','horizon']){
  const x=id==='aurora'?renderSearchAnatomy():renderDiscoveryAnatomy();
  assert.ok(x.includes('id="im-'+id+'-surface"'));
  assert.ok(x.includes('id="im-'+id+'-inspection"'));
 }
 assert.doesNotMatch(h,/PROMPTENCE|<iframe|<script/);
 assert.equal(growthPreviewData().observations.length,0);
});
test('I13 action plan derives only unmet structural checks',()=>{
 const {passport:p}=growthPreviewData(),h=renderGrowthActions(p);
 assert.equal((h.match(/class="im-action-number"/g)||[]).length,p.totalChecks-p.readyCount);
 assert.match(h,/Suggested responsibility/);
 assert.ok(renderGrowthExperience('view=report').includes(h));
 assert.match(renderGrowthActions({...p,checks:p.checks.map(c=>({...c,ready:true}))}),/sample checklist/);
});
test('I13 sensitivity reconciles existing economics, including negative scenarios and bounds',()=>{
 const base=directEconomics(),rows=economicsSensitivity();
 assert.equal(rows.find(r=>r.selected).net,base.net);
 assert.equal(rows.find(r=>r.selected).firstYearNet,7985);
 assert.equal(rows[0].net,-49);
 assert.equal(rows[0].firstYearNet,-1087);
 assert.equal(rows.at(-1).shift,100);
 for(const r of rows)assert.equal(r.firstYearNet,directEconomics({shift:r.shift}).firstYearNet);
 assert.equal(economicsSensitivity({shift:0}).filter(r=>r.selected).length,1);
 assert.match(renderROI(),/\$3,073/);
 assert.match(renderROI(),/im-economics-sensitivity/);
});
