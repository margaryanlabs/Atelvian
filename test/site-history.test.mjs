import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {compareSites,historyWindow,siteTimeline} from '../src/site-history.mjs';
import {normalizeSiteSpec} from '../src/site-spec.mjs';
import {createFoundationBridge} from '../src/foundation-bridge.mjs';

const p=randomUUID(),actor={userId:randomUUID()};
const section={id:randomUUID(),hidden:false,title:'Welcome',kind:'text',body:'By the lake'};
const home={slug:'home',title:'<Courtyard>',body:'Garden',sections:[section]};
const rooms={slug:'rooms',title:'Suites',body:'Terraces'};
const spec=pages=>normalizeSiteSpec({collection:'signature',pages});
const row=(version,spec)=>({version,propertyId:p,spec});
const rows=[row(14,spec([home,rooms])),row(2,spec([{...rooms,layout:'gallery'},
 {...home,sections:[{...section,hidden:true}],body:'Breakfast'}, {slug:'faq',title:'Guide',body:'Arrival'}]))];
const review=()=>compareSites(p,14,2,rows);

test('all versions are addressable in bounded pages with no raw copy in the list',()=>{
 assert.deepEqual(historyWindow(17,3),{first:1,last:1,pages:3});
 const entry={propertyId:p,version:1,at:null,title:'Hotel',collection:'signature',count:2,body:'secret'};
 const t=siteTimeline(p,17,3,[entry]);
 assert.equal(t.entries[0].body,undefined);
 for(const page of [0,-1,'2',1.3,4])assert.throws(()=>historyWindow(17,page));
 for(const x of [[],[entry,entry],[{...entry,version:2}],[{...entry,propertyId:randomUUID()}]])
  assert.throws(()=>siteTimeline(p,17,3,x));
});
test('comparison preserves direction, layout, order, hidden sections and additions',()=>{
 const v=review();
 assert.equal(v.count,3);
 assert.deepEqual(v.pages.map(r=>r.changes),[['Position','Layout'],['Position','Text','Sections'],['Added']]);
 assert.equal(v.pages[1].sections[0].source.hidden,true);
 assert.equal(v.pages[1].sections[0].current.hidden,false);
 assert.equal(v.stamp,review().stamp);
 assert.equal(compareSites(p,3,1,[row(3,rows[1].spec),row(1,rows[0].spec)]).pages.at(-1).changes[0],'Removed');
});
test('comparison fails closed on unknown data, mismatched property, source or saved head',()=>{
 for(const input of [[...rows].reverse(),[rows[0]], [rows[0],{...rows[1],propertyId:randomUUID()}],
  [rows[0],row(2,{...rows[1].spec,extra:true})],[rows[0],row(2,{...rows[1].spec,schemaVersion:3})]])
  assert.throws(()=>compareSites(p,14,2,input));
 assert.throws(()=>compareSites(p,14,14,rows));
 const other=randomUUID();
 assert.notEqual(compareSites(other,14,2,rows.map(r=>({...r,propertyId:other}))).stamp,review().stamp);
});
test('content, section order and collection changes invalidate the restore decision',()=>{
 const alternative=structuredClone(rows);
 alternative[0].spec.pages[0].body='New';
 assert.notEqual(compareSites(p,14,2,alternative).stamp,review().stamp);
 const same=[rows[0],row(2,structuredClone(rows[0].spec))];
 assert.equal(compareSites(p,14,2,same).changed,false);
 same[1].spec.collection='alpine';
 assert.equal(compareSites(p,14,2,same).changed,true);
 const second={...section,id:randomUUID()};
 const order=compareSites(p,3,1,[row(3,spec([{...home,sections:[section,second]}])),row(1,spec([{...home,sections:[second,section]}]))]);
 assert.deepEqual(order.pages[0].sections.map(s=>[s.from,s.to]),[[2,1],[1,2]]);
});
function bridge(input=rows){
 const writes=[];
 const pool={connect:async()=>({release(){},query:async(sql,args)=>{
  if(sql.includes('WITH saved'))writes.push(args);
  return {rows:[{result:sql.includes('WITH saved')?{propertyId:p,version:15}:input}]};
 }})};
 return {api:createFoundationBridge(pool),writes};
}
test('only the stored snapshot can be restored after confirmation and a matching comparison',async()=>{
 const {api,writes}=bridge();
 const input={version:14,source:2,confirm:true,stamp:review().stamp};
 for(const patch of [{confirm:false},{confirm:'true'},{stamp:'0'.repeat(64)},{source:14},{spec:rows[0].spec},{role:'owner'}])
  await assert.rejects(api.restore(actor,p,{...input,...patch}));
 assert.equal(writes.length,0);
 assert.equal((await api.restore(actor,p,input)).version,15);
 assert.deepEqual(JSON.parse(writes[0][3]),rows[1].spec);
});
test('restoring identical versions is a no-op and never creates an audit event',async()=>{
 const {api,writes}=bridge([rows[0],row(2,rows[0].spec)]);
 const input={version:14,source:2};
 const v=await api.compare(actor,p,input);
 await assert.rejects(api.restore(actor,p,{...input,stamp:v.stamp,confirm:true}));
 assert.equal(writes.length,0);
});

import {historyRequest,historySelection} from '../src/factory-history.mjs';
import {renderComparison} from '../src/factory-history-view.mjs';
test('URL choices reject draft mismatch, duplicate versions, ambiguous modes and non-canonical input',()=>{
 const read=q=>historySelection(new URLSearchParams(q),14);
 for(const q of ['page=0','page=03','page=3','source=-1','source=14','source=1&page=1','preview=home',
  'version=14','source=4&source=2','source=4&preview=../','source=4&preview=','grant=true'])
  assert.equal(read('version=14&'+q).status,400);
 assert.equal(read('version=13').status,409);
 assert.equal(read('version=14&source=1&preview=home').preview,'home');
 assert.equal(read('version=14&page=2').page,2);
});
test('comparison escapes hotel and historical copy, omits no-op actions and never posts site data',()=>{
 const hotel={id:p,dna:{name:'Hotel & Lake'}};
 const html=renderComparison(hotel,review(),'session');
 assert.match(html,/Hotel &amp; Lake/);
 assert.match(html,/&lt;Courtyard&gt;/);
 assert.match(html,/Hidden/);
 assert.match(html,/Visible/);
 assert.doesNotMatch(html,/name="(?:spec|source|body|title)"|<Courtyard>/);
 assert.match(html,/Save as V15/);
 const same=compareSites(p,14,2,[rows[0],row(2,rows[0].spec)]);
 assert.doesNotMatch(renderComparison(hotel,same,'session'),/<form/);
});
test('owner role is checked again on POST and preview cannot inherit historical media or copy permissions',async()=>{
 const calls=[];
 const hotel={id:p,dna:{name:'Juniper',city:'Tbilisi',locale:'en',currency:'GEL',country:'GE'}};
 let owner=true;
 const call=async k=>{
  calls.push(k);
  return {'owner.access':owner,'hotel.get':hotel,'site.get':{...rows[0].spec,propertyId:p,version:14},'site.compare':review()}[k];
 };
 const request=(query,form)=>historyRequest({id:p,params:new URLSearchParams('version=14&source=2'+query),call,form,
  profiles:{inspect:async()=>({state:'unavailable'})},csrf:'test',res:{setHeader(){}},
  failure:status=>({status}),send:(status,body)=>({status,body})});
 const old=await request('&preview=home',null);
 assert.equal(old.status,200);
 assert.match(old.body,/Historical preview/);
 assert.doesNotMatch(old.body,/<img|Copy reviewed|<form|\/website\?/);
 assert.equal((await request('&preview=missing',null)).status,404);
 assert.equal((await request('',{confirm:'yes',stamp:review().stamp,spec:'untrusted'})).status,400);
 owner=false;
 assert.equal((await request('',{confirm:'yes',stamp:review().stamp})).status,403);
 assert.equal(calls.includes('site.restore'),false);
});

import {renderHistory} from '../src/factory-history-view.mjs';
test('PostgreSQL UTC timestamps are shown in the hotel timezone, including a day rollover',()=>{
 const date='2026-12-01T21:34:30.015+00:00';
 const entry={propertyId:p,version:1,at:date,title:'Hotel',collection:'signature',count:2};
 const v=siteTimeline(p,1,1,[entry]);
 const html=renderHistory({id:p,dna:{name:'Court',city:'Tbilisi',timezone:'Asia/Tbilisi'}},rows[0].spec,v,null);
 assert.match(html,/2 Dec 2026, 01:34/);
 assert.match(html,/Your first draft is saved/);
 assert.doesNotMatch(html,/Compare V1|<form/);
});
