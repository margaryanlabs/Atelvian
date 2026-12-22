import test from 'node:test';
import assert from 'node:assert/strict';
import {ownerBrief,ownerURL} from '../src/factory-owner.mjs';

const id='4e1092c7-0f04-4368-81c6-4dd022233fea';
const hotel={id,dna:{name:'Court <script>',city:'Tbilisi',currency:'GEL',roomCount:18,locale:'en',timezone:'Asia/Tbilisi'}};
const draft={propertyId:id,version:3,collection:'signature',pages:[{slug:'home',title:'Private title',body:'Sensitive copy'}]};
const profile={state:'active',propertyId:id,reviewedPages:['home','removed'],rooms:[{name:'Private suite'}],contacts:[{value:'private@example.org'}],slots:{}};
const booking={arrival:'2027-02-01',departure:'2027-02-03',currency:'GEL',total:12345,paid:3000,status:'confirmed',id:'SECRET'};
const data={
 propertyId:id,currency:'GEL',rooms:{total:3,ready:2,dirty:1,inspection:0,occupied:0},
 pulse:{scope:'property',asOf:'2027-01-01T22:15:00Z',summary:{total:4,open:3,completed:1,cancelled:0,overdue:1}},
 reservations:[booking,{...booking,status:'requested',paid:0},{...booking,status:'completed'},{...booking,status:'cancelled',paid:0}]
};
const read=(q='',s=data,p=profile,d=draft)=>ownerBrief(hotel,d,p,s,new URLSearchParams('version=3'+q));

test('owner summary reuses confirmed ledger semantics and exposes no raw identifiers or source notes',()=>{
 const v=read();
 assert.deepEqual(v.amounts,{confirmedCount:1,confirmedBookingValue:12345,cashRecorded:3000,outstanding:9345});
 assert.deepEqual(v.counts,{confirmed:1,completed:1,cancelled:1,requested:1,arrivals:0,departures:0,checkout:0,balance:1});
 assert.equal(v.reviewed,1);
 assert.match(v.asOf,/2 Jan 2027.*02:15/);
 assert.equal(v.rooms.total,3);
 assert.equal(v.declared,18);
 assert.equal(v.ledger.length,0);
 assert.doesNotMatch(JSON.stringify(v),/Sensitive|Private suite|private@|SECRET/);
 const closed=read('',{...data,reservations:[]},{...profile,state:'closed'});
 assert.equal(closed.reviewed+closed.categories+closed.contacts+closed.rowCount,0);
});
test('reservation filters and page bounds do not change the financial scope',()=>{
 const many={...data,reservations:[...Array(14).fill(booking),data.reservations[1]]};
 const v=read('&view=reservations&status=confirmed&page=2',many);
 assert.equal(v.ledger.length,2);
 assert.equal(v.pages,2);
 assert.equal(v.amounts.confirmedBookingValue,12345*14);
 assert.doesNotMatch(JSON.stringify(v),/SECRET/);
 assert.equal(ownerURL('/a',3,v.view,v.filter,v.page),'/a/owner?version=3&view=reservations&status=confirmed&page=2');
 for(const q of ['&version=3','&view=overview&page=1','&view=reservations&page=3','&status=confirmed','&view=reservations&status=other','&view=reservations&page=01','&view=finance','&actor=owner'])
  assert.equal(read(q,many).status,400);
 assert.equal(read('',data,profile,{...draft,version:4}).status,409);
});
test('owner view rejects wrong property, incomplete pulse, unsafe amounts and inconsistent room totals',()=>{
 for(const patch of [{propertyId:'other'},{currency:'AMD'},{rooms:{...data.rooms,total:7}},{pulse:{...data.pulse,scope:'assigned_tasks'}},{pulse:{...data.pulse,summary:{...data.pulse.summary,overdue:4}}},{reservations:null},{reservations:Array(501).fill(booking)},{reservations:Array(2).fill({...booking,total:Number.MAX_SAFE_INTEGER})}])
  assert.throws(()=>read('',{...data,...patch}));
 for(const patch of [{arrival:'2027-02-29'},{paid:99999},{status:'unknown'},{total:-1},{currency:'USD'}])
  assert.throws(()=>read('',{...data,reservations:[{...booking,...patch}]}));
 assert.throws(()=>read('',data,{...profile,propertyId:'other'}));
 assert.throws(()=>read('',data,profile,{...draft,propertyId:'other'}));
});

import {renderOwnerBrief} from '../src/factory-owner-view.mjs';
import {ownerMoney} from '../src/owner-command.mjs';

test('owner surfaces render only private navigation and escape hotel identity without echoing hidden material',()=>{
 for(const view of ['overview','reservations','property']){
  const html=renderOwnerBrief(read('&view='+view),profile);
  assert.match(html,/Court &lt;script&gt;/);
  assert.match(html,/noindex,nofollow/);
  assert.equal(html.match(/<h1>/g).length,1);
  assert.doesNotMatch(html,/workspace-demo|<script|<form|Sensitive copy|Private suite|private@|SECRET|undefined|QA private/);
  assert.ok([...html.matchAll(/href="([^"]+)"/g)].every(m=>m[1]==='#brief'||m[1].startsWith('/studio/')));
 }
});
test('ledger keeps exact minor units, labels the bounded window and separates empty results from zero',()=>{
 assert.equal(ownerMoney(Number.MAX_SAFE_INTEGER,'GEL'),'GEL 90071992547409.91');
 const empty=renderOwnerBrief(read('&view=reservations',{...data,reservations:[]}),profile);
 assert.match(empty,/No confirmed bookings/);
 assert.doesNotMatch(empty,/GEL 0.00/);
 const window=read('&view=reservations&page=42',{...data,reservations:Array(500).fill({...booking,total:0,paid:0})});
 assert.equal(window.ledger.length,8);
 const html=renderOwnerBrief(window,profile);
 assert.match(html,/Limited to the 500 latest reservations/);
 assert.match(html,/GEL 0.00/);
 assert.match(html,/Page 42 of 42/);
 assert.doesNotMatch(html,/>Next</);
});

test('daily links use the hotel day and exclude other statuses and settled balances',()=>{
 const arrival={...booking,arrival:'2027-01-02',paid:booking.total};
 const departure={...booking,arrival:'2026-12-30',departure:'2027-01-02'};
 const s={...data,reservations:[arrival,departure,{...arrival,status:'requested'},{...departure,status:'cancelled'}]};
 for(const [k,expected] of [['arrivals',arrival],['departures',departure],['balance',departure]]){
  const v=read('&view=reservations&status='+k,s);
  assert.equal(v.today,'2027-01-02');
  assert.equal(v.counts[k],1);
  assert.deepEqual(v.ledger.map(r=>r.arrival),[expected.arrival]);
 }
});

test('private inventory comparison preserves discrepancies and ambiguous names',()=>{
 const a={name:'Suite',guests:2,count:3,night:150};
 const r={name:' SUITE ',capacity:2,count:3,rate:15000};
 const review=(inventory,rooms=[a])=>read('&view=property',{...data,inventory},{...profile,inventory:true,rooms}).reconciliation.map(x=>x.issues);
 assert.deepEqual(review([r]),[[]]);
 assert.deepEqual(review([{...r,count:1,capacity:1,rate:15001}]),[['Room count','Capacity','Base rate']]);
 assert.deepEqual(review([r],[{...a,currency:'EUR'}]),[['Currency']]);
 assert.deepEqual(review([r,r]),[['Ambiguous name']]);
 assert.deepEqual(review([{...r,name:'Twin'}]),[['Category missing'],['Outside approved inventory']]);
 assert.deepEqual(review([r],[]),[]);
});

test('scheduled departure balances follow confirmed hotel dates across pages without changing overall amounts',()=>{
 const stay={...booking,arrival:'2028-02-28',departure:'2028-02-29'};
 const snapshot={...data,reservations:[...Array(13).fill(stay),{...stay,paid:stay.total},
  {...stay,status:'cancelled'},booking,{...stay,departure:'2028-03-03'}]};
 const v=read('&view=reservations&status=checkout&day=2028-02-29&page=2',snapshot);
 assert.equal(v.ledger.length,1);
 assert.equal(v.schedule.confirmedCount,13);
 assert.equal(v.counts.departures,14);
 assert.equal(v.schedule.outstanding,13*9345);
 assert.equal(v.amounts.outstanding,15*9345);
 assert.equal(v.schedule.previous,'2027-02-03');
 assert.equal(v.schedule.next,'2028-03-03');
 const html=renderOwnerBrief(v,profile);
 assert.match(html,/status=checkout&amp;day=2028-02-29">Previous/);
 assert.match(html,/status=departures&amp;day=2028-02-29/);
 assert.doesNotMatch(html,/status=balance&amp;day=|SECRET/);
});
test('date navigation rejects ambiguous or impossible selections and safely handles an empty hotel day',()=>{
 for(const q of ['status=arrivals&day=2027-02-29','status=departures&day=0000-01-01','status=checkout&day=2027-02-01&day=2027-02-02','status=balance&day=2027-02-01','day=2027-02-01'])
  assert.equal(read('&view=reservations&'+q).status,400);
 const v=read('&view=reservations&status=arrivals');
 assert.equal(v.schedule.day,v.today);
 assert.equal(v.schedule.next,booking.arrival);
 assert.match(renderOwnerBrief(v,profile),/No matching confirmed reservations/);
});

test('owner setup links follow the current property, locale, quality record and module without accepting destinations',()=>{
 const v=read();
 const pending=['profile','proposal','plan','facts','rights','inventory','services','operator'].map(target=>({target,label:target,key:'operations'}));
 v.onboarding={plan:'active',coverage:['<capacity>'],lang:'ru',pending,complete:false};
 const html=renderOwnerBrief(v,profile);
 for(const path of ['/profile','/proposal?version=3&amp;view=proposal&amp;lang=ru&amp;months=12',
  '/activation?version=3','/quality?version=3&amp;view=evidence#check-facts','/quality?version=3&amp;view=evidence#check-rights',
  '/owner?version=3&amp;view=property#inventory','/owner?version=3&amp;view=property#services',
  '/activation?version=3&amp;view=checks#operator-operations']){
  assert.ok(html.includes('href="'+v.base+path+'"'),path);
 }
 assert.match(html,/&lt;capacity&gt;/);
 assert.doesNotMatch(html,/<form|<capacity>|Private checks complete/);
 assert.doesNotMatch(renderOwnerBrief({...v,profileActive:false},profile),/#operator-|Pending onboarding checks/);
 assert.match(renderOwnerBrief({...v,onboarding:null},profile),/Onboarding review unavailable/);
});
