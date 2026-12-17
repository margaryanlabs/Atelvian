import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {brotliDecompressSync,gunzipSync} from 'node:zlib';
import {mkdtemp,readFile,writeFile,stat,rm,rename,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createAssetDelivery,preferredEncoding,sendPublicFile,createPublicFileDelivery} from '../src/private-collection/asset-delivery.mjs';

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


// P13.6 — exercise actual files, stat fingerprints and HTTP response boundaries.
async function staticFixture(t,limits={}){
 const root=await mkdtemp(join(tmpdir(),'pc-public-cache-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 let reads=0,stats=0;
 const deliver=createPublicFileDelivery(root,{...limits,read:async path=>{reads++;return readFile(path)},inspect:async(...args)=>{stats++;return stat(...args)}});
 async function write(name,bytes){await mkdir(join(root,name,'..'),{recursive:true});await writeFile(join(root,name),bytes)}
 async function get(name,tag=''){
  const res=response();
  await deliver({headers:{'if-none-match':tag}},res,join(root,name),'image/webp');
  return res;
 }
 return {root,write,get,reads:()=>reads,stats:()=>stats};
}
test('public static cache shares body and hash between concurrent and conditional requests',async t=>{
 const f=await staticFixture(t);
 await f.write('hero.webp',raw);
 const batch=await Promise.all(Array.from({length:12},()=>f.get('hero.webp')));
 assert.equal(f.reads(),1);
 assert.ok(batch.every(r=>r.status===200&&r.headers.etag===batch[0].headers.etag&&r.body.equals(raw)));
 const repeat=await f.get('hero.webp','W/'+batch[0].headers.etag);
 assert.equal(repeat.status,304);assert.equal(repeat.body,undefined);assert.equal(f.reads(),1);
 assert.equal(repeat.headers['cache-control'],'public, max-age=3600');
 assert.equal(repeat.headers['set-cookie'],undefined);
 assert.ok(f.stats()>=13);
});
test('public static cache invalidates on same-length atomic replacement and removal',async t=>{
 const f=await staticFixture(t);
 await f.write('hero.webp','old!');const first=await f.get('hero.webp');
 await f.write('replacement.webp','new!');await rename(join(f.root,'replacement.webp'),join(f.root,'hero.webp'));
 const next=await f.get('hero.webp',first.headers.etag);
 assert.equal(next.status,200);assert.equal(next.body.toString(),'new!');assert.notEqual(next.headers.etag,first.headers.etag);assert.equal(f.reads(),2);
 await rm(join(f.root,'hero.webp'));
 await assert.rejects(f.get('hero.webp',next.headers.etag));
 await f.write('hero.webp','restored');assert.equal((await f.get('hero.webp')).body.toString(),'restored');assert.equal(f.reads(),3);
});
test('public static cache applies least-recently-used entry and byte limits',async t=>{
 const f=await staticFixture(t,{maxBytes:8,maxEntries:2,maxEntryBytes:8});
 for(const n of ['a','b','c'])await f.write(n+'.webp',n.repeat(4));
 await f.get('a.webp');await f.get('b.webp');await f.get('a.webp');await f.get('c.webp');
 assert.equal(f.reads(),3);await f.get('a.webp');assert.equal(f.reads(),3);
 await f.get('b.webp');assert.equal(f.reads(),4);
 await f.write('oversize.webp','123456789');await f.get('oversize.webp');await f.get('oversize.webp');assert.equal(f.reads(),6);
});
test('public static cache does not retain disabled or oversize entries',async t=>{
 const f=await staticFixture(t,{maxEntries:0,maxEntryBytes:4});
 await f.write('hero.webp','x');await f.get('hero.webp');await f.get('hero.webp');
 assert.equal(f.reads(),2);
});
test('public static cache rejects private files and path escape before reading or stat',async t=>{
 const f=await staticFixture(t);
 for(const name of ['profile.json','session.webp/receipt.json','../private.webp','concept-media/ivory-house/manifest.json','private/hero.webp']){
  await assert.rejects(f.get(name),/Unknown public static asset/);
 }
 assert.equal(f.reads(),0);assert.equal(f.stats(),0);
 await f.write('concept-media/ivory-house/hero-1280.webp','sample');
 const sample=await f.get('concept-media/ivory-house/hero-1280.webp');assert.equal(sample.status,200);
});
test('public static cache retries changing files and recovers from failed reads',async t=>{
 const root=await mkdtemp(join(tmpdir(),'pc-public-race-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const path=join(root,'hero.webp');await writeFile(path,'old');
 let reads=0;
 const fetchFile=createPublicFileDelivery(root,{read:async file=>{
  const count=++reads;if(count===1)throw Error('temporary read error');
  const bytes=await readFile(file);
  if(count===2){await writeFile(join(root,'replacement.webp'),'updated');await rename(join(root,'replacement.webp'),file)}
  return bytes;
 }});
 const get=async()=>{const r=response();await fetchFile({headers:{}},r,path,'image/webp');return r};
 await assert.rejects(get(),/temporary read error/);
 const fresh=await get();assert.equal(fresh.body.toString(),'updated');assert.equal(reads,3);
 assert.equal((await get()).headers.etag,fresh.headers.etag);assert.equal(reads,3);
});
