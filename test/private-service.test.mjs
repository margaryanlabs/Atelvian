import test from 'node:test';
import assert from 'node:assert/strict';
import {createLockedService,privateServiceMode} from '../src/private-service.mjs';
test('private service defaults locked and requires explicit gated activation',()=>{
 assert.equal(privateServiceMode({}),'locked');
 assert.equal(privateServiceMode({ATELVIAN_PRIVATE_SERVICE_MODE:'locked',ATELVIAN_STAGE_APPROVAL:'ISOLATED_SYNTHETIC_STAGING'}),'locked');
 for(const mode of ['production','preview','', 'isolated-staging'])assert.throws(()=>privateServiceMode({ATELVIAN_PRIVATE_SERVICE_MODE:mode}));
 const cfg={ATELVIAN_PRIVATE_SERVICE_MODE:'isolated-staging',ATELVIAN_STAGE_APPROVAL:'ISOLATED_SYNTHETIC_STAGING',ATELVIAN_BIND:'0.0.0.0',ATELVIAN_PRIVATE_EDGE:'YES',ATELVIAN_STAGE_ACCESS_SHA256:'a'.repeat(64)};
 assert.equal(privateServiceMode(cfg),'isolated-staging');
 for(const k of Object.keys(cfg).filter(x=>x!=='ATELVIAN_PRIVATE_SERVICE_MODE'))assert.throws(()=>privateServiceMode({...cfg,[k]:''}));
});
test('locked deployment has no application or auth routes',async t=>{
 const server=createLockedService();
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base='http://127.0.0.1:'+server.address().port;
 const health=await fetch(base+'/health');assert.equal(health.status,200);
 assert.deepEqual(await health.json(),{status:'ok',mode:'locked',databaseConnected:false,productionReady:false});
 for(const [path,method] of [['/','GET'],['/account/register','POST'],['/account/login','GET'],['/account/callback?code=fixture','GET'],['/studio','GET'],['/team','GET'],['/stay','GET'],['/internal/action','POST'],['/health?x=1','GET'],['/health','POST']]){
  const r=await fetch(base+path,{method,headers:{'x-forwarded-user':'owner','authorization':'Basic Zml4dHVyZQ=='},signal:AbortSignal.timeout(5000)});
  assert.equal(r.status,503,path);assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow');
  assert.doesNotMatch(await r.text(),/form|password|postgresql:\/\//);
 }
});
