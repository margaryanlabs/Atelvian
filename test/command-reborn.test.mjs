import test from 'node:test';
import assert from 'node:assert/strict';
import {serviceProgress,workspaceNav,readinessMeter} from '../src/command-reborn.mjs';
import {renderArchitectStudio} from '../src/architect-studio.mjs';
import {renderGuestExperience,guestPreviewState} from '../src/guest-experience.mjs';
import {renderGrowthExperience} from '../src/growth-experience.mjs';
import {renderFounderSovereign} from '../src/founder-sovereign.mjs';
test('progress is derived from status and does not imply completion',()=>{
 for(const status of ['assigned','accepted','in_progress','completed']){
  const h=serviceProgress(status);assert.equal((h.match(/aria-current="step"/g)||[]).length,1);
  assert.equal((h.match(/command-reached/g)||[]).length,['assigned','accepted','in_progress','completed'].indexOf(status)+1);
 }
 assert.equal(serviceProgress('requested'),'');assert.equal(serviceProgress('unknown'),'');
});
test('all owner module destinations remain available with one current page',()=>{
 const ids=['overview','reservations','rooms','guests','operations','finance','website','growth','membership'];
 const h=workspaceNav(ids.map(x=>[x,x]),'finance');
 for(const id of ids)assert.ok(h.includes('/workspace-demo?view='+id+'"'));
 assert.equal((h.match(/aria-current="page"/g)||[]).length,1);
});
test('readiness uses actual counts and refuses invented out of range values',()=>{
 assert.match(readinessMeter(1,6),/max="6" value="1"/);
 assert.throws(()=>readinessMeter(7,6));
 assert.match(renderGrowthExperience(),/command-readiness/);
});
test('architect, guest and founder retain preview boundary',()=>{
 const a=renderArchitectStudio('collection=heritage&view=compare&device=mobile');assert.match(a,/Editorial inspiration/);assert.doesNotMatch(a,/account\/register\?collection=heritage/);assert.match(renderArchitectStudio("collection=heritage",{accountEnabled:true}),/account\/register\?collection=heritage/);assert.doesNotMatch(a,/method="post"/);
 const g=renderGuestExperience(guestPreviewState(),{room:{label:'204',dnd:false},request:null,catalog:[]});assert.match(g,/Editorial inspiration/);assert.match(g,/No live hotel or guest data/);
 const f=renderFounderSovereign([],()=>'<button>Preview</button>');assert.equal((f.match(/No concepts in this stage/g)||[]).length,4);assert.match(f,/Not connected/);
});
