import test from 'node:test';
import assert from 'node:assert/strict';
import {portfolioBridge,portfolioPage,renderPortfolio} from '../src/founder-portfolio.mjs';
const id='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222';
test('founder catalog uses a bounded server-selected query and explicit founder check',()=>{
 let calls=0;
 const p=portfolioBridge((a,sql,args)=>{calls++;assert.match(sql,/meridian_is_founder/);assert.doesNotMatch(sql,/reservations|stay_access|guest|memberships|email|phone|contact|org_id/);assert.deepEqual(args,[48]);});
 for(const bad of [{page:0},{page:1.1},{page:'3'},{page:100001},{page:3,where:'x'},{}])assert.throws(()=>p({},null,bad));
 assert.throws(()=>p({},id,{page:3}));
 assert.equal(calls,0);p({},null,{page:3});assert.equal(calls,1);
 for(const q of ['page=1&page=2','page=01','page=-1','q=foo','page=100001'])assert.equal(portfolioPage(new URLSearchParams(q)),null);
 assert.equal(portfolioPage(new URLSearchParams('page=3')),3);
});
test('portfolio escapes data; only membership creates an editor link; never renders extra attributes',()=>{
 const h={id,name:'<script>alert(1)</script>',city:'Tbilisi',country:'GE',rooms:20,status:'preview',plan:'preview',email:'secret@example.invalid'};
 const snapshot={total:2,hotels:[h,{...h,id:other,name:'Unlinked'}]};
 const html=renderPortfolio(snapshot,1,[id],true);
 assert.match(html,/Hotel Factory/);assert.match(html,/CRM/);assert.match(html,/Platform settings/);
 assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script|secret@example.invalid/);
 assert.match(html,new RegExp('/studio/project/'+id));assert.doesNotMatch(html,new RegExp('/studio/project/'+other));
 assert.throws(()=>renderPortfolio({...snapshot,total:3},1));
 assert.throws(()=>renderPortfolio({total:2,hotels:[h,h]},1));
});
