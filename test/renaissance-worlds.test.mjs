import test from 'node:test';import assert from 'node:assert/strict';
import {renderWebsiteShowcase,renderWorlds,renderReserveShowcase} from '../src/renaissance-worlds.mjs';
import {collections} from '../src/collections.mjs';
import {renderFlagship,estimateROI,renderROI} from '../src/experience.mjs';
import {reservePreview} from '../src/reserve-experience.mjs';
test('website preview switches known pages and viewport modes using native radio controls',()=>{
 const h=renderWebsiteShowcase();
 for(const id of ['home','rooms','restaurant','experiences','desktop','mobile']){assert.ok(h.includes('id="r2-web-'+id+'"'));assert.ok(h.includes('for="r2-web-'+id+'"'))}
 for(const p of ['home','rooms','restaurant','experiences'])assert.ok(h.includes('/demo/ivory-house?page='+p));
 assert.equal((h.match(/ checked>/g)||[]).length,3);assert.doesNotMatch(h,/<script|<iframe/);
});
test('all twelve collections remain linked and disclose shared photography',()=>{
 const h=renderWorlds(collections);assert.equal((h.match(/id="world-/g)||[]).length,12);
 for(const c of collections){assert.ok(h.includes('/demo/'+c.slug));assert.ok(h.includes('/welcome?collection='+c.id))}
 assert.match(h,/reused across some directions/);
});
test('reserve entry submits only sample dates and party size to existing validated quote flow',()=>{
 const h=renderReserveShowcase();assert.match(h,/method="get" action="\/booking-demo"/);for(const field of ['arrival','departure','guests'])assert.ok(h.includes('name="'+field+'"'));
 assert.doesNotMatch(h,/method="post"|name="email"|name="card"/);
 assert.equal(reservePreview('arrival=2027-01-01&departure=2027-01-04&guests=2&room=courtyard').total,26700);
});
test('direct economics reuse existing calculations and anchor to correct sections',()=>{
 const r=estimateROI({rooms:20,occupancy:50,adr:100,otaShare:50,shift:20,commission:15});
 assert.equal(r.saving,450);assert.equal(r.net,401);
 assert.match(renderROI('','l07'),/action="\/#l07"/);assert.match(renderROI(),/action="\/#l16"/);
 const h=renderFlagship();for(let i=1;i<=20;i++)assert.equal(h.split('id="l'+String(i).padStart(2,'0')+'"').length,2);
 assert.match(h,/r2-web-showcase/);assert.match(h,/av-selection/);assert.match(renderWorlds(collections),/magnum-world-gallery/);assert.match(h,/r2-reserve-stage/);assert.match(h,/r2-independence-scene/);
});
