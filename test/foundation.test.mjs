import test from 'node:test';
import assert from 'node:assert/strict';
import {createFoundation,createHotelDNA} from '../src/foundation.mjs';
const a={userId:'owner-a'},b={userId:'owner-b'},staff={userId:'staff'},manager={userId:'manager'};
const dna={name:'Ivory',city:'Tbilisi',country:'GE',currency:'GEL',timezone:'Asia/Tbilisi',locale:'en',roomCount:25};
const spec={collection:'signature',pages:[{slug:'home',title:'Welcome',body:'A quiet stay.'}]};
function setup(){const f=createFoundation(),x=f.bootstrap(a,'A',dna).property,y=f.bootstrap(b,'B',{...dna,name:'Metro'}).property;return {f,x,y}}
test('validates Hotel DNA',()=>{assert.throws(()=>createHotelDNA({...dna,timezone:'unknown'}));assert.throws(()=>createHotelDNA({...dna,roomCount:0}));assert.throws(()=>createHotelDNA({...dna,locale:'xx'}));assert.equal(createHotelDNA(dna).currency,'GEL')});
test('owner cannot access another property',()=>{const {f,x,y}=setup();assert.throws(()=>f.getHotel(a,y.id),/Access denied/);assert.throws(()=>f.updateHotel(b,x.id,dna),/Access denied/);assert.throws(()=>f.getHotel(null,x.id),/Access denied/);assert.equal(f.getHotel(a,x.id).dna.name,'Ivory')});
test('staff permissions and property scope',()=>{const {f,x,y}=setup();f.grant(a,x.id,'staff','housekeeping');assert.equal(f.getHotel(staff,x.id).id,x.id);assert.throws(()=>f.getHotel(staff,y.id));assert.throws(()=>f.updateHotel(staff,x.id,dna));assert.throws(()=>f.grant(staff,x.id,'intruder','manager'));assert.throws(()=>f.grant(a,x.id,'intruder','owner'));assert.throws(()=>f.grant(a,x.id,'staff','manager'))});
test('draft versioning prevents stale writes and tenant access',()=>{const {f,x,y}=setup();f.grant(a,x.id,'manager','manager');assert.equal(f.saveDraft(manager,x.id,spec).version,1);assert.throws(()=>f.saveDraft(a,x.id,spec,0),/Version conflict/);assert.throws(()=>f.saveDraft(a,y.id,spec));assert.throws(()=>f.getDraft(b,x.id));assert.equal(f.saveDraft(a,x.id,spec,1).version,2)});
test('draft rejects invalid duplicate routes and arbitrary collections',()=>{const {f,x}=setup();assert.throws(()=>f.saveDraft(a,x.id,{...spec,collection:'unknown'}));assert.throws(()=>f.saveDraft(a,x.id,{...spec,pages:[...spec.pages,...spec.pages]}));assert.equal(f.getDraft(a,x.id),null)});
test('read results are detached and audit isolated',()=>{const {f,x,y}=setup();const view=f.getHotel(a,x.id);view.dna.name='tampered';assert.equal(f.getHotel(a,x.id).dna.name,'Ivory');f.saveDraft(a,x.id,spec);assert.equal(f.getAudit(a,x.id).length,2);assert.equal(f.getAudit(b,y.id).length,1);assert.throws(()=>f.getAudit(b,x.id))});
