import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderTransformationComparison} from '../src/grand-arrival.mjs';
import {renderLivingArchitect} from '../src/landing-intelligence.mjs';
import {renderArchitectStudio,studioState} from '../src/architect-studio.mjs';
import {designProfile} from '../src/design-engine.mjs';
test('I06 transformation contrasts three distinct reference journeys in each state',()=>{
 const h=renderTransformationComparison();
 assert.equal((h.match(/class="im-flow-row"/g)||[]).length,6);
 for(const t of ['Website inquiry','Reserve review','Guest message','Synapse request','Separate notes','Service workboard'])assert.ok(h.includes(t));
 assert.match(h,/not live inter-system traffic/);
 assert.match(h,/href="\/booking-demo"/);assert.match(h,/href="\/workspace-demo"/);
});
test('I06 landing Architect retains all direction controls and independent responsive workspace modes',()=>{
 const h=renderLivingArchitect();
 for(const id of ['brief','preview','design']){
  assert.ok(h.includes('id="im-architect-'+id+'"'));
  assert.ok(h.includes('for="im-architect-'+id+'"'));
 }
 assert.equal((h.match(/class="im-design-canvas"/g)||[]).length,3);
 assert.equal((h.match(/name="li-architect"[^>]* checked>/g)||[]).length,1);
 assert.equal((h.match(/name="im-architect-mode"[^>]* checked>/g)||[]).length,1);
 assert.match(h,/No live AI response/);assert.doesNotMatch(h,/<script|method="post"/);
});
test('I06 full studio inspector reflects validated collection, draft and view state',()=>{
 const q='collection=heritage&page=rooms&layout=gallery&title=New+heading&device=mobile&view=compare';
 const s=studioState(q),h=renderArchitectStudio(q),profile=designProfile(s.collection,s.layout);
 assert.match(h,/class="im-studio-inspector"/);assert.match(h,/Modified locally/);
 for(const k of ['paper','ink','primary','accent'])assert.ok(h.includes(profile[k]));
 assert.match(h,/data-media-key="classicRoom"/);
 for(const id of ['brief','preview','design'])assert.ok(h.includes('for="im-full-'+id+'"'));
 assert.equal((h.match(/class="studio-device studio-mobile"/g)||[]).length,2);
 assert.match(h,/No AI generation/);assert.doesNotMatch(h,/<script|method="post"/);
});
test('I06 responsive styles retain distinct workspace modes and three-column desktop grid',async()=>{
 const css=(await readFile(new URL('../public/styles.css',import.meta.url),'utf8')).split('/* IMPERIAL I06')[1];
 for(const id of ['brief','preview','design']){
  assert.ok(css.includes('#im-architect-'+id+':checked'));
  assert.ok(css.includes('#im-full-'+id+':checked'));
 }
 assert.match(css,/@media\(min-width:1200px\)/);
 assert.match(css,/@media\(max-width:699px\)/);
});
