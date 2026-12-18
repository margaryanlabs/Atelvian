import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer as http} from 'node:http';
import {once} from 'node:events';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createServer} from '../src/server.mjs';
import {protectRequest} from '../src/request-boundary.mjs';
import {createCollection} from '../src/private-collection/http.mjs';
import {hotel,issue,access,acceptOnce,preview,passport,designs} from '../src/private-collection/hotels.mjs';
import {createScenario,economics} from '../src/private-collection/scenario.mjs';
import {chapters} from '../src/private-collection/chapters.mjs';
import sample from '../src/private-collection/preview.json' with {type:'json'};

const base='/private-collection';
const clock=()=>Date.parse('2026-07-30T22:30Z');
const form=fields=>new URLSearchParams(fields);
const field=(body,name)=>body.match(new RegExp(`name="${name}" value="([^"]+)"`))?.[1];
async function serve(t,server) {
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  const origin='http://127.0.0.1:'+server.address().port;
  return async(path='',cookie='',data=null,site='same-origin')=>{
    const response=await fetch(origin+base+path,{redirect:'manual',
      headers:{cookie,'sec-fetch-site':site},...(data?{method:'POST',body:form(data)}:{})});
    return {status:response.status,body:await response.text(),headers:response.headers,
      cookie:response.headers.get('set-cookie')?.split(';')[0]};
  };
}
async function privateFixture(t) {
  const root=await mkdtemp(join(tmpdir(),'pc-test-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const dir=join(root,'hidden');
  await mkdir(join(dir,'media'),{recursive:true});
  const profile=join(dir,'profile.json');
  await writeFile(profile,JSON.stringify({...sample,name:'Hidden Test Lodge',photos:{...sample.photos,hero:'exclusive'}}));
  await writeFile(join(dir,'media','exclusive.webp'),'private fixture');
  let time=clock();
  const key=await issue(dir,60000,time);
  const request=await serve(t,http(protectRequest(createCollection({root,now:()=>time}))));
  return {request,key,dir,profile,expire:()=>{time+=60000}};
}

// Only explicit user navigation may leave the preview. Check the full destination,
// including which example data is passed, and reject third-party subresources.
function checkDiscoveryLinks(html,lang){
 const query=encodeURIComponent(preview.discovery.query[lang]);
 const location=encodeURIComponent((lang==='en'?'Hotels in ':'Отели в ')+preview.city);
 const google='https://www.google.com/search?q='+query;
 const destinations=[
  ['google',google],['overview',google],['chatgpt','https://chatgpt.com/'],
  ['perplexity','https://www.perplexity.ai/'],
  ['local','https://www.google.com/maps/search/?api=1&query='+location]
 ];
 const actual=[];
 const local=html.replace(/<a class="dx-external" href="([^"]+)" target="_blank" rel="noopener noreferrer" data-pc-live-provider="([a-z]+)"/g,(_,url,id)=>{
  actual.push([id,url.replaceAll('&amp;','&')]);
  return '<a';
 });
 assert.deepEqual(actual,destinations);
 assert.doesNotMatch(local,/<iframe|https?:\/\/(?!www\.w3\.org\/)|(?:src|href)="\/\/|\/internal\/|\/studio/);
}

test('collection routes are isolated from staging, the main page and other prefixes', async t=>{
  const request=await serve(t,createServer());
  const r=await request();
  assert.equal(r.status,200);
  assert.match(r.headers.get('cache-control'),/no-store/);
  assert.match(r.headers.get('content-security-policy'),/script-src 'self'/);
  assert.match(r.headers.get('x-robots-tag'),/noindex/);
  assert.equal((r.body.match(/class="scene /g)||[]).length,15);
  for(const [id] of chapters) assert.ok(r.body.includes('id="'+id+'"'));
  checkDiscoveryLinks(r.body,'en');
  for(const part of ['','/website','/guest','/owner','/growth','/invitation']) {
    const page=await request('/preview'+part+'?lang=ru',r.cookie);
    assert.equal(page.status,200);
    assert.match(page.body,/<html lang="ru"/);
  }
  for(const bad of ['-other','/assets/preview.json','/preview/extra','/preview/media/access.json','/preview/constructor','/preview/media/missing.webp','/assets/collection.js/foo']) {
    assert.equal((await request(bad)).status,404);
  }
  const staged=await serve(t,createServer({runtimeMode:'isolated-staging'}));
  assert.equal((await staged('/preview')).status,404);
});

test('a hotel is built from data, supports twelve designs and fails on unsafe or inconsistent values',async t=>{
  const original=structuredClone(sample);
  const h=hotel({...sample,name:'Maison du Lac',languages:['ru'],rooms:[sample.rooms[1]],services:[]});
  assert.equal(h.locale,'ru');
  assert.equal(h.roomCount,8);
  assert.equal(passport(h,'ru','coastal').checks.find(c=>c.id==='publication').ready,false);
  assert.deepEqual(original,sample);
  for(const change of [{photos:{...h.photos,hero:'../config'}},{brand:{...h.brand,accent:'#fff;display:none'}},
    {rooms:[]},{languages:['xx']},{timezone:'Mars/Sea'},{rooms:[{...h.rooms[0],night:-1}]}]) {
    assert.throws(()=>hotel({...h,...change}));
  }
  const request=await serve(t,createServer());
  assert.equal(designs.length,12);
  assert.equal(new Set(designs.map(d=>d.collection)).size,12);
  for (const {collection} of designs) {
    const r=await request('/preview/website?design='+collection);
    assert.match(r.body,new RegExp('theme-'+collection));
    assert.match(r.body,/aria-label="Hotel navigation"/);
    for(const id of ['story','rooms','location','reserve']){
      assert.ok(r.body.includes('href="#'+id+'"'));
      assert.equal(r.body.split('id="'+id+'"').length-1,1);
    }
    const ru=await request('/preview/website?lang=ru&design='+collection);
    assert.equal(ru.status,200);
    assert.match(ru.body,/aria-label="Навигация по отелю"/);
    assert.match(ru.body,/href="#story">Об отеле<\/a>/);
    assert.match(r.body,/href="#story">About<\/a>/);
    assert.match(r.body,/id="reserve"/);
    assert.doesNotMatch(r.body,/undefined\.webp|>undefined</);
    assert.equal(r.status,200);
    assert.match(r.body,/Suite Bellagio/);
  }
});

test('dates, prices, add-ons and idempotent requests stay in one viewer’s demo',()=>{
  const a=createScenario(preview,clock),b=createScenario(preview,clock);
  const input={room:0,arrival:'2026-08-02',departure:'2026-08-04',guests:2,extra:1};
  const r=a.quote(form(input),true);
  assert.equal(r.total,140000);
  for(const change of [{room:100},{arrival:'2026-07-30'},{arrival:'2026-08-04'},{departure:'2026-11-30'},
    {guests:4},{extra:9},{guests:0}]) assert.throws(()=>a.quote(form({...input,...change}),true));
  a.quote(form(input),true);
  assert.equal(a.view().inquiries.length,1);
  assert.equal(b.view().inquiries.length,0);
  assert.equal(a.view().revenue.confirmedCount,7);
  const m=economics({...preview,offer:{monthly:65}},form({shift:0}));
  assert.equal(m.net,-65);
});

test('local concierge and staff share only the same synthetic stay',async()=>{
  const a=createScenario(preview,clock),b=createScenario(preview,clock);
  assert.equal((await a.ask('завтрак','ru')).answer,sample.facts.breakfast.ru);
  assert.equal((await a.ask('unlisted','en')).kind,'handoff');
  const answer=await a.ask('towels','en');
  assert.equal(a.view().tasks.length,0);
  assert.throws(()=>b.request(answer.proposalId));
  a.request(answer.proposalId);
  assert.throws(()=>a.request(answer.proposalId));
  const task=a.view().tasks[0];
  for(const [index,status] of ['assigned','accepted','in_progress','completed'].entries()){
    a.advance(task.id,index+1);
    assert.equal(a.view().guest.requests[0].status,status);
  }
  assert.equal(b.view().tasks.length,0);
  assert.throws(()=>a.advance(task.id,1));
});

test('private routes and media require a key, scoped session and unexpired access file',async t=>{
  const {request,key,expire}=await privateFixture(t);
  for(const path of ['','/owner','/guest','/website','/growth','/invitation','/media/exclusive.webp','/receipt']){
    const r=await request('/hidden'+path+'?key='+key);
    assert.ok([401,403].includes(r.status));
    assert.doesNotMatch(r.body,/Hidden Test Lodge|private fixture/);
    assert.ok(!r.body.includes(key));
  }
  assert.equal((await request('/hidden','',{key},'cross-site')).status,403);
  assert.equal((await request('/hidden','',{key:'invalid'})).status,403);
  const login=await request('/hidden','',{key});
  assert.equal(login.status,303);
  assert.match(login.headers.get('set-cookie'),/Path=\/private-collection\/hidden; Max-Age=60; HttpOnly; SameSite=Strict; Secure/);
  assert.ok(!login.cookie.includes(key));
  assert.match((await request('/hidden/owner',login.cookie)).body,/Hidden Test Lodge/);
  assert.equal((await request('/hidden/media/exclusive.webp',login.cookie)).body,'private fixture');
  assert.equal((await request('/preview/media/exclusive.webp',login.cookie)).status,404);
  assert.equal((await request('/another/owner',login.cookie)).status,401);
  expire();
  assert.equal((await request('/hidden/website',login.cookie)).status,401);
  assert.equal((await request('/hidden/media/exclusive.webp',login.cookie)).status,403);
  assert.equal((await request('/hidden','',{key})).status,403);
});

test('rotation, logout and changed proposal invalidate previous sessions, private text is escaped',async t=>{
  const {request,key,dir,profile}=await privateFixture(t);
  const first=await request('/hidden','',{key});
  const newKey=await issue(dir,60000,clock());
  assert.equal((await request('/hidden',first.cookie)).status,401);
  assert.equal((await request('/hidden','',{key})).status,403);
  const second=await request('/hidden','',{key:newKey});
  await writeFile(profile,JSON.stringify({...sample,name:'Test <script>alert(1)</script>'}));
  assert.equal((await request('/hidden',second.cookie)).status,401);
  const {cookie}=await request('/hidden','',{key:await issue(dir,60000,clock())});
  const result=await request('/hidden',cookie);
  assert.match(result.body,/&lt;script&gt;/);
  assert.doesNotMatch(result.body,/<script>alert/);
  await request('/hidden/action',cookie,{op:'exit',csrf:field(result.body,'csrf')});
  assert.equal((await request('/hidden',cookie)).status,401);
});

test('invitation requires review, consent, version and CSRF, persists without PII and resists replay',async t=>{
  const {request,dir,key}=await privateFixture(t);
  const {cookie}=await request('/hidden','',{key});
  const page=await request('/hidden/invitation',cookie);
  const csrf=field(page.body,'csrf');
  const send=values=>request('/hidden/action',cookie,{csrf,...values});
  const prepare={op:'prepare',collection:'heritage',goal:'service',meeting:'video'};
  assert.equal((await send({...prepare,csrf:'bad'})).status,403);
  assert.equal((await send({...prepare,goal:'invalid'})).status,422);
  assert.equal((await send({op:'accept',consent:'on'})).status,422);
  const res=await send(prepare);
  assert.equal(res.status,303);
  const review=await request(res.headers.get('location').slice(base.length),cookie);
  const nonce=field(review.body,'nonce');
  assert.ok(nonce);
  assert.equal((await send({op:'accept',nonce})).status,422);
  assert.equal((await send({op:'accept',nonce:'old',consent:'on'})).status,422);
  const values={op:'accept',consent:'on',nonce,price:'0',email:'ignored@example.invalid'};
  assert.equal((await send(values)).status,303);
  const data=await request('/hidden/receipt',cookie);
  assert.equal(JSON.parse(data.body).monthly,49);
  assert.equal(JSON.parse(data.body).design,'heritage');
  assert.doesNotMatch(data.body,/ignored|nonce|csrf/);
  assert.ok(!data.body.includes(key));
  await send(values);
  const other=await request('/hidden','',{key});
  assert.equal((await request('/hidden/receipt',other.cookie)).body,data.body);
  const pass=await access(dir,clock());
  assert.deepEqual(await acceptOnce(pass,{reference:'replay'}),JSON.parse(data.body));
  assert.ok(!(await readFile(join(dir,'access.json'),'utf8')).includes(key));
});

test('a full public session pool cannot prevent a private invitation from opening',async t=>{
  const {dir,key}=await privateFixture(t);
  const request=await serve(t,http(protectRequest(createCollection({root:join(dir,'..'),max:1,now:clock}))));
  assert.equal((await request()).status,200);
  assert.equal((await request()).status,503);
  const login=await request('/hidden','',{key});
  assert.equal(login.status,303);
  assert.equal((await request('/hidden/guest',login.cookie)).status,200);
});

test('booking HTTP review and actions require the same viewer and explicit consent',async t=>{
  const request=await serve(t,createServer());
  const query='?view=quote&arrival=2080-03-05&departure=2080-03-07&guests=2&room=0&extra=1';
  const a=await request('/preview/website'+query), b=await request('/preview/owner');
  assert.match(a.body,/id="review"/);
  const submit={op:'inquiry',csrf:field(a.body,'csrf'),arrival:'2080-03-05',departure:'2080-03-07',guests:2,room:0,extra:1};
  assert.equal((await request('/preview/action',b.cookie,submit)).status,403);
  assert.equal((await request('/preview/action',a.cookie,submit,'cross-site')).status,403);
  assert.equal((await request('/preview/action',a.cookie,submit)).status,422);
  const result=await request('/preview/action',a.cookie,{...submit,consent:'on'});
  assert.equal(result.status,303);
  assert.match(result.headers.get('location'),/view=sent#reserve$/);
  assert.match((await request('/preview/owner?view=reservations',a.cookie)).body,/2080-03-05/);
  assert.doesNotMatch((await request('/preview/owner?view=reservations',b.cookie)).body,/2080-03-05/);
});

test('QR entry accepts only a short configured HTTPS origin and targets the public demonstration',()=>{
  const profile=hotel({...sample,qrOrigin:'https://example.org'});
  assert.equal(profile.qrEntry,'https://example.org/private-collection/preview/guest');
  for(const origin of ['http://example.org','https://example.org?k=x','https://not-a-short-example.org']) {
    assert.throws(()=>hotel({...sample,qrOrigin:origin}));
  }
});

test('Signature discovery renders five labeled simulated modes in both languages', async t=>{
  const request=await serve(t,createServer());
  for(const lang of ['en','ru']){
    const r=await request('/preview?lang='+lang);
    assert.equal(r.status,200);
    const panel=r.body.match(/<div class="imperial-search sg-search-studio" data-sg-search>[\s\S]*?<\/article><\/div>/)?.[0];
    assert.ok(panel);
    const tabs=panel.match(/<button [^>]*aria-controls="dx-view-\d"/g);
    assert.equal(tabs.length,5);
    assert.equal(tabs.filter(x=>x.includes('aria-pressed="true"')).length,1);
    const views=[...panel.matchAll(/<article id="dx-view-(\d)"[^>]*>[\s\S]*?<\/article>/g)];
    assert.equal(views.length,5);
    for(const [i,[view,id]] of views.entries()){
      assert.equal(id,String(i));
      assert.ok(tabs[i].includes('dx-view-'+id));
      assert.equal(view.split('>')[0].includes(' hidden'),i!==0);
      assert.match(view,/data-sg-result/);
      assert.match(view,i===4?/data-dx-shot="0"/:/data-sg-query/);
      assert.match(view,lang==='en'?/Simulation · Not live search/:/Симуляция · Не реальная выдача/);
    }
    for(const name of ['Google','ChatGPT','Perplexity'])assert.ok(panel.includes(name));
    assert.match(r.body,/data-pf-play data-play-label=.*data-replay-label=/);
    for(const control of ['prev','next','reset'])assert.ok(r.body.includes('data-pf-'+control));
    assert.match(r.body,/data-sg-search-expand/);
    assert.match(r.body,/data-sg-search-dialog/);
    checkDiscoveryLinks(panel,lang);
  }
});

test('Imperial cover, service journey and owner overview preserve the demo boundary',async t=>{
  const request=await serve(t,createServer());
  for(const lang of ['en','ru']){
    const r=await request('/preview?lang='+lang);
    assert.equal(r.status,200);
    assert.match(r.body,/class="arrival-copy imperial-arrival rn-arrival-title"/);
    assert.match(r.body,/class="rn-owner-preview sg-executive"/);
    const operations=r.body.match(/<div class="imperial-operations sg-operations-studio" data-tabs data-sg-operations>[\s\S]*?<small class="sg-ops-notice">/)?.[0];
    assert.ok(operations);
    assert.equal((operations.match(/<article class="sg-ops-panel"(?: hidden)?>/g)||[]).length,5);
    for(const cls of ['sg-ops-guest','sg-ops-desk','sg-ops-worker'])assert.equal((operations.match(new RegExp('class="'+cls+'"','g'))||[]).length,5);
    for(const group of ['sg-ops-stages','pc-roles']){
      const controls=operations.split(group)[1].split('</div>')[0];
      assert.equal((controls.match(/aria-pressed="true"/g)||[]).length,1);
    }
    assert.match(operations,/data-sg-ops-next/);
    assert.match(operations,/data-sg-ops-reset/);
    assert.match(r.body,lang==='en'?/Synthetic records only/:/Условные записи/);
    assert.match(r.body,lang==='en'?/The buttons above change the illustration/:/Кнопки выше меняют только демонстрацию/);
  }
});

test('Imperial website preview, revenue inputs, growth evidence and atelier preserve existing routes',async t=>{
  const request=await serve(t,createServer());
  for(const lang of ['en','ru']){
    const r=await request('/preview?lang='+lang);
    assert.equal(r.status,200);
    const website=r.body.match(/<div class="imperial-website rn-device-stage pf-immersive pc-studio" data-sg-viewer data-sg-mode="auto" data-sg-requested="auto" data-pf-active-page="0">[\s\S]*?<footer class="rn-editorial-foot">/)?.[0];
    assert.ok(website);
    assert.equal((website.match(/<article class="rn-device-pair" data-pf-page-label="[^"]+"(?: hidden)?>/g)||[]).length,4);
    assert.match(r.body,/class="rn-reservation pf-reservation"/);
    for(const key of ['adr','occupancy','otaShare','commission','shift'])assert.match(r.body,new RegExp('data-roi-field="'+key+'"'));
    assert.match(r.body,/data-direct-after/);
    assert.match(r.body,/class="rn-growth-readiness"/);
    assert.match(r.body,lang==='en'?/Not connected/:/Не подключено/);
    for(const design of designs)assert.match(r.body,new RegExp('concept='+design.collection+'(?:&amp;|"|#)'));
    const growth=await request('/preview/growth?lang='+lang,r.cookie);
    assert.equal(growth.status,200);
    assert.match(growth.body,/rn-growth-measurements/);
  }
});

test('Imperial guest and owner workspaces retain the localized session controls and private proposal',async t=>{
  const request=await serve(t,createServer());
  for(const lang of ['en','ru']){
    const landing=await request('/preview?lang='+lang);
    assert.equal(landing.status,200);
    assert.match(landing.body,/class="rn-ecosystem-map pf-connected" data-sg-ecosystem/);
    assert.match(landing.body,/class="rn-finale sg-finale"/);
    const guest=await request('/preview/guest?lang='+lang,landing.cookie);
    assert.equal(guest.status,200);
    assert.match(guest.body,/class="rn-guest-app"/);
    assert.doesNotMatch(guest.body,/class="rn-guest-chat"/);
    assert.match(guest.body,/name="question" value="towels"/);
    assert.doesNotMatch(guest.body,/id="stay-guide"/);
    const chat=await request('/preview/guest?view=concierge&lang='+lang,landing.cookie);
    assert.match(chat.body,/class="rn-guest-chat"/);
    const stay=await request('/preview/guest?view=stay&lang='+lang,landing.cookie);
    assert.match(stay.body,/id="stay-guide"/);
    assert.ok(field(guest.body,'csrf'));
    const owner=await request('/preview/owner?lang='+lang,landing.cookie);
    assert.equal(owner.status,200);
    assert.match(owner.body,/class="rn-owner-kpis"/);
    assert.match(owner.body,/id="overview"/);
    const invitation=await request('/preview/invitation?lang='+lang,landing.cookie);
    assert.equal(invitation.status,200);
    assert.match(invitation.body,/class="paper proposal-card imperial-proposal"/);
    assert.match(invitation.body,/name="collection"/);
    assert.match(invitation.body,lang==='en'?/No paid commitment/:/Без финансовых обязательств/);
  }
});

test('Renaissance opening and discovery use four stable chapters and three local journey stages',async t=>{
  const request=await serve(t,createServer());
  for(const lang of ['en','ru']){
    const r=await request('/preview?lang='+lang);
    assert.equal(r.status,200);
    assert.match(r.body,/renaissance\.css\?v=[a-f0-9]{16}/);
    for(const cls of ['rn-arrival','rn-identity-gallery','rn-device-stage','rn-discovery'])assert.ok(r.body.includes(cls));
    const journey=r.body.match(/<div class="rn-journey dx-journey" data-rn-journey>[\s\S]*?<p class="rn-journey-notice dx-sr"/)?.[0];
    assert.ok(journey);
    assert.equal((journey.match(/data-rn-step="/g)||[]).length,3);
    assert.equal((journey.match(/data-rn-panel(?: hidden)?>/g)||[]).length,3);
    assert.match(journey,/\/website\?[^"]+#reserve/);
    checkDiscoveryLinks(journey,lang);
    assert.equal((journey.match(/data-pf-frame="/g)||[]).length,7);
    assert.match(journey,lang==='en'?/Simulation · Not live search/:/Симуляция · Не реальная выдача/);
    const css=await request('/assets/renaissance.css');
    assert.equal(css.status,200);
    assert.match(css.headers.get('content-type'),/text\/css/);
  }
});

test('Renaissance commerce keeps the authoritative quote route and transparent scenario model',async t=>{
  const request=await serve(t,createServer());
  for(const lang of ['en','ru']){
    const r=await request('/preview?lang='+lang);
    assert.equal(r.status,200);
    assert.match(r.body,/data-rn-booking/);
    assert.equal((r.body.match(/data-rn-room="/g)||[]).length,preview.rooms.length);
    assert.match(r.body,/action="\/private-collection\/preview\/website#reserve"/);
    assert.match(r.body,/name="extra" value="1"/);
    for(const attr of ['data-rn-current-fee','data-rn-modeled-fee','data-rn-gross','data-rn-before','data-direct-progress'])assert.ok(r.body.includes(attr));
    assert.equal((r.body.match(/data-rn-preset="/g)||[]).length,4);
    assert.match(r.body,lang==='en'?/Illustrative scenario, not a forecast/:/Расчётный сценарий, не прогноз/);
    const quote=await request('/preview/website?lang='+lang+'&view=quote&arrival=2080-03-05&departure=2080-03-07&guests=2&room=1&extra=1',r.cookie);
    assert.equal(quote.status,200);
    assert.match(quote.body,/id="review"/);
    assert.match(quote.body,/name="room" value="1"/);
    assert.match(quote.body,/name="extra" value="1"/);
  }
});

test('Renaissance Guest OS selects one workspace and preserves the confirmed service workflow',async t=>{
  const request=await serve(t,createServer());
  for(const lang of ['en','ru']){
    const r=await request('/preview/guest?lang='+lang);
    assert.equal(r.status,200);
    assert.match(r.body,/data-guest-view="home">/);
    assert.match(r.body,/class="rn-guest-bottom"/);
    assert.doesNotMatch(r.body,/class="mast /);
    for(const view of ['home','services','concierge','stay']){
      const page=await request('/preview/guest?lang='+lang+'&view='+view,r.cookie);
      assert.equal(page.status,200);
      assert.equal((page.body.match(/data-guest-view="/g)||[]).length,1);
      assert.ok(page.body.includes('data-guest-view="'+view+'">'));
    }
    const ask=await request('/preview/action',r.cookie,{csrf:field(r.body,'csrf'),op:'ask',question:'towels'});
    assert.equal(ask.status,303);
    assert.match(ask.headers.get('location'),/view=concierge#answer$/);
    const answer=await request(ask.headers.get('location').slice(base.length),r.cookie);
    assert.ok(field(answer.body,'proposal'));
    const confirm=await request('/preview/action',r.cookie,{csrf:field(answer.body,'csrf'),op:'request',proposal:field(answer.body,'proposal')});
    assert.equal(confirm.status,303);
    assert.match(confirm.headers.get('location'),/view=services#requests$/);
    const services=await request(confirm.headers.get('location').slice(base.length),r.cookie);
    assert.match(services.body,/class="rn-guest-request"/);
    assert.match(services.body,/data-guest-view="services">/);
  }
});

test('Renaissance owner workspaces route one synthetic request through reception and staff',async t=>{
  const request=await serve(t,createServer());
  const guest=await request('/preview/guest');
  const csrf=field(guest.body,'csrf');
  const snapshot=async(cookie=guest.cookie)=>{
    const page=await request('/preview?lang=en',cookie);
    assert.equal(page.status,200);
    const section=page.body.match(/<section class="pf-session-journey"[^>]*>[\s\S]*?<\/section>/)?.[0];
    assert.ok(section);
    return section;
  };
  assert.match(await snapshot(),/Start with concierge/);
  const actionCenter=async()=>{
    const page=await request('/preview/owner?view=overview&lang=en',guest.cookie);
    assert.equal(page.status,200);
    const center=page.body.match(/<section class="pf-owner-actions rn-owner-card"[^>]*>[\s\S]*?<\/section>/)?.[0];
    assert.ok(center);
    return center;
  };
  assert.match(await actionCenter(),/No open work in these queues/);
  const ask=await request('/preview/action',guest.cookie,{csrf,op:'ask',question:'towels'});
  assert.equal(ask.status,303);
  const answer=await request(ask.headers.get('location').slice(base.length),guest.cookie);
  const confirmation=await request('/preview/action',guest.cookie,{csrf,op:'request',proposal:field(answer.body,'proposal')});
  assert.equal(confirmation.status,303);
  assert.match(await snapshot(),/Assign at reception/);
  assert.match(await actionCenter(),/Assign incoming requests/);
  assert.match(await snapshot(''),/Start with concierge/);
  const desk=await request('/preview/owner?view=reception',guest.cookie);
  assert.equal(desk.status,200);
  assert.match(desk.body,/id="requests"/);
  assert.match(desk.body,/class="pf-operations-queue"/);
  assert.match(desk.body,/Next available action/);
  const recent=await request('/preview/owner?view=reception&filter=requested&order=recent&lang=en',guest.cookie);
  assert.equal(recent.status,200);
  assert.match(recent.body,/Recently updated/);
  assert.match(recent.body,/order=recent/);
  assert.match(desk.body,/name="returnView" value="reception"/);
  const assign=await request('/preview/action',guest.cookie,{csrf,op:'advance',id:field(desk.body,'id'),version:field(desk.body,'version'),returnView:'reception'});
  assert.equal(assign.status,303);
  assert.match(await snapshot(),/Continue in housekeeping/);
  assert.match(await actionCenter(),/Continue housekeeping/);
  assert.doesNotMatch(await actionCenter(),/Assign incoming requests/);
  assert.match(assign.headers.get('location'),/view=reception#requests$/);
  for(const expected of ['assigned','accepted','in_progress']){
    const staff=await request('/preview/owner?view=housekeeping',guest.cookie);
    assert.equal(staff.status,200);
    assert.match(staff.body,/name="returnView" value="housekeeping"/);
    const advance=await request('/preview/action',guest.cookie,{csrf,op:'advance',id:field(staff.body,'id'),version:field(staff.body,'version'),returnView:'housekeeping'});
    assert.equal(advance.status,303,expected);
    assert.match(advance.headers.get('location'),/view=housekeeping#requests$/);
  }
  const complete=await request('/preview/guest?view=services',guest.cookie);
  assert.match(complete.body,/Completed/);
  const finishedStaff=await request('/preview/owner?view=housekeeping&filter=completed&order=recent&lang=en',guest.cookie);
  assert.match(finishedStaff.body,/class="pf-operations-queue"/);
  assert.doesNotMatch(finishedStaff.body,/class="pf-operations-next"/);
  const closed=await request('/preview/guest?view=requests&filter=completed&lang=en',guest.cookie);
  assert.match(closed.body,/class="pf-guest-request-filters"/);
  assert.match(closed.body,/id="guest-request-0"/);
  assert.match(closed.body,/The service is marked complete/);
  const active=await request('/preview/guest?view=requests&filter=open&lang=en',guest.cookie);
  assert.match(active.body,/No requests match this filter/);
  assert.doesNotMatch(active.body,/id="guest-request-0"/);
  const updates=await request('/preview/guest?view=notifications&lang=en',guest.cookie);
  assert.match(updates.body,/#guest-request-0/);
  const foreign=await request('/preview/guest?view=requests&filter=completed&lang=en');
  assert.doesNotMatch(foreign.body,/id="guest-request-0"/);
  assert.match(await snapshot(),/Review guest request status/);
  assert.match(await actionCenter(),/No open work in these queues/);
  assert.match(await actionCenter(),/1 · Completed service requests/);
  const other=await request('/preview/owner?view=housekeeping');
  assert.doesNotMatch(other.body,/name="version"/);
  for(const view of ['overview','reservations','reception','housekeeping','maintenance','economics']){
    const r=await request('/preview/owner?lang=ru&view='+view,guest.cookie);
    assert.equal(r.status,200);
    assert.match(r.body,/class="rn-owner-app"/);
  }
});

test('Renaissance Design Universe keeps fictional studies separate from the hotel session',async t=>{
  const request=await serve(t,createServer());
  const landing=await request('/preview');
  assert.equal(landing.status,200);
  assert.equal((landing.body.match(/class="rn-concept-card rn-layout-/g)||[]).length,12);
  for(const lang of ['en','ru'])for(const design of designs){
    const page=await request('/preview/collection?concept='+design.collection+'&lang='+lang,landing.cookie);
    assert.equal(page.status,200);
    assert.match(page.body,/class="rn-study"/);
    assert.match(page.body,/class="pf-concept-story-nav"/);
    for(const id of ['concept-brand','concept-materials','concept-apply']){
      assert.ok(page.body.includes('href="#'+id+'"'));
      assert.equal(page.body.split('id="'+id+'"').length-1,1);
    }
    assert.match(page.body,/class="pf-concept-next"/);
    assert.equal((page.body.match(/class="rn-concept-monogram pf-brand-mark /g)||[]).length,2);
    assert.match(page.body,/class="pf-brand-palette"/);
    assert.match(page.body,lang==='en'?/not an approved hotel logo/:/не утверждённый логотип отеля/);
    assert.match(page.body,lang==='en'?/Next world/:/Следующий мир/);
    assert.doesNotMatch(page.body,/href="#visual-story"/);
    assert.match(page.body,lang==='en'?/Not a real hotel/:/Не реальный отель/);
    assert.match(page.body,new RegExp('website\\?[^"]*design='+design.collection));
    assert.doesNotMatch(page.body,/name="op" value="inquiry"|<iframe|https?:\/\/(?!www.w3.org)/);
    assert.match(page.body,new RegExp('guest\\?[^"]*design='+design.collection+'&amp;view=home'));
    assert.equal((page.body.match(/name="surface"/g)||[]).length,3);
    assert.equal((page.body.match(/<option value=/g)||[]).length,12);
    assert.match(page.body,/id="sov-web" value="web" checked/);
    const stay=await request('/preview/collection?surface=stay&concept='+design.collection+'&lang='+lang,landing.cookie);
    assert.match(stay.body,/id="sov-stay" value="stay" checked/);
    const guest=await request('/preview/guest?design='+design.collection+'&lang='+lang,landing.cookie);
    assert.ok(guest.body.includes('theme-'+design.collection));
    assert.ok(guest.body.includes('brand.css?lang='+lang+'&amp;design='+design.collection));
    const own=await request('/preview/website?design='+design.collection,landing.cookie);
    assert.match(own.body,/Villa Aurelia/);
    assert.match(own.body,/Suite Bellagio/);
    assert.doesNotMatch(own.body,/pf-brand-mark|pf-brand-specimen/);
  }
  const bad=await request('/preview/collection?concept=constructor',landing.cookie);
  assert.match(bad.body,/Ivory House/);
});

test('Renaissance commercial scenes distinguish readiness, sample data and the actual proposal',async t=>{
 const request=await serve(t,createServer());
 for(const lang of ['en','ru']){
   const r=await request('/preview?lang='+lang);
   assert.equal(r.status,200);
   for(const cls of ['rn-growth-readiness','rn-proposal-layout pf-proposal-edition','rn-activation-stages pf-activation','rn-finale sg-finale'])assert.ok(r.body.includes('class="'+cls+'"'));
   const growth=await request('/preview/growth?lang='+lang,r.cookie);
   assert.equal(growth.status,200);
   assert.equal((growth.body.match(/class="rn-growth-source"/g)||[]).length,5);
   assert.match(growth.body,lang==='en'?/Not connected/:/Не подключено/);
   assert.match(growth.body,/class="rn-growth-audit"/);
   assert.match(growth.body,/id="growth-evidence"/);
   assert.match(growth.body,/02 \/ AURORA/);
   assert.match(growth.body,/03 \/ HORIZON/);
   assert.match(growth.body,lang==='en'?/Suggested responsibilities, not assigned work/:/Предлагаемые ответственные, не назначенные задачи/);
   const lab=await request('/preview/growth?mode=lab&lang='+lang,r.cookie);
   assert.equal(lab.status,200);
   assert.doesNotMatch(lab.body,/id="growth-evidence"/);
   assert.match(r.body,/view=reception#requests/);
   assert.match(r.body,/view=concierge#concierge/);
 }
});

test('Renaissance uses fifteen stable scene anchors without legacy split frames',async t=>{
  const request=await serve(t,createServer());
  for(const lang of ['en','ru']){
    const r=await request('/preview?lang='+lang);
    assert.equal(r.status,200);
    const ids=[...r.body.matchAll(/<section id="([^"]+)" class="scene [^"]*rn-opening[^"]*"/g)].map(m=>m[1]);
    assert.deepEqual(ids,chapters.map(([id])=>id));
    assert.match(r.body,/class="rn-guest-showcase"/);
    assert.match(r.body,/class="rn-owner-preview sg-executive"/);
    assert.match(r.body,/view=housekeeping#requests/);
  }
});

test('Signature website studio exposes one shared preview with four manual modes and expandable view',async t=>{
  const request=await serve(t,createServer());
  for(const lang of ['en','ru']){
    const r=await request('/preview?lang='+lang);
    assert.equal(r.status,200);
    assert.match(r.body,/class="rn-arrival sg-arrival dx-arrival"/);
    assert.match(r.body,/class="sg-type-specimen"/);
    assert.equal((r.body.match(/data-sg-viewer data-sg-mode=/g)||[]).length,1);
    assert.equal((r.body.match(/data-sg-mode-button="/g)||[]).length,4);
    assert.match(r.body,/data-sg-dialog aria-label=/);
    assert.match(r.body,/data-sg-dialog-slot/);
    assert.equal((r.body.match(/class="rn-device-pair" data-pf-page-label="[^"]+"(?: hidden)?>/g)||[]).length,4);
    assert.equal((r.body.match(/class="pf-studio-content"/g)||[]).length,8);
    assert.equal((r.body.match(/class="pf-studio-facts"/g)||[]).length,2);
    assert.equal((r.body.match(/class="pf-studio-steps"/g)||[]).length,2);
    assert.match(r.body,lang==='en'?/Demonstration only. No real availability/:/Только демонстрация. Без реального наличия/);
    for(let i=0;i<preview.rooms.length;i++){
      assert.ok(r.body.includes('room='+i+'#reserve'));
    }
    for(let i=0;i<preview.services.length;i++){
      assert.ok(r.body.includes('extra='+i+'#reserve'));
    }
    assert.match(r.body,/\/website\?[^"]*#location/);
    assert.match(r.body,/\/website\?[^"]*#reserve/);
  }
});

test('Signature guest uses sample room media, retains bounded local dialogue and rejects superseded proposals',async t=>{
 const request=await serve(t,createServer());
 const guest=await request('/preview/guest?lang=en');
 assert.equal(guest.status,200);
 assert.match(guest.body,/class="rn-guest-cover" src="[^"]*suite\.webp"/);
 assert.match(guest.body,/sg-guest-companion/);
 const csrf=field(guest.body,'csrf');
 const ask=question=>request('/preview/action',guest.cookie,{csrf,op:'ask',question});
 const read=async()=>request('/preview/guest?view=concierge&lang=en',guest.cookie);
 await ask('breakfast');
 await ask('towels');
 const old=field((await read()).body,'proposal');
 assert.ok(old);
 await ask('cleaning');
 const current=await read(),latest=field(current.body,'proposal');
 assert.ok(latest&&latest!==old);
 assert.match(current.body,/sg-chat-history/);
 assert.match(current.body,/7:30/);
 assert.equal((current.body.match(/name="proposal"/g)||[]).length,1);
 assert.equal((await request('/preview/action',guest.cookie,{csrf,op:'request',proposal:old})).status,422);
 assert.equal((await request('/preview/action',guest.cookie,{csrf,op:'request',proposal:latest})).status,303);
 const services=await request('/preview/guest?view=services',guest.cookie);
 assert.match(services.body,/rn-guest-request/);
 assert.doesNotMatch(services.body,/name="proposal"/);
 const another=await request('/preview/guest?view=concierge');
 assert.doesNotMatch(another.body,/sg-chat-history/);
 for(let i=0;i<10;i++)await ask('wifi');
 const bounded=await read();
 assert.equal((bounded.body.match(/class="sg-chat-question"/g)||[]).length,8);
});

test('Signature cleaning timeline follows real scoped task timestamps',async t=>{
 const request=await serve(t,createServer());
 const guest=await request('/preview/guest?lang=en');
 const csrf=field(guest.body,'csrf');
 const send=(op,values)=>request('/preview/action',guest.cookie,{csrf,op,...values});
 assert.equal((await send('ask',{question:'cleaning'})).status,303);
 const concierge=await request('/preview/guest?view=concierge',guest.cookie);
 assert.equal((await send('request',{proposal:field(concierge.body,'proposal')})).status,303);
 for(const view of ['reception','housekeeping','housekeeping','housekeeping']){
   const page=await request('/preview/owner?view='+view,guest.cookie);
   assert.match(page.body,/sg-service-timeline/);
   assert.equal((await send('advance',{id:field(page.body,'id'),version:field(page.body,'version'),returnView:view})).status,303);
 }
 const done=await request('/preview/guest?view=services&lang=en',guest.cookie);
 assert.match(done.body,/sg-cleaning-complete/);
 assert.match(done.body,/Your requested cleaning is complete/);
 assert.match(done.body,/sg-service-timeline/);
 assert.doesNotMatch(done.body,/Not reached/);
 const other=await request('/preview/guest?view=services&lang=en');
 assert.doesNotMatch(other.body,/sg-cleaning-complete/);
});

test('Signature executive overview and Growth distinguish model records from unavailable live metrics',async t=>{
 const request=await serve(t,createServer());
 const owner=await request('/preview/owner?view=overview&lang=en');
 assert.equal(owner.status,200);
 assert.match(owner.body,/sg-exec-analysis/);
 assert.match(owner.body,/sg-exec-ledger/);
 assert.equal((owner.body.match(/class="sg-exec-bar"/g)||[]).length,7);
 assert.match(owner.body,/Recognized revenue<\/small><strong>—/);
 const growth=await request('/preview/growth?lang=en',owner.cookie);
 assert.equal(growth.status,200);
 assert.equal((growth.body.match(/class="rn-growth-source"/g)||[]).length,5);
 assert.match(growth.body,/sg-growth-actions/);
 assert.match(growth.body,/Not measured/);
 const csrf=field(owner.body,'csrf')??field((await request('/preview/guest',owner.cookie)).body,'csrf');
 const ask=await request('/preview/action',owner.cookie,{csrf,op:'ask',question:'cleaning'});
 assert.equal(ask.status,303);
 const proposal=field((await request('/preview/guest?view=concierge',owner.cookie)).body,'proposal');
 assert.equal((await request('/preview/action',owner.cookie,{csrf,op:'request',proposal})).status,303);
 const pending=await request('/preview/owner?view=reception&filter=requested',owner.cookie);
 assert.match(pending.body,/sg-exec-filters/);
 assert.equal((pending.body.match(/class="rn-owner-card rn-owner-task"/g)||[]).length,1);
 const done=await request('/preview/owner?view=reception&filter=completed',owner.cookie);
 assert.equal((done.body.match(/class="rn-owner-card rn-owner-task"/g)||[]).length,0);
 const invalid=await request('/preview/owner?view=reception&filter=constructor',owner.cookie);
 assert.equal((invalid.body.match(/class="rn-owner-card rn-owner-task"/g)||[]).length,1);
});

test('Signature connected universe exposes six modules and three read-only journeys',async t=>{
 const request=await serve(t,createServer());
 for(const lang of ['en','ru']){
  const r=await request('/preview?lang='+lang);
  assert.equal(r.status,200);
  const html=r.body.match(/<div class="rn-ecosystem-map pf-connected" data-sg-ecosystem[\s\S]*?<small class="sg-universe-note">/)?.[0];
  assert.ok(html);
  assert.equal((html.match(/data-sg-module="/g)||[]).length,6);
  assert.equal((html.match(/data-sg-orbit-node="/g)||[]).length,6);
  assert.equal((html.match(/data-sg-journey="/g)||[]).length,3);
  assert.equal((html.match(/data-sov-option="/g)||[]).length,6);
  assert.equal((html.match(/data-sov-path="/g)||[]).length,3);
  assert.match(html,/data-sov-config hidden/);
  assert.match(html,/data-sov-restore/);
  assert.ok(html.includes(lang==='ru'?'Подберите модули для отеля':'Choose modules for your hotel'));
  assert.equal((html.match(/data-sg-step="/g)||[]).length,11);
  assert.match(html,/view=reservations#inquiries/);
  assert.match(html,/view=services#requests/);
  assert.doesNotMatch(html,/<form|<iframe|https?:\/\//);
 }
});

test('Signature commercial edition keeps catalogue and private offer separate',async t=>{
 const request=await serve(t,createServer());
 for(const lang of ['en','ru']){
  const r=await request('/preview?lang='+lang);
  assert.equal(r.status,200);
  assert.equal((r.body.match(/class="sg-activation-point"/g)||[]).length,6);
  assert.match(r.body,/class="sg-public-plans"/);
  const invitation=await request('/preview/invitation?lang='+lang,r.cookie);
  assert.equal(invitation.status,200);
  assert.match(invitation.body,/data-sg-print/);
  assert.match(invitation.body,/aria-current="step" class="current"/);
  const csrf=field(invitation.body,'csrf');
  const prepared=await request('/preview/action',r.cookie,{csrf,op:'prepare',collection:'heritage',goal:'service',meeting:'email'});
  assert.equal(prepared.status,303);
  const edit=await request('/preview/invitation?lang='+lang,r.cookie);
  assert.match(edit.body,/<option value="heritage" selected>/);
  assert.match(edit.body,/<input type="radio" name="goal" value="service" required checked>/);
  assert.match(edit.body,/<input type="radio" name="meeting" value="email" required checked>/);
  const review=await request('/preview/invitation?stage=review&lang='+lang,r.cookie);
  const nonce=field(review.body,'nonce');
  assert.ok(nonce);
  assert.equal((await request('/preview/action',r.cookie,{csrf,op:'accept',nonce,consent:'on',monthly:'1',setup:'0'})).status,303);
  const saved=JSON.parse((await request('/preview/receipt',r.cookie)).body);
  assert.equal(saved.monthly,preview.offer.monthly);
  assert.equal(saved.setup,preview.offer.setup);
  assert.equal(saved.currency,preview.offer.currency);
  assert.equal(saved.intent,'nonbinding_project_discussion');
  const response=await request('/preview/invitation?lang='+lang,r.cookie);
  assert.match(response.body,/sg-snapshot-note/);
  assert.doesNotMatch(response.body,/class="sg-public-plans"/);
 }
});

test('Signature public release files cache independently of private pages and preview images retain actual dimensions',async t=>{
 const request=await serve(t,createServer());
 const page=await request('/preview?lang=ru');
 assert.equal(page.status,200);
 assert.match(page.headers.get('cache-control'),/no-store/);
 const css=page.body.match(/href="\/private-collection\/assets\/(collection\.css\?v=[a-f0-9]{16})"/)?.[1];
 assert.ok(css);
 const asset=await request('/assets/'+css);
 assert.equal(asset.status,200);
 assert.match(asset.headers.get('cache-control'),/immutable/);
 assert.match(asset.headers.get('vary'),/Accept-Encoding/i);
 assert.ok(asset.headers.get('etag'));
 assert.match((await request('/assets/collection.css?v=stale')).headers.get('cache-control'),/no-cache/);
 assert.match(page.body,/<img class="backdrop" src="[^"]*villa\.webp" width="\d+" height="\d+"[^>]*fetchpriority="high"/);
 assert.doesNotMatch(page.body,/srcset="[^"]*lake\.webp[^"]*villa\.webp/);
 assert.match(page.body,/rel="preload" href="[^"]*cormorant-garamond-cyrillic-400-normal\.woff2"/);
 const privateSession=await privateFixture(t);
 assert.equal((await privateSession.request('/hidden/media/exclusive.webp')).status,403);
});
