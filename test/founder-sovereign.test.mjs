import test from 'node:test';import assert from 'node:assert/strict';
import {createPresentationStore} from '../src/presentation-store.mjs';
import {createCommercialBridge} from '../src/commercial-bridge.mjs';
import {renderFounderSovereign} from '../src/founder-sovereign.mjs';
const id='10000000-0000-4000-8000-000000000009',actor={userId:id};
const input={requestId:id,name:'Sample',hotel:'Hotel',email:'sample@example.invalid',size:'medium',goal:'growth',consentScope:'presentation_contact',privacyVersion:'request-v1'};
function pool(result,failCommit=false){const calls=[];return {calls,connect:async()=>({query:async(sql,args)=>{calls.push([sql,args]);if(sql.endsWith('AS isolated'))return {rows:[{isolated:true}]};if(sql==='COMMIT'&&failCommit)throw Error('commit failure');return {rows:[{result}]}},release:discard=>calls.push(['release',discard])})}}
test('intake receipt only after committed transaction',async()=>{const p=pool({persisted:true,requestId:id});assert.equal((await createPresentationStore(p).save(input)).persisted,true);assert.equal(p.calls[1][0],'SET LOCAL ROLE atl_intake_executor');assert.equal(p.calls.at(-2)[0],'COMMIT');const bad=pool({persisted:true,requestId:id},true);await assert.rejects(createPresentationStore(bad).save(input));assert.deepEqual(bad.calls.at(-1),['release',true]);await assert.rejects(createPresentationStore(p).save({...input,consentScope:'other'}))});
test('founder bridge uses scoped calls',async()=>{const p=pool([]),b=createCommercialBridge(p);await b.presentations(actor);assert.ok(p.calls.some(x=>x[0].includes('sovereign_list')));assert.throws(()=>b.transitionPresentation(actor,id,{version:1,state:'paid'}));await b.transitionPresentation(actor,id,{version:1,state:'qualified'});assert.ok(p.calls.some(x=>x[0].includes('sovereign_transition')))});
test('founder layout escapes hotel data and does not fabricate paid metrics',()=>{const html=renderFounderSovereign([{dna:{name:'<script>',city:'Test',roomCount:12},status:'identified',collection:'signature'}],()=>'<button>Prepare private preview</button>');assert.doesNotMatch(html,/<script>/);assert.match(html,/Not connected/);assert.match(html,/Prepare private preview/)});

test('the generic transition cannot claim contact, skip consent evidence or accept extra fields',()=>{
 const p=pool([]),bridge=createCommercialBridge(p);
 for(const state of ['received','withdrawn','presentation_ready','contacted'])
  assert.throws(()=>bridge.transitionPresentation(actor,id,{state,version:2}),/Invalid presentation transition/);
 assert.throws(()=>bridge.transitionPresentation(actor,id,{version:2,state:'closed',evidence:id}),/Invalid presentation transition/);
 assert.equal(p.calls.length,0);
});
