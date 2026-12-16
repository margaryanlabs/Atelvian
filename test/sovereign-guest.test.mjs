import test from 'node:test';
import assert from 'node:assert/strict';
import {renderGuestShowcase,renderConciergeShowcase} from '../src/renaissance-guest.mjs';
import {guestExperiencePage} from '../src/guest-experience-adapter.mjs';
test('S06 guest device preserves native navigation and exposes privacy and sample notices',()=>{
 const h=renderGuestShowcase();
 assert.match(h,/sv-guest-device-stage/);
 assert.match(h,/sv-guest-home-indicator/);
 assert.match(h,/sv-mini-progress/);
 for(const k of ['home','concierge','requests','dining','hotel'])assert.ok(h.includes('for="r2-guest-'+k+'"'));
 assert.match(h,/dnd=1/);
 assert.doesNotMatch(h,/<script|method="post"/);
});
test('S06 Synapse shows both perspectives and all five sample stages without live delivery',()=>{
 const h=renderConciergeShowcase();
 assert.equal((h.match(/class="sv-synapse-event"/g)||[]).length,5);
 assert.equal((h.match(/class="sv-synapse-bridge"/g)||[]).length,5);
 for(let i=0;i<5;i++)assert.ok(h.includes('view=requests&amp;service=cleaning&amp;step='+i));
 assert.match(h,/Your room is ready/);
 assert.match(h,/No notification was delivered/);
 assert.match(h,/No live AI/);
});
test('S06 actual guest preview shows progress and truthful completion only when allowed',async()=>{
 for(const service of ['cleaning','towels','maintenance']){
  const p=await guestExperiencePage('view=requests&service='+service+'&step=4');
  assert.equal(p.status,200);
  assert.match(p.html,/5 \/ 5 stages/);
  assert.match(p.html,/No external notification was delivered/);
  assert.match(p.html,service==='cleaning'?/Your room is ready/:/Your service is complete/);
 }
 const b=await guestExperiencePage('view=requests&service=cleaning&step=4&dnd=1');
 assert.equal(b.status,200);
 assert.match(b.html,/Privacy mode prevents/);
 assert.match(b.html,/0 \/ 5 stages/);
 assert.doesNotMatch(b.html,/Your room is ready/);
});
