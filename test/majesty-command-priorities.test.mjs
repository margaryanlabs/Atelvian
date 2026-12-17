import test from 'node:test';
import assert from 'node:assert/strict';
import {operationalPriorities,renderOperationalPriorities} from '../src/command-reborn.mjs';
import {renderCommandShowcase} from '../src/renaissance-command.mjs';
import {createOwnerExperience} from '../src/owner-experience.mjs';
test('M08.3 priorities derive only from supplied room and task records',()=>{
 const rooms=[{label:'204',dnd:true,readiness:'dirty',occupied:true},{label:'205',readiness:'inspection_required'},{label:'206',dnd:false,readiness:'ready'}];
 const tasks=[{status:'requested'},{status:'assigned'},{status:'accepted'},{status:'completed'}];
 const result=operationalPriorities(rooms,tasks);
 assert.deepEqual(result.rows.map(x=>[x.key,x.count]),[['privacy',1],['unknown-privacy',1],['inspection',1],['dirty',1],['requested',1],['assigned',1]]);
 assert.equal(result.open,3);assert.equal(result.registered,3);
 const h=renderOperationalPriorities(rooms,tasks);
 assert.match(h,/unknown does not mean off/);assert.match(h,/Counts may overlap/);
 assert.match(h,/no automated dispatch/);
 assert.match(renderOperationalPriorities([],[]),/does not establish hotel-wide readiness/);
});
test('M08.3 owner and flagship share review panel and preserve reference scope',async()=>{
 const h=renderCommandShowcase();assert.equal((h.match(/class="mj-command-priorities"/g)||[]).length,2);
 const owner=createOwnerExperience();
 for(const view of ['overview','operations']){
  const p=await owner.page('view='+view);assert.equal(p.status,200);
  assert.equal((p.html.match(/class="mj-command-priorities"/g)||[]).length,1);
  assert.match(p.html,/not an urgency prediction/);
  assert.doesNotMatch(p.html,/method="post"/);
 }
});
