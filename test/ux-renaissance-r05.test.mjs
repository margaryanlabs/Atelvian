import test from 'node:test';
import assert from 'node:assert/strict';
import {guestPreviewState} from '../src/guest-experience.mjs';
import {guestExperiencePage,replayGuestExperience} from '../src/guest-experience-adapter.mjs';
import {careStages,careReplayHandoff,guestTabs} from '../src/guest-presentation.mjs';

const route=(html,pattern)=>{
 const raw=html.match(pattern)?.[1];
 assert.ok(raw,pattern.toString());
 return new URL(raw.replaceAll('&amp;','&'),'https://example.test');
};
test('R05 guest navigation retains item, rating, room privacy, active stage and service draft',async()=>{
 for(const [view] of guestTabs){
  const {html,status}=await guestExperiencePage('view='+view+'&service=towels&step=4&rating=3&choice=maintenance&item=transfer&quantity=2');
  assert.equal(status,200);
  assert.match(html,/Room 204/);
  assert.equal(html.match(/<h1>/g)?.length,1);
  assert.doesNotMatch(html,/<script|method="post"|sample-owner|sample-maintenance/i);
  const links=[...html.match(/<nav class="stay-nav"[^]*?<\/nav>/)[0].matchAll(/href="([^"]+)"/g)];
  assert.equal(links.length,5);
  for(const [i,m] of links.entries()){
   const state=guestPreviewState(m[1].replaceAll('&amp;','&').split('?')[1]);
   assert.deepEqual(state,{view:guestTabs[i][0],service:'towels',step:4,rating:3,choice:'maintenance',item:'transfer',dnd:false,quantity:2});
  }
 }
 assert.equal(guestPreviewState('choice=constructor').choice,null);
});
test('R05 browsing a service keeps the completed replay until confirmation',async()=>{
 const {html}=await guestExperiencePage('view=home&service=cleaning&step=4&rating=5');
 const draft=route(html,/class="stay-tile" href="([^"]+choice=towels[^"]*)"/);
 const preview=await guestExperiencePage(draft.search);
 assert.match(preview.html,/id="selection"[^]*?<h2>Fresh towels<\/h2>/);
 assert.equal((await replayGuestExperience(guestPreviewState(draft.search))).request.rating,5);
 const track=route(preview.html,/href="([^"]+)">Track request/);
 assert.match((await guestExperiencePage(track.search)).html,/Sample rating: 5/);
 const next=route(preview.html,/href="([^"]+)">Confirm sample request/);
 const s=guestPreviewState(next.search);
 assert.equal(s.choice,null);
 assert.equal(s.service,'towels');
 assert.equal(s.rating,null);
 assert.equal((await replayGuestExperience(s)).request.status,'requested');
});
test('R05 only actual replay state can select a stage or a corresponding staff perspective',async()=>{
 for(const service of ['cleaning','maintenance','towels'])for(const dnd of [0,1])for(const step of [-1,0,1,2,3,4]){
  const {html,status}=await guestExperiencePage(new URLSearchParams({service,step,dnd,view:'requests'}));
  assert.equal(status,200);
  const blocked=dnd===1&&step>=0&&(service==='cleaning'||step>=3);
  const actual=blocked?-1:step;
  assert.equal((html.match(/aria-current="step"/g)||[]).length,actual<0?0:1);
  if(actual>=0)assert.ok(html.includes(careStages[actual][2]));
  const target=careReplayHandoff(service,actual,{dnd:!!dnd,blocked});
  if(target)assert.ok(html.includes(target.replaceAll('&','&amp;')));
  else assert.doesNotMatch(html,/\/staff-demo/);
  if(blocked)assert.doesNotMatch(html,/Preview next service update|Your room is ready|How was your service/);
 }
 const {html}=await guestExperiencePage('view=concierge&service=towels&step=2&choice=cleaning&dnd=1');
 assert.doesNotMatch(html,/Confirm sample request/);
 assert.equal(route(html,/href="([^"]+)">Review privacy settings/).hash,'#privacy');
});
