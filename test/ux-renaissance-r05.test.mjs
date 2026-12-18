import test from 'node:test';
import assert from 'node:assert/strict';
import {guestPreviewState} from '../src/guest-experience.mjs';
import {guestExperiencePage,replayGuestExperience} from '../src/guest-experience-adapter.mjs';
import {careStages,careReplayHandoff,guestTabs} from '../src/guest-presentation.mjs';

const route=(html,pattern)=>{
 const raw=html.match(pattern)?.[1];
 assert.ok(raw,pattern.toString());
 return new URL(raw.replaceAll('&amp;','&'),'https://example.test');
};
test('R05 guest navigation retains item, rating, room privacy, active stage and service draft',async()=>{
 for(const [view] of guestTabs){
  const {html,status}=await guestExperiencePage('view='+view+'&service=towels&step=4&rating=3&choice=maintenance&item=transfer&quantity=2');
  assert.equal(status,200);
  assert.match(html,/Room 204/);
  assert.equal(html.match(/<h1>/g)?.length,1);
  assert.doesNotMatch(html,/<script|method="post"|sample-owner|sample-maintenance/i);
  const links=[...html.match(/<nav class="stay-nav"[^]*?<\/nav>/)[0].matchAll(/href="([^"]+)"/g)];
  assert.equal(links.length,5);
  for(const [i,m] of links.entries()){
   const state=guestPreviewState(m[1].replaceAll('&amp;','&').split('?')[1]);
   assert.deepEqual(state,{view:guestTabs[i][0],service:'towels',step:4,rating:3,choice:'maintenance',item:'transfer',dnd:false,quantity:2});
  }
 }
 assert.equal(guestPreviewState('choice=constructor').choice,null);
});
test('R05 browsing a service keeps the completed replay until confirmation',async()=>{
 const {html}=await guestExperiencePage('view=home&service=cleaning&step=4&rating=5');
 const draft=route(html,/class="stay-tile" href="([^"]+choice=towels[^"]*)"/);
 const preview=await guestExperiencePage(draft.search);
 assert.match(preview.html,/id="selection"[^]*?<h2>Fresh towels<\/h2>/);
 assert.equal((await replayGuestExperience(guestPreviewState(draft.search))).request.rating,5);
 const track=route(preview.html,/href="([^"]+)">Track request/);
 assert.match((await guestExperiencePage(track.search)).html,/Sample rating: 5/);
 const next=route(preview.html,/href="([^"]+)">Confirm sample request/);
 const s=guestPreviewState(next.search);
 assert.equal(s.choice,null);
 assert.equal(s.service,'towels');
 assert.equal(s.rating,null);
 assert.equal((await replayGuestExperience(s)).request.status,'requested');
});
test('R05 only actual replay state can select a stage or a corresponding staff perspective',async()=>{
 for(const service of ['cleaning','maintenance','towels'])for(const dnd of [0,1])for(const step of [-1,0,1,2,3,4]){
  const {html,status}=await guestExperiencePage(new URLSearchParams({service,step,dnd,view:'requests'}));
  assert.equal(status,200);
  const blocked=dnd===1&&step>=0&&(service==='cleaning'||step>=3);
  const actual=blocked?-1:step;
  assert.equal((html.match(/aria-current="step"/g)||[]).length,actual<0?0:1);
  if(actual>=0)assert.ok(html.includes(careStages[actual][2]));
  const target=careReplayHandoff(service,actual,{dnd:!!dnd,blocked});
  if(target)assert.ok(html.includes(target.replaceAll('&','&amp;')));
  else assert.doesNotMatch(html,/\/staff-demo/);
  if(blocked)assert.doesNotMatch(html,/Preview next service update|Your room is ready|How was your service/);
 }
 const {html}=await guestExperiencePage('view=concierge&service=towels&step=2&choice=cleaning&dnd=1');
 assert.doesNotMatch(html,/Confirm sample request/);
 assert.equal(route(html,/href="([^"]+)">Review privacy settings/).hash,'#privacy');
});

test('R05 five native stage selectors, one timeline and corresponding guest deep links',async()=>{
 const {renderConciergeShowcase,renderGuestShowcase}=await import('../src/renaissance-guest.mjs');
 const h=renderConciergeShowcase();
 assert.equal(h.match(/class="r2-choice-tabs r2-service-tabs"/g)?.length,1);
 assert.equal(h.match(/name="r2-service"/g)?.length,5);
 assert.equal(h.match(/name="im-synapse-perspective"/g)?.length,2);
 assert.doesNotMatch(h,/r2-service-track|sv-synapse-progress|<script|method="post"/);
 const guest=renderGuestShowcase();
 for(const [view] of guestTabs){
  const href=route(guest,new RegExp('data-open-view="'+view+'" href="([^"]+)"'));
  const state=guestPreviewState(href.search);
  assert.equal(state.view,view);
  assert.equal(state.step,view==='requests'?2:-1);
 }
});
test('R05 all 60 specimens and both entry QR downloads match the original SVG sources',async()=>{
 const {collections}=await import('../src/collections.mjs');
 const {brandAsset}=await import('../src/brand-studio.mjs');
 const {publicPreviewSpecimen,physicalSpecimen}=await import('../src/physical-entry.mjs');
 const {renderPhysicalShowcase}=await import('../src/renaissance-guest.mjs');
 const {createServer}=await import('../src/server.mjs');
 const h=renderPhysicalShowcase(),s=createServer();
 assert.equal(collections.length,12);
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 async function verify(path,asset){
  const response=await fetch('http://127.0.0.1:'+s.address().port+'/brand-assets/'+path);
  assert.equal(response.status,200);
  assert.equal(response.headers.get('content-disposition'),'attachment; filename="'+asset.filename+'"');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),Buffer.from(asset.svg));
 }
 try{
  for(const {id} of collections)for(const kind of ['welcome','room-sign','reception','dining-card','guest-guide']){
   const asset=brandAsset(id,kind);
   await verify(id+'/'+kind+'.svg',asset);
   if(id==='signature'){
    assert.ok(h.includes('popovertarget="ux-print-'+kind+'"'));
    const viewer=h.split('id="ux-print-'+kind+'"')[1].split('</article>')[0];
    assert.ok(viewer.includes(asset.svg));
    assert.ok(viewer.includes('href="/brand-assets/signature/'+kind+'.svg"'));
   }
  }
  await verify('public-preview-entry-qr.svg',publicPreviewSpecimen());
  await verify('local-entry-qr.svg',physicalSpecimen());
 }finally{await new Promise(r=>s.close(r))}
});
