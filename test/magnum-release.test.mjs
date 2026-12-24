import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from '../src/server.mjs';
import {collections} from '../src/collections.mjs';

test('MAGNUM public landing links, forms and concept routes stay within preview boundaries',async t=>{
 const server=createServer();
 await new Promise((r,j)=>{server.once('error',j);server.listen(0,'127.0.0.1',r)});
 t.after(()=>new Promise(r=>server.close(r)));
 const base='http://127.0.0.1:'+server.address().port;
 const get=(path,init={})=>fetch(base+path,{signal:AbortSignal.timeout(5000),redirect:'manual',...init});
 const landing=await get('/');
 assert.equal(landing.status,200);
 const html=await landing.text();
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length,'unique HTML IDs');
 for(let i=1;i<=20;i++)assert.ok(ids.includes('l'+String(i).padStart(2,'0')));
 // A label has one target. An output can depend on several form controls.
 for(const [,tag,ref] of html.matchAll(/<([a-z][\w-]*)\b[^>]*?\sfor="([^"]*)"/gi)){
  const targets=tag.toLowerCase()==='output'?ref.trim().split(/\s+/):[ref];
  for(const id of targets)assert.ok(ids.includes(id),tag+' target '+id);
 }
 for(const [,id] of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(id),'anchor '+id);
 const signature=/<script type="module" src="\/signature\/runtime\.js" integrity="(sha384-[a-zA-Z0-9+/]{64})"><\/script>/;
 const pin=html.match(signature)?.[1];
 assert.ok(pin&&landing.headers.get('content-security-policy').includes("script-src '"+pin+"'"));
 assert.doesNotMatch(html.replace(signature,''),/<script\b|method="post"/i);
 const links=new Set([...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&')).filter(h=>h.startsWith('/')&&!h.startsWith('//')).map(h=>h.split('#')[0]));
 for(const path of links){
  const response=await get(path);
  const expected=path.startsWith('/account/')?503:200;
  assert.equal(response.status,expected,path);
  assert.equal(response.headers.get('x-robots-tag'),'noindex, nofollow',path);
  await response.arrayBuffer();
 }
 for(const c of collections){
  const response=await get('/demo/'+c.slug);
  assert.equal(response.status,200,c.slug);
  assert.match(await response.text(),/No real reservations or payments/);
 }
 const review=await get('/booking-demo?arrival=2027-01-01&departure=2027-01-04&guests=2&room=courtyard');
 assert.match(await review.text(),/\$267\.00/);
 for(const path of ['/pricing','/booking-demo','/guest-demo','/workspace-demo','/growth-demo']){
  const response=await get(path,{method:'POST'});
  assert.equal(response.status,405,path);
  await response.arrayBuffer();
 }
});
