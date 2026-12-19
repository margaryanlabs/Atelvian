import test from 'node:test';
import assert from 'node:assert/strict';
import {discoverySelection,renderSearchAnatomy,renderDiscoveryAnatomy,renderGrowthJourney} from '../src/magnum-growth-evidence.mjs';
import {growthPreviewData,renderGrowthExperience} from '../src/growth-experience.mjs';
import {renderGrowthShowcase} from '../src/renaissance-command.mjs';
test('S10 search specimen and AI evidence remain explicitly unmeasured',()=>{
 const h=renderSearchAnatomy();
 assert.match(h,/Not an actual Google result/);
 assert.match(h,/sv-search-inspector/);
 assert.match(h,/No response collected/);
 assert.match(h,/FICTIONAL SNIPPETS · NOT RANKED/);
 assert.doesNotMatch(h,/<script|<iframe/);
});
test('S10 discovery research selection is bounded and does not execute a provider request',()=>{
 for(const provider of ['google_ai','gemini','chatgpt','perplexity','copilot']){
  const q='view=discovery&provider='+provider+'&intent=direct&locale=ka';
  const s=discoverySelection(q);assert.equal(s.provider[0],provider);assert.equal(s.intent[0],'direct');assert.equal(s.locale[0],'ka');
  const h=renderGrowthExperience(q);
  assert.match(h,/No response collected/);
  assert.match(h,/No provider request sent/);
  assert.match(h,/lang="ka">თბილისის/);
  assert.match(h,/No provider was queried/);
  assert.match(h,/direct reservations\?/);
  assert.ok(h.includes('value="'+provider+'" selected'));
  assert.match(h,/value="ka" selected/);
  assert.doesNotMatch(h,/<script|method="post"/);
 }
 const s=discoverySelection('provider=__proto__&intent=invalid&locale=<script>');
 assert.equal(s.provider[0],'google_ai');assert.equal(s.intent[0],'weekend');assert.equal(s.locale[0],'en');
});
test('S10 shared growth journey displays readiness without converting it to a ranking',()=>{
 const {passport,observations}=growthPreviewData();
 assert.equal(passport.ranking,null);assert.equal(observations.length,0);
 const journey=renderGrowthJourney(passport);
 assert.match(journey,/1 \/ 6 checks/);
 assert.match(journey,/Sample ledger only/);
 assert.ok(renderGrowthShowcase().includes(journey));
 assert.ok(renderGrowthExperience().includes(journey));
 assert.match(renderDiscoveryAnatomy(),/No provider was queried/);
});
