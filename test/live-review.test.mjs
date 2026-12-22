import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reviewCenter} from '../src/review-center.mjs';
import {qrSvg} from '../src/qr.mjs';
import {createCollection} from '../src/private-collection/http.mjs';
import {preview} from '../src/private-collection/hotels.mjs';
import {verifySignaturePreview} from '../src/private-collection/signature-smoke.mjs';

const project={name:'A & <B>',id:'56583fa4-8643-42d4-9408-91bb81203d9a',version:5};
const render=(role,extra={})=>reviewCenter({role,roles:['owner','founder'],csrf:'challenge',projects:[],team:[],...extra});
test('Review: signed out shows the account form, no private IDs or actions',()=>{
 const html=render(null);
 assert.match(html,/name="csrf" value="challenge"/);
 assert.doesNotMatch(html,/studio\/project|studio\/inbox|review\/link/);
 assert.match(html,/href="\/review\/guest"/);
 assert.match(qrSvg('https://atelvian-review.onrender.com/review/guest'),/^<svg/);
});
test('Review: capabilities follow property scope, including new unbound drafts',()=>{
 const html=render('owner',{projects:[{...project,owner:true}],team:[project]});
 assert.match(html,/A &amp; &lt;B&gt;/);
 assert.match(html,/review\/link/);
 assert.match(html,/architect\?version=5/);
 assert.doesNotMatch(html,/\/rooms"|\/services"|studio\/command/);
 assert.doesNotMatch(render('manager',{projects:[project]}),/review\/link|\/owner\?version/);
 assert.match(render('founder'),/href="\/studio\/inbox"/);
 assert.match(render('founder'),/href="\/studio"/);
 assert.match(render(null),/value="founder@review.invalid" selected/);
 assert.match(render(null),/Final Signature/);
});
test('Review: reception, management and housekeeping have distinct destinations',()=>{
 const team=[{...project,desk:true}];
 const desk=render('reception',{team});
 assert.match(desk,/\/reservations"/);
 assert.doesNotMatch(desk,/\/concierge"/);
 assert.match(render('manager',{team}),/\/concierge"/);
 assert.doesNotMatch(render('housekeeping',{team}),/\/rooms"|\/services"|\/concierge"/);
});
test('Review: Final Signature public fixture works against #128 domain modules',async()=>{
 assert.ok(await verifySignaturePreview(createCollection({root:''}),preview)>=451);
});
