import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {brotliDecompressSync,gunzipSync} from 'node:zlib';
import {createAssetDelivery,preferredEncoding,sendPublicFile} from '../src/private-collection/asset-delivery.mjs';

const directory=new URL('file:///unused-test-assets/');
const raw=Buffer.from('body{color:#18231e;background:#f4f0e7}\n'.repeat(400));
const version=createHash('sha256').update(raw).digest('hex').slice(0,16);
function response(){
 return {headers:{},status:0,body:undefined,setHeader(k,v){this.headers[k.toLowerCase()]=v},writeHead(n){this.status=n},end(body){this.body=body}};
}
async function request(deliver,encoding='',tag='',name='collection.css',v=version){
 const res=response();
 await deliver({headers:{'accept-encoding':encoding,'if-none-match':tag}},res,name,new URLSearchParams({v}));
 return res;
}
test('release assets negotiate encoding and respect explicit exclusions',()=>{
 for(const [header,wanted] of [['','identity'],['br, gzip','br'],['gzip','gzip'],['br;q=0, gzip','gzip'],['gzip;q=0.4','identity'],['gzip;q=0.7, identity;q=0','gzip'],['*;q=0',null],['br;q=0,gzip;q=0,identity;q=0',null]])assert.equal(preferredEncoding(header),wanted,header);
});
test('compressed variants round trip and have distinct representation tags',async()=>{
 let reads=0;
 const deliver=createAssetDelivery(directory,async()=>{reads++;return raw});
 const [br,gzip,identity]=await Promise.all([request(deliver,'br'),request(deliver,'gzip'),request(deliver)]);
 assert.equal(reads,1);
 assert.deepEqual(brotliDecompressSync(br.body),raw);
 assert.deepEqual(gunzipSync(gzip.body),raw);
 assert.deepEqual(identity.body,raw);
 assert.equal(br.headers['content-encoding'],'br');
 assert.equal(gzip.headers['content-encoding'],'gzip');
 assert.equal(identity.headers['content-encoding'],undefined);
 assert.equal(new Set([br.headers.etag,gzip.headers.etag,identity.headers.etag]).size,3);
 for(const r of [br,gzip,identity]){assert.equal(r.status,200);assert.equal(r.headers['content-length'],r.body.length);assert.equal(r.headers.vary,'Accept-Encoding')}
});
test('matching versions are immutable; stale URLs require revalidation',async()=>{
 const deliver=createAssetDelivery(directory,async()=>raw);
 assert.match((await request(deliver)).headers['cache-control'],/immutable/);
 assert.equal((await request(deliver,'','','collection.css','stale')).headers['cache-control'],'public, no-cache');
});
test('conditional requests match only the selected representation',async()=>{
 const deliver=createAssetDelivery(directory,async()=>raw);
 const first=await request(deliver,'br');
 const same=await request(deliver,'br','W/'+first.headers.etag);
 assert.equal(same.status,304);assert.equal(same.body,undefined);
 const other=await request(deliver,'gzip',first.headers.etag);
 assert.equal(other.status,200);
 assert.notEqual(other.headers.etag,first.headers.etag);
});
test('unacceptable encoding returns 406 without reading asset bytes',async()=>{
 let reads=0;
 const deliver=createAssetDelivery(directory,async()=>{reads++;return raw});
 assert.equal((await request(deliver,'*;q=0')).status,406);assert.equal(reads,0);
});
test('release cache rejects private files before reading them',async()=>{
 let reads=0;
 const deliver=createAssetDelivery(directory,async()=>{reads++;return raw});
 await assert.rejects(request(deliver,'','','profile.json'),/Unknown release asset/);
 assert.equal(reads,0);
});
test('a failed release read does not poison subsequent requests',async()=>{
 let reads=0;
 const deliver=createAssetDelivery(directory,async()=>{if(++reads===1)throw Error('temporary failure');return raw});
 await assert.rejects(request(deliver),/temporary failure/);
 assert.equal((await request(deliver)).status,200);assert.equal(reads,2);
});
test('public media responses revalidate with a content hash',()=>{
 const first=response();sendPublicFile({headers:{}},first,raw,'image/webp');
 assert.equal(first.status,200);assert.equal(first.headers['content-type'],'image/webp');
 assert.equal(first.headers['cache-control'],'public, max-age=3600');
 const same=response();sendPublicFile({headers:{'if-none-match':'W/'+first.headers.etag}},same,raw,'image/webp');
 assert.equal(same.status,304);assert.equal(same.body,undefined);
});
