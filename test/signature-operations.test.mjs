import test from 'node:test';
import assert from 'node:assert/strict';
import {renderGrowthExperience} from '../src/growth-experience.mjs';
import {renderGrowth} from '../src/factory-growth-view.mjs';
import {conceptFor} from '../src/acquisition.mjs';
import {staffExperiencePage} from '../src/staff-experience-adapter.mjs';
import {reviewCenter} from '../src/review-center.mjs';

test('W04 · demo separates readiness, simulation, attribution and priorities',()=>{
 for(const [view,label] of Object.entries({overview:'Structural checks',seo:'Search preview',discovery:'Simulation',direct:'Sample ledger',report:'Suggested priorities'})){
  const html=renderGrowthExperience('view='+view);
  assert.ok(html.includes('<strong>'+label+'</strong>'));
  assert.match(html,/Live search and analytics are not connected/);
  if(view==='seo'||view==='discovery'){
   assert.match(html,/>Preview<\/label>.*>Insights<\/label>/s);
   assert.match(html,/Not measured|Not connected/);
  }
  if(view==='report')assert.ok(html.indexOf('Your prioritized action plan')<html.indexOf('Owner report'));
 }
});

test('W04 · private overview respects scoped evidence and flags historical imports',()=>{
 const id='11111111-1111-4111-8111-111111111111',now=Date.UTC(2026,11,24);
 const hotel={id,dna:{name:'Fixture',city:'Tbilisi',country:'GE',locale:'en',currency:'GEL',roomCount:12,timezone:'Asia/Tbilisi'}};
 const draft={propertyId:id,version:3,...conceptFor(hotel.dna,'signature')};
 const render=evidence=>renderGrowth({hotel,draft,view:'overview',now,evidence});
 const sample=days=>({propertyId:id,api:{propertyId:id,completedAt:now-days*86400000,comparable:0}});
 assert.match(render(),/AI visibility<\/strong> Not measured/);
 assert.match(render(sample(1)),/AI visibility<\/strong> Unverified API sample/);
 assert.match(render(sample(9)),/AI visibility<\/strong> Historical only/);
 assert.throws(()=>render({...sample(1),propertyId:'other'}),/scope mismatch/);
});

test('W05–06 · task progress and room privacy follow the current role projection',()=>{
 const page=q=>staffExperiencePage('role='+q).html;
 assert.match(page('reception'),/>Arrival<.*>Departure</s);
 for(const role of ['housekeeping','maintenance']){
  const active=page(role+'&step=1');
  assert.match(active,/aria-current="step".*Accepted/s);
  assert.match(active,/Preview start/);
  const blocked=page(role+'&step=1&dnd=1');
  assert.match(blocked,/Do not enter/);
  assert.doesNotMatch(blocked,/Preview start|Preview completion|method="post"/);
  assert.doesNotMatch(page(role+'&step=3'),/Preview completion/);
 }
 assert.doesNotMatch(page('manager'),/Preview start|Preview acceptance/);
});

test('W07 · presentation routes remain separate from role destinations',()=>{
 const review=role=>reviewCenter({role,roles:['housekeeping'],projects:[],team:role?[{id:'fixture',name:'Example',desk:true}]:[],csrf:'fixture'});
 const login=review(null);
 assert.match(login,/type="password" required/);
 assert.doesNotMatch(login,/href="\/team/);
 const staff=review('housekeeping');
 assert.match(staff,/href="\/team\/fixture"/);
 assert.doesNotMatch(staff,/\/team\/fixture\/rooms|\/studio\/inbox|\/review\/link/);
 assert.match(staff,/<details class="review-demo">.*\/guest-demo\?view=card/s);
 assert.match(review('reception'),/\/team\/fixture\/rooms/);
});
