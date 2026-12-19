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
 assert.deepEqual(v.counts,{confirmed:1,completed:1,cancelled:1,requested:1});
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
