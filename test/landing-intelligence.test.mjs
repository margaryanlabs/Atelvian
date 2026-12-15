import test from 'node:test';
import assert from 'node:assert/strict';
import {renderLivingArchitect,renderLivingWebsite,renderLivingGuest,renderLivingConcierge,renderLivingCommand,renderLivingGrowth} from '../src/landing-intelligence.mjs';
import {renderFlagship} from '../src/experience.mjs';
import {growthPreviewData} from '../src/growth-experience.mjs';
test('Architect choices preserve collection and direction into actual studio route',()=>{
 const h=renderLivingArchitect();
 for(const [c,d] of [['signature','editorial'],['heritage','immersive'],['metropolitan','gallery']])assert.ok(h.includes('collection='+c+'&amp;direction='+d));
 assert.equal((h.match(/name="li-architect"/g)||[]).length,3);
 assert.match(h,/No live AI response/);
});
test('native guest and concierge disclosures expose only sample actions',()=>{
 const h=renderLivingGuest()+renderLivingConcierge();
 assert.equal((h.match(/name="li-guest"/g)||[]).length,4);
 assert.equal((h.match(/name="li-concierge"/g)||[]).length,3);
 assert.match(h,/service=cleaning/);assert.match(h,/service=towels/);assert.match(h,/step=0/);assert.doesNotMatch(h,/<script|method="post"/);
});
test('growth uses calculated fixture values; no connected visibility',()=>{
 const h=renderLivingGrowth(),{passport,distribution}=growthPreviewData();
 assert.ok(h.includes(passport.readyCount+' / '+passport.totalChecks));
 assert.ok(h.includes(Math.round(distribution.directShare*100)+'%'));
 assert.match(h,/Not connected/);assert.match(h,/PROMPTENCE/);
});
test('flagship retains all original scenes, collection routes and unique IDs',()=>{
 const h=renderFlagship();
 for(let i=1;i<=20;i++)assert.equal(h.split('id="l'+String(i).padStart(2,'0')+'"').length,2);
 assert.equal((h.match(/class="ga-collection"/g)||[]).length,12);
 const ids=[...h.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
 for(const f of [renderLivingWebsite,renderLivingCommand])assert.match(f(),/concept|Fictional/);
 assert.match(h,/noindex,nofollow/);assert.match(h,/Fictional hotels/);
});
