import test from 'node:test';
import assert from 'node:assert/strict';
import {commerceArt,sampleQuantity,serviceQueueHref} from '../src/commerce-presentation.mjs';
import {sampleServices} from '../src/sample-services.mjs';
import {renderCommerceShowcase} from '../src/renaissance-command.mjs';
import {guestExperiencePage} from '../src/guest-experience-adapter.mjs';
import {staffExperiencePage,replayStaffExperience} from '../src/staff-experience-adapter.mjs';
import {staffState} from '../src/staff-experience.mjs';
test('S09 original illustrations remain available alongside I05 credited editorial photos',()=>{
 const h=renderCommerceShowcase();
 for(const label of ['Breakfast table illustration','Airport transfer vehicle illustration','Late checkout clock and room key illustration'])assert.ok(h.includes(label));
 assert.equal((h.match(/class="sv-commerce-art"/g)||[]).length,3);
 assert.equal((h.match(/class="im-commerce-media"/g)||[]).length,3);
 assert.match(h,/Not the actual service, vehicle or room/);
 assert.doesNotMatch(h,/<script|method="post"/);
 assert.throws(()=>commerceArt('__proto__'));
});
test('S09 selected item and quantity reconcile guest quote with isolated staff engine',async()=>{
 for(const item of sampleServices){
  const q='view=dining&item='+item.key+'&quantity=3';
  const p=await guestExperiencePage(q);assert.equal(p.status,200);
  const total='GEL '+(item.unitPrice*3/100).toFixed(2);
  assert.ok(p.html.includes(total));assert.match(p.html,/No order or payment is submitted/);
  const url=serviceQueueHref(item.key,3),s=staffState(url.split('?')[1]),d=replayStaffExperience(s);
  assert.equal(d.orders[0].name,item.name);assert.equal(d.orders[0].quantity,3);assert.equal(d.orders[0].status,'requested');
  const staff=staffExperiencePage(url.split('?')[1]);assert.equal(staff.status,200);assert.ok(staff.html.includes(total));assert.match(staff.html,/No order was received from a real guest/);
 }
});
test('S09 input whitelist, quantity bounds and default reference order remain intact',()=>{
 for(const bad of ['0','11','1.2','Infinity','<script>'])assert.equal(sampleQuantity(bad),1);
 assert.equal(sampleQuantity('10'),10);
 const d=replayStaffExperience(staffState('role=restaurant&item=unknown&quantity=100'));
 assert.equal(d.orders[0].name,sampleServices[0].name);assert.equal(d.orders[0].quantity,1);
});
