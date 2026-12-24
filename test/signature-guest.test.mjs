import test from 'node:test';
import assert from 'node:assert/strict';
import {guestExperiencePage} from '../src/guest-experience-adapter.mjs';
import {guestPreviewState,renderGuestExperience} from '../src/guest-experience.mjs';
import {renderReserveForm} from '../src/reserve-experience.mjs';
import {renderStay} from '../src/unity-workspace.mjs';
import {renderPrivilegeCard} from '../src/signature-return.mjs';

async function preview(query){
 const {html,status}=await guestExperiencePage('view='+query);
 assert.equal(status,200);
 return html;
}
test('S09 return views never display active room controls, service history or personal claims',async()=>{
 for(const view of ['farewell','card','privileges','return','collection','cedar']){
  const h=await preview(view+'&service=cleaning&step=4&item=transfer&dnd=1&guest=VisitorX');
  assert.equal(h,await preview(view));
  assert.match(h,/noindex,nofollow/);
  assert.match(h,/Restart demo/);
  assert.equal(h.match(/aria-current="page"/g)?.length,1);
  assert.doesNotMatch(h,/Room 204|VisitorX|Do not disturb|service=|[?&]step=|href="\/stay|guestId|Wallet|<script|<canvas|\d+%/);
 }
 assert.equal(guestPreviewState('view=__proto__').view,'home');
});

test('S09 farewell, card, privileges and return lead to the existing date selector',async()=>{
 const home=await preview('home');
 for(const view of ['farewell','card'])assert.ok(home.includes('href="/guest-demo?view='+view+'"'));
 assert.match(await preview('farewell'),/Until we meet again\.[^]*view=card">View my privileges/);
 const card=await preview('card');
 assert.ok(card.includes(renderPrivilegeCard()));
 assert.match(card,/view=privileges">Explore privileges/);
 assert.match(await preview('privileges'),/No active offers[^]*view=return">Request your next stay/);
 const back=await preview('return');
 assert.ok(back.includes(renderReserveForm()));
 assert.match(back,/No member rate applies/);
});

test('S09 both fictional cards link to their own hotel and Cedar Vale cannot request an Ivory House rate',async()=>{
 const collection=await preview('collection');
 assert.match(collection,/view=privileges"[^]*View Ivory House privileges/);
 assert.match(collection,/view=cedar"[^]*View Cedar Vale privileges/);
 const cedar=await preview('cedar');
 assert.match(cedar,/No active offers[^]*Cedar Vale/);
 assert.doesNotMatch(cedar,/Ivory House|view=return|booking-demo/);
});

test('G03–06 catalogue and guide respect the supplied services and preserve a request during review',async()=>{
 const blank={room:{label:'204',dnd:false},catalog:[],breakfast:'Breakfast details'};
 for(const view of ['dining','hotel','concierge']){
  const h=renderGuestExperience(guestPreviewState('view='+view),blank);
  assert.doesNotMatch(h,/Preview service|Explore breakfast|GEL|Airport transfer/);
 }
 const guide=await preview('hotel&service=towels&step=2');
 assert.match(guide,/service=towels[^"]*step=2[^"]*item=breakfast[^"]*#service-review">Explore breakfast/);
 const order=await preview('dining&service=towels&step=2&item=transfer&quantity=2');
 assert.match(order,/name="service" value="towels"/);
 assert.match(order,/name="step" value="2"/);
 assert.match(order,/GEL 130\.00/);
 assert.doesNotMatch(order,/method="post"/i);
 for(const [query,state] of [['','empty'],['&step=1','pending'],['&step=3','active'],['&step=4','completed'],['&step=4&dnd=1','paused']]){
  assert.ok((await preview('requests'+query)).includes('data-phase="'+state+'"'));
 }
});

test('G07 private orders only link from enabled stays, never to the membership study',()=>{
 const stay=services=>renderStay({room:{label:'A',version:1,dnd:false},requests:[]},'test',null,null,{services});
 assert.match(stay(true),/href="\/stay\?view=services#orders">View hotel orders/);
 assert.doesNotMatch(stay(false),/view=services/);
 assert.doesNotMatch(stay(true),/guest-demo|Ivory House|Cedar Vale/);
});
