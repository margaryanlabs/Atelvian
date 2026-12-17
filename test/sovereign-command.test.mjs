import test from 'node:test';
import assert from 'node:assert/strict';
import {roomSignal,taskBoard} from '../src/command-reborn.mjs';
import {renderCommandShowcase,renderOperationsShowcase} from '../src/renaissance-command.mjs';
import {createOwnerExperience} from '../src/owner-experience.mjs';
import {staffExperiencePage} from '../src/staff-experience-adapter.mjs';
test('S08 room readiness, occupancy and privacy are separate; unknown privacy is not inferred',()=>{
 const room=roomSignal({label:'204',readiness:'ready',occupied:true});
 assert.match(room,/Active stay/);assert.match(room,/Ready/);assert.match(room,/Not reported/);
 assert.doesNotMatch(room,/sv-room-private/);
 const privateRoom=roomSignal({label:'204',readiness:'dirty',occupied:true,dnd:true},{taskStatus:'accepted'});
 assert.match(privateRoom,/Needs cleaning/);assert.match(privateRoom,/Do not disturb/);assert.match(privateRoom,/Accepted/);
 assert.match(privateRoom,/sv-room-private/);
});
test('S08 workboard uses real task states and safe room labels',()=>{
 const h=taskBoard([{kind:'cleaning',status:'assigned',room:'204'},{kind:'maintenance',status:'completed',room:'205'}]);
 assert.equal((h.match(/class="sv-task-ticket"/g)||[]).length,2);
 assert.equal((h.match(/class="sv-task-lane"/g)||[]).length,5);
 assert.match(h,/ROOM 204/);assert.match(h,/ROOM 205/);
 assert.match(h,/Housekeeping/);assert.match(h,/Maintenance/);
 assert.doesNotMatch(taskBoard([{kind:'cleaning',status:'assigned',room:'<script>'}]),/<script>/);
});
test('S08 landing, owner and staff preserve shared operational views',async()=>{
 const h=renderCommandShowcase();assert.match(h,/sv-task-board/);assert.match(h,/sv-room-signal/);
 const ops=renderOperationsShowcase();assert.match(ops,/Privacy takes priority/);assert.match(ops,/Do not disturb is active. Do not enter/);
 const owner=createOwnerExperience();
 for(const view of ['rooms','operations']){
  const p=await owner.page('view='+view);assert.equal(p.status,200);
  assert.match(p.html,view==='rooms'?/sv-room-signal/:/sv-task-board/);
 }
 const staff=staffExperiencePage('role=housekeeping&step=2&dnd=1');assert.equal(staff.status,200);
 assert.match(staff.html,/sv-task-blocked/);assert.doesNotMatch(staff.html,/Preview start/);
 assert.match(staffExperiencePage('role=reception').html,/sv-room-signal/);
});
