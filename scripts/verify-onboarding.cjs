// Called only by verify-factory-postgres.cjs with disposable role pools.
// Use the locked SDK. Its transport is local and never contacts Supabase.
const assert=require('node:assert/strict');
const {randomUUID,randomBytes}=require('node:crypto');
const {readFile,mkdir,unlink}=require('node:fs/promises');
const {join}=require('node:path');
const {once}=require('node:events');
const {createServer}=require('node:https');
const {chromium}=require('playwright');
const {createClient}=require('@supabase/supabase-js');

const examples=[
 ['Juniper Court','Tbilisi','GE','GEL','Asia/Tbilisi','signature','18'],
 ['Cedar Pass','Dilijan','AM','AMD','Asia/Yerevan','alpine','12'],
 ['Marea House','Lisbon','PT','EUR','Europe/Lisbon','coastal','27']
];
module.exports=async function onboarding({pools,root,key,cert,fixtureProfile}){
 const {composeIdentityRuntime}=await import('../src/identity-runtime.mjs');
 const {createFactoryProfiles}=await import('../src/factory-profiles.mjs');
 const {issue}=await import('../src/private-collection/hotels.mjs');
 const upstream='https://identity.invalid';
 const users=new Map(),tokens=new Map(),attempts=[];
 async function localFetch(input,options){
  const url=new URL(input);
  assert.equal(url.origin,upstream);
  if(url.pathname==='/auth/v1/token'&&url.searchParams.get('grant_type')==='password'){
   const {email}=JSON.parse(options.body);
   const user=users.get(email);
   assert.ok(user);
   const access_token=randomUUID();
   tokens.set(access_token,user);
   return Response.json({access_token,refresh_token:randomUUID(),expires_in:3600,token_type:'bearer',user:{id:randomUUID()}});
  }
  assert.equal(url.pathname,'/auth/v1/user');
  const user=tokens.get(new Headers(options.headers).get('authorization').slice(7));
  assert.ok(user);
  return Response.json(user);
 }
 const server=createServer({key:await readFile(key),cert:await readFile(cert)});
 let browser;
 try{
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const origin='https://127.0.0.1:'+server.address().port;
  const sessionKey=randomBytes(32).toString('base64url');
  const folder=join(root,'hotels'),bindings=[],hotels=[];
  await mkdir(folder,{mode:0o700});
  // Simulate operator installation of reviewed packages. No mapping comes from the browser.
  function mount(){
   const factoryProfiles=createFactoryProfiles({root:folder,bindings});
   const app=composeIdentityRuntime({pools:{...pools,accessEnabled:true},origin,sessionKey,factoryProfiles,
    createClient:(url,key,options)=>createClient(url,key,{...options,global:{fetch:localFetch}}),
    supabaseUrl:upstream,publishableKey:'sb_publishable_fixture',
    allowAttempt:async(req,action)=>{attempts.push(action);return true}});
   server.removeAllListeners('request');
   server.on('request',app.listeners('request')[0]);
  }
  mount();
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'});
  async function login(email,confirmed=true){
   const user={id:randomUUID(),email,email_confirmed_at:confirmed?new Date().toISOString():null,is_anonymous:false};
   users.set(email,user);
   const context=await browser.newContext({ignoreHTTPSErrors:true,reducedMotion:'reduce'});
   await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
   const page=await context.newPage();
   page.setDefaultTimeout(8000);
   await page.goto(origin+'/account/login');
   await page.fill('[name=email]',email);
   await page.fill('[name=password]','fictional-login');
   const response=page.waitForResponse(r=>r.url()===origin+'/account/login'&&r.request().method()==='POST');
   await page.getByRole('button',{name:'Sign in',exact:true}).click();
   const result=await response;
   assert.equal(result.status(),confirmed?303:403,'sign-in POST, Origin '+result.request().headers().origin);
   if(!confirmed){
    assert.equal((await page.request.get(origin+'/studio')).status(),401);
    await context.close();return;
   }
   await page.waitForURL(origin+'/studio');
   return {page,user};
  }
  await login('pending@example.invalid',false);
  for(const [name,city,country,currency,timezone,collection,roomCount] of examples){
   const {page,user}=await login(collection+'@example.invalid');
   const start=performance.now();
   for(const [field,value] of Object.entries({name,city,country,currency,timezone,roomCount}))
    await page.fill('[name='+field+']',value);
   await page.selectOption('[name=collection]',collection);
   await page.check('[name=confirm]');
   await page.getByRole('button',{name:'Create private hotel'}).click();
   await page.waitForURL('**/studio/project/*');
   const url=page.url(),id=url.split('/').at(-1);
   assert.match(id,/^[a-f0-9-]{36}$/);
   const fixture=await fixtureProfile(folder,{id,dna:{name,city,country,currency,timezone,roomCount:Number(roomCount)}},collection,Date.now());
   await issue(fixture.dir,300000);
   bindings.push(fixture.binding);mount();
   const home=url+'/website?page=home&version=1';
   for(const [width,height] of [[1440,900],[768,1024],[390,844],[344,882]]){
    await page.setViewportSize({width,height});
    const res=await page.goto(home);
    assert.equal(res.status(),200);
    assert.match(res.headers()['cache-control'],/no-store/);
    assert.match(res.headers()['x-robots-tag'],/noindex/);
    assert.equal(await page.locator('body').getAttribute('class'),collection);
    assert.equal(await page.locator('h1').innerText(),name);
    assert.ok(await page.locator('.opening img').first().evaluate(img=>img.naturalWidth>0));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   }
   const photo=await page.locator('.opening img').first().evaluate(img=>img.currentSrc);
   assert.ok(photo.startsWith(url+'/'));
   await page.goto(url+'/website?page=contact&version=1');
   assert.ok((await page.locator('main').innerText()).includes('qa-'+collection+'@example.org'));
   const qa=await page.goto(url+'/quality?version=1');
   assert.equal(qa.status(),200);
   console.log('PASS ·',collection,'· automated form through QA (ms)',Math.round(performance.now()-start));
   hotels.push({page,user,url,home,photo,fixture});
  }
  assert.deepEqual(attempts,Array(4).fill('login'));
  for(const a of hotels)for(const b of hotels.filter(x=>x!==a)){
   for(const path of [b.url,b.home,b.photo,b.url+'/quality?version=1']){
    const r=await a.page.request.get(path);
    assert.ok([403,404].includes(r.status()),'unrelated identity must be denied');
   }
  }
  await require('./verify-hotel-access.cjs')({origin,hotels});
  const [a,b,c]=hotels;
  await unlink(join(a.fixture.dir,'access.json'));
  await issue(b.fixture.dir,1,Date.now()-1000);
  for(const h of [a,b])assert.ok([403,404].includes((await h.page.request.get(h.photo)).status()));
  assert.equal((await c.page.request.get(c.photo)).status(),200);
  const before=await c.page.context().cookies();
  await c.page.goto(origin+'/account/logout');
  await c.page.getByRole('button',{name:'Sign out'}).click();
  await c.page.waitForURL(origin+'/');
  await c.page.context().addCookies(before);
  assert.equal((await c.page.request.get(c.home)).status(),403);
  console.log('PASS · SDK with local responses · unconfirmed denied, 3 independent tenants, 24 foreign reads denied, expired and withdrawn media, sign-out replay denied');
 }finally{await browser?.close();server.close()}
};
