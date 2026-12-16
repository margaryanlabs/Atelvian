import test from 'node:test';
import assert from 'node:assert/strict';
import {roomCareReview} from '../src/command-reborn.mjs';
import {renderOperationsShowcase,renderCommerceShowcase} from '../src/renaissance-command.mjs';
import {guestExperiencePage} from '../src/guest-experience-adapter.mjs';
import {sampleServices} from '../src/sample-services.mjs';
test('M08.4 room-care review does not confuse task completion with readiness or permission',()=>{
 assert.equal(roomCareReview({dnd:true,readiness:'ready'},'completed').kind,'privacy');
 assert.equal(roomCareReview({readiness:'ready'},'completed').kind,'unknown');
 assert.equal(roomCareReview({dnd:false,readiness:'dirty'},'completed').kind,'review');
 assert.equal(roomCareReview({dnd:false},'accepted').kind,'service');
 const h=renderOperationsShowcase();
 assert.equal((h.match(/class="mj-care-review"/g)||[]).length,5);
 assert.match(h,/Service complete, readiness separate/);
 assert.match(h,/Privacy takes priority/);
});
test('M08.4 landing service selection reaches bounded quote without submitting an order',async()=>{
 const h=renderCommerceShowcase();
 assert.match(h,/class="mj-commerce-selection" method="get" action="\/guest-demo#service-review"/);
 assert.match(h,/name="quantity"/);assert.match(h,/<option value="10">10<\/option>/);
 assert.match(h,/Illustrative total/);assert.doesNotMatch(h,/method="post"/);
 for(const item of sampleServices){
  assert.ok(h.includes('<option value="'+item.key+'">'));
  const page=await guestExperiencePage('view=dining&item='+item.key+'&quantity=4');
  assert.equal(page.status,200);
  assert.ok(page.html.includes('GEL '+(item.unitPrice*4/100).toFixed(2)));
  assert.match(page.html,/No order or payment is submitted/);
 }
});
