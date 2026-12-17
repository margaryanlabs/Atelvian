import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {createCollection} from '../src/private-collection/http.mjs';

const ids=['arrival','identity','website','discovery','booking','revenue','guest','invisible','owner','growth','atelier','ecosystem','proposal','activation','invitation'];
const matches=(html,pattern)=>Array.from(html.matchAll(pattern),m=>m[1]);

test('W01 navigation preserves all canonical scenes and controls in both locales',async t=>{
 const handler=createCollection({root:''});
 const server=createServer(async(req,res)=>{
  try{await handler(req,res)}catch(error){
   if(!res.headersSent)res.writeHead(500);
   res.end(error.message);
  }
 });
 server.listen(0,'127.0.0.1');
 await once(server,'listening');
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const origin='http://127.0.0.1:'+server.address().port+'/private-collection/preview';
 for(const lang of ['en','ru']){
  await t.test(lang+' presentation',async()=>{
   const r=await fetch(origin+'?lang='+lang+'&design=signature');
   assert.equal(r.status,200);
   assert.match(r.headers.get('x-robots-tag'),/noindex/);
   assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'none'/);
   const html=await r.text();
   const scenes=matches(html,/<section id="([^"]+)" class="scene /g);
   assert.deepEqual(scenes,ids);
   const dialog=html.match(/<dialog id="chapters"[^>]*>([\s\S]*?)<\/dialog>/)?.[1];
   assert.ok(dialog);
   assert.equal((dialog.match(/class="pc-chapter-group"/g)||[]).length,5);
   assert.deepEqual(matches(dialog,/<a href="#([^"]+)"/g),ids);
   assert.deepEqual(matches(dialog,/<a href="#[^"]+"><small>(\d+)<\/small>/g),ids.map((_,i)=>String(i+1).padStart(2,'0')));
   assert.match(dialog,/<button data-close class="circle" aria-label="[^"]+"/);
   const dock=html.match(/<footer class="transport">([\s\S]*?)<\/footer>/)?.[1];
   assert.ok(dock);
   assert.match(dock,/aria-describedby="pc-current-chapter"/);
   assert.match(dock,/<span data-current>01<\/span>/);
   assert.match(dock,/<progress max="15" value="1"/);
   assert.match(dock,lang==='en'?/id="pc-current-chapter" data-caption>The Arrival</:/id="pc-current-chapter" data-caption>Прибытие</);
   assert.match(dock,/data-prev href="#invitation"/);
   assert.match(dock,/data-next href="#identity"/);
   assert.match(dock,/<button class="sound" type="button" aria-label="[^"]+"[^>]+aria-pressed="false"/);
   assert.match(html,/<button data-show="chapters" class="imperial-chapter-shortcut"/);
   assert.match(html,/<button data-show="menu" class="menu-toggle"/);
  });
  for(const route of ['website','guest','owner','growth','invitation']){
   await t.test(lang+' /'+route+' still renders',async()=>{
    const r=await fetch(origin+'/'+route+'?lang='+lang+'&design=signature');
    assert.equal(r.status,200);
    assert.match(r.headers.get('content-type'),/text\/html/);
    assert.match(r.headers.get('x-robots-tag'),/noindex/);
    assert.ok((await r.text()).includes('ATELVIAN'));
   });
  }
 }
});
