import {createServer} from 'node:http';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {conceptPack,webpSize} from './signature-media.mjs';

// The release gate runs against an isolated synthetic session pool on loopback.
// No customer records, external network, payments or persistent writes.
export async function verifySignaturePreview(handler,profile){
 const server=createServer(async(req,res)=>{
  try{await handler(req,res)}catch(err){console.error('SIGNATURE smoke renderer error:',err.name,err.message);if(!res.headersSent)res.writeHead(500);res.end()}
 });
 server.listen(0,'127.0.0.1');
 await once(server,'listening');
 const origin='http://127.0.0.1:'+server.address().port,base='/private-collection';
 let checks=0;
 const check=(value,label)=>{assert.ok(value,'Signature smoke: '+label);checks++};
 const field=(body,name)=>body.match(new RegExp('name="'+name+'" value="([^"]+)"'))?.[1];
 async function get(path,cookie='',data=null){
  const r=await fetch(origin+base+path,{redirect:'manual',signal:AbortSignal.timeout(10000),
   headers:{cookie,'sec-fetch-site':'same-origin'},...(data?{method:'POST',body:new URLSearchParams(data)}:{})});
  return {status:r.status,body:await r.text(),headers:r.headers,cookie:r.headers.get('set-cookie')?.split(';')[0]};
 }
 try{
  let a=await get('/preview?lang=en'), b=await get('/preview?lang=ru');
  const cookie=a.cookie,other=b.cookie;
  check(a.status===200&&b.status===200&&cookie&&other&&cookie!==other,'two independent sessions');
  for(const p of [a,b]){
   check((p.body.match(/class="scene /g)||[]).length===15,'15 scenes');
   for(const marker of ['data-sg-viewer','data-sg-search','data-sg-operations','sg-exec-analysis','sg-growth-actions','data-sg-ecosystem','sg-public-plans','data-sg-activation'])check(p.body.includes(marker),'scene '+marker);
   for(const [pattern,expected,label] of [[/data-pf-frame="/g,7,'discovery frames'],[/data-pf-room="/g,profile.rooms.length,'room picker'],[/data-pf-scenario="/g,4,'finance scenarios'],[/data-pf-segment="/g,8,'universe paths'],[/<details name="pf-activation-milestone"/g,6,'approval gates']])check((p.body.match(pattern)||[]).length===expected,label);
   check((p.body.match(/data-provider-mark="/g)||[]).length===5,'five provider mark slots');
   check((p.body.match(/data-mark-state="(?:approved|site-icon|fallback)"/g)||[]).length===5,'provider marks identify source without changing reviewed-artwork gate');
   check((p.body.match(/data-pc-live-provider="/g)||[]).length===5,'five official service links for the examples');
   check(p.body.includes("dx-arrival")&&p.body.includes("dx-overview")&&p.body.includes("dx-follow"),"arrival and interactive examples");
   check([0,1,2,3,4].every(i=>p.body.includes(`id="dx-view-${i}"`)),"five distinct discovery views");
   check((p.body.match(/data-dx-cite="/g)||[]).length===2&&(p.body.match(/data-dx-slide="/g)||[]).length===3,"citations and gallery");
   check(p.body.includes('data-pf-autoplay="once"')&&p.body.includes('data-pf-film-progress')&&!p.body.includes('data-sg-replay'),'cinematic discovery controls');
   check(p.body.includes('pc-film-nav')&&p.body.includes('data-pf-film-name')&&p.body.includes('data-pf-reset disabled'),'stable discovery transport');
   check(p.body.includes('pf-site-viewport')&&p.body.includes('pf-collection-state')&&p.body.includes('pf-growth-mode'),'perfection studios');
   check((p.body.match(/data-pf-auto-mode aria-pressed="true"/g)||[]).length===1,'adaptive mode initial control');
   check((p.body.match(/aria-haspopup="dialog" aria-expanded="false"/g)||[]).length>=2,'fullscreen controls initially collapsed');
   check(/data-pf-mode-readout data-auto="[^"]+" data-desktop="[^"]+" data-tablet="[^"]+" data-fold="[^"]+" data-fold-compact="[^"]+" data-mobile="[^"]+"/.test(p.body),'localized mode labels');
   const deferred=[...p.body.matchAll(/<img\b[^>]*\bdata-pf-src="([^"]+)"[^>]*>/g)];
   check(deferred.length===6+4+profile.rooms.length-1,'deferred inactive image count');
   check(deferred.every(m=>! /\ssrc=/.test(m[0])&&m[1].startsWith(base+'/preview/media/')&&/\bwidth="\d+"[^>]*\bheight="\d+"/.test(m[0])),'deferred media dimensions and scope');
   check([...p.body.matchAll(/<img\b[^>]*>/g)].some(m=>m[0].includes('src="'+base+'/preview/media/'+profile.photos.hero+'.webp"')&&m[0].includes('fetchpriority="high"')),'eager hero retained');
   check(p.headers.get('cache-control')==='no-store','HTML not cached');
   check(!/undefined|NaN/.test(p.body),'complete presentation');
   const sceneIds=[...p.body.matchAll(/<section id="([^"]+)" class="scene /g)].map(m=>m[1]);
   check(sceneIds.length===15&&new Set(sceneIds).size===15&&sceneIds.every(id=>p.body.includes('href="#'+id+'"')),'unique and reachable scenes');
   check((p.body.match(/class="rn-device-pair"/g)||[]).length===4&&(p.body.match(/class="pf-studio-content"/g)||[]).length===8,'four studio pages on both device layouts');
   check(p.body.includes('data-pf-studio-transport')&&p.body.includes('data-pf-studio-top')&&p.body.includes('data-pf-session-journey'),'studio transport and shared session intelligence');
   check((p.body.match(/class="rn-concept-card /g)||[]).length===12,'twelve concepts on presentation');
  }
  check(!a.body.includes('data-pf-visual-qa')&&!b.body.includes('data-pf-visual-qa'),'normal preview excludes diagnostic overlay');
  for(const lang of ['en','ru']){
   const qa=await get('/preview?qa=visual&lang='+lang,cookie);
   check(qa.status===200&&qa.body.includes('data-pf-visual-qa')&&qa.body.includes('data-pf-qa-output'),'opt-in visual QA '+lang);
   check((qa.body.match(/class="scene /g)||[]).length===15,'QA retains all scenes '+lang);
  }
  check(!(await get('/preview/guest?qa=visual',cookie)).body.includes('data-pf-visual-qa'),'QA restricted to presentation');
  const css=a.body.match(/href="\/private-collection\/assets\/(collection\.css\?v=[a-f0-9]{16})"/)?.[1];
  check(Boolean(css),'versioned CSS');
  const asset=await get('/assets/'+css);
  check(asset.status===200&&asset.headers.get('cache-control').includes('immutable'),'release asset caching');
  for(const [name,marker] of [['collection.js','autoButton?.addEventListener'],['renaissance.css','pf-motion-suspended']]){
   const version=a.body.match(new RegExp('/assets/('+name.replace('.','\\.')+'\\?v=[a-f0-9]{16})"'))?.[1];
   check(Boolean(version),'versioned motion asset '+name);
   const response=await get('/assets/'+version);
   check(response.status===200&&response.body.includes(marker)&&response.headers.get('cache-control').includes('immutable'),'updated motion asset delivery '+name);
  }
  for(const name of ['google','chatgpt','perplexity','maps']){
   const response=await get('/assets/provider-icons/'+name+'.png');
   check(response.status===200&&response.headers.get('content-type')==='image/png','official site icon '+name);
  }
  check((await get('/assets/provider-icons/unknown.png')).status===404,'provider asset allowlist');
  const heroPath='/preview/media/'+profile.photos.hero+'.webp';
  for(const path of [heroPath,'/assets/mark.svg','/assets/cormorant-garamond-latin-400-normal.woff2']){
   const full=await fetch(origin+base+path);
   const tag=full.headers.get('etag'),bytes=await full.arrayBuffer();
   check(full.status===200&&bytes.byteLength>0&&/^"[a-f0-9]{64}"$/.test(tag??''),'public static validator '+path);
   check(full.headers.get('cache-control')==='public, max-age=3600'&&!full.headers.get('set-cookie'),'static cookie-free cache '+path);
   const repeat=await fetch(origin+base+path,{headers:{'If-None-Match':tag}});
   check(repeat.status===304&&(await repeat.arrayBuffer()).byteLength===0&&repeat.headers.get('etag')===tag,'empty revalidation '+path);
   const stale=await fetch(origin+base+path,{headers:{'If-None-Match':'"old"'}});
   check(stale.status===200&&(await stale.arrayBuffer()).byteLength===bytes.byteLength,'stale validator returns bytes '+path);
  }
  for(const name of profile.media){
   const response=await fetch(origin+base+'/preview/media/'+name+'.webp');
   const bytes=Buffer.from(await response.arrayBuffer()),size=webpSize(bytes);
   check(response.status===200&&response.headers.get('content-type')==='image/webp'&&size&&size.every(n=>n>0)&&Number(response.headers.get('content-length'))===bytes.length,'real preview media '+name);
  }
  for(const font of ['cormorant-garamond-latin-400-normal','cormorant-garamond-latin-400-italic','cormorant-garamond-cyrillic-400-normal','cormorant-garamond-cyrillic-400-italic','manrope-latin-500-normal','manrope-cyrillic-500-normal']){
   const response=await fetch(origin+base+'/assets/'+font+'.woff2');
   const bytes=Buffer.from(await response.arrayBuffer());
   check(response.status===200&&response.headers.get('content-type')==='font/woff2'&&bytes.toString('ascii',0,4)==='wOF2','real font '+font);
  }
  check((await get('/preview/media/not-listed.webp')).status===404,'unlisted public media denied');
  const protectedFile=await get('/hidden/media/'+profile.photos.hero+'.webp');
  check(protectedFile.status===403&&protectedFile.headers.get('cache-control')==='no-store'&&!protectedFile.headers.get('etag'),'unauthorized private media never public cached');
  for(const lang of ['en','ru']){
   for(const suffix of ['/website','/guest?view=home','/guest?view=services','/guest?view=concierge','/guest?view=stay','/owner?view=overview','/owner?view=reservations','/owner?view=reception','/owner?view=housekeeping','/owner?view=maintenance','/owner?view=economics','/growth','/invitation']){
    const r=await get('/preview'+suffix+(suffix.includes('?')?'&':'?')+'lang='+lang,cookie);
    check(r.status===200&&r.body.includes('<html lang="'+lang+'"'),'route '+suffix+' '+lang);
   }
  }
  for(const lang of ['en','ru']){
   for(const view of ['home','stay','concierge','dining','experiences','services','requests','guide','notifications','feedback']){
    const r=await get('/preview/guest?view='+view+'&lang='+lang,cookie);
    check(r.status===200&&r.body.includes('data-guest-view="'+view+'">'),'guest destination '+view+' '+lang);
    check((r.body.match(/data-guest-view="/g)||[]).length===1,'only selected guest panel '+view);
    check((r.body.match(/id="requests"/g)||[]).length===Number(['requests','services'].includes(view))&&!/undefined|NaN/.test(r.body),'complete guest markup '+view);
    check(view==='concierge'||!r.body.includes('rn-guest-chat'),'no off-route chat '+view);
   }
   for(const [period,count] of [[3,3],[7,7],[30,7]]){
    const r=await get('/preview/owner?view=analytics&period='+period+'&lang='+lang,cookie);
    check(r.status===200&&r.body.includes('pf-executive-expanded'),'expanded owner '+period+' '+lang);
    const table=r.body.match(/<div class="pf-exec-table"[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/)?.[1]??'';
    check((table.match(/<tr>/g)||[]).length===count,'period records '+period+' '+lang);
    check(!/undefined|NaN/.test(r.body),'complete analytics '+period);
   }
   const real=await get('/preview/growth?lang='+lang,cookie),lab=await get('/preview/growth?mode=lab&lang='+lang,cookie);
   check(real.status===200&&real.body.includes('sg-growth-actions')&&!real.body.includes('data-pf-growth-lab'),'real growth isolated '+lang);
   check(real.body.includes('pf-growth-evidence')&&!lab.body.includes('pf-growth-evidence'),'evidence roadmap separated from hypothetical lab '+lang);
   check(lab.status===200&&lab.body.includes('data-pf-growth-lab')&&!lab.body.includes('sg-growth-actions'),'lab isolated '+lang);
   check(lab.body.includes('data-pf-lab-ctr>5.0%')&&!/undefined|NaN/.test(lab.body),'lab arithmetic '+lang);
  }
  for(const lang of ['en','ru'])for(const design of ['signature','imperial','metropolitan','mediterranean','alpine','nordic','heritage','coastal','urban-loft','wellness','desert','avant-garde']){
   const concept=await get('/preview/collection?concept='+design+'&lang='+lang,cookie);
   const website=await get('/preview/website?design='+design+'&lang='+lang,cookie);
   check(concept.status===200&&concept.body.includes('<html lang="'+lang+'"')&&concept.body.includes('rn-concept-body')&&!/undefined|NaN/.test(concept.body),'complete concept '+design+' '+lang);
   check(['concept-brand','concept-materials','concept-apply'].every(id=>(concept.body.match(new RegExp('id="'+id+'"','g'))||[]).length===1&&concept.body.includes('href="#'+id+'"')),'concept chapter targets '+design+' '+lang);
   const pack=conceptPack(design);
   check(concept.body.includes('sg-photographic')===Boolean(pack)&&(concept.body.match(/data-photo-role="/g)||[]).length===(pack?11:0),'truthful photographic boundary '+design+' '+lang);
   check(concept.body.includes('pf-concept-next')&&concept.body.includes('design='+design),'next concept and apply link '+design+' '+lang);
   check(website.status===200&&website.body.includes('<html lang="'+lang+'"')&&website.body.includes('theme-'+design)&&! /undefined|NaN/.test(website.body),'complete website '+design+' '+lang);
   check(['story','rooms','experiences','location','reserve'].every(id=>(website.body.match(new RegExp('id="'+id+'"','g'))||[]).length===1&&website.body.includes('href="#'+id+'"')),'website section targets '+design+' '+lang);
   check(profile.rooms.every(room=>website.body.includes(room.name))&&website.body.includes('name="room"')&&website.body.includes('name="arrival"'),'profile facts and demo booking fields '+design+' '+lang);
  }
  const guest=await get('/preview/guest',cookie),csrf=field(guest.body,'csrf');
  check(Boolean(csrf),'CSRF token');
  const send=(op,values={},session=cookie)=>get('/preview/action',session,{op,csrf,...values});
  check((await send('ask',{question:'cleaning'},other)).status===403,'cross-session CSRF');
  check((await send('ask',{question:'cleaning'})).status===303,'ask service');
  const first=field((await get('/preview/guest?view=concierge',cookie)).body,'proposal');
  check(Boolean(first),'confirmation proposal');
  check((await send('ask',{question:'towels'})).status===303,'supersede proposal');
  const second=field((await get('/preview/guest?view=concierge',cookie)).body,'proposal');
  check(Boolean(second)&&second!==first,'new proposal');
  check(!(await get('/preview/guest?view=home',cookie)).body.includes('name="proposal"'),'no off-route actionable proposal');
  check(!(await get('/preview/guest?view=dining',cookie)).body.includes('name="proposal"'),'dining excludes actionable proposal');
  check((await send('request',{proposal:first})).status===422,'stale proposal denied');
  check((await send('ask',{question:'cleaning'})).status===303,'cleaning proposal');
  const proposal=field((await get('/preview/guest?view=concierge',cookie)).body,'proposal');
  check((await send('request',{proposal})).status===303,'confirm cleaning');
  for(const view of ['reception','housekeeping','housekeeping','housekeeping']){
   const r=await get('/preview/owner?view='+view,cookie);
   const id=field(r.body,'id'),version=field(r.body,'version');
   check(Boolean(id&&version)&&r.body.includes('sg-service-timeline'),'scoped task '+view);
   check((await send('advance',{id,version,returnView:view})).status===303,'advance '+view);
  }
  check((await get('/preview/guest?view=services&lang=en',cookie)).body.includes('sg-cleaning-complete'),'guest sees completed cleaning');
  check(!(await get('/preview/guest?view=services',other)).body.includes('sg-cleaning-complete'),'other guest isolated');
  check((await get('/preview/guest?view=requests&lang=en',cookie)).body.includes('sg-cleaning-complete'),'new requests destination reflects completion');
  // Filter support now keeps its query parameter in the refresh URL; inspect the actual action.
  for(const view of ['requests','services'])for(const filter of ['all','completed','open','cancelled']){
   const page=await get('/preview/guest?view='+view+'&filter='+filter+'&lang=en',cookie);
   const refresh=page.body.match(/<a class="text-link" href="([^"]+)">Refresh request status /)?.[1];
   const target=refresh?new URL(refresh.replaceAll('&amp;','&'),origin):null;
   check(page.status===200&&target?.pathname===base+'/preview/guest'&&target.searchParams.get('view')===view&&target.searchParams.get('filter')===filter&&target.searchParams.get('lang')==='en'&&target.hash==='#requests','refresh preserves '+view+' '+filter);
   check(page.body.includes('sg-cleaning-complete')===['all','completed'].includes(filter),'completed request visibility '+view+' '+filter);
  }
  const updates=await get('/preview/guest?view=notifications&lang=en',cookie);
  check(updates.status===200&&updates.body.includes('pf-guest-updates')&&updates.body.includes('Completed'),'new updates destination reflects completion');
  check((await get('/preview/guest?view=notifications&lang=en',other)).body.includes('No recorded updates yet.'),'new updates isolated');
  const arrival=new Date(Date.now()+30*86400000).toISOString().slice(0,10),departure=new Date(Date.now()+32*86400000).toISOString().slice(0,10);
  const booking={arrival,departure,guests:'1',room:'0'};
  check((await get('/preview/website?view=quote&'+new URLSearchParams(booking),cookie)).body.includes('id="review"'),'quote review');
  check((await send('inquiry',booking)).status===422,'booking consent required');
  check((await send('inquiry',{...booking,consent:'on'})).status===303,'direct inquiry');
  check((await get('/preview/owner?view=reservations',cookie)).body.includes(arrival),'owner sees inquiry');
  check(!(await get('/preview/owner?view=reservations',other)).body.includes(arrival),'inquiry isolated');
  check((await send('prepare',{collection:'heritage',goal:'service',meeting:'email'})).status===303,'prepare invitation');
  const review=await get('/preview/invitation?stage=review',cookie),nonce=field(review.body,'nonce');
  check(Boolean(nonce),'review nonce');
  check((await send('accept',{nonce})).status===422,'invitation consent required');
  check((await send('accept',{nonce,consent:'on',monthly:'1',setup:'0'})).status===303,'accept nonbinding invitation');
  const receipt=await get('/preview/receipt',cookie),saved=JSON.parse(receipt.body);
  check(saved.monthly===profile.offer.monthly&&saved.setup===profile.offer.setup&&saved.currency===profile.offer.currency&&saved.intent==='nonbinding_project_discussion','server-controlled terms');
  check((await get('/preview/invitation',cookie)).body.includes('sg-snapshot-note'),'saved invitation display');
  check((await get('/preview/receipt',other)).status===404,'receipt isolated');
  check((await get('/unissued/media/exclusive.webp')).status===403,'private media denied');
  check((await get('/assets/preview.json')).status===404,'unknown asset denied');
  console.log('SIGNATURE_RELEASE_GATE passed '+checks+' HTTP checks');
  return checks;
 }finally{
  server.closeAllConnections();
  await new Promise(resolve=>server.close(resolve));
 }
}
