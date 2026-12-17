import test from 'node:test';
import assert from 'node:assert/strict';
import {editorialMediaAudit,editorialCollectionBoard,editorialMediaCatalog} from '../src/collections-royale.mjs';
test('M04.3 audit accounts for every role, source status and shared assignment without implying readiness',()=>{
 const a=editorialMediaAudit();
 assert.equal(a.catalogCount,35);
 assert.equal(a.assignments,48);
 assert.equal(a.worlds.length,12);
 assert.ok(a.worlds.every(w=>w.distinct===4));
 assert.deepEqual(a.missingKeys,[]);
 assert.deepEqual(a.roles.map(x=>[x.role,x.distinct]),[['Identity',12],['Interior',12],['Dining inspiration',6],['Architectural setting',8]]);
 assert.equal(a.sourcePagePendingImage,14);
 assert.equal(a.productionApproval,'not established');
 assert.equal(a.shared.reduce((n,x)=>n+x.count-1,0),a.assignments-a.assignedDistinct);
 const catalog=new Map(editorialMediaCatalog().map(x=>[x.key,x]));
 for(const [world,role,key] of [['desert','Architectural setting','desertCourt'],['alpine','Architectural setting','alpineSetting'],['imperial','Dining inspiration','grandDining'],['signature','Dining inspiration','warmDining'],['nordic','Dining inspiration','timberDining'],['avant-garde','Dining inspiration','sculpturalDining']]){
  assert.equal(editorialCollectionBoard(world).find(x=>x.role===role).key,key);
  assert.equal(catalog.get(key).imageCheck,'pending');
 }
});
