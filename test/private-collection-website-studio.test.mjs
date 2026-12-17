import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {createCollection} from '../src/private-collection/http.mjs';

// Exercise the exact functions shipped in the classic browser script, not
// duplicated business logic or a separately maintained implementation.
const js=await readFile(new URL('../public/private-collection/collection.js',import.meta.url),'utf8');
function extract(start,end,names){
 const a=js.indexOf(start),b=js.indexOf(end,a);
 assert.ok(a>=0&&b>a);
 return new Function(js.slice(a,b)+';return {'+names.join(',')+'}')();
}
const {studioModeForWidth,createStudioSelection,createStudioHistory}=extract('function studioModeForWidth','// P13.5',['studioModeForWidth','createStudioSelection','createStudioHistory']);
const {studioViewportState,restoreStudioViewport,createStudioScrollMemory}=extract('function studioViewportState','function studioContentWidth',['studioViewportState','restoreStudioViewport','createStudioScrollMemory']);
const {studioSwipeDirection}=extract('function studioSwipeDirection','function bindStudioImageSwipe',['studioSwipeDirection']);

test('W03 Auto selects layouts by measured preview space, not device identity',()=>{
 for(const [width,mode] of [[252,'mobile'],[320,'mobile'],[559,'mobile'],[560,'fold'],[673,'fold'],[719,'fold'],[720,'tablet'],[900,'tablet'],[1039,'tablet'],[1040,'desktop'],[1440,'desktop']])
  assert.equal(studioModeForWidth(width),mode);
 const state=createStudioSelection(4,620);
 assert.equal(state.read().split,true);
 assert.equal(state.resize(570).split,false);
 assert.equal(state.resize(0).mode,'fold','hidden container does not discard width');
});

test('W03 all four pages x five requested modes preserve page through resize',()=>{
 const selection=createStudioSelection(4,620);
 for(const requested of ['auto','desktop','tablet','fold','mobile']){
  selection.selectMode(requested);
  for(let page=0;page<4;page++){
   assert.equal(selection.selectPage(page).page,page);
   for(const [width,expected] of [[280,'mobile'],[620,'fold'],[780,'tablet'],[1280,'desktop']]){
    const state=selection.resize(width);
    assert.equal(state.page,page);assert.equal(state.requested,requested);
    assert.equal(state.mode,requested==='auto'?expected:requested);
   }
  }
 }
 assert.equal(selection.selectPage(-1).page,3);
 assert.equal(selection.selectPage(4).page,3);
 assert.equal(selection.selectPage(1.2).page,3);
 assert.equal(selection.selectMode('unknown').requested,'mobile');
 assert.equal(selection.selectMode('auto').mode,'desktop');
 assert.equal(selection.read().page,3);
});
test('W03 manual Fold remains chosen but falls back to a single readable pane',()=>{
 const s=createStudioSelection(4,630);
 s.selectMode('fold');s.selectPage(2);
 assert.equal(s.read().split,true);
 assert.deepEqual(s.resize(290),{page:2,requested:'fold',mode:'fold',split:false,narrow:true});
 assert.equal(s.resize(650).split,true);
 assert.equal(s.read().page,2);
 assert.equal(s.selectMode('tablet').split,false);
});
test('W03 scroll memory preserves per-page/layout offsets and transfers first-time relative offset',()=>{
 const memory=createStudioScrollMemory();
 const node=(top,total,height,visible=true)=>({scrollTop:top,scrollLeft:123,scrollHeight:total,clientHeight:height,getClientRects:()=>visible?[{}]:[]});
 const desktop=node(300,1000,400),phone=node(0,1400,400),otherPage=node(0,600,400);
 const capture=n=>studioViewportState({dataset:{sgMode:'desktop'},querySelector:()=>n});
 const old=capture(desktop);memory.remember(old);
 restoreStudioViewport(memory.get(capture(phone),old));
 assert.equal(phone.scrollTop,500);assert.equal(phone.scrollLeft,0);
 phone.scrollTop=700;memory.remember(capture(phone));
 restoreStudioViewport(memory.get(capture(desktop),capture(phone)));
 assert.equal(desktop.scrollTop,300);
 restoreStudioViewport(memory.get(capture(phone),old));
 assert.equal(phone.scrollTop,700);
 assert.equal(memory.get(capture(otherPage)).top,0);
 const hidden=node(42,1000,400,false);memory.remember(capture(hidden));hidden.scrollTop=0;
 assert.equal(memory.get(capture(hidden)).top,0);
});
test('W03 swipe stays intentional and never treats vertical scroll or pinch as a page step',()=>{
 assert.equal(studioSwipeDirection(-100,10),1);
 assert.equal(studioSwipeDirection(100,10),-1);
 for(const [x,y] of [[50,0],[100,80],[NaN,0],[68,43],[0,100]])assert.equal(studioSwipeDirection(x,y),0);
});
test('W03 five modal open/back/close cycles retain the original history state',()=>{
 const original={chapter:'website'},entries=[original];
 let cursor=0,backCalls=0,closeCalls=0;
 const history={
  get state(){return entries[cursor]},
  pushState(value){entries.splice(cursor+1);entries.push(value);cursor++},
  replaceState(value){entries[cursor]=value},
  back(){assert.ok(cursor>0);cursor--;backCalls++}
 };
 const guard=createStudioHistory(history,'test-studio',()=>{closeCalls++;guard.close()});
 for(let i=0;i<5;i++){
  assert.equal(guard.open(),true);
  assert.equal(guard.open(),false);
  assert.equal(history.state.atelvianStudioPreview,'test-studio');
  if(i%2===0){history.back();guard.pop()}else{
   guard.close();assert.equal(guard.pending,true);assert.equal(guard.open(),false);
   assert.equal(guard.pop(),'closed');
  }
  assert.equal(guard.pending,false);assert.deepEqual(history.state,original);
 }
 assert.equal(closeCalls,3);assert.equal(backCalls,5);
 assert.equal(guard.open(),true);guard.close(true);
 assert.deepEqual(history.state,original);assert.equal(backCalls,5);
});
test('W03 real EN/RU server markup has one internal page control per visible device, five choices and existing links',async t=>{
 const handler=createCollection({root:''});
 const server=createServer(async(req,res)=>{try{await handler(req,res)}catch(error){if(!res.headersSent)res.writeHead(500);res.end(error.message)}});
 server.listen(0,'127.0.0.1');await once(server,'listening');
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const path='http://127.0.0.1:'+server.address().port+'/private-collection/preview';
 for(const lang of ['en','ru']){
  const response=await fetch(path+'?lang='+lang+'&design=signature');
  assert.equal(response.status,200);
  const html=await response.text();
  const chunk=html.match(/<div class="sg-viewer-host" data-sg-viewer-host>([\s\S]*?)<dialog class="sg-viewer-dialog"/)?.[1];
  assert.ok(chunk);
  assert.equal((chunk.match(/data-sg-mode-button=/g)||[]).length,4);
  assert.match(chunk,/data-sg-mode-button="tablet"/);
  assert.match(chunk,/data-pf-auto-mode aria-pressed="true"/);
  assert.deepEqual(Array.from(chunk.matchAll(/<option value="([^"]+)"/g),m=>m[1]),['auto','desktop','tablet','fold','mobile']);
  assert.ok(!chunk.includes('data-tabs'));
  assert.ok(!chunk.includes('rn-device-tabs'));
  assert.ok(!chunk.includes('data-pf-studio-prev')&&!chunk.includes('data-pf-studio-next'));
  assert.match(chunk,/data-pf-studio-top/);
  assert.match(chunk,/data-sg-expand aria-haspopup="dialog" aria-expanded="false"/);
  const panels=[...chunk.matchAll(/<article class="rn-device-pair"([^>]*)>([\s\S]*?)<\/article>/g)];
  assert.equal(panels.length,4);
  for(const [i,match] of panels.entries()){
   assert.equal(/\bhidden\b/.test(match[1]),i!==0);
   assert.equal((match[2].match(/class="pf-site-navigation"/g)||[]).length,2);
   assert.equal((match[2].match(/data-pf-slide=/g)||[]).length,8);
   assert.equal((match[2].match(/aria-current="page"/g)||[]).length,2);
   assert.equal((match[2].match(/class="pf-studio-content"/g)||[]).length,2);
   assert.equal((match[2].match(/class="cta" href="\/private-collection\/preview\/website\?/g)||[]).length,2);
   assert.ok(!match[2].includes('data-show="menu"'));
  }
  assert.ok(html.includes('data-sg-dialog-slot'));
 }
});
