import test from 'node:test';
import assert from 'node:assert/strict';
import {roomCareState,renderRoomCareStatus} from '../src/guest-presentation.mjs';
import {renderGuestShowcase} from '../src/renaissance-guest.mjs';
import {guestExperiencePage} from '../src/guest-experience-adapter.mjs';
test('M07 room care never infers readiness from unknown or non-cleaning services',()=>{
 assert.equal(roomCareState().kind,'unknown');
 assert.equal(roomCareState({known:false}).kind,'reference');
 assert.equal(roomCareState({request:{kind:'towels',status:'completed'}}).kind,'unknown');
 assert.equal(roomCareState({request:{kind:'cleaning',status:'accepted'}}).kind,'progress');
 assert.equal(roomCareState({request:{kind:'cleaning',status:'completed'}}).kind,'completed');
 assert.equal(roomCareState({request:{kind:'cleaning',status:'completed'},dnd:true}).kind,'privacy');
 assert.doesNotMatch(renderRoomCareStatus({blocked:true}),/Your room is ready/);
 assert.match(renderGuestShowcase(),/data-care-state="reference"/);
});
test('M07 isolated guest home displays actual replay, DND precedence and working privacy handoff',async()=>{
 for(const [q,expected] of [['view=home','unknown'],['view=home&service=cleaning&step=2','progress'],['view=home&service=cleaning&step=4','completed'],['view=home&service=towels&step=4','unknown'],['view=home&service=cleaning&step=4&dnd=1','privacy']]){
  const page=await guestExperiencePage(q);
  assert.equal(page.status,200);
  assert.ok(page.html.includes('data-care-state="'+expected+'"'),q);
  if(expected!=='completed')assert.doesNotMatch(page.html,/Your room is ready/);
 }
 const page=await guestExperiencePage('view=concierge&service=cleaning&dnd=1');
 const m=page.html.match(/href="([^"]+)">Review privacy settings/);
 assert.ok(m);
 const params=new URL(m[1].replaceAll('&amp;','&'),'https://example.test').searchParams;
 assert.equal(params.get('view'),'home');assert.equal(params.get('dnd'),'1');
});
