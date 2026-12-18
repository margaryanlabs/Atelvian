// Optional local QA. Requires QA-provided Playwright, Chromium and openssl.
// Only a test double for the application boundary. No credentials, live auth,
// durable storage, external forms or provider APIs. Fixtures disappear on exit.
const assert=require('node:assert/strict');
const {mkdtemp,rm,mkdir,readFile}=require('node:fs/promises');
const {execFileSync}=require('node:child_process');
const {tmpdir}=require('node:os');
const {join}=require('node:path');
const {randomUUID}=require('node:crypto');
const {once}=require('node:events');
const {createServer:tls}=require('node:https');
const {chromium}=require('playwright');
const examples=[
 ['Juniper Court','Tbilisi','GE','GEL','Asia/Tbilisi','signature','18'],
 ['Cedar Pass','Dilijan','AM','AMD','Asia/Yerevan','alpine','12'],
 ['Marea House','Lisbon','PT','EUR','Europe/Lisbon','coastal','27']
];

async function run(){
 const {createServer}=await import('../src/server.mjs');
 const {createPrivateStudio}=await import('../src/private-studio.mjs');
 const {createFoundation}=await import('../src/foundation.mjs');
 const {completeOnboarding}=await import('../src/onboarding.mjs');
 const foundation=createFoundation(),actor={userId:'studio-qa'},projects=[];
 const application={mode:'persistent_candidate',execute:async(token,{action,propertyId,input})=>{
  assert.equal(token,'x'.repeat(43));
  if(action==='hotel.projects')return projects.map(({id,dna})=>({id,...dna}));
  if(action==='hotel.onboard'){
   const r=completeOnboarding(foundation,actor,input);
   projects.push(r.property);
   return r;
  }
  if(action==='hotel.get')return foundation.getHotel(actor,propertyId);
  if(action==='site.get')return foundation.getDraft(actor,propertyId);
  if(action==='site.save')return foundation.saveDraft(actor,propertyId,input.spec,input.version);
  throw Error('Unexpected request');
 }};
 const dir=await mkdtemp(join(tmpdir(),'atelvian-studio-'));
 const output=process.env.STUDIO_QA_OUTPUT||'artifacts/studio-browser';
 await mkdir(output,{recursive:true});
 let server,browser,studio;
 try{
  const key=join(dir,'key.pem'),cert=join(dir,'cert.pem');
  execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=localhost','-keyout',key,'-out',cert],{stdio:'ignore'});
  const app=createServer({privateStudio:(req,res)=>studio(req,res)});
  server=tls({key:await readFile(key),cert:await readFile(cert)},app.listeners('request')[0]);
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const origin='https://127.0.0.1:'+server.address().port;
  studio=createPrivateStudio({origin,application,newRequestId:randomUUID,resolveSession:async()=>({raw:'x'.repeat(43),csrf:'y'.repeat(43)})});
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'});
  const page=await browser.newPage({ignoreHTTPSErrors:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(8500);
  const failures=[];
  page.on('pageerror',error=>failures.push(error.message));
  page.on('response',res=>{if(res.status()>=400)failures.push(res.status())});
  await page.route('**/*',route=>{
   const req=route.request(),url=new URL(req.url());
   if(req.method()==='POST'&&req.headers().origin!==origin)failures.push('unexpected form origin');
   if(url.origin===origin||url.origin==='https://images.unsplash.com'&&req.resourceType()==='image'&&!req.headers().referer)return route.continue();
   failures.push(url.hostname);
   return route.abort();
  });
  const screenshot=async name=>page.screenshot({path:join(output,name+'.jpg'),quality:85});
  const check=async()=>{
   await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
  };
  const durations=[];
  for(const [name,city,country,currency,timezone,collection,roomCount] of examples){
   await page.goto(origin+'/studio');
   const start=performance.now();
   for(const [k,v] of Object.entries({name,city,country,currency,timezone,roomCount}))await page.fill('[name='+k+']',v);
   await page.selectOption('[name=collection]',collection);
   await page.check('[name=confirm]');
   await page.click('button[type=submit]');
   await page.waitForURL('**/studio/project/*',{waitUntil:'domcontentloaded'});
   assert.equal(await page.locator('h1').textContent(),name);
   durations.push(Math.round(performance.now()-start));
   assert.equal(await page.locator('.activation-preview.'+collection).count(),1);
   for(const [other] of examples.filter(x=>x[0]!==name))assert.ok(!(await page.locator('main').textContent()).includes(other));
   for(const [width,height] of [[1440,960],[1280,800],[768,1024],[720,900],[390,844],[344,882],[320,700]]){
    await page.setViewportSize({width,height});await check();
    if(collection==='signature'||[344,1440].includes(width))await screenshot(collection+'-'+width);
   }
  }
  assert.equal(new Set(projects.map(p=>p.id)).size,3);
  for(const {id} of projects)assert.throws(()=>foundation.getDraft({userId:'unrelated'},id));
  assert.deepEqual(failures,[]);
  console.log(JSON.stringify({browser:browser.version(),fixtureDrafts:projects.length,automatedFormMs:durations}));
 }finally{
  await browser?.close();
  server?.close();
  await rm(dir,{recursive:true,force:true});
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
