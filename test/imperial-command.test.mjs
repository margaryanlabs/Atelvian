import test from 'node:test';
import assert from 'node:assert/strict';
import {operationalFocus} from '../src/command-reborn.mjs';
import {renderCommandShowcase,renderOperationsShowcase} from '../src/renaissance-command.mjs';
import {createOwnerExperience} from '../src/owner-experience.mjs';
import {staffExperiencePage} from '../src/staff-experience-adapter.mjs';
test('I11 focus counts only registered rooms, active stays and open tasks and reports unknown privacy',()=>{
 const rooms=[{label:'204',occupied:true},{label:'205',occupied:false}];
 const tasks=[{kind:'cleaning',room:'204',status:'accepted'},{kind:'maintenance',room:'205',status:'completed'}];
 const h=operationalFocus(rooms,tasks);
 assert.match(h,/<small>Registered rooms<\/small><strong>2<\/strong>/);
 assert.match(h,/<small>Active stays<\/small><strong>1<\/strong>/);
 assert.match(h,/<small>Open service tasks<\/small><strong>1<\/strong>/);
 assert.match(h,/<small>Privacy active<\/small><strong>Not reported<\/strong>/);
 assert.match(h,/Housekeeping/);assert.doesNotMatch(h,/Maintenance/);
 assert.match(operationalFocus([{dnd:true},{}],[]),/1 · partial coverage/);
 assert.doesNotMatch(operationalFocus([], [{kind:'cleaning',status:'assigned',room:'<script>'}]),/<script>/);
});
test('I11 command preserves financial disclosure and accessible secondary workspace links',()=>{
 const h=renderCommandShowcase();assert.match(h,/im-command-more/);assert.match(h,/im-operational-focus/);
 for(const url of ['/growth-demo','/staff-demo','/workspace-demo?view=membership','/workspace-demo?view=website'])assert.ok(h.includes('href="'+url+'"'));
 assert.match(h,/Booking value, not revenue/);assert.match(h,/Payment: unpaid/);
 const ops=renderOperationsShowcase();assert.equal((ops.match(/class="im-room-care-summary"/g)||[]).length,5);
 assert.match(ops,/Entry prohibited by privacy mode/);
});
test('I11 owner overview uses one shared focus; mobile quick nav retains all nine destinations',async()=>{
 const owner=createOwnerExperience(),p=await owner.page('view=overview');assert.equal(p.status,200);
 assert.equal((p.html.match(/class="im-operational-focus"/g)||[]).length,1);
 const nav=p.html.match(/<nav class="im-owner-quick"[^]*?<\/nav>/)[0];
 for(const id of ['overview','rooms','operations','reservations','guests','finance','website','growth','membership'])assert.ok(nav.includes('view='+id+'"'));
 assert.match(nav,/<summary>More<\/summary>/);
 const staff=staffExperiencePage('role=housekeeping&step=2&dnd=1');
 assert.equal(staff.status,200);assert.match(staff.html,/im-team-task-privacy/);assert.match(staff.html,/Do not disturb/);
 assert.doesNotMatch(staff.html,/Preview start/);
});
