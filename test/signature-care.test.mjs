import test from 'node:test';
import assert from 'node:assert/strict';
import {guestExperiencePage} from '../src/guest-experience-adapter.mjs';
import {renderStay} from '../src/unity-workspace.mjs';

const home=async query=>(await guestExperiencePage('view=home&'+query)).html;
const lead=html=>html.match(/<section class="av-care"[^]*?<\/section>/)[0];

test('G01 opens the draft first and keeps private settings separate',async()=>{
 const page=await home('');
 assert.match(lead(page),/view=concierge[^"]*choice=cleaning[^"]*#selection">Request housekeeping/);
 assert.doesNotMatch(lead(page),/aria-current="step"|Your room is ready/);
 const dnd=await home('dnd=1');
 assert.match(lead(dnd),/href="#privacy">Review privacy settings/);
 assert.doesNotMatch(lead(dnd),/Request housekeeping/);
 assert.match(dnd,/id="privacy"/);
});

test('G02 only displays the current replay stage and names the blocked service',async()=>{
 for(const [i,name] of ['Received','Assigned','Accepted','In progress','Completed'].entries()){
  const panel=lead(await home('step='+i));
  assert.equal(panel.match(/aria-current="step"/g)?.length,1);
  assert.ok(panel.includes('aria-current="step"><span aria-hidden="true">'+(i+1)+'</span><small>'+name+'</small>'));
 }
 const blocked=lead(await home('step=4&service=maintenance&dnd=1'));
 assert.match(blocked,/Maintenance is paused/);
 assert.doesNotMatch(blocked,/aria-current|Your room is ready/);
 const towels=lead(await home('step=4&service=towels'));
 assert.match(towels,/Fresh towels/);
 assert.doesNotMatch(towels,/Your room is ready/);
});

const visit=1798261200;
const cleaning={id:'test',kind:'cleaning',status:'accepted',version:2,visit};
const room=(requests=[],dnd=false,services=false)=>renderStay({
 room:{label:'A <studio>',version:1,dnd},requests,slots:[visit],timezone:'Asia/Tbilisi'
},'fixture',null,null,{services});

test('G01 private stay uses only the supplied room and enabled links',()=>{
 const h=room();
 assert.match(h,/Room A &lt;studio&gt;/);
 assert.doesNotMatch(h,/Ivory House|unsplash|guest-demo|Your room is ready|view=services|<studio>/);
 assert.match(h,/Choose a housekeeping time/);
 assert.match(room([],false,true),/href="\/stay\?view=services"/);
 assert.doesNotMatch(room([],true),/Choose a housekeeping time|name="kind" value="cleaning"/);
});

test('G02 prioritizes housekeeping, respects confirmation and leaves cancellation in history',()=>{
 const pending=room([{...cleaning,status:'requested'}]);
 assert.match(lead(pending),/Awaiting hotel confirmation/);
 assert.doesNotMatch(lead(pending),/Visit confirmed/);
 const h=room([{...cleaning,id:'b',kind:'maintenance',visit:null},cleaning],true);
 assert.match(lead(h),/2 active requests[^]*Housekeeping[^]*Visit confirmed[^]*Privacy mode blocks entry/);
 assert.match(h,/name="confirm" value="yes" required> Cancel this housekeeping request/);
 assert.doesNotMatch(lead(h),/<form/);
 for(const status of ['in_progress','completed','cancelled']){
  const page=room([{...cleaning,status}]);
  assert.doesNotMatch(page,/Cancel visit|Your room is ready/);
  if(status==='cancelled')assert.match(page,/Visit cancelled by hotel/);
 }
});
