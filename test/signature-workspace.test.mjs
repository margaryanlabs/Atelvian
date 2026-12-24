import test from 'node:test';
import assert from 'node:assert/strict';
import {collections} from '../src/collections.mjs';
import {renderArchitectStudio,studioState} from '../src/architect-studio.mjs';
import {brandStudy,previewSizes} from '../src/signature-workspace.mjs';
import {createOwnerExperience} from '../src/owner-experience.mjs';

test('W01–02 a single scoped owner navigation leads from pulse to actionable details',async()=>{
 const owner=createOwnerExperience();
 const {html}=await owner.page();
 assert.equal(html.match(/aria-label="Owner workspace"/g)?.length,1);
 assert.equal(html.match(/aria-current="page"/g)?.length,1);
 assert.doesNotMatch(html,/im-owner-quick|href="\/studio|method="post"/);
 assert.match(html,/aria-controls="av-sections"/);
 assert.match(html,/Hotel pulse[^]*Registered rooms[^]*What needs your attention[^]*Confirmed booking value/);
 assert.match(html,/view=operations&amp;queue=requested#workboard/);
 const membership=await owner.page('view=membership');
 assert.match(membership.html,/href="\/pricing"/);
 assert.doesNotMatch(membership.html,/\$[0-9]|guest-demo\?view=card/);
});

test('W03 four preview widths preserve the current heading, page and brief',()=>{
 const h=renderArchitectStudio('collection=signature&page=rooms&title=Quiet+suite&goal=direct&view=compare');
 const nav=h.match(/<nav aria-label="Preview device">([^]*?)<\/nav>/)[1];
 const devices=[...nav.matchAll(/href="([^"]+)"/g)].map(m=>{
  const s=studioState(new URL(m[1].replaceAll('&amp;','&'),'https://example.test').search);
  assert.equal(s.slug,'rooms');
  assert.equal(s.title,'Quiet suite');
  assert.equal(s.brief.goal,'direct');
  assert.equal(s.view,'compare');
  return s.device;
 });
 assert.deepEqual(devices,['desktop','tablet','mobile','fold']);
 assert.equal(studioState('device=<test>&view=invalid').device,'desktop');
});

test('M05 card preview uses the selected fictional hotel, independently of the edited page title',()=>{
 for(const c of collections){
  const html=renderArchitectStudio('device=fold&view=card&collection='+c.id+'&title=Edited');
  const device=html.match(/<article class="studio-device studio-fold">([^]*?)<\/article>/)[1];
  assert.ok(device.includes(c.hotel));
  assert.equal(device.includes('/guest-demo?view=farewell'),c.id==='signature');
  assert.doesNotMatch(device,/Edited|method="post"|<script|<canvas|<iframe/);
  assert.doesNotMatch(html,/\/account\/register/);
 }
 assert.match(renderArchitectStudio('view=card',{accountEnabled:true}),/\/account\/register/);
});

test('W03 private study escapes supplied identity and adds no publishing form or external destination',()=>{
 const privateStudy=brandStudy('A <suite> & B');
 assert.match(privateStudy,/A &lt;suite&gt; &amp; B/);
 assert.doesNotMatch(privateStudy+previewSizes(),/<suite>|<form|href=|src=|Ivory House|guest-demo|method=/);
 assert.equal(previewSizes().match(/name="av-frame"/g)?.length,4);
});
