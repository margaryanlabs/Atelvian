import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {createHash,randomBytes} from 'node:crypto';
import {protectStagingServer} from '../src/private-stage-gate.mjs';
const secret=randomBytes(32), digest=createHash('sha256').update(secret).digest('hex');
const credential='Basic '+Buffer.from('atelvian-stage:'+secret.toString('base64url')).toString('base64');
async function fixture(t){
 let calls=0;const server=http.createServer((req,res)=>{calls++;res.end(JSON.stringify({path:req.url,authorization:req.headers.authorization??null}))});
 protectStagingServer(server,{origin:'https://stage.example',digest});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>new Promise(resolve=>server.close(resolve)));
 const request=(path,{method='GET',authorization,host='stage.example',headers={}}={})=>new Promise((resolve,reject)=>{
  const r=http.request({host:'127.0.0.1',port:server.address().port,path,method,headers:{host,...headers,...(authorization?{authorization}:{})}},res=>{let body='';res.setEncoding('utf8');res.on('data',c=>body+=c);res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body}))});r.on('error',reject);r.setTimeout(3000,()=>r.destroy(Error('test timeout')));r.end();
 });
 return {request,calls:()=>calls};
}
test('private stage refuses missing digest, multiple handlers or already-bound server',()=>{
 const server=http.createServer(()=>{});
 assert.throws(()=>protectStagingServer(server,{origin:'https://stage.example'}));
 server.on('request',()=>{});assert.throws(()=>protectStagingServer(server,{origin:'https://stage.example',digest}));
});
test('all unauthenticated private routes and methods fail before application',async t=>{
 const f=await fixture(t);
 for(const [path,method] of [['/','GET'],['/account/login','GET'],['/account/register','POST'],['/account/callback?code=fixture','GET'],['/studio','GET'],['/team','GET'],['/stay','GET'],['/internal/action','POST'],['/styles.css','GET'],['/health?x=1','GET'],['/health','POST']]){
  const r=await f.request(path,{method,headers:{'x-forwarded-user':'owner','cookie':'stage=fixture'}});
  assert.equal(r.status,401,path);assert.match(r.headers['www-authenticate'],/^Basic /);assert.equal(r.headers['cache-control'],'no-store');
 }
 assert.equal(f.calls(),0);
});
test('exact health is minimal and does not touch app',async t=>{
 const f=await fixture(t),r=await f.request('/health');assert.equal(r.status,200);
 assert.deepEqual(JSON.parse(r.body),{status:'ok',mode:'isolated-staging',productionReady:false});assert.equal(f.calls(),0);
});
test('wrong credential or wrong canonical host never reaches app',async t=>{
 const f=await fixture(t);
 for(const authorization of ['Bearer fixture','Basic garbage','Basic '+Buffer.from('atelvian-stage:'+randomBytes(32).toString('base64url')).toString('base64')])assert.equal((await f.request('/studio',{authorization})).status,401);
 assert.equal((await f.request('/studio',{authorization:credential,host:'wrong.example',headers:{'x-forwarded-host':'stage.example'}})).status,401);assert.equal(f.calls(),0);
});
test('authorized browser path reaches original app without barrier credential',async t=>{
 const f=await fixture(t),r=await f.request('/account/callback?code=fixture',{authorization:credential});assert.equal(r.status,200);
 assert.deepEqual(JSON.parse(r.body),{path:'/account/callback?code=fixture',authorization:null});assert.equal(f.calls(),1);
});
