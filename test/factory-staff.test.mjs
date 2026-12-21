import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {staffQueue,staffURL} from '../src/factory-staff.mjs';

const propertyId=randomUUID(),workerId=randomUUID(),techId=randomUUID();
const task=(kind,status)=>({kind,status,id:randomUUID(),room:'302 & <script>',version:3,assignedToMe:false,stayId:'private-stay'});
const source={propertyId,name:'Courtyard',scope:'property',
 workers:[{id:workerId,role:'housekeeping'},{id:techId,role:'maintenance'}],
 tasks:[task('cleaning','completed'),task('towels','requested'),task('maintenance','requested'),task('cleaning','assigned')]};
const draft={propertyId,collection:'signature',version:2};
const read=(q='',data=source,d=null)=>staffQueue(propertyId,data,new URLSearchParams(q),d);

test('GENESIS studio is read only and never carries operational identifiers or credentials',()=>{
 const v=read('version=2',source,draft);
 assert.equal(v.preview,true);
 assert.deepEqual(v.totals,{all:4,waiting:2,active:1,history:1});
 assert.deepEqual(v.rows.map(x=>x.status),['requested','requested','assigned','completed']);
 for(const secret of [workerId,techId,'private-stay',...source.tasks.map(x=>x.id)])assert.ok(!JSON.stringify(v).includes(secret));
 assert.equal(read('version=1',source,draft).status,409);
 assert.throws(()=>read('version=2',source,{...draft,propertyId:randomUUID()}));
 assert.throws(()=>read('version=2',source,{...draft,collection:'private'}));
});
test('UNITY retains only the matching department in each assignment and only the next step for an assignee',()=>{
 const v=read('queue=waiting');
 assert.deepEqual(v.rows.map(t=>t.choices),[[workerId],[techId]]);
 const worker={...source,scope:'assigned_tasks',tasks:['assigned','accepted','in_progress','completed'].map(status=>({...task('cleaning',status),assignedToMe:true}))};
 const own=read('',worker);
 assert.deepEqual(own.rows.map(t=>t.advance),['accepted','in_progress','completed',undefined]);
 assert.ok(!JSON.stringify(own).includes(techId));
 assert.throws(()=>read('version=2',worker,draft));
 assert.throws(()=>read('',{...source,scope:'assigned_tasks'}));
 for(const patch of [{propertyId:randomUUID()},{scope:'global'},{tasks:[task('towels','other')]},{tasks:[source.tasks[0],source.tasks[0]]}])assert.throws(()=>read('',{...source,...patch}));
});
test('staff filters are bounded, stable and cannot override scope',()=>{
 for(const q of ['actor=owner','queue=all&queue=history','kind=__proto__','kind=unknown','version=2','page=0','page=43','queue=selected','propertyId=x'])
  assert.equal(read(q).status,400);
 const populated={...source,tasks:Array.from({length:500},()=>task('maintenance','requested'))};
 const v=read('kind=maintenance&queue=waiting&page=42',populated);
 assert.equal(v.rows.length,8);
 assert.equal(v.limited,true);
 assert.equal(staffURL(propertyId,v),'/team/'+propertyId+'?queue=waiting&kind=maintenance&page=42');
 assert.equal(staffURL(propertyId,read('version=2',source,draft)),'/studio/project/'+propertyId+'/staff?version=2');
 assert.equal(read('page=42').page,1);
 assert.equal(read('kind=cleaning&queue=waiting').rows.length,0);
});

import {renderStaff} from '../src/factory-staff-view.mjs';
import {renderTeam} from '../src/unity-workspace.mjs';

test('staff preview never renders mutation fields or a link to an unmounted team runtime',()=>{
 const v=read('version=2&kind=towels',source,draft);
 const html=renderStaff(v);
 assert.match(html,/Fresh towels/);
 assert.match(html,/302 &amp; &lt;script&gt;/);
 assert.doesNotMatch(html,/<form|<input|href="\/team|<script|undefined|private-stay/);
 assert.match(renderStaff(v,{teamEnabled:true}),/href="\/team\/[a-f0-9-]+\?kind=towels"/);
});
test('staff forms require deliberate selection, hide unrelated workers and surface missing department coverage',()=>{
 const html=renderTeam({...source,tasks:[source.tasks[1]]},'test-csrf');
 assert.match(html,/<option value="">Choose team member/);
 assert.ok(html.includes(workerId)&&!html.includes(techId));
 assert.doesNotMatch(html,/Website Studio|private-stay|<script>/);
 const missing=renderTeam({...source,workers:[]},'test-csrf');
 assert.match(missing,/No eligible maintenance staff/);
 assert.doesNotMatch(missing,/<form/);
});

import {teamAction} from '../src/unity-workspace.mjs';
test('handoff preserves department numbering and requires confirmation before fresh acceptance',()=>{
 const other=randomUUID(),assigned={...task('cleaning','accepted'),assignedTo:workerId};
 const input={...source,tasks:[assigned],workers:[...source.workers,{id:other,role:'housekeeping'}]};
 const html=renderTeam(input,'fixture');
 assert.match(html,/Assigned to Housekeeping · Member 1/);
 assert.match(html,/Housekeeping · Member 2/);
 assert.ok(!html.includes(workerId)&&!html.includes(techId));
 const fields={action:'handoff',workerId:other,version:'3',taskId:assigned.id};
 assert.throws(()=>teamAction(fields));
 assert.equal(teamAction({...fields,confirm:'yes'}).action,'task.handoff');
 assert.ok(!JSON.stringify(read('version=2',input,draft)).includes(other));
 assigned.status='in_progress';
 assert.doesNotMatch(renderTeam(input,'fixture'),/Hand over task/);
});

test('recovery queue separates open follow-ups from unrelated work and keeps assignment controls',()=>{
 const tasks=[{...task('cleaning','requested'),recovery:true},...source.tasks,...source.tasks.map(t=>({...t,id:randomUUID(),recovery:true}))];
 const v=read('queue=recovery&kind=cleaning',{...source,tasks});
 assert.equal(v.recoveries,2);
 assert.deepEqual(v.rows.map(r=>r.status),['requested','assigned']);
 assert.deepEqual(v.rows[0].choices,[workerId]);
 assert.ok(v.rows.every(r=>r.recovery));
});
