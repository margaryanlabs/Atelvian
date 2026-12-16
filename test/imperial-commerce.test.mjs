import test from 'node:test';
import assert from 'node:assert/strict';
import {serviceQuote,renderServiceQuote,serviceDetailsFor,guestServiceHref,serviceQueueHref,commerceJourney} from '../src/commerce-presentation.mjs';
import {sampleServices} from '../src/sample-services.mjs';
import {guestExperiencePage} from '../src/guest-experience-adapter.mjs';
import {staffExperiencePage} from '../src/staff-experience-adapter.mjs';
import {renderCommerceShowcase} from '../src/renaissance-command.mjs';
test('I12 quote is integer-cent arithmetic with bounded quantity and validated currency',()=>{
 for(const item of sampleServices){
  const x={...item,currency:'GEL'};
  assert.equal(serviceQuote(x,3).total,item.unitPrice*3);
  assert.equal(serviceQuote(x,11).quantity,1);
  assert.match(renderServiceQuote(x,3),new RegExp('GEL '+(item.unitPrice*3/100).toFixed(2).replace('.','\\.')));
  assert.ok(serviceDetailsFor(item.key).condition);
 }
 assert.throws(()=>serviceQuote({unitPrice:-1,currency:'GEL'}));
 assert.throws(()=>serviceQuote({unitPrice:1.5,currency:'GEL'}));
 assert.throws(()=>serviceQuote({unitPrice:100,currency:'<script>'}));
});
test('I12 same item and quote in reversible guest and staff demonstrations',async()=>{
 for(const item of sampleServices){
  const guest=await guestExperiencePage('view=dining&item='+item.key+'&quantity=3&service=towels&step=4&rating=5');
  const staff=staffExperiencePage(serviceQueueHref(item.key,3).split('?')[1]);
  assert.equal(guest.status,200);assert.equal(staff.status,200);
  const quote=renderServiceQuote({...item,currency:'GEL'},3);
  assert.ok(guest.html.includes(quote));assert.ok(staff.html.includes(quote));
  assert.ok(staff.html.includes(guestServiceHref(item.key,3).replaceAll('&','&amp;')));
  assert.match(guest.html,/name="service" value="towels"/);
  assert.match(guest.html,/name="step" value="4"/);
  assert.match(guest.html,/name="rating" value="5"/);
  assert.match(guest.html,/im-service-selected/);
  assert.match(guest.html,/No order or payment is submitted/);
  assert.match(staff.html,/No order was received from a real guest/);
 }
});
test('I12 distinct service conditions and journey steps remain explicit on landing',()=>{
 const h=renderCommerceShowcase();
 assert.equal((h.match(/class="im-service-card"/g)||[]).length,3);
 for(const item of sampleServices)assert.ok(h.includes(serviceDetailsFor(item.key).condition));
 for(let i=0;i<3;i++)assert.equal((commerceJourney(i).match(/aria-current="step"/g)||[]).length,1);
 assert.match(h,/No real order, payment or fiscal receipt/);
});
