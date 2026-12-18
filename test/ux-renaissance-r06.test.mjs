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
