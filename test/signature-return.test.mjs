import test from 'node:test';
import assert from 'node:assert/strict';
import {renderFlagship} from '../src/experience.mjs';
import {renderReturnJourney} from '../src/signature-return.mjs';
import {renderCommercialPage} from '../src/commercial-experience.mjs';
import {renderLivingHotel} from '../src/living-hotel.mjs';
import {publicPlans} from '../src/public-offers.mjs';
import {renderRequestPage} from '../src/welcome-experience.mjs';

test('S05 links each native control to one preview and keeps checkout separate from active service',()=>{
 const h=renderReturnJourney();
 const keys=['welcome','farewell','card','privileges','return','collection'];
 assert.deepEqual([...h.matchAll(/id="av-step-(\w+)"/g)].map(m=>m[1]),keys);
 assert.equal((h.match(/ checked>/g)||[]).length,1);
 for(const key of keys){
  for(const attr of ['id','aria-controls'])assert.equal(h.split(attr+'="av-view-'+key+'"').length,2);
  assert.ok(h.includes('for="av-step-'+key+'"'));
 }
 assert.match(h,/No membership has been issued or saved/);
 assert.match(h,/no active offers/i);
 assert.match(h,/One fictional hotel/);
 assert.deepEqual([...h.matchAll(/<a [^>]*href="([^"]+)"/g)].map(m=>m[1]),['/booking-demo']);
 assert.doesNotMatch(h,/<script|<form|\d+%|guestId|\/guest-demo|[?&]token=/i);
});

test('S05 retains eight supplemental chapters and a quote-independent scenario',()=>{
 const h=renderFlagship('view=roi&directCostRate=1&extraMonthlyCost=21');
 assert.equal((h.match(/<details class="av-chapter"/g)||[]).length,8);
 assert.ok(h.includes('<details class="av-chapter" open><summary>Model your direct booking costs'));
 const roi=h.slice(h.indexOf('<section id="l16"'),h.indexOf('<section id="l12"'));
 assert.match(roi,/Modeled gross commission difference/);
 assert.match(roi,/Other monthly costs \$21/);
 assert.doesNotMatch(roi,/Proposed Professional tariff|\$[\d,]+\/month|NaN|undefined/);
 assert.equal((h.match(/id="membership-card"/g)||[]).length,1);
});

test('S05 all plan pairs compare proposed features without publishing unapproved fees',()=>{
 for(const from of publicPlans)for(const to of publicPlans){
  const page=renderCommercialPage('/pricing','from='+from.id+'&to='+to.id);
  assert.ok(page.includes('<h4>'+from.name+' to '+to.name+'</h4>'));
  assert.ok(page.includes('href="#offer-'+to.id+'"'));
  assert.equal(page.includes('same plan twice'),from===to);
  assert.doesNotMatch(page,/\$[0-9]|method="post"/i);
  for(const term of ['One-time implementation','Monthly subscription','add-ons','support','hosted','domain','owns'])assert.ok(page.includes(term));
 }
});

test('S05 invitation respects existing form availability and has no premature receipt',()=>{
 for(const enabled of [false,true]){
  const h=renderRequestPage({enabled});
  assert.match(h,/PRIVATE INVITATION/);
  assert.equal(h.includes('<form method="post" action="/request-demo"'),enabled);
  assert.doesNotMatch(h,/REQUEST RECEIVED/);
 }
});

test('SM03 six numbered hotspots share the six room detail destinations',()=>{
 const rooms=['facade','reception','room','service','command','identity'];
 const h=renderLivingHotel();
 const links=[...h.matchAll(/<a href="([^"]+)" aria-label="[^"]+ · Open demo" title="[^"]+">0(\d)<\/a>/g)];
 assert.equal(links.length,rooms.length);
 links.forEach(([,url,num],i)=>{
  assert.equal(Number(num),i+1);
  assert.ok(renderLivingHotel('space='+rooms[i]).includes('class="ga-button" href="'+url+'"'));
 });
});
