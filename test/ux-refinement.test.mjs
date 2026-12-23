import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {welcomeState,renderWelcome} from '../src/welcome-experience.mjs';
import {collections} from '../src/collections.mjs';
import {royalePhoto,editorialMediaCatalog} from '../src/collections-royale.mjs';
import {renderFlagship} from '../src/experience.mjs';
import {renderCommercialPage} from '../src/commercial-experience.mjs';
import {createServer} from '../src/server.mjs';

const completed='intent=create&kind=boutique&size=medium&goal=bookings&collection=signature';
const getQuery=href=>new URL(href.replaceAll('&amp;','&'),'https://example.test').search.slice(1);
const hrefs=(html,cls)=>[...html.matchAll(new RegExp('<a class="'+cls+'" href="([^"]+)"','g'))].map(x=>x[1]);
const stage=['intent','kind','size','goal','collection','review'];

test('R01 wizard: sequential choices, one current step and progressively completed steps',()=>{
 let q='';
 for(let i=0;i<stage.length;i++){
  const html=renderWelcome(q);
  assert.equal(welcomeState(q).step,stage[i]);
  assert.match(html,new RegExp('Step '+(i+1)+' of 6'));
  assert.equal((html.match(/aria-current="step"/g)||[]).length,1);
  assert.equal((html.match(/data-complete="true"/g)||[]).length,i);
  if(i<4){const option=hrefs(html,'ux-option');assert.equal(option.length,i===0?3:4);q=getQuery(option[0]);}
  if(i===4)q+='&collection=signature';
 }
 assert.equal(welcomeState(q).complete,true);
});
test('R01 welcome: all 12 hotel collections keep the existing state and design route',()=>{
 const partial=completed.replace('&collection=signature','');
 const html=renderWelcome(partial);
 assert.equal((html.match(/Choose direction <span aria-hidden="true">→<\/span>/g)||[]).length,12);
 for(const c of collections){
  const review=renderWelcome(partial+'&collection='+c.id);
  assert.equal(welcomeState(partial+'&collection='+c.id).collection.id,c.id);
  assert.ok(review.includes('/composer-demo?collection='+c.id));
  assert.match(review,/Professional · \$499 setup \+ \$49\/month/);
 }
});
test('R01 private access: preview review has exactly one usable primary action, auth-enabled branch retains existing routes',()=>{
 const html=renderWelcome(completed);
 assert.doesNotMatch(html,/href="\/account\/(?:login|register)/);
 assert.match(html,/Account creation is not available in this preview/);
 assert.match(html,/href="\/composer-demo\?collection=signature"/);
 assert.match(html,/Learn about personal presentations/);
 assert.match(html,/Compare membership/);
 const actions=html.match(/<div class="ux-review-actions">([\s\S]*?)<div class="ux-review-links">/)[1];
 assert.equal((actions.match(/class="ga-button"/g)||[]).length,1);
 const enabled=renderWelcome(completed,{accountEnabled:true,presentationEnabled:true});
 assert.match(enabled,/href="\/account\/register\?collection=signature"/);
 assert.match(enabled,/href="\/account\/login\?collection=signature"/);
 assert.match(enabled,/Request a personal presentation/);
 assert.doesNotMatch(enabled,/Account creation is not available/);
});
test('Signature header connects to Vision, Solutions, Collection, Technology, Contact and Plans with gated sign-in',()=>{
 const home=renderFlagship();
 for(const html of [home,renderCommercialPage('/pricing'),renderCommercialPage('/experience')]){
  const header=html.match(/<header class="ga-header ren-header">([\s\S]*?)<\/header>/)[1];
  for(const id of ['philosophy','magnum-product','l05','l15']){
   assert.ok(header.includes('href="/#'+id+'"'));
   assert.ok(home.includes('id="'+id+'"'));
  }
  assert.ok(header.includes('href="/request-demo"'));
  assert.ok(header.includes('href="/pricing"'));
  assert.doesNotMatch(header,/href="\/account\/login"/);
 }
 for(const id of ['l04','l08','l15','l17']){
  assert.ok(home.includes('href="#'+id+'"'));
  assert.ok(home.includes('id="'+id+'"'));
 }
 const enabled=renderFlagship('',{accountEnabled:true});
 assert.match(enabled,/href="\/account\/login"/);
});
test('R01 editorial media retains credited images and a non-scripted placeholder for all catalog keys',()=>{
 for(const asset of editorialMediaCatalog()){
  const html=royalePhoto(asset.key);
  assert.match(html,/ux-media-placeholder" aria-hidden="true"/);
  assert.ok(html.indexOf('ux-media-placeholder')<html.indexOf('<img'));
  assert.ok(html.includes(asset.source));
  assert.match(html,/loading="lazy"/);
  assert.match(html,/width="1000" height="750"/);
  assert.doesNotMatch(html,/<script|onerror=/);
 }
 const queued=royalePhoto('suite',{preload:true});
 assert.match(queued,/loading="eager" fetchpriority="low"/);
 assert.doesNotMatch(queued,/loading="lazy"/);
 assert.match(royalePhoto('suite',{eager:true}),/fetchpriority="high"/);
});
test('R01 scoped CSS retains six segments, responsive columns, visible keyboard focus and reduced motion',async()=>{
 const css=await readFile(new URL('../public/ux-refinement.css',import.meta.url),'utf8');
 assert.match(css,/welcome-progress\{grid-template-columns:repeat\(6,minmax\(0,1fr\)\)/);
 assert.match(css,/@media\(max-width:699px\)/);
 assert.match(css,/@media\(max-width:380px\)/);
 assert.match(css,/:focus-visible\{outline:3px/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(css,/\.royale-photo\{isolation:isolate\}/);
});
test('R01 actual HTTP capability gate, unchanged closed direct route and same-origin stylesheet',async()=>{
 const s=createServer();
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 try{
  const base='http://127.0.0.1:'+s.address().port;
  const response=await fetch(base+'/welcome?'+completed);
  assert.equal(response.status,200);
  assert.match(response.headers.get('content-security-policy'),/default-src 'none'/);
  assert.doesNotMatch(await response.text(),/href="\/account\/register/);
  assert.equal((await fetch(base+'/account/register')).status,503);
  const css=await fetch(base+'/styles.css');
  assert.match(css.headers.get('content-type'),/text\/css/);
  assert.match(await css.text(),/ATELVIAN UX R01/);
  assert.equal((await fetch(base+'/request-demo',{method:'POST',body:'name=Sample'})).status,503);
 }finally{await new Promise(r=>s.close(r))}
});
