import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer,request} from 'node:http';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {brotliDecompressSync,gunzipSync} from 'node:zlib';
import {createAssetDelivery,preferredEncoding} from '../src/private-collection/asset-delivery.mjs';

test('public release encoding respects preferences and excludes disabled encodings',()=>{
 for(const [header,expected] of [['','identity'],['gzip, br','br'],['gzip','gzip'],['gzip;q=0.5','identity'],['br;q=0,gzip','gzip'],['*;q=0',null],['identity;q=0,br','br'],['identity;q=0,compress',null],['BR; q=1','br'],['br;q=invalid','identity']])assert.equal(preferredEncoding(header),expected);
});
test('release asset delivery uses bounded shared cache, correct bytes and representation validators',async t=>{
 const raw=Buffer.from('.example{color:#123456;padding:12px}\n'.repeat(3000));let reads=0;
 const serve=createAssetDelivery(new URL('file:///fixture/'),async()=>{reads++;return raw});
 const server=createServer(async(req,res)=>{const u=new URL(req.url,'http://localhost');try{await serve(req,res,u.pathname.slice(1),u.searchParams)}catch{res.writeHead(404);res.end()}});
 server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>server.close());
 const version=createHash('sha256').update(raw).digest('hex').slice(0,16);
 const get=(path,headers={})=>new Promise((resolve,reject)=>request({host:'127.0.0.1',port:server.address().port,path,headers},r=>{const chunks=[];r.on('data',x=>chunks.push(x));r.on('end',()=>resolve({status:r.statusCode,headers:r.headers,body:Buffer.concat(chunks)}))}).on('error',reject).end());
 const path='/collection.css?v='+version;
 const [br,gz,identity]=await Promise.all([get(path,{'accept-encoding':'br'}),get(path,{'accept-encoding':'gzip'}),get(path)]);
 assert.equal(reads,1);
 for(const [r,encoding,decode] of [[br,'br',brotliDecompressSync],[gz,'gzip',gunzipSync],[identity,undefined,x=>x]]){
  assert.equal(r.status,200);assert.equal(r.headers['content-encoding'],encoding);assert.equal(r.headers.vary,'Accept-Encoding');assert.equal(r.headers['cache-control'],'public, max-age=31536000, immutable');assert.equal(Number(r.headers['content-length']),r.body.length);assert.deepEqual(decode(r.body),raw);assert.equal(r.headers['content-type'],'text/css; charset=utf-8');
 }
 assert.ok(br.body.length<raw.length);assert.ok(gz.body.length<raw.length);assert.notEqual(br.headers.etag,gz.headers.etag);
 let r=await get(path,{'accept-encoding':'br','if-none-match':'W/'+br.headers.etag});assert.equal(r.status,304);assert.equal(r.body.length,0);
 r=await get(path,{'accept-encoding':'gzip','if-none-match':br.headers.etag});assert.equal(r.status,200);
 r=await get('/collection.css?v=stale');assert.equal(r.headers['cache-control'],'public, no-cache');
 r=await get('/collection.css',{'accept-encoding':'*;q=0'});assert.equal(r.status,406);
 r=await get('/profile.json');assert.equal(r.status,404);assert.equal(reads,1);
 r=await get('/collection.js');assert.equal(r.headers['content-type'],'text/javascript; charset=utf-8');assert.equal(reads,2);
});
