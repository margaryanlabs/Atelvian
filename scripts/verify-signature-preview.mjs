import {createServer} from 'node:http';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,writeFile,copyFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createCollection} from '../src/private-collection/http.mjs';
import {issue,preview} from '../src/private-collection/hotels.mjs';
import {verifySignaturePreview} from '../src/private-collection/signature-smoke.mjs';

// Actual HTTP handlers, real repository assets and synthetic hotel profiles only.
async function verifyPrivateFixtures(){
 const root=await mkdtemp(join(tmpdir(),'atelvian-private-acceptance-'));
 let server,checks=0;
 const check=(ok,label)=>{assert.ok(ok,'Private fixture: '+label);checks++};
 const profile=JSON.parse(await readFile(new URL('../src/private-collection/preview.json',import.meta.url),'utf8'));
 const field=(body,name)=>body.match(new RegExp('name="'+name+'" value="([^"]+)"'))?.[1];
 try{
  for(const [slug,name] of [['qa-alpha','QA Alpha International Business Hotel and Conference Centre by the Central Station'],['qa-beta','QA Beta Resort and Mountain Retreat'],['qa-gamma','QA Gamma Courtyard']]){
   const folder=join(root,slug);
   await mkdir(join(folder,'media'),{recursive:true});
   const fixture=structuredClone(profile);
   fixture.name=name;
   const alpha=slug==='qa-alpha',beta=slug==='qa-beta';
   fixture.logo=alpha?'QA':beta?'QB':'QG';
   fixture.logoPhoto=beta?'badge':undefined;
   fixture.contacts={email:slug+'@example.org',website:'https://'+slug+'.example.org',phone:'+1 202 555 0110'};
   fixture.city=alpha?'Berlin':beta?'Aviemore':'Lisbon';
   fixture.country=alpha?'DE':beta?'GB':'PT';
   fixture.timezone=alpha?'Europe/Berlin':beta?'Europe/London':'Europe/Lisbon';
   fixture.location={en:fixture.city,ru:alpha?'Берлин':beta?'Авимор':'Лиссабон'};
   fixture.brand.design=alpha?'metropolitan':beta?'alpine':'heritage';
   fixture.brand.headline={en:alpha?'At the central station.':beta?'In the mountains.':'An open courtyard.',ru:alpha?'У центрального вокзала.':beta?'Загородная резиденция для продолжительного отдыха и семейных путешествий':'Открытый дворик.'};
   fixture.brand.story={en:'Welcome to '+fixture.city,ru:'Добро пожаловать · '+fixture.location.ru};
   fixture.discovery={title:{en:name,ru:name},description:fixture.brand.story,
    query:{en:'Where can I stay in '+fixture.city+'?',ru:'Где остановиться · '+fixture.location.ru+'?'},
    answer:fixture.brand.headline,source:{en:'Stay guide',ru:'Справочник гостя'}};
   fixture.facts.wifi_help={en:'Ask reception about Wi-Fi.',ru:'Спросите о Wi-Fi на ресепшене.'};
   fixture.rooms=fixture.rooms.slice(0,alpha?1:beta?3:2).map((r,i)=>({...r,name:fixture.logo+' Room '+(i+1),night:(alpha?90:beta?160:110)+20*i,count:6,description:fixture.brand.headline}));
   fixture.services=alpha?[]:fixture.services.slice(0,1);
   if(alpha){
    fixture.offer={...fixture.offer,setup:0,currency:'EUR'};
    for(const key of Object.keys(fixture.photos))fixture.photos[key]=fixture.photos.hero;
    fixture.rooms[0].photo=fixture.photos.hero;
   }else if(beta){
    fixture.bookingMode='external';
    fixture.bookingUrl='https://qa-beta.example.org/book';
    fixture.currency='GBP';
    fixture.offer={...fixture.offer,currency:'GBP',setup:125,monthly:82};
   }else{
    fixture.languages=['ru','en'];
    fixture.offer={scope:fixture.offer.scope,terms:fixture.offer.terms,plan:'Starter'};
   }
   await writeFile(join(folder,'profile.json'),JSON.stringify(fixture));
   const files=new Set([...Object.values(fixture.photos),...fixture.rooms.map(r=>r.photo),...fixture.services.map(s=>s.photo),fixture.logoPhoto].filter(Boolean));
   for(const stem of files){
    const source=alpha?'lake':stem==='badge'?'key':stem;
    await copyFile(new URL('../public/private-collection/'+source+'.webp',import.meta.url),join(folder,'media',stem+'.webp'));
   }
  }
  const alphaKey=await issue(join(root,'qa-alpha')),betaKey=await issue(join(root,'qa-beta')),gammaKey=await issue(join(root,'qa-gamma'));
  const handler=createCollection({root});
  server=createServer(async(req,res)=>{
   try{await handler(req,res)}catch(err){if(!res.headersSent)res.writeHead(500);res.end();console.error(err.name,err.message)}
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const base='http://127.0.0.1:'+server.address().port+'/private-collection/';
  async function get(path,{cookie='',data,headers={}}={}){
   const r=await fetch(base+path,{redirect:'manual',signal:AbortSignal.timeout(10000),headers:{cookie,'sec-fetch-site':'same-origin',...headers},...(data?{method:'POST',body:new URLSearchParams(data)}:{})});
   const bytes=Buffer.from(await r.arrayBuffer());
   return {status:r.status,headers:r.headers,body:bytes.toString(),bytes,cookie:r.headers.get('set-cookie')?.split(';')[0]};
  }
  const media='qa-alpha/media/'+profile.photos.hero+'.webp';
  check((await get('qa-alpha')).status===401,'presentation requires key');
  check((await get(media)).status===403,'media requires key');
  check((await get('qa-alpha',{data:{key:betaKey}})).status===403,'wrong hotel key denied');
  check((await get('qa-alpha',{data:{key:alphaKey},headers:{'sec-fetch-site':'cross-site'}})).status===403,'cross-site key redemption denied');
  const a=await get('qa-alpha',{data:{key:alphaKey}}),b=await get('qa-beta',{data:{key:betaKey}});
  check(a.status===303&&b.status===303&&a.cookie&&b.cookie&&a.cookie!==b.cookie,'independent invitation sessions');
  const g=await get('qa-gamma',{data:{key:gammaKey}});
  check(g.status===303&&g.cookie,'third independent profile');
  for(const [slug,session,label] of [['qa-alpha',a,'QA Alpha'],['qa-beta',b,'QA Beta'],['qa-gamma',g,'QA Gamma']]){
   const cookie=session.cookie;
   for(const lang of ['en','ru']){
    for(const page of ['','/website','/guest','/owner','/growth','/invitation','/collection']){
     const r=await get(slug+page+'?lang='+lang,{cookie});
     check(r.status===200&&r.body.includes('<html lang="'+lang+'"')&&!/Aurelia|Bellagio|Camera Oliva|Mansarda|Varenna|Варенн|Lake Como|Комо|Villa Guest|private-collection\/preview\//i.test(r.body),'scoped content '+slug+page+' '+lang);
     if(!page){
      check((r.body.match(/class="scene /g)||[]).length===15&&r.body.includes(label),'all chapters '+slug);
      if(slug==='qa-gamma')check(r.body.includes('PRIVATE PROPOSAL · USD')&&r.body.includes('Starter')&&r.body.includes('data-exchange'),'standard USD on EUR property');
     }
     if(!page||page==='/website'){
      check(r.body.includes('mailto:'+slug+'@example.org')&&r.body.includes('tel:+12025550110'),'scoped contacts');
      check(r.body.includes('https://qa-beta.example.org/book')===(slug==='qa-beta'),'external mode opt-in');
     }
     if(!page&&lang==='en'){
      const files=new Set([...r.body.matchAll(/(?:src|data-pf-src)="(\/private-collection\/qa-[a-z]+\/media\/[^"]+)"/g)].map(m=>m[1]));
      check(files.size>0,'private media references');
      for(const path of files)check(path.startsWith('/private-collection/'+slug+'/')&&(await get(path.slice('/private-collection/'.length),{cookie})).status===200,'scoped asset '+path);
     }
    }
   }
  }
  const header=a.headers.get('set-cookie');
  check(header.includes('Path=/private-collection/qa-alpha;')&&header.includes('HttpOnly')&&header.includes('SameSite=Strict')&&header.includes('Secure'),'private cookie scope and flags');
  const ap=await get('qa-alpha?lang=ru',{cookie:a.cookie}),bp=await get('qa-beta?lang=en',{cookie:b.cookie});
  check(ap.status===200&&ap.body.includes('QA Alpha')&&!ap.body.includes('QA Beta')&&ap.headers.get('cache-control')==='no-store','scoped bilingual private presentation');
  check(bp.status===200&&bp.body.includes('QA Beta')&&!bp.body.includes('QA Alpha'),'other hotel scoped presentation');
  check(ap.body.includes('PRIVATE PROPOSAL · EUR')&&!ap.body.includes('£82.00'),'scoped EUR proposal');
  check(bp.body.includes('PRIVATE PROPOSAL · GBP')&&bp.body.includes('£82.00')&&bp.body.includes('£125.00'),'independent GBP terms');
  check((ap.body.match(/data-pf-room="/g)||[]).length===1&&!ap.body.includes('data-pf-price='),'small property without extras');
  const resort=await get('qa-beta?lang=ru',{cookie:b.cookie});
  check(resort.body.includes('семейных путешествий')&&!resort.body.includes('QA Alpha'),'localized resort headline');
  check(!ap.body.includes('data-pf-visual-qa')&&!(await get('qa-alpha?qa=visual',{cookie:a.cookie})).body.includes('data-pf-visual-qa'),'public-only visual diagnostic');
  check((await get('qa-beta',{cookie:a.cookie})).status===401,'cross-hotel presentation denied');
  check((await get(media,{cookie:b.cookie})).status===403,'cross-hotel media denied');
  const asset=await get(media,{cookie:a.cookie,headers:{'if-none-match':'*'}});
  const expected=await readFile(join(root,'qa-alpha','media',profile.photos.hero+'.webp'));
  check(asset.status===200&&asset.bytes.equals(expected)&&asset.headers.get('cache-control')==='no-store'&&!asset.headers.get('etag'),'private media served without public revalidation or fallback');
  const guest=await get('qa-alpha/guest?view=concierge',{cookie:a.cookie});
  const csrf=field(guest.body,'csrf');
  check(guest.status===200&&csrf,'private guest workspace and CSRF');
  const send=(op,values={},cookie=a.cookie)=>get('qa-alpha/action',{cookie,data:{op,csrf,...values}});
  check((await send('ask',{question:'cleaning'},b.cookie)).status===403,'cross-hotel operation denied');
  check((await send('ask',{question:'cleaning'})).status===303,'private service proposal');
  const proposal=field((await get('qa-alpha/guest?view=concierge',{cookie:a.cookie})).body,'proposal');
  check(Boolean(proposal)&&(await send('request',{proposal})).status===303,'private service confirmation');
  const ownerA=await get('qa-alpha/owner?view=reception',{cookie:a.cookie}),ownerB=await get('qa-beta/owner?view=reception',{cookie:b.cookie});
  check(ownerA.body.includes('sg-service-timeline')&&!ownerB.body.includes('sg-service-timeline'),'service record isolated across properties');
  const id=field(ownerA.body,'id'),version=field(ownerA.body,'version');
  check(Boolean(id&&version)&&(await send('advance',{id,version,returnView:'reception'})).status===303,'private staff workflow advances');
  check((await send('advance',{id,version,returnView:'reception'})).status===422,'stale staff update denied');
  check((await get('qa-alpha/receipt',{cookie:a.cookie})).status===404,'receipt absent before acceptance');
  check((await send('prepare',{collection:'heritage',goal:'service',meeting:'email'})).status===303,'private invitation prepared');
  const review=await get('qa-alpha/invitation?stage=review',{cookie:a.cookie});
  const nonce=field(review.body,'nonce');
  check(Boolean(nonce)&&(await send('accept',{nonce})).status===422,'private consent required');
  check((await send('accept',{nonce,consent:'on',monthly:'1',setup:'123'})).status===303,'private nonbinding acceptance recorded');
  const receipt=await get('qa-alpha/receipt',{cookie:a.cookie});
  const saved=JSON.parse(receipt.body);
  check(receipt.status===200&&receipt.headers.get('cache-control')==='no-store'&&saved.demo===false&&saved.monthly===profile.offer.monthly&&saved.setup===0&&saved.currency==='EUR'&&saved.intent==='nonbinding_project_discussion','server controlled private acceptance, no contract or payment');
  check((await get('qa-beta/receipt',{cookie:b.cookie})).status===404,'receipt isolated across properties');
  // A key rotation revokes the existing invitation and session.
  await issue(join(root,'qa-alpha'));
  check((await get('qa-alpha',{cookie:a.cookie})).status===401,'rotated invitation revokes session');
  check((await get(media,{cookie:a.cookie})).status===403,'rotated invitation revokes private media');
  check((await get('qa-alpha',{data:{key:alphaKey}})).status===403,'old key cannot be redeemed');
  console.log('SIGNATURE_PRIVATE_FIXTURES passed '+checks+' HTTP checks');
  return checks;
 }finally{
  if(server){server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}
  await rm(root,{recursive:true,force:true});
 }
}

const publicChecks=await verifySignaturePreview(createCollection({root:''}),preview);
const privateChecks=await verifyPrivateFixtures();
console.log('SIGNATURE_ACCEPTANCE passed '+(publicChecks+privateChecks)+' HTTP checks (public preview and isolated private fixtures).');
