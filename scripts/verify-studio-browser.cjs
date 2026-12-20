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
 const {createHotelEvidenceIndex}=await import('../src/hotel-growth-intake.mjs');
 let evidence=null;
 const {createPrivateStudio}=await import('../src/private-studio.mjs');
 const {siteTimeline,historyWindow}=await import('../src/site-history.mjs');
 const {structuralHistory}=await import('../src/growth-history.mjs');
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
  if(action==='task.workspace'){
   const {dna}=foundation.getHotel(actor,propertyId);
   return {propertyId,name:dna.name,scope:'property',workers:[],tasks:[
    {id:randomUUID(),kind:'maintenance',room:'East wing 205',version:1,status:'requested'},
    {id:randomUUID(),kind:'cleaning',room:'207',version:3,status:'accepted'}
   ]};
  }
  if(action==='billing.get')return {enrolled:false,version:0,plan:'preview',state:'preview',effectiveState:'preview',
   billingMode:'manual_candidate',limits:{roomLimit:0,features:[]}};
  if(action==='owner.access')return foundation.getPropertyRole(actor,propertyId)==='owner';
  if(action==='owner.revenue'){
   assert.equal(foundation.getPropertyRole(actor,propertyId),'owner');
   const {currency}=foundation.getHotel(actor,propertyId).dna;
   return {propertyId,currency,...input,asOf:new Date().toISOString(),
    services:[{currency,requested:1,accepted:1,accepted_value:4400,fulfilled:1,fulfilled_value:10000}],
    groups:[{status:'confirmed',channel:'ota',bookings:3,nights:9,total:9000000000,paid:12345678,currency}]};
  }
  if(action==='owner.snapshot'){
   assert.equal(foundation.getPropertyRole(actor,propertyId),'owner');
   const {currency}=foundation.getHotel(actor,propertyId).dna;
   return {propertyId,currency,rooms:{total:0,occupied:0,inspection:0,dirty:0,ready:0},
    pulse:{scope:'property',asOf:new Date().toISOString(),summary:{total:0,open:0,overdue:0,completed:0,cancelled:0}},
    reservations:[{arrival:'2027-02-03',departure:'2027-02-06',currency,status:'confirmed',total:9000000000,paid:0}]};
  }
  if(action==='hotel.get')return foundation.getHotel(actor,propertyId);
  if(action==='growth.history')return structuralHistory(propertyId,foundation.listVersions(actor,propertyId).slice(-12).reverse());
  if(action==='site.history'){
   const {version,page}=input;
   const {first,last}=historyWindow(version,page);
   const versions=foundation.listVersions(actor,propertyId);
   assert.equal(versions.at(-1).version,version);
   const rows=versions.slice(first-1,last).reverse().map(r=>({propertyId,version:r.version,at:null,
    title:r.pages[0].title,collection:r.collection,count:r.pages.length}));
   return siteTimeline(propertyId,version,page,rows);
  }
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
  studio=createPrivateStudio({origin,application,growthEvidence:id=>evidence?.(id),newRequestId:randomUUID,resolveSession:async()=>({raw:'x'.repeat(43),csrf:'y'.repeat(43)})});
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
   // Give responsive srcset candidates time to change before requesting decode.
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Overflow at '+page.viewportSize().width);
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
    await page.locator(".activation-preview img").first().evaluate(async img=>{img.loading="eager";await img.decode()});
    if(collection==='signature'||[344,1440].includes(width))await screenshot(collection+'-'+width);
   }
  }
  const project=origin+'/studio/project/'+projects[0].id;
  await page.setViewportSize({width:1440,height:960});
  await page.goto(project);
  await page.locator('.factory-review a[href*="page=rooms"]').click();
  await page.waitForURL('**?page=rooms#page-editor');
  assert.equal(await page.inputValue('[name=title]'),'Accommodation');
  await page.locator('.activation-pages a').nth(2).focus();
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('.factory-add').evaluate(el=>el.matches(':focus-visible')||getComputedStyle(el).outlineStyle!=='none'),true);
  await page.keyboard.press('Enter');
  await page.waitForSelector('select[name=page]');
  await page.selectOption('[name=page]','gallery');
  await page.fill('[name=title]','Behind the courtyard');
  await page.fill('[name=body]','A fictional photo study for a private review.');
  await page.selectOption('[name=layout]','gallery');
  await page.click('.activation-form .ga-button');
  await page.waitForURL('**?page=gallery');
  assert.equal(await page.locator('.activation-preview img').count(),2);
  assert.equal(await page.locator('.activation-pages a[aria-current]').textContent(),'04Behind the courtyard');
  assert.equal(await page.locator('[value=later]').isDisabled(),true);
  await page.fill('[name=title]','Through the courtyard');
  await page.click('[value=earlier]');
  await page.waitForSelector('[name=version][value="3"]',{state:'attached'});
  await page.reload();
  assert.equal(await page.locator('.activation-pages a[aria-current]').textContent(),'03Through the courtyard');
  assert.equal(await page.locator('.activation-preview h2').textContent(),'Through the courtyard');
  const proof=async layout=>{
   const currentIndex=page.locator('.activation-pages a[aria-current] span');
   for(const [width,height] of [[1440,960],[1280,800],[768,1024],[720,900],[390,844],[344,882],[320,700]]){
    await page.setViewportSize({width,height});await check();
    await page.locator('.factory-photos img').evaluateAll(images=>Promise.all(images.map(img=>{img.loading='eager';return img.decode()})));
    assert.equal(await currentIndex.evaluate(el=>el.offsetHeight<=Math.ceil(parseFloat(getComputedStyle(el).lineHeight))),true);
    assert.deepEqual(await page.locator('main :is(a,button,select,input:not([type=hidden]),textarea,summary)').evaluateAll(els=>els.filter(el=>el.getBoundingClientRect().height<43.9).map(el=>el.tagName)),[]);
    if([1440,344].includes(width))await screenshot(layout+'-'+width);
   }
  };
  await proof('gallery');
  await page.selectOption('[name=layout]','immersive');
  await page.fill('[name=body]','Private review copy for the courtyard study. Check the captions and request approval from the owner before any release.');
  await page.click('.activation-form .ga-button');
  await page.waitForSelector('[name=version][value="4"]',{state:'attached'});
  assert.equal(await page.locator('.activation-preview').getAttribute('data-composition'),'immersive');
  assert.equal(await page.locator('.factory-review a[href*="page=gallery"]').count(),0);
  assert.equal(await page.locator('.factory-review a[href*="page=home"]').count(),1);
  await proof('immersive');
  await page.setViewportSize({width:1280,height:800});
  await page.locator('.factory-links a[href="#review"]').click();
  await screenshot('review-1280');
  await page.goto(project);
  await page.getByRole('link',{name:'Preview saved site',exact:true}).click();
  await page.waitForURL('**?page=home&proof=4');
  const savedURL=page.url();
  assert.equal(await page.locator('[name=csrf]').count(),0);
  await page.locator('.factory-proof-controls summary').click();
  await page.selectOption('[name=collection]','alpine');
  await page.click('.factory-proof-controls button');
  await page.waitForURL('**&collection=alpine');
  assert.equal(await page.locator('.activation-preview.alpine').count(),1);
  const viewports=[[1920,1080],[1440,960],[1280,800],[1024,768],[768,1024],[720,900],[673,841],[390,844],[360,740],[344,882],[320,700],[844,390]];
  for(const [width,height] of viewports){
   await page.setViewportSize({width,height});
   await check();
   await page.locator('.factory-photos img').evaluate(img=>img.decode());
   if([1440,720,344].includes(width))await screenshot('proof-'+width);
  }
  await page.locator('.activation-pages a[href*="page=rooms"]').click();
  await page.waitForURL('**?page=rooms&proof=4&collection=alpine');
  assert.equal(await page.locator('.activation-preview.alpine h2').textContent(),'Accommodation');
  await page.locator('.factory-proof-controls summary').click();
  await check();
  await page.getByRole('link',{name:'Restore saved look'}).click();
  await page.waitForURL('**?page=rooms&proof=4');
  assert.equal(await page.locator('.activation-preview.signature').count(),1);
  await page.getByRole('link',{name:'Return to editor'}).click();
  await page.waitForURL('**?page=rooms');
  assert.equal(await page.inputValue('[name=version]'),'4');
  await page.fill('[name=title]','Rooms and suites');
  await page.click('.activation-form .ga-button');
  await page.waitForSelector('[name=version][value="5"]',{state:'attached'});
  await page.goto(savedURL);
  assert.equal(await page.locator('.activation-preview').count(),0);
  assert.equal(await page.locator('h1').textContent(),'Reopen the saved draft.');
  assert.equal(foundation.getDraft(actor,projects[0].id).collection,'signature');
  await page.goto(project);
  await page.getByRole('link',{name:'Open owner report'}).click();
  await page.waitForURL('**/report');
  assert.ok(!(await page.locator('main').textContent()).includes('Ivory House'));
  // A local HTML fixture only. No consumer answers, traffic or third-party telemetry.
  assert.equal(await page.locator('.growth-capture').count(),0);
  const propertyId=projects[0].id;
  evidence=createHotelEvidenceIndex([{
   scope:{propertyId,domain:'example.org',locale:'en'},
   packet:{propertyId,site:{
    propertyId,origin:'https://example.org',capturedAt:Date.UTC(2026,11,1),
    html:'<html lang="en"><head><title>Juniper Court</title><meta name="description" content="Test fixture"><link rel="canonical" href="https://example.org/"><script type="application/ld+json">{"@type":"Hotel"}</script></head><body><h1>Juniper Court</h1></body></html>',
    robots:{status:200,body:'User-agent: *\nAllow: /'},
    sitemap:{status:404,url:'https://example.org/sitemap.xml'}
   }}
  }]);
  await page.reload();
  assert.equal(await page.locator('.growth-source strong').textContent(),'7 / 9');
  await page.getByRole('link',{name:'Growth Observatory'}).click();
  await page.getByRole('link',{name:'AURORA'}).click();
  assert.equal(await page.locator('.growth-source strong').textContent(),'7 / 9');
  await page.goto(project+'/report');
  await page.fill('[name=rate]','45.25');
  await page.click('.factory-report button');
  await page.waitForSelector('[name=rate][value="45.25"]');
  assert.ok((await page.locator('.factory-report ol').textContent()).includes('GEL 22.63–45.25'));
  assert.equal(page.url(),project+'/report');
  for(const [width,height] of viewports){
   await page.setViewportSize({width,height});
   await check();
   if([1440,720,344].includes(width)){
    await page.screenshot({path:join(output,'report-'+width+'.jpg'),fullPage:true,quality:85});
    await page.locator('.growth-capture').screenshot({path:join(output,'aurora-'+width+'.jpg'),quality:90});
   }
  }
  const questions=page.locator('.growth-questions');
  await questions.locator('summary').focus();
  await page.keyboard.press('Enter');
  assert.equal(await questions.locator('li').count(),16);
  assert.ok((await questions.textContent()).includes('Tbilisi'));
  for(const [width,height] of viewports){
   await page.setViewportSize({width,height});
   await check();
   if([1440,344].includes(width))await questions.screenshot({path:join(output,'research-'+width+'.jpg'),quality:90});
  }
  await questions.locator('summary').click();
  await page.emulateMedia({media:'print'});
  assert.equal(await page.locator('.factory-report form').isVisible(),false);
  assert.equal(await page.locator('.factory-report ol').isVisible(),true);
  await page.emulateMedia({media:'screen'});
  assert.equal(foundation.getDraft(actor,projects[0].id).version,5);
  for(const {id} of projects.slice(1)){
   await page.goto(origin+'/studio/project/'+id+'/report');
   assert.equal(await page.locator('.growth-capture').count(),0);
   assert.ok(!(await page.locator('main').textContent()).includes('Juniper Court'));
   const unchanged=foundation.getDraft(actor,id);
   assert.equal(unchanged.version,1);
   assert.equal(unchanged.pages.length,3);
  }
  assert.equal(new Set(projects.map(p=>p.id)).size,3);
  for(const {id} of projects)assert.throws(()=>foundation.getDraft({userId:'unrelated'},id));
  await page.goto(project);
  for(const [width,height] of viewports){
   await page.setViewportSize({width,height});await check();
   await page.locator('.factory-photos img').first().evaluate(img=>img.decode());
   if([1440,1280,768,720,390,344,320].includes(width))await screenshot('unbound-editor-'+width);
  }
  await page.getByRole('link',{name:'Open hotel website',exact:true}).click();
  assert.equal(await page.locator('.opening.type-only').count(),1);
  assert.equal(await page.locator('img').count(),0);
  // Opt in only after exercising the existing studio without bindings.
  const {createFactoryProfiles,prepareOfferReview}=await import('../src/factory-profiles.mjs');
  const {fixtureProfile}=await import('./fixtures/genesis/profile.mjs');
  const {unlink}=require('node:fs/promises');
  const startTime=Date.UTC(2026,11,1);
  let now=startTime;
  const fixtures=[];
  for(const [i,hotel] of projects.entries())fixtures.push(await fixtureProfile(dir,hotel,examples[i][5],startTime));
  for(const [i,fixture] of fixtures.entries()){
   const grant=await prepareOfferReview(dir,fixture.slug,projects[i].id,now);
   for(const approval of Object.values(grant.languages))Object.assign(approval,{approved:true,source:'QA only',approvedAt:now-1});
   await require('node:fs/promises').writeFile(join(fixture.dir,'studio-offer.json'),JSON.stringify(grant),{mode:0o600});
  }
  const factoryProfiles=createFactoryProfiles({root:dir,bindings:fixtures.map(f=>f.binding),now:()=>now});
  // Numerical test inputs only. No ad identifiers or real performance data.
  const samplePeriod={company_id:'qa',audit_id:'audit-token',demand_cluster_id:'d',provider:'fixture',source:'fixture',currency_code:'GEL',
   clicks:20,impressions:100,conversions:2,spend:20,conversion_value:125};
  evidence=createHotelEvidenceIndex([{scope:{propertyId,companyId:'qa',paidClusterId:'d',currency:'GEL',conversionEvent:'confirmed_direct_booking'},
   packet:{propertyId,paid:{propertyId,targets:{maxCpa:12},customers:{newCustomers:2,allAcquisitionCosts:40},
    snapshot:{...samplePeriod,id:'private-ref',period_start:'2025-02-01',period_end:'2025-02-28'},
    history:[{propertyId,snapshot:{...samplePeriod,id:'earlier',period_start:'2025-01-01',period_end:'2025-01-31'}}]}}}]);
  const {createFactoryPublishing}=await import('../src/factory-publishing.mjs');
  const releaseRoot=join(dir,'journal');
  for(const hotel of projects)await mkdir(join(releaseRoot,hotel.id),{recursive:true,mode:0o700});
  const factoryPublishing=createFactoryPublishing({root:releaseRoot,propertyIds:projects.map(h=>h.id),now:()=>now});
  const ownerId=randomUUID();
  application.resolveStaff=async()=>({userId:ownerId});
  studio=createPrivateStudio({origin,application,factoryProfiles,factoryPublishing,growthEvidence:p=>evidence?.(p),newRequestId:randomUUID,resolveSession:async()=>({raw:'x'.repeat(43),csrf:'y'.repeat(43)})});
  const external=[];
  page.on('request',req=>{if(new URL(req.url()).origin!==origin)external.push(req.resourceType())});
  const sources=[];
  let compactSource;
  const frames=async(name,selector)=>{
   for(const [width,height] of viewports){
    await page.setViewportSize({width,height});
    await check();
    await page.locator(selector).evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
    const small=await page.locator('main :is(a,button,select,input:not([type=hidden]),textarea)').evaluateAll(nodes=>nodes.filter(x=>x.getBoundingClientRect().height<43.9).map(x=>x.tagName));
    assert.deepEqual(small,[]);
    if([1440,1280,768,720,390,344,320].includes(width))await screenshot(name+'-'+width);
   }
  };
  for(const [i,hotel] of projects.entries()){
   const url=origin+'/studio/project/'+hotel.id;
   const design=examples[i][5];
   await page.setViewportSize({width:1440,height:960});
   await page.goto(url);
   assert.equal(await page.locator('.factory-photos .profile-photo').count(),1);
   if(i===0)await frames('bound-editor','.profile-photo img');
   await require('./verify-architect-browser.cjs')({page,url,hotel,projects,draft:foundation.getDraft(actor,hotel.id),first:i===0});
   await page.getByRole('link',{name:'Review hotel profile'}).focus();
   await page.keyboard.press('Enter');
   await page.waitForURL('**/profile');
   assert.equal(await page.locator('h1').textContent(),hotel.dna.name);
   const text=await page.locator('main').textContent();
   assert.ok(text.includes('qa-'+design+'@example.org'));
   for(const [j,other] of projects.entries())if(i!==j){
    assert.ok(!text.includes(other.dna.name));
    assert.ok(!text.includes('qa-'+examples[j][5]+'@example.org'));
   }
   const img=page.locator('.profile-cover img').first();
   const path=await img.getAttribute('src');
   sources.push(path);
   const response=await page.request.get(origin+path);
   assert.equal(response.status(),200);
   assert.equal(response.headers()['cache-control'],'private, no-store');
   assert.equal(response.headers()['content-type'],'image/webp');
   assert.equal(response.headers()['x-robots-tag'],'noindex, nofollow');
   await frames('profile-'+design,'.profile-record img');
   if(i===0){
    // The matrix ends in landscape. Start a fresh narrow navigation for source selection.
    await page.setViewportSize({width:344,height:882});
    await page.reload();
    compactSource=await img.evaluate(async image=>{await image.decode();return image.currentSrc});
    assert.ok(compactSource.endsWith('/lake.640.webp'));
    const compact=await page.request.get(compactSource);
    assert.equal(compact.status(),200);
    assert.equal((await compact.body()).length,(await readFile(join(fixtures[0].dir,'media','lake.640.webp'))).length);
    assert.equal((await page.request.get(compactSource.replace('.640.webp','.1280.webp'))).status(),404);
   }
   await page.getByText('Stay information · RU',{exact:true}).click();
   assert.ok(await page.getByText('Завтрак на двоих',{exact:false}).first().isVisible());
   assert.doesNotMatch(text,/Villa Guest|welcome envelope|private jetty/);
   if(i===0)for(const [width,height] of viewports){
    await page.setViewportSize({width,height});
    await check();
    if([1440,720,344].includes(width))await page.locator('.profile-stay').screenshot({path:join(output,'stay-ru-'+width+'.jpg'),quality:90});
   }
   await page.goto(url+'?page=contact&proof='+foundation.getDraft(actor,hotel.id).version);
   assert.ok((await page.locator('.profile-inline').textContent()).includes('qa-'+design+'@example.org'));
   assert.equal(await page.locator('.profile-inline a').count(),0);
   assert.doesNotMatch(await page.locator('.factory-caption').textContent(),/will be supplied by the hotel/);
   await page.goto(url+'?page=rooms&proof='+foundation.getDraft(actor,hotel.id).version);
   assert.ok((await page.locator('.profile-inline').textContent()).includes(hotel.dna.currency));
   assert.doesNotMatch(await page.locator('.factory-caption').textContent(),/will be supplied by the hotel/);
   if(i===0)await frames('bound-rooms','.profile-photo img');
   // Preview profile data under each hotel's own collection without changing any site version.
   const snapshot=foundation.getDraft(actor,hotel.id);
   for(const [kind,expected] of [['contact','qa-'+design+'@example.org'],['services',hotel.dna.currency],['location',hotel.dna.city]]){
    await page.goto(url+'/sections?page=home&add='+kind);
    await page.fill('#section-editor input[name=title]',kind==='location'?'Getting here':'Guest information');
    await page.click('#section-editor button[value=preview]');
    const sample=page.locator('.sb-stream.'+design+' .sb-'+kind);
    assert.ok((await sample.textContent()).includes(expected));
    for(const [j,other] of projects.entries())if(i!==j){
     assert.ok(!(await sample.textContent()).includes('qa-'+examples[j][5]+'@example.org'));
    }
    await check();
   }
   const website=slug=>url+'/website?page='+slug+'&version='+snapshot.version;
   await page.goto(website('contact'));
   assert.ok((await page.locator('.facts').innerText()).includes('qa-'+design+'@example.org'));
   assert.equal(await page.locator('.facts a').count(),0);
   await page.goto(website('rooms'));
   assert.ok((await page.locator('.inventory').innerText()).includes(hotel.dna.currency));
   for(const [j,property] of projects.entries())if(i!==j){
    assert.ok(!(await page.locator('body').textContent()).includes(property.dna.name));
    assert.equal(await page.locator('img[src*="'+property.id+'"]').count(),0);
   }
   if(i===0){
    await page.goto(website('gallery'));
    assert.equal(await page.locator('.opening.immersive').count(),1);
   }
   const {collectionIds}=await import('../src/collections.mjs');
   for(const direction of (i===0?collectionIds:[design])){
    await page.goto(website('home')+'&collection='+direction);
    assert.equal(await page.locator('body.'+direction).count(),1);
    for(const width of [1440,720,344,320]){
     await page.setViewportSize({width,height:880});
     await check();
     await page.locator('.covers img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
    }
    // Text enlargement on a narrow cover. Browser emulation, no layout writes to the site.
    await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
    await page.locator('.menu summary').press('Enter');
    await check();
    assert.equal(await page.locator('.menu nav a').count(),snapshot.pages.length);
   }
   for(const view of ['overview','reservations','property']){
    await page.goto(url+'/owner?version='+snapshot.version+'&view='+view);
    assert.equal(await page.locator('body.owner.'+snapshot.collection).count(),1);
    if(view!=='property')assert.ok((await page.locator('.balances').innerText()).includes(hotel.dna.currency+' 90000000.00'));
    for(const [j,other] of projects.entries())if(i!==j){
     assert.ok(!(await page.locator('body').textContent()).includes(other.dna.name));
     assert.equal(await page.locator('img[src*="'+other.id+'"]').count(),0);
    }
    await check();
    await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
    await check();
   }
   for(const view of ['overview','pages','profile','evidence']){
    await page.goto(url+'/quality?version='+snapshot.version+'&view='+view);
    assert.equal(await page.locator('body.quality.'+snapshot.collection).count(),1);
    const content=await page.locator('body').innerText();
    assert.ok(content.includes(hotel.dna.name));
    assert.doesNotMatch(content,/audit-token|private-ref|@example.org|Professional/);
    for(const [j,other] of projects.entries())if(i!==j)assert.ok(!content.includes(other.dna.name));
    if(view==='evidence')await page.locator('summary').press('Enter');
    for(const width of [1440,1280,768,720,390,344,320]){
     await page.setViewportSize({width,height:880});
     await check();
    }
    await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
    await check();
   }
   for(const suffix of ['','&view=checks']){
    await page.goto(url+'/activation?version='+snapshot.version+suffix);
    assert.equal(await page.locator('body.activation.'+snapshot.collection).count(),1);
    const text=await page.locator('main').textContent();
    assert.ok(text.includes(hotel.dna.name));
    for(const [j,other] of projects.entries())if(i!==j)assert.ok(!text.includes(other.dna.name));
    for(const width of [1440,1280,768,720,390,344,320]){
     await page.setViewportSize({width,height:880});
     await check();
    }
    await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
    await check();
   }
   await page.goto(url+'/history?version='+snapshot.version);
   assert.equal(await page.locator('body.history.'+snapshot.collection).count(),1);
   assert.equal(await page.locator('.timeline li').count(),snapshot.version);
   for(const width of [1440,1280,768,720,390,344,320]){
    await page.setViewportSize({width,height:880});
    await check();
   }
   await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
   await check();
   for(const view of ['overview','checks','history']){
    await page.goto(url+'/publishing?version='+snapshot.version+'&view='+view);
    assert.equal(await page.locator('body.publishing.'+snapshot.collection).count(),1);
    const content=await page.locator('main').textContent();
    assert.ok(content.includes(hotel.dna.name));
    assert.equal(await page.locator('form').count(),0);
    for(const [j,other] of projects.entries())if(i!==j)assert.ok(!content.includes(other.dna.name));
    for(const width of [1440,1280,768,720,390,344,320]){
     await page.setViewportSize({width,height:880});
     await check();
    }
    await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
    await check();
   }
   for(const view of ['proposal','plans']){
    await page.goto(url+'/proposal?version='+snapshot.version+'&view='+view+'&lang=ru');
    assert.equal(await page.locator('body.proposal.'+snapshot.collection).count(),1);
    assert.equal(await page.locator('.folio img').count(),1);
    assert.equal(await page.locator(view==='proposal'?'.investment':'.options').count(),1);
    for(const [j,other] of projects.entries())if(i!==j)assert.ok(!(await page.locator('body').textContent()).includes(other.dna.name));
    await page.setViewportSize({width:320,height:700});
    await check();
    await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
    await check();
   }
   for(const view of ['overview','channels','acquisition','return','scenarios']){
    await page.goto(url+'/revenue?version='+snapshot.version+'&view='+view);
    assert.equal(await page.locator('body.revenue.'+snapshot.collection).count(),1);
    const body=await page.locator('main').innerText();
    for(const [j,other] of projects.entries())if(i!==j)assert.ok(!body.includes(other.dna.name));
    assert.doesNotMatch(body,/private-ref|audit-token|undefined|NaN/);
    if(view==='acquisition'){
     if(i===0)assert.match(body,/2 supplied periods[\s\S]*6.25×/);
     else assert.match(body,/No acquisition data/);
    }else if(view==='scenarios'){
     for(const [field,value] of Object.entries({commission:'16',shift:'40',directCostRate:'7.8',setup:'1000',fixed:'100'}))
      await page.fill('[name='+field+']',value);
     await page.getByRole('button',{name:'Compare scenarios'}).click();
     assert.equal(await page.locator('.comparison li').count(),3);
     assert.ok((await page.locator('.comparison').innerText()).includes(hotel.dna.currency));
     assert.doesNotMatch(await page.locator('main').innerText(),/private-ref|audit-token|6.25×|First-year change/);
     await page.locator('.breakdown summary').first().press('Enter');
    }else await page.locator('summary').press('Enter');
    await check();
    await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
    await check();
   }
   for(const view of ['overview','aurora','horizon','actions','history']){
    await page.goto(url+'/growth?version='+snapshot.version+'&view='+view);
    assert.equal(await page.locator('body.growth.'+snapshot.collection).count(),1);
    for(const [j,other] of projects.entries())if(i!==j)assert.ok(!(await page.locator('body').textContent()).includes(other.dna.name));
    if(view==='horizon')await page.locator('summary').press('Enter');
    await check();
    await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
    await check();
   }
   await page.goto(url+'/staff?version='+snapshot.version);
   assert.equal(await page.locator('body.'+snapshot.collection).count(),1);
   assert.equal(await page.locator('h1').textContent(),hotel.dna.name);
   assert.equal(await page.locator('.job').count(),2);
   assert.equal(await page.locator('form, a[href^="/team"]').count(),0);
   for(const [j,other] of projects.entries())if(i!==j)assert.ok(!(await page.locator('body').textContent()).includes(other.dna.name));
   await check();
   await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
   await check();
   const guest=url+'/guest?version='+snapshot.version;
   await page.goto(guest+'&view=hotel&lang=en');
   assert.match(await page.locator('#desk').innerText(),new RegExp('qa-'+design+'@example.org'));
   for(const [j,other] of projects.entries())if(i!==j){
    assert.ok(!(await page.locator('body').innerText()).includes('qa-'+examples[j][5]+'@example.org'));
    assert.equal(await page.locator('img[src*="'+other.id+'"]').count(),0);
   }
   await page.goto(guest+'&view=services&lang=ru');
   assert.ok((await page.locator('.service-list').innerText()).includes(hotel.dna.currency));
   await page.locator('.service-list summary').first().press('Enter');
   await check();
   for(const lang of ['en','ru','ka','hy']){
    await page.goto(guest+'&view=concierge&lang='+lang+'&topic=breakfast');
    assert.equal(await page.locator('#answer time').count(),['en','ru'].includes(lang)?1:0);
    await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
    await page.locator('.languages summary').press('Enter');
    await check();
   }
   assert.deepEqual(foundation.getDraft(actor,hotel.id),snapshot);
   assert.equal(foundation.getDraft(actor,hotel.id).version,i===0?5:1);
  }
  assert.equal(new Set(sources).size,3);
  assert.equal((await page.request.get(origin+sources[0].replace(projects[0].id,projects[1].id))).status(),404);
  // Explicitly enable candidate edits on two properties, leaving the third read-only.
  const {createFactoryIntake}=await import('../src/factory-intake.mjs');
  const root=join(dir,'private-proposals');
  await mkdir(root,{mode:0o700});
  for(const {id} of projects.slice(0,2))await mkdir(join(root,id),{mode:0o700});
  const factoryIntake=createFactoryIntake({root,propertyIds:projects.slice(0,2).map(p=>p.id),now:()=>now});
  studio=createPrivateStudio({origin,application,factoryProfiles,factoryIntake,newRequestId:randomUUID,resolveSession:async()=>({raw:'x'.repeat(43),csrf:'y'.repeat(43)})});
  await page.setViewportSize({width:1440,height:960});
  await page.goto(project);
  await page.getByRole('link',{name:'Prepare profile'}).focus();
  await page.keyboard.press('Enter');
  await page.waitForURL('**/intake');
  const reviewFrames=async name=>{
   for(const [width,height] of viewports){
    await page.setViewportSize({width,height});
    await check();
    await page.locator('.intake img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
    const small=await page.locator('.intake :is(a,button,select,input:not([type=hidden],[type=checkbox]),textarea,summary,.intake-confirm)').evaluateAll(nodes=>nodes.filter(x=>x.getBoundingClientRect().height>0&&x.getBoundingClientRect().height<43.9).map(x=>x.tagName));
    assert.deepEqual(small,[],'Touch controls at '+width);
    if([1440,1280,768,720,390,344,320].includes(width))await page.screenshot({path:join(output,name+'-'+width+'.jpg'),quality:85,fullPage:true});
   }
  };
  await reviewFrames('intake-before');
  const submitProposal=async n=>{
   await page.getByRole('button',{name:'Save proposal'}).click();
   await page.waitForURL('**&updated='+n);
   assert.ok(await page.getByRole('status').isVisible());
  };
  await page.setInputFiles('input[name=photo]',join(__dirname,'fixtures/genesis/suite.webp'));
  await page.fill('[name=alt]','The suite overlooking the terrace');
  await page.selectOption('[name=focus]','right');
  await page.selectOption('[name=origin]','original-generated');
  await page.fill('[name=source]','QA artwork · Suite');
  await page.fill('[name=rights]','Fictional study for local testing');
  await page.locator('.intake-entry form').first().locator('[name=confirm]').check();
  await submitProposal(1);
  await page.selectOption('[name=focus]','left');
  await page.locator('.intake-entry form').first().locator('[name=confirm]').check();
  await submitProposal(2);
  assert.equal(await page.locator('.intake-crops img').first().evaluate(el=>getComputedStyle(el).objectPosition),'0% 50%');
  await reviewFrames('intake-after');
  const candidate=await page.locator('.intake-crops img').first().getAttribute('src');
  assert.equal((await page.request.get(origin+candidate)).status(),200);
  assert.equal((await page.request.get(origin+candidate.replace(projects[0].id,projects[1].id))).status(),404);
  await page.getByRole('link',{name:'Русский'}).click();
  await page.getByRole('link',{name:'Breakfast'}).click();
  await page.fill('[name=value]','Завтрак в зимнем саду с 8:00 до 11:00.');
  await page.fill('[name=source]','QA · Расписание ресторана');
  await submitProposal(3);
  await reviewFrames('intake-ru');
  await page.getByRole('link',{name:'Review changes · 2'}).click();
  assert.equal(await page.locator('.intake-comparison').count(),2);
  assert.match(await page.locator('.intake-review').textContent(),/зимнем саду/);
  await reviewFrames('intake-comparison');
  assert.equal(await page.locator('.intake-comparison img').last().evaluate(el=>getComputedStyle(el).objectPosition),'0% 50%');
  await page.getByRole('link',{name:'English'}).click();
  await page.getByRole('link',{name:'Breakfast'}).click();
  assert.equal(await page.inputValue('[name=value]'),'');
  await page.setViewportSize({width:1440,height:960});
  await page.getByRole('link',{name:'Rooms & rates'}).click();
  assert.equal(await page.inputValue('[name=count]'),'16');
  await reviewFrames('rooms-approved');
  await page.fill('[name=count]','14');
  await page.fill('[name=night]','610');
  await page.fill('[name=source]','QA · Room inventory');
  await submitProposal(4);
  assert.match(await page.locator('.inventory-issues').textContent(),/16 of 18/);
  await page.getByRole('link',{name:'Review changes · 3'}).click();
  assert.equal(await page.getByRole('button',{name:'Request private review'}).count(),0);
  await page.getByRole('link',{name:'Rooms & rates'}).click();
  await page.getByRole('link',{name:'+ Add category'}).click();
  for(const [key,value] of Object.entries({name:'Garden studio',count:'2',guests:'2',area:'31',night:'380',source:'QA · Room inventory'}))await page.fill('[name='+key+']',value);
  await submitProposal(5);
  assert.match(await page.locator('.inventory-total').textContent(),/18 \/ 18/);
  await reviewFrames('rooms-proposed');
  await page.getByRole('link',{name:'Guest services'}).click();
  assert.equal(await page.inputValue('[name=price]'),'62');
  await page.fill('[name=price]','70');
  await page.fill('[name=source]','QA · Menu');
  await submitProposal(6);
  assert.match(await page.locator('.inventory-issues').textContent(),/same price/);
  await page.locator('.intake-fields a[href$="service.0.ru"]').click();
  await page.fill('[name=price]','70');
  await page.fill('[name=detail]','Свежая выпечка и сезонные фрукты на террасе.');
  await page.fill('[name=source]','QA · Меню ресторана');
  await submitProposal(7);
  assert.equal(await page.locator('.inventory-issues').count(),0);
  await reviewFrames('service-proposed');
  await page.getByRole('link',{name:'Review changes · 6'}).click();
  assert.equal(await page.locator('.intake-comparison').count(),6);
  await page.check('[name=confirm]');
  await page.getByRole('button',{name:'Request private review'}).click();
  await page.waitForURL('**&updated=8');
  assert.match(await page.getByRole('status').textContent(),/ready for private review/);
  await reviewFrames('inventory-review');
  await page.check('[name=confirm]');
  await page.getByRole('button',{name:'Withdraw request'}).click();
  await page.waitForURL('**&updated=9');
  assert.equal(await page.locator('.intake-comparison').count(),6);
  await page.goto(project+'/profile');
  assert.doesNotMatch(await page.locator('main').textContent(),/зимнем саду|The suite overlooking|Garden studio|Свежая выпечка/);
  assert.equal(foundation.getDraft(actor,projects[0].id).version,5);
  await page.goto(project+'/intake');
  const pendingPhoto=await page.locator('.intake-crops img').first().getAttribute('src');
  assert.equal((await page.request.get(origin+pendingPhoto)).status(),200);
  await page.goto(origin+'/studio/project/'+projects[1].id+'/intake');
  assert.equal(await page.locator('.intake-compare').count(),0);
  assert.equal((await page.request.get(origin+'/studio/project/'+projects[2].id+'/intake')).status(),404);
  await unlink(join(fixtures[0].dir,'access.json'));
  assert.equal((await page.request.get(project+'/architect?version=5')).status(),403);
  assert.equal((await page.request.get(origin+pendingPhoto)).status(),403);
  assert.equal((await page.request.get(origin+sources[0])).status(),404);
  assert.equal((await page.request.get(compactSource)).status(),404);
  await page.goto(project+'/profile');
  assert.equal(await page.locator('.profile-photo').count(),0);
  assert.ok(!(await page.locator('main').textContent()).includes('@example.org'));
  assert.equal((await page.request.get(origin+sources[1])).status(),200);
  await page.goto(project+'/website?page=home&version=5');
  assert.equal(await page.locator('.opening.type-only').count(),1);
  assert.equal(await page.locator('img').count(),0);
  await page.goto(project+'/quality?version=5&view=evidence');
  assert.equal(await page.locator('textarea').count(),0);
  now+=60000;
  for(const path of sources)assert.equal((await page.request.get(origin+path)).status(),404);
  assert.deepEqual(external,[]);
  assert.deepEqual(failures,[]);
  console.log(JSON.stringify({browser:browser.version(),fixtureDrafts:projects.length,architectHotels:projects.length,websiteCollections:12,guestLocales:4,growthViews:5,qualityViews:4,publishingViews:3,activationHotels:projects.length,historyHotels:projects.length,proposalViews:2,revenueViews:5,ownerViews:3,staffPreviews:projects.length,coverTextScale:2,automatedFormMs:durations}));
 }finally{
  await browser?.close();
  server?.close();
  await rm(dir,{recursive:true,force:true});
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
