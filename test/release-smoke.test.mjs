import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from '../src/server.mjs';
test('release smoke: all primary public experience pages and protected defaults',async t=>{
 const server=createServer();
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base='http://127.0.0.1:'+server.address().port;
 const get=(path,init={})=>fetch(base+path,{...init,signal:AbortSignal.timeout(5000),redirect:'manual'});
 const pages=['/','/pricing','/experience','/welcome','/request-demo','/request-privacy','/composer-demo','/booking-demo','/guest-demo','/workspace-demo','/staff-demo','/growth-demo','/brand-demo','/guest-entry','/demo/ivory-house','/demo/metro-residence','/demo/heritage-court'];
 for(const path of pages){
  const r=await get(path);assert.equal(r.status,200,path);
  assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow',path);
  assert.equal(r.headers.get('cache-control'),'no-store',path);
  assert.match(r.headers.get('content-security-policy')??'',/frame-ancestors 'none'/,path);
  assert.match(await r.text(),/<!doctype html>/i,path);
 }
 for(const path of ['/account/login','/studio','/team','/stay']){
  const r=await get(path);assert.equal(r.status,503,path);assert.doesNotMatch(await r.text(),/method="post"/,path);
 }
 for(const path of ['/imperial','/internal/action','/demo/missing'])assert.equal((await get(path)).status,404,path);
 for(const path of ['/pricing','/booking-demo','/guest-demo','/staff-demo','/workspace-demo','/growth-demo'])assert.equal((await get(path,{method:'POST'})).status,405,path);
 const health=await get('/health');assert.equal((await health.json()).mode,'development-preview');
});
test('real server contains a synchronous failure in injected private handler',async t=>{
 const server=createServer({account:()=>{throw Error('secret failure detail')}});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base='http://127.0.0.1:'+server.address().port;
 const r=await fetch(base+'/account/login',{signal:AbortSignal.timeout(5000)});
 assert.equal(r.status,500);assert.doesNotMatch(await r.text(),/secret failure detail/);
 assert.equal((await fetch(base+'/health',{signal:AbortSignal.timeout(5000)})).status,200);
});
