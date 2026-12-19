import test from 'node:test';
import assert from 'node:assert/strict';
import {offerPair,commercialComparison} from '../src/commercial-guidance.mjs';
import {publicPlans} from '../src/public-offers.mjs';
import {renderCommercialPage} from '../src/commercial-experience.mjs';
import {renderFlagship} from '../src/experience.mjs';

test('R08 all 16 ordered pairs reconcile against approved setup and monthly figures',()=>{
 for(const [i,a] of publicPlans.entries())for(const [j,b] of publicPlans.entries()){
  const query='from='+a.id+'&to='+b.id;
  const result=offerPair(query),html=renderCommercialPage('/pricing',query);
  assert.equal(result.setup,b.setup-a.setup);
  assert.equal(result.monthly,b.monthly-a.monthly);
  assert.equal(result.firstYear,b.setup+12*b.monthly-(a.setup+12*a.monthly));
  assert.equal(result.differences.length,commercialComparison.filter(r=>r.values[i]!==r.values[j]).length);
  assert.equal(html.includes('You selected the same plan twice'),i===j);
  assert.ok(html.includes('href="#offer-'+b.id+'"'));
  assert.match(html,/No live subscription checkout/);
 }
});
test('R08 unknown and malicious offer IDs fall back to existing proposals',()=>{
 const query='from=__proto__&to=%3Cscript%3E';
 const pair=offerPair(query);
 assert.equal(pair.from.id,'essential');
 assert.equal(pair.to.id,'professional');
 assert.equal(pair.firstYear,490);
 assert.doesNotMatch(renderCommercialPage('/pricing',query),/__proto__|<script|method="post"/);
});
test('R08 finale has one primary concept CTA and a separate presentation route',()=>{
 const page=renderFlagship(),finale=page.split('id="l20"')[1].split('</main>')[0];
 assert.equal((finale.match(/class="ga-button/g)??[]).length,1);
 assert.match(finale,/href="\/welcome"/);
 assert.match(finale,/href="\/request-demo"/);
 assert.match(finale,/href="\/pricing#compare-plans"/);
 assert.match(page,/href="\/#l01">Back to arrival/);
});
