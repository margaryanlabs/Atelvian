import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from '../src/server.mjs';

const decodeHref=href=>href.replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"');
test('M13: all published flagship local links resolve, including fragment destinations and intentionally closed account',async(t)=>{
 const server=createServer();
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base='http://127.0.0.1:'+server.address().port;
 const landing=await fetch(base+'/').then(r=>r.text());
 const urls=[...new Set([...landing.matchAll(/\bhref="((?:\/(?!\/)|#)[^"]*)"/g)].map(m=>decodeHref(m[1])))];
 assert.ok(urls.length>=220,'Expected the full flagship route matrix');
 const pages=new Map();
 const load=async(path)=>{
  if(!pages.has(path))pages.set(path,(async()=>{const response=await fetch(base+path,{redirect:'manual'});return {status:response.status,headers:response.headers,body:await response.text()}})());
  return pages.get(path);
 };
 const errors=[];
 for(const href of urls){
  const url=new URL(href,base),path=url.pathname+url.search,{status,headers,body}=await load(path);
  const expected=url.pathname==='/account/login'?503:200;
  if(status!==expected)errors.push(href+' returned '+status+' (expected '+expected+')');
  if(headers.get('x-content-type-options')!=='nosniff')errors.push(href+' missing nosniff');
  if(!headers.get('x-robots-tag')?.includes('noindex'))errors.push(href+' missing preview noindex');
  if(url.hash&&!body.includes('id="'+decodeURIComponent(url.hash.slice(1))+'"'))errors.push(href+' missing target');
 }
 assert.deepEqual(errors,[]);
 t.diagnostic(urls.length+' distinct published hrefs; '+pages.size+' distinct local HTTP destinations');
});
test('M13: economics layout is scoped, input order is before results and model remains read-only',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 assert.match(css,/\.sovereign #l16 \.magnum-roi\{align-items:start\}/);
 assert.match(css,/\.sovereign #l16 \.magnum-roi \.roi-form\{grid-template-columns:minmax\(0,1fr\);align-items:start;/);
 const {renderROI}=await import('../src/experience.mjs');
 const html=renderROI('rooms=25&occupancy=70&adr=80&otaShare=60&shift=20&commission=15&directCostRate=3&extraMonthlyCost=100');
 assert.match(html,/<form action="\/#l16" method="get" class="roi-form"/);
 assert.ok(html.indexOf('class="roi-form"')<html.indexOf('class="roi-result"'));
 assert.match(html,/\$456/);
 assert.doesNotMatch(html,/<script|method="post"/);
});
