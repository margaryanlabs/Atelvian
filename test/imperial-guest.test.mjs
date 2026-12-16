import test from 'node:test';
import assert from 'node:assert/strict';
import {guestTabs,careStages,guestStayContext,careProgress} from '../src/guest-presentation.mjs';
import {renderGuestShowcase,renderConciergeShowcase} from '../src/renaissance-guest.mjs';
import {guestExperiencePage} from '../src/guest-experience-adapter.mjs';
import {readFile} from 'node:fs/promises';
test('I09 landing and standalone guest navigation use identical ordered labels and truthful room context',async()=>{
 const landing=renderGuestShowcase(),page=await guestExperiencePage('view=home&dnd=1');
 assert.equal(page.status,200);
 const native=[...landing.matchAll(/<label for="r2-guest-([^"]+)">[^]*?<small>([^<]+)<\/small><\/label>/g)].map(m=>[m[1],m[2]]);
 assert.deepEqual(native,guestTabs);
 const nav=page.html.match(/<nav class="stay-nav"[^]*?<\/nav>/)[0];
 const labels=[...nav.matchAll(/<small>([^<]+)<\/small>/g)].map(m=>m[1]);
 assert.deepEqual(labels,guestTabs.map(x=>x[1]));
 assert.match(landing,/Explore privacy/);
 assert.match(page.html,/class="im-guest-context"/);
 assert.match(guestStayContext('204',{dnd:true}),/Do not disturb/);
 assert.match(guestStayContext('204'),/Do not disturb off/);
});
test('I09 perspective selection is independent from all five service stages',async()=>{
 const h=renderConciergeShowcase();
 assert.equal((h.match(/name="im-synapse-perspective"/g)||[]).length,2);
 assert.equal((h.match(/name="r2-service"/g)||[]).length,5);
 for(const id of ['guest','team'])assert.ok(h.includes('for="im-synapse-perspective-'+id+'"'));
 assert.match(h,/No live AI/);
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 assert.match(css,/#im-synapse-perspective-guest:checked~\.r2-choice-content \.r2-service-staff/);
 assert.match(css,/#im-synapse-perspective-team:checked~\.r2-choice-content \.r2-service-guest/);
});
test('I09 compact progress is derived from actual replay and never shows blocked completion',async()=>{
 assert.equal(careStages.length,5);
 assert.match(careProgress(-1),/0 of 5 example stages reached/);
 for(let i=0;i<5;i++){
  const page=await guestExperiencePage('view=requests&service=cleaning&step='+i);
  assert.equal(page.status,200);assert.ok(page.html.includes(careProgress(i)));
 }
 const blocked=await guestExperiencePage('view=requests&service=cleaning&step=4&dnd=1');
 assert.match(blocked.html,/0 of 5 example stages reached/);
 assert.doesNotMatch(blocked.html,/Your room is ready/);
 assert.match(blocked.html,/Privacy mode prevents/);
});
