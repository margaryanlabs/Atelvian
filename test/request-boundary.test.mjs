import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {protectRequest} from '../src/request-boundary.mjs';
test('native HTTP boundary contains sync and async failures without exposing details',async t=>{
 const server=http.createServer(protectRequest((req,res)=>{
  if(req.url==='/sync')throw Error('private sync detail');
  if(req.url==='/async')return Promise.reject(Error('private async detail'));
  res.end('ok');
 }));
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base='http://127.0.0.1:'+server.address().port;
 for(const path of ['/sync','/async']){
  const r=await fetch(base+path,{signal:AbortSignal.timeout(5000)});
  assert.equal(r.status,500);assert.equal(r.headers.get('cache-control'),'no-store');assert.doesNotMatch(await r.text(),/private.*detail/);
 }
 assert.equal(await (await fetch(base+'/health',{signal:AbortSignal.timeout(5000)})).text(),'ok');
});
