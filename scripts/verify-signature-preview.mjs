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
  for(const [slug,name] of [['qa-alpha','QA Alpha International Business Hotel and Conference Centre by the Central Station'],['qa-beta','QA Beta Resort and Mountain Retreat']]){
   const folder=join(root,slug);
   await mkdir(join(folder,'media'),{recursive:true});
   const fixture=structuredClone(profile);
   fixture.name=name;
   fixture.logo=slug==='qa-alpha'?'QA':'QB';
   if(slug==='qa-alpha'){
    fixture.offer={...fixture.offer,setup:0,currency:'EUR'};
    fixture.rooms=[{...fixture.rooms[0],count:6,photo:fixture.photos.hero}];
    fixture.services=[];
    for(const key of Object.keys(fixture.photos))fixture.photos[key]=fixture.photos.hero;
   }else{
    fixture.currency='GBP';
    fixture.offer={...fixture.offer,currency:'GBP',setup:125,monthly:82};
    fixture.brand.headline.ru='Загородная резиденция для продолжительного отдыха и семейных путешествий';
   }
   for(const field of Object.values(fixture.discovery)){
    for(const lang of fixture.languages)field[lang]=field[lang].replaceAll(profile.name,name);
   }
   await writeFile(join(folder,'profile.json'),JSON.stringify(fixture));
   // Use a different valid repository photo to prove this is the scoped file rather than fallback.
   await copyFile(new URL('../public/private-collection/lake.webp',import.meta.url),join(folder,'media',profile.photos.hero+'.webp'));
  }
  const alphaKey=await issue(join(root,'qa-alpha')),betaKey=await issue(join(root,'qa-beta'));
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
