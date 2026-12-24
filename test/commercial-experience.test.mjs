import test from 'node:test';
import assert from 'node:assert/strict';
import {renderCommercialPage} from '../src/commercial-experience.mjs';
import {renderFlagship} from '../src/experience.mjs';
import {createServer} from '../src/server.mjs';
test('commercial landing keeps all scenes, unique ids and truthful preview state',()=>{
 const html=renderFlagship();
 for(let i=1;i<=20;i++)assert.equal(html.split('id="l'+String(i).padStart(2,'0')+'"').length,2);
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size);
 assert.equal((html.match(/id="world-/g)||[]).length,4);
 assert.match(html,/Fictional hotels/);assert.match(html,/External evidence source not connected/);assert.match(html,/noindex,nofollow/);
});
test('commercial pages explain provisional pricing and expose working demo destinations',()=>{
 const pricing=renderCommercialPage('/pricing'),demo=renderCommercialPage('/experience');
 assert.match(pricing,/Quote on request/);assert.doesNotMatch(pricing,/\$\d/);assert.match(pricing,/No live subscription checkout/);
 for(const route of ['/composer-demo','/booking-demo','/guest-demo','/workspace-demo','/brand-demo','/demo/ivory-house'])assert.ok(demo.includes('href="'+route+'"'));
 assert.equal(renderCommercialPage('/invalid'),null);
});
test('commercial HTTP pages remain noindex and cannot submit purchases',async()=>{
 const s=createServer();await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve));
 try{const base='http://127.0.0.1:'+s.address().port;
 for(const path of ['/','/pricing','/experience']){const r=await fetch(base+path);assert.equal(r.status,200);assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow');assert.match(await r.text(),/grand-arrival/);}
 assert.equal((await fetch(base+'/pricing',{method:'POST'})).status,405);
 }finally{await new Promise(resolve=>s.close(resolve))}
});
