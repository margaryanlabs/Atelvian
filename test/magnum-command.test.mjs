import test from 'node:test';
import assert from 'node:assert/strict';
import {renderCommandShowcase,renderOperationsShowcase,renderCommerceShowcase} from '../src/renaissance-command.mjs';
import {replayStaffExperience} from '../src/staff-experience-adapter.mjs';
import {replayGuestExperience} from '../src/guest-experience-adapter.mjs';
import {guestPreviewState} from '../src/guest-experience.mjs';

test('M06 owner dashboard retains five workspaces and distinguishes booking value from revenue',()=>{
 const html=renderCommandShowcase();
 for(const id of ['overview','reservations','rooms','operations','finance']){
  assert.ok(html.includes('id="r2-command-'+id+'"'));
  assert.ok(html.includes('/workspace-demo?view='+id));
 }
 assert.match(html,/not cash received/);
 assert.match(html,/Recognized revenue and profit are not measured/);
});
test('M06 room timeline follows reference engine and privacy blocks starting ordinary service',()=>{
 const states=['assigned','accepted','in_progress','completed'];
 for(let step=0;step<4;step++){
  const data=replayStaffExperience({role:'housekeeping',step,dnd:false});
  assert.equal(data.tasks.find(t=>t.kind==='cleaning').status,states[step]);
 }
 const privateData=replayStaffExperience({role:'housekeeping',step:2,dnd:true});
 assert.equal(privateData.tasks.find(t=>t.kind==='cleaning').status,'accepted');
 const html=renderOperationsShowcase();
 assert.equal((html.match(/class="magnum-ops-timeline"/g)??[]).length,5);
 assert.match(html,/staff sample retains the accepted task/);
 assert.match(html,/replay independently/);
});
test('M06 guest and staff share service names, prices and currency without extra orders',async()=>{
 const staff=replayStaffExperience({role:'restaurant',step:0,dnd:false});
 const guest=await replayGuestExperience(guestPreviewState('view=dining'));
 assert.deepEqual(staff.catalog,guest.catalog);
 assert.equal(staff.catalog.length,3);
 assert.equal(staff.orders.length,1);
 const html=renderCommerceShowcase();
 for(const item of staff.catalog){
  assert.ok(html.includes(item.name));
  assert.ok(html.includes(item.currency+' '+(item.unitPrice/100).toFixed(2)));
  assert.ok(html.includes('view=dining&amp;item='+item.key));
 }
 assert.match(html,/No real order, payment or fiscal receipt/);
});
