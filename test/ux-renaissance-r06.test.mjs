import test from 'node:test';
import assert from 'node:assert/strict';
import {createOwnerExperience} from '../src/owner-experience.mjs';
import {renderOwnerCommand} from '../src/owner-command.mjs';

test('R06 owner priorities deep-link to the selected queue with the original room context',async()=>{
 const owner=createOwnerExperience();
 const overview=(await owner.page()).html;
 const target=overview.match(/data-priority="requested"[^]*?href="([^"]+)"/)[1];
 const url=new URL(target.replaceAll('&amp;','&'),'https://example.test');
 assert.equal(url.search,'?view=operations&queue=requested');
 assert.equal(url.hash,'#workboard');
 const {html}=await owner.page(url.search);
 assert.equal((html.match(/class="ux-ticket"/g)||[]).length,1);
 assert.match(html,/class="ux-ticket"[^]*?Housekeeping[^]*?Room 204[^]*?Requested[^]*?Active stay[^]*?Guest privacy<\/dt><dd>Off/);
 assert.doesNotMatch(html,/method="post"|sample-owner|sample-housekeeping/);
 const empty=await owner.page('view=operations&queue=accepted');
 assert.match(empty.html,/No matching requests/);
 assert.doesNotMatch(empty.html,/class="ux-ticket"/);
 assert.match(empty.html,/Requested <strong>1/);
 const unknown=await owner.page('view=operations&queue=bogus');
 assert.match(unknown.html,/queue=all#workboard" aria-current="true"/);
});
test('R06 task inspection preserves privacy, unknown coverage and unmatched rooms',()=>{
 const data={hotel:{dna:{name:'Test',city:'Town'}},revenue:{currency:'GEL'},pulse:{summary:{}},bookings:[],rooms:{
  rooms:[{id:'internal-1',label:'204',dnd:true,readiness:'occupied',stayId:'internal-stay'},{id:'internal-2',label:'205',readiness:'ready'}],
  tasks:[{roomId:'internal-1',status:'accepted',kind:'cleaning'},{roomId:'internal-2',status:'requested',kind:'maintenance'},{roomId:'missing',status:'assigned',kind:'cleaning'}]
 }};
 const initial=structuredClone(data);
 const html=renderOwnerCommand(data,'view=operations');
 const cards=html.split('<details class="ux-ticket">').slice(1).map(x=>x.split('</details>')[0]);
 assert.equal(cards.length,3);
 assert.match(cards[0],/Do not disturb[^]*?data-review="privacy"/);
 assert.match(cards[1],/Verify privacy[^]*?data-review="unknown"/);
 assert.match(cards[2],/Room details unavailable/);
 assert.doesNotMatch(html,/internal-1|internal-2|internal-stay|method="post"/);
 assert.deepEqual(data,initial);
});
test('R06 responsive ledger pairs each cell with its real column and keeps status separate from payment',async()=>{
 const owner=createOwnerExperience();
 for(const view of ['overview','reservations','finance']){
  const {html}=await owner.page('view='+view);
  const rows=[...html.matchAll(/<td role="cell"><span aria-hidden="true">([^<]+)<\/span><span>(.*?)<\/span><\/td>/g)];
  const entry=Object.fromEntries(rows.map(m=>[m[1],m[2].replaceAll(/<[^>]+>/g,'')]));
  assert.equal(entry.Stay,'2027-01-01 — 2027-01-02');
  assert.equal(entry.Guests,'2');
  assert.equal(entry.Reservation,'Confirmed');
  assert.equal(entry.Payment,'Unpaid');
  assert.equal(entry.Total,'GEL 180.00');
 }
 const empty=await owner.page('view=reservations&status=cancelled');
 assert.match(empty.html,/No matches for this filter/);
 assert.doesNotMatch(empty.html,/GEL 180.00/);
});

test('R06 the same price survives every catalog selection, invalid quantity and round trip',async()=>{
 const {renderCommerceShowcase}=await import('../src/renaissance-command.mjs');
 const {sampleServices}=await import('../src/sample-services.mjs');
 const {guestExperiencePage}=await import('../src/guest-experience-adapter.mjs');
 const {staffExperiencePage}=await import('../src/staff-experience-adapter.mjs');
 const {guestServiceHref,serviceQueueHref,renderServiceQuote}=await import('../src/commerce-presentation.mjs');
 const h=renderCommerceShowcase();
 assert.equal(h.match(/data-quantity=/g)?.length,30);
 assert.doesNotMatch(h,/<script|method="post"/i);
 for(const item of sampleServices){
  const prices=h.split('data-service="'+item.key+'"')[1].split('</span>')[0];
  for(const raw of [1,2,3,4,5,6,7,8,9,10,0,11,2.5,'bad']){
   const q=Number.isInteger(raw)&&raw>=1&&raw<=10?raw:1;
   const quote=renderServiceQuote({...item,currency:'GEL'},q);
   const amount=(q*item.unitPrice/100).toFixed(2);
   assert.ok(prices.includes('data-quantity="'+q+'">GEL '+amount+'</strong>'));
   const args='item='+item.key+'&quantity='+raw;
   const guest=await guestExperiencePage('view=dining&'+args);
   const staff=staffExperiencePage('role=restaurant&'+args);
   assert.ok(guest.html.includes(quote)&&staff.html.includes(quote));
   assert.ok(guest.html.includes(serviceQueueHref(item.key,q).replaceAll('&','&amp;')));
   assert.ok(staff.html.includes(guestServiceHref(item.key,q).replaceAll('&','&amp;')));
   assert.doesNotMatch(guest.html+staff.html,/method="post"|name="payment"/i);
  }
 }
});
test('R06 privacy stops service at acceptance and keeps the guest request blocked',async()=>{
 const {renderOperationsShowcase}=await import('../src/renaissance-command.mjs');
 const {staffExperiencePage}=await import('../src/staff-experience-adapter.mjs');
 const {guestExperiencePage}=await import('../src/guest-experience-adapter.mjs');
 const panels=renderOperationsShowcase().split('<article class="r2-choice-panel r2-ops-').slice(1);
 assert.equal(panels.length,5);
 for(const [i,status] of ['Assigned','Accepted','In progress','Completed','Accepted'].entries()){
  const part=panels[i].split('</div></div></article>')[0];
  assert.equal((part.match(/aria-current="step"/g)||[]).length,1);
  assert.ok(part.includes('<dt>Service task</dt><dd>'+status+'</dd>'));
  assert.match(part,/Active stay/);
  if(i===4){
   assert.ok(part.indexOf('Do not disturb is active. Do not enter')<part.indexOf('REGISTERED ROOM'));
   const staff=staffExperiencePage('role=housekeeping&step=2&dnd=1');
   assert.doesNotMatch(staff.html,/Preview start/);
   const guest=await guestExperiencePage('view=requests&service=cleaning&step=2&dnd=1');
   assert.match(guest.html,/Privacy mode prevents/);
   assert.doesNotMatch(guest.html,/View team example|Your room is ready/);
  }
 }
});
