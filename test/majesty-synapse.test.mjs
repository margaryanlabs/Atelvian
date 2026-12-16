import test from 'node:test';
import assert from 'node:assert/strict';
import {renderConciergeShowcase} from '../src/renaissance-guest.mjs';
import {careReplayHandoff,careJourneyMessage} from '../src/guest-presentation.mjs';
test('M08.1 guided replay has five stage controls and correct staff handoffs',()=>{
 const h=renderConciergeShowcase(),ids=['requested','assigned','accepted','progress','completed'];
 assert.equal((h.match(/class="mj-synapse-navigation"/g)||[]).length,5);
 const parts=h.split('<article class="r2-choice-panel r2-service-').slice(1);
 assert.equal(parts.length,5);
 for(let i=0;i<5;i++){
  assert.ok(parts[i].includes(careJourneyMessage(i)));
  assert.ok(parts[i].includes('for="r2-service-'+ids[i===4?0:i+1]+'"'));
  if(i>0)assert.ok(parts[i].includes('href="'+careReplayHandoff('cleaning',i).replaceAll('&','&amp;')+'"'));
  else{assert.doesNotMatch(parts[i],/href="\/staff-demo/);assert.match(parts[i],/Preview assignment/);}
 }
 assert.match(h,/Replay from start/);
 assert.match(h,/No live AI/);
 assert.doesNotMatch(h,/<script|method="post"/);
});
