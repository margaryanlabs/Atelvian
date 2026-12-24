import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from '../src/server.mjs';
import {renderLanding} from '../src/render.mjs';

async function local(t){
 const server=createServer();
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 return (path,opts)=>fetch('http://127.0.0.1:'+server.address().port+path,opts);
}
const csp=r=>r.headers.get('content-security-policy');

test('Only the Flagship executable is pinned to its response bytes, including query views',async t=>{
 const get=await local(t);
 const js=await get('/signature/runtime.js');
 assert.equal(js.status,200);
 assert.match(js.headers.get('content-type'),/^text\/javascript/);
 const digest='sha384-'+createHash('sha384').update(await js.text()).digest('base64');
 for(const path of ['/','/?world=heritage','/?view=roi&rooms=%22%3E%3Cscript%3E']){
  const r=await get(path),html=await r.text();
  assert.equal((html.match(/<script\b/gi)||[]).length,1);
  assert.ok(html.includes('src="/signature/runtime.js" integrity="'+digest+'"'));
  assert.ok(csp(r).includes("script-src '"+digest+"';"));
  for(const directive of ["default-src 'none'","script-src-attr 'none'","worker-src 'none'","media-src 'self'","style-src 'self'","base-uri 'none'","frame-ancestors 'none'","form-action 'self'"])assert.ok(csp(r).includes(directive));
  assert.doesNotMatch(csp(r),/unsafe|\*|data:|blob:/);
 }
});
test('No new script or media grants on access, demo, hotel, role, error and form routes',async t=>{
 const get=await local(t);
 for(const path of ['/account/login','/team/x','/stay','/studio','/imperial','/request-demo','/guest-entry','/guest-demo','/workspace-demo','/staff-demo','/demo/ivory-house','/pricing','/experience','/404']){
  const r=await get(path);
  assert.match(csp(r),/default-src 'none'/);
  assert.doesNotMatch(csp(r),/script-src|media-src|unsafe/);
  assert.doesNotMatch(await r.text(),/signature\/runtime\.js/);
 }
});
test('Resource allowlist rejects other paths, query variants, writes and encoded traversal',async t=>{
 const get=await local(t);
 for(const name of ['runtime.js?file=bad','runtime.js.map','private.mp4','stay.png','..%2Fserver.mjs','%2e%2e%2fsrc%2fserver.mjs','flagship.css/','runtime.js%00']){
  assert.equal((await get('/signature/'+name)).status,404,name);
 }
 assert.equal((await get('/signature/runtime.js',{method:'POST'})).status,405);
});
test('Flagship video seeking, suffixes, unsatisfiable ranges, posters, stylesheet and MIME',async t=>{
 const get=await local(t);
 const sheet=await get('/signature/flagship.css');
 assert.match(sheet.headers.get('content-type'),/^text\/css/);
 for(const key of ['linen','threshold','stay','loggia','horizon']){
  const url='/signature/'+key+'.mp4';
  const head=await get(url,{method:'HEAD'});
  assert.equal(head.headers.get('content-type'),'video/mp4');
  assert.equal(head.headers.get('accept-ranges'),'bytes');
  assert.equal(head.headers.get('x-content-type-options'),'nosniff');
  assert.equal(head.headers.get('cross-origin-resource-policy'),'same-origin');
  const size=Number(head.headers.get('content-length'));
  assert.ok(size>10000&&size<3*1024*1024);
  for(const [range,status,len] of [['0-31',206,32],['-16',206,16],[(size-3)+'-',206,3],['2-1',416,0],[size+'-',416,0],['0-4,7-9',416,0]]){
   const r=await get(url,{headers:{Range:'bytes='+range}});
   assert.equal(r.status,status);
   assert.ok(r.headers.get('content-range').endsWith('/'+size));
   assert.equal((await r.arrayBuffer()).byteLength,len);
  }
  assert.equal((await get('/signature/'+key+'.webp')).headers.get('content-type'),'image/webp');
 }
});
test('Commercial demonstration controls, references and status boundaries',()=>{
 const h=renderLanding();
 const ids=[...h.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size);
 for(const [,id] of h.matchAll(/href="\/?#([^"]+)"/g))assert.ok(ids.includes(id),id);
 for(const [name,n] of Object.entries({'r2-command':11,'fp-offers':3,'fp-opportunity':5,'sc-engine':24,journey:6,awakening:5,'sc-page':6,'fp-handoff':4})){
  assert.equal(h.split('name="'+name+'"').length-1,n,name);
 }
 assert.equal(h.split('data-channel=').length-1,7);
 assert.equal(h.split('Concept only · No verified live engine').length-1,21);
 assert.match(h,/0%<\/strong><h3>ATELVIAN booking commission/);
 assert.match(h,/https:\/\/schema.org\/WebPage/);
 assert.doesNotMatch(h,/NaN|undefined|method="post"/);
});
