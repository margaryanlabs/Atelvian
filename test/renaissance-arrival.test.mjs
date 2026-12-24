import test from 'node:test';
import assert from 'node:assert/strict';
import {renderArrival,renderTransformation,arrivalPhoto} from '../src/grand-arrival.mjs';
import {renderFlagship} from '../src/experience.mjs';
test('renaissance hero has responsive credited imagery, known destinations and original fallback',()=>{
 const h=renderArrival({fallback:'<svg></svg>',link:(url,label)=>'<a href="'+url+'">'+label+'</a>'});
 assert.match(h,/id="l01"/);assert.match(h,/<svg><\/svg>/);assert.match(h,/fetchpriority="high"/);assert.match(h,/referrerpolicy="no-referrer"/);
 assert.ok(h.includes(arrivalPhoto.source));assert.match(h,/Architectural inspiration/);assert.match(h,/Roberto Nickson/);
 for(const path of ['/welcome','/experience','#magnum-product'])assert.ok(h.includes('href="'+path+'"'));
 assert.doesNotMatch(h,/<script|<form/);
});
test('transformation links to actual preview experiences',()=>{
 const h=renderTransformation();for(const path of ['/composer-demo','/guest-demo','/growth-demo'])assert.ok(h.includes('href="'+path+'"'));
});
test('all twenty existing scenes and four featured collection links survive renaissance',()=>{
 const h=renderFlagship();for(let i=1;i<=20;i++)assert.equal(h.split('id="l'+String(i).padStart(2,'0')+'"').length,2);
 assert.equal((h.match(/id="world-/g)||[]).length,4);
 assert.match(h,/ren-header-actions/);assert.match(h,/ren-transform/);assert.match(h,/External evidence source not connected/);assert.match(h,/noindex,nofollow/);
});
