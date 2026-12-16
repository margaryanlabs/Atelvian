import test from 'node:test';
import assert from 'node:assert/strict';
import {careReplayHandoff,careGuestHandoff,careJourneyMessage,careStages} from '../src/guest-presentation.mjs';
import {guestExperiencePage} from '../src/guest-experience-adapter.mjs';
import {staffExperiencePage} from '../src/staff-experience-adapter.mjs';
test('M07.2 corresponding stages map in both directions without implying live coordination',()=>{
 for(const [kind,role] of [['cleaning','housekeeping'],['maintenance','maintenance']])for(let i=1;i<=4;i++){
  assert.equal(careReplayHandoff(kind,i),'/staff-demo?role='+role+'&step='+(i-1)+'&dnd=0');
  assert.equal(careGuestHandoff(kind,careStages[i][0]),'/guest-demo?view=requests&service='+kind+'&step='+i+'&dnd=0');
 }
 for(const x of [careReplayHandoff('cleaning',0),careReplayHandoff('cleaning',4,{dnd:true}),careReplayHandoff('maintenance',4,{blocked:true}),careReplayHandoff('towels',4),careGuestHandoff('cleaning','completed',{dnd:true})])assert.equal(x,null);
 assert.match(careJourneyMessage(3),/No live arrival estimate/);
});
test('M07.2 resume current request and open matching independent team example',async()=>{
 for(const view of ['home','concierge']){
  const page=await guestExperiencePage('view='+view+'&service=cleaning&step=2');
  assert.equal(page.status,200);assert.match(page.html,/YOUR CURRENT SAMPLE REQUEST/);assert.match(page.html,/Track request/);
  const match=page.html.match(/href="([^"]+)">Track request/);assert.ok(match);
  const q=new URL(match[1].replaceAll('&amp;','&'),'https://example.test').searchParams;
  assert.equal(q.get('step'),'2');assert.equal(q.get('view'),'requests');
 }
 const guest=await guestExperiencePage('view=requests&service=cleaning&step=2');
 assert.match(guest.html,/\/staff-demo\?role=housekeeping&amp;step=1&amp;dnd=0/);
 const staff=staffExperiencePage('role=housekeeping&step=1');
 assert.equal(staff.status,200);assert.match(staff.html,/\/guest-demo\?view=requests&amp;service=cleaning&amp;step=2&amp;dnd=0/);
 const blocked=await guestExperiencePage('view=requests&service=cleaning&step=4&dnd=1');
 assert.doesNotMatch(blocked.html,/View team example|Your room is ready/);
});
