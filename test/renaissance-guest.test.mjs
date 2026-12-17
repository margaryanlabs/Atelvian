import test from 'node:test';import assert from 'node:assert/strict';
import {renderGuestShowcase,renderConciergeShowcase,renderPhysicalShowcase,renderBrandShowcase} from '../src/renaissance-guest.mjs';
import {guestPreviewState} from '../src/guest-experience.mjs';
import {replayGuestExperience} from '../src/guest-experience-adapter.mjs';
import {staffState} from '../src/staff-experience.mjs';
import {replayStaffExperience} from '../src/staff-experience-adapter.mjs';
import {renderFlagship} from '../src/experience.mjs';
test('guest phone provides five native navigation choices and existing guided routes',()=>{
 const h=renderGuestShowcase();for(const k of ['home','concierge','dining','requests','hotel']){assert.ok(h.includes('id="r2-guest-'+k+'"'));assert.ok(h.includes('for="r2-guest-'+k+'"'))}
 assert.match(h,/\/guest-entry/);assert.match(h,/service=cleaning/);assert.match(h,/item=transfer/);assert.doesNotMatch(h,/<script|method="post"/);
});
test('concierge five stages map to actual isolated guest and staff replay states',async()=>{
 const h=renderConciergeShowcase();const states=['requested','assigned','accepted','in_progress','completed'];
 for(let i=0;i<5;i++){
  assert.ok(h.includes('view=requests&amp;service=cleaning&amp;step='+i));
  const g=await replayGuestExperience(guestPreviewState('view=requests&service=cleaning&step='+i));assert.equal(g.request.status,states[i]);
  if(i>0){const staff=replayStaffExperience(staffState('role=housekeeping&step='+(i-1)));assert.equal(staff.tasks.find(x=>x.kind==='cleaning').status,states[i]);}
 }
 assert.match(h,/No live AI/);assert.doesNotMatch(h,/<script|method="post"/);
});
test('physical gallery uses real generated SVG specimens and truthful local QR label',()=>{
 const h=renderPhysicalShowcase();for(const k of ['welcome','room-sign','reception'])assert.ok(h.includes('/brand-assets/signature/'+k+'.svg'));
 assert.match(h,/localhost port 3000/);assert.match(h,/not a phone-reachable hotel address/);assert.match(h,/\/brand-assets\/local-entry-qr.svg/);
});
test('three brand previews link to all existing collection choices without changing hotels',()=>{
 const h=renderBrandShowcase();for(const k of ['signature','heritage','metropolitan']){assert.ok(h.includes('for="r2-brand-'+k+'"'));assert.ok(h.includes('/brand-demo?collection='+k))}
 assert.match(h,/no live hotel changes/);assert.doesNotMatch(h,/<script|method="post"/);
 const landing=renderFlagship();for(let i=1;i<=20;i++)assert.equal(landing.split('id="l'+String(i).padStart(2,'0')+'"').length,2);
 for(const cls of ['r2-guest-stage','r2-concierge-stage','r2-physical-gallery','r2-brand-stage'])assert.ok(landing.includes(cls));
});
