// Explicit disposable QA only. Synthetic upstream actors, real PostgreSQL sessions,
// persistent dispatcher, TLS studio and selected browser. No external identity or DB URL.
const assert=require('node:assert/strict');
const {execFileSync,spawn}=require('node:child_process');
const {Duplex}=require('node:stream');
const {once}=require('node:events');
const {randomBytes,randomUUID}=require('node:crypto');
const {mkdtemp,readFile,writeFile,rm,mkdir}=require('node:fs/promises');
const {tmpdir}=require('node:os');
const {join}=require('node:path');
const {createServer:tls}=require('node:https');
const {Pool}=require('pg');
const launchFactoryBrowser=require('./factory-browser.cjs');

const docker=['--context','default','exec','-i'];
// pg supports a custom duplex. Use only container loopback over Docker stdio,
// keeping the verifier's --network none, no mounts and no published ports.
function localStream(id){
 const pipe=spawn('docker',[...docker,id,'bash','-ec',
  'exec 3<>/dev/tcp/127.0.0.1/5432; cat <&3 & reader=$!; cat >&3; wait "$reader"'],{stdio:['pipe','pipe','ignore']});
 const stream=Duplex.from({readable:pipe.stdout,writable:pipe.stdin});
 pipe.once('error',e=>stream.destroy(e));
 stream.setNoDelay=()=>{};
 stream.ref=()=>pipe.ref();
 stream.unref=()=>pipe.unref();
 stream.connect=()=>process.nextTick(()=>stream.emit('connect'));
 return stream;
}
async function exercise({id,db}){
 assert.match(id,/^[a-f0-9]{64}$/);
 assert.equal(db,'atelvian_test_isolated');
 const {createServer}=await import('../src/server.mjs');
 const {createPersistentApplication}=await import('../src/persistent-application.mjs');
 const {createPrivateStudio}=await import('../src/private-studio.mjs');
 const {createSessionCookies}=await import('../src/session-cookies.mjs');
 const {createFactoryAdoption}=await import('../src/factory-adoption.mjs');
 const {createFactoryProfiles}=await import('../src/factory-profiles.mjs');
 const {fixtureProfile}=await import('./fixtures/genesis/profile.mjs');
 const root=await mkdtemp(join(tmpdir(),'genesis-db-'));
 const pools={};
 let browser,server,studio,unity,account;
 try{
  const inboxEnabled=['--command-pilot','--information-pilot','--inbox-pilot','--handoff-pilot','--inquiry-pilot','--flagship-pilot'].includes(process.argv[2]);
  for(const role of ['identity','foundation','operations','commercial',...(inboxEnabled?['intake']:[]),...(process.argv[2]==='--flagship-pilot'?['budget']:[])]){
   const user='qa_factory_'+role;
   execFileSync('docker',[...docker,id,'psql','-X','-U','postgres','-d',db,'-v','ON_ERROR_STOP=1'],{
    input:`CREATE ROLE ${user} LOGIN NOINHERIT NOBYPASSRLS; GRANT atl_${role}_executor TO ${user};`});
   const pool=new Pool({user,database:db,host:'127.0.0.1',port:5432,ssl:false,max:2,
    connectionTimeoutMillis:8000,query_timeout:8000,stream:()=>localStream(id)});
   pools[role+'Pool']=pool;
   const {rows}=await pool.query('SELECT current_user AS actor, current_database() AS db');
   assert.deepEqual(rows,[{actor:user,db}]);
  }
  const application=createPersistentApplication({...pools,accessEnabled:true,inboxEnabled});
  const cookies=createSessionCookies({key:randomBytes(32).toString('base64url')});
  const key=join(root,'key.pem'),cert=join(root,'cert.pem');
  execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=localhost','-keyout',key,'-out',cert],{stdio:'ignore'});
  const sql=query=>execFileSync('docker',[...docker,id,'psql','-X','-U','postgres','-d',db,'-At','-v','ON_ERROR_STOP=1','-c',query],{encoding:'utf8'}).trim();
  if(['--onboarding','--flagship-pilot'].includes(process.argv[2])){
   return await require('./verify-onboarding.cjs')({pools,root,key,cert,fixtureProfile,sql});
  }
  const app=createServer({account:(req,res)=>account(req,res),unity:(req,res)=>unity(req,res),privateStudio:(req,res)=>studio(req,res)});
  server=tls({key:await readFile(key),cert:await readFile(cert)},app.listeners('request')[0]);
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const origin='https://127.0.0.1:'+server.address().port;
  const deps={origin,application,teamEnabled:true,resolveSession:cookies.resolveStaffSession,newRequestId:randomUUID};
  const {createUnity}=await import('../src/unity-workspace.mjs');
  studio=createPrivateStudio(deps);
  browser=await launchFactoryBrowser();
  async function owner(){
   const userId=randomUUID();
   const session=await application.issueVerifiedActor({userId},600);
   const sealed=cookies.set('staff',{raw:session.token,csrf:randomBytes(32).toString('base64url')},session.expiresAt);
   const [name,value]=sealed.split(';')[0].split('=');
   const context=await browser.newContext({ignoreHTTPSErrors:true,reducedMotion:'reduce'});
   await context.addCookies([{url:origin,name,value,secure:true,httpOnly:true,sameSite:'Lax'}]);
   await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
   const page=await context.newPage();
   page.setDefaultTimeout(10000);
   return {session,page,userId};
  }
  const {session,page}=await owner(),other=await owner();
  assert.equal((await page.goto(origin+'/studio')).status(),200);
  for(const [k,v] of Object.entries({name:'Juniper Court',city:'Tbilisi',country:'GE',currency:'GEL',timezone:'Asia/Tbilisi',roomCount:'18'}))await page.fill('[name='+k+']',v);
  await page.selectOption('[name=collection]','signature');
  const accelerated=process.argv[2]==='--activation-pilot';
  const copy={home:'A courtyard retreat in the old town.',rooms:'Choose a room facing the garden.',
   gallery:'Discover the terraces and the pool.',services:'Breakfast and help planning your visit.',
   location:'Enter through the garden gate.',contact:'Ask reception about your arrival.'};
  if(accelerated){
   await page.locator('.first-website summary').click();
   for(const [key,value] of Object.entries(copy))await page.fill('[name=copy-'+key+']',value);
   for(const width of [1440,390,320]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    if(process.env.FACTORY_ACTIVATION_QA)await page.screenshot({path:join(process.env.FACTORY_ACTIVATION_QA,'creation-'+width+'.jpg'),quality:85,fullPage:true});
   }
  }
  await page.check('[name=confirm]');
  await page.click('button[type=submit]');
  if(accelerated){
   await page.waitForURL('**/website?page=home&version=1');
   assert.ok((await page.innerText('main')).includes(copy.home));
   assert.equal(await page.locator('main img').count(),0);
   await page.goto(page.url().split('/website?')[0]);
  }
  await page.waitForURL('**/studio/project/*',{waitUntil:'domcontentloaded'});
  const url=page.url(),propertyId=url.split('/').at(-1);
  const get=action=>application.execute(session.token,{action,propertyId});
  const property=await get('hotel.get');
  assert.equal(property.dna.name,'Juniper Court');
  const before=await get('site.get');
  const collectionRoot=join(root,'collection');
  await mkdir(collectionRoot,{mode:0o700});
  const now=Date.now(),fixture=await fixtureProfile(collectionRoot,property,'signature',now,
   process.argv[2]==='--journal-pilot'?{exterior:'coastal',roomPhotos:['suite','alpine','lake']}:undefined);
  const {issue}=await import('../src/private-collection/hotels.mjs');
  await issue(fixture.dir,300000,now);
  const factoryProfiles=createFactoryProfiles({root:collectionRoot,bindings:[fixture.binding]});
  const intakeRoot=join(root,'intake');
  await mkdir(join(intakeRoot,propertyId),{recursive:true,mode:0o700});
  const manager=await owner(),outputRoot=join(root,'offline');
  assert.match(propertyId,/^[0-9a-f-]{36}$/);
  async function invite(person,role){
   const grant=(token,input)=>application.execute(token,{action:'hotel.access.v1',propertyId,input});
   const {code}=await grant(session.token,{operation:'issue',recipient:person.userId,role,confirm:true});
   await grant(person.session.token,{operation:'accept',code,role,confirm:true});
  }
  await invite(manager,'manager');
  const factoryAdoption=createFactoryAdoption({intakeRoot,outputRoot,bindings:[{propertyId,reviewerIds:[manager.userId]}]});
  const {createFactoryPublishing}=await import('../src/factory-publishing.mjs');
  const releaseRoot=join(root,'releases');
  await mkdir(join(releaseRoot,propertyId),{recursive:true,mode:0o700});
  const information=process.argv[2]==='--information-pilot';
  const factoryPublishing=createFactoryPublishing({root:releaseRoot,propertyIds:[propertyId],informationOnly:information?[propertyId]:[]});
  const {createAccountHandler}=await import('../src/account-access.mjs');
  const disabled=()=>{throw Error('No external accounts')};
  account=createAccountHandler({application,cookies,origin,factoryPublishing,allowAttempt:(_,action)=>action==='guest',
   provider:{password:disabled,google:disabled,exchange:disabled}});
  unity=createUnity({application,origin,factoryPublishing,resolveStaffSession:cookies.resolveStaffSession,resolveGuestSession:cookies.resolveGuestSession});
  const firstReview=structuredClone(fixture.review);
  studio=createPrivateStudio({...deps,factoryProfiles,factoryAdoption,factoryPublishing});
  const access=(action,input,who=session)=>application.execute(who.token,{action,propertyId,input});
  async function verifyHospitality(){
   const worker=await owner(),technician=await owner(),reception=await owner();
   await invite(reception,'reception');
   for(const [actor,role] of [[worker,'housekeeping'],[technician,'maintenance']]){
    await invite(actor,role);
   }
   const incoming=async()=>{
    const person=await owner();
    await invite(person,'housekeeping');
    return person;
   };
   await require('./verify-factory-staff.cjs')({incoming,ownerContext:page.context(),application,session,manager,worker,technician,reception,other,propertyId,origin,browser,cookies,url,sql,reopen:()=>createPersistentApplication(pools)});
   return worker;
  }
  if(process.argv[2]==='--owner-pilot')return await require('./verify-factory-owner.cjs')({application,session,manager,other,propertyId,page,url});
  if(process.argv[2]==='--hospitality-pilot')return await verifyHospitality();
  if(information||process.argv[2]==='--inquiry-pilot'||process.argv[2]==='--handoff-pilot'){
   if(information||process.argv[2]==='--inquiry-pilot')studio=createPrivateStudio({...deps,factoryProfiles,factoryPublishing,inquiryRehearsals:[propertyId]});
   return await require('./verify-handoff.cjs')({pools,owner,other,manager,sql,application,origin,page,access,url,
    property,fixture,factoryProfiles,before,session});
  }
  if(accelerated){
   assert.deepEqual(before.pages.map(p=>p.slug),Object.keys(copy));
   for(const [slug,body] of Object.entries(copy)){
    const path=url+'/website?page='+slug+'&version=1';
    assert.equal((await page.goto(path)).status(),200);
    assert.ok((await page.innerText('main')).includes(body));
    assert.equal((await other.page.request.get(path)).status(),403);
    if(slug==='rooms')assert.equal(await page.locator('.inventory article').count(),3);
    if(slug==='gallery')assert.ok(await page.locator('.opening img').count()>0);
    if(slug==='contact')assert.match(await page.innerText('main'),/qa-signature@example.org/);
   }
   console.log('PASS · six-page V1, private preview, approved media and rates, cross-hotel denial');
   const save=(version,spec)=>access('site.save',{version,spec});
   return await require('./verify-factory-activation.cjs')({page,url,origin,access,save,fixture,
    other,property,sql,owner,factoryProfiles,firstReview,issue,application,foundationPool:pools.foundationPool});
  }
  if(process.argv[2]==='--command-pilot'){
   const commercial=createPersistentApplication({...pools,commercialMode:true,settingsEnabled:true,inboxEnabled:true});
   studio=createPrivateStudio({...deps,application:commercial,factoryProfiles,factoryPublishing});
   return await require('./verify-founder-command.cjs')({pools,owner,other,manager,sql,application:commercial,origin,page,access,propertyId});
  }
  if(inboxEnabled){
   return await require('./verify-inbox.cjs')({pools,owner,other,manager,sql,application,origin,page});
  }
  if(process.argv[2]==='--settings-pilot'){
   const commercial=createPersistentApplication({...pools,commercialMode:true,settingsEnabled:true});
   studio=createPrivateStudio({...deps,application:commercial,factoryProfiles,factoryPublishing});
   return await require('./verify-settings.cjs')({owner,other,manager,sql,propertyId,page,url,origin,access});
  }
  if(process.argv[2]==='--module-pilot'){
   return await require('./verify-module-controls.cjs')({pools,access,owner,other,manager,sql,propertyId,session,page,url});
  }
  if(['--library-pilot','--journal-pilot'].includes(process.argv[2])){
   console.log('Focused SOV-08 Design Library · private V1');
   await issue(fixture.dir,300000);
   const founder=await owner();
   sql(`insert into atl_private.commercial_founders(user_id) values('${founder.userId}')`);
   await access('billing.enroll');
   await access('founder.entitlement',{expectedVersion:0,plan:'professional',state:'active',
    expiresAt:Date.now()+3600000,evidenceRef:'PRIVATE QA'},founder.session);
   const pilot=process.argv[2]==='--journal-pilot'?require('./verify-journal.cjs'):require('./verify-design-library.cjs');
   await pilot({page,url,fixture,property,origin,browser,other,manager,access,sql});
   await application.revokeSession(session.token);
   assert.equal((await page.request.get(url+'/architect?version=5&surface=library')).status(),403);
   console.log('Revoked Studio session denied');
   return;
  }
  if(process.argv[2]==='--cinema-pilot'){
   console.log('Focused SOV-07 Cinema pilot · private V1');
   await issue(fixture.dir,300000);
   await require('./verify-cinematic.cjs')({page,url,fixture,origin,other,manager,browser});
   assert.deepEqual(await access('site.get'),before);
   await application.revokeSession(session.token);
   assert.equal((await page.request.get(url+'/architect?version=1&surface=cinema')).status(),403);
   console.log('Private V1 unchanged · revoked session denied');
   return;
  }
  if(process.argv[2]==='--architect-pilot'){
   // Run on V1 with all approved photo slots. The full workflow separately
   // exercises the same transition on a later draft after G22 withdrawal.
   console.log('Focused ARCHITECT pilot only · initial private draft');
   await issue(fixture.dir,300000);
   const founder=await owner();
   sql(`insert into atl_private.commercial_founders(user_id) values('${founder.userId}')`);
   await access('billing.enroll');
   await access('founder.entitlement',{expectedVersion:0,plan:'professional',state:'active',
    expiresAt:Date.now()+3600000,evidenceRef:'PRIVATE QA'},founder.session);
   return await require('./verify-architect-transition.cjs')({page,url,origin,access,fixture,other:manager,
    property,sql,foundationPool:pools.foundationPool,factoryProfiles});
  }
  await page.reload();
  await page.getByRole('link',{name:'Prepare profile'}).click();
  await page.getByRole('link',{name:'Contacts'}).click();
  await page.getByRole('link',{name:'Email'}).click();
  await page.fill('[name=value]','proposed@example.org');
  await page.fill('[name=source]','QA only');
  await page.getByRole('button',{name:'Save proposal'}).click();
  await page.waitForURL('**&updated=1');
  assert.match(await page.locator('.intake-proof').textContent(),/proposed@example.org/);
  await page.getByRole('link',{name:'Photography'}).click();
  await page.setInputFiles('[name=photo]',join(__dirname,'fixtures/genesis/suite.webp'));
  await page.selectOption('[name=origin]','original-generated');
  for(const [k,v] of Object.entries({alt:'A fictional suite',source:'QA',rights:'Local QA only'}))await page.fill('[name='+k+']',v);
  await page.check('[name=confirm]');
  await page.getByRole('button',{name:'Save proposal'}).click();
  await page.waitForURL('**&updated=2');
  const image=page.locator('.intake-crops img').first();
  await image.evaluate(el=>el.decode());
  const photo=origin+await image.getAttribute('src');
  assert.equal((await page.request.get(photo)).status(),200);
  await page.getByRole('link',{name:'Rooms & rates'}).click();
  await page.fill('[name=night]','610');
  await page.fill('[name=source]','QA · Inventory');
  await page.getByRole('button',{name:'Save proposal'}).click();
  await page.waitForURL('**&updated=3');
  await page.getByRole('link',{name:'Guest services'}).click();
  await page.fill('[name=detail]','Fictional breakfast in the winter garden');
  await page.fill('[name=source]','QA · Menu');
  await page.getByRole('button',{name:'Save proposal'}).click();
  await page.waitForURL('**&updated=4');
  await page.getByRole('link',{name:'Review changes · 4'}).click();
  await page.check('[name=confirm]');
  await page.getByRole('button',{name:'Request private review'}).click();
  await page.waitForURL('**&updated=5');
  await mkdir(join(outputRoot,propertyId),{recursive:true,mode:0o700});
  const {candidateReview}=await import('./factory-candidate.mjs');
  const run=action=>candidateReview({action,propertyId,siteVersion:before.version,slug:fixture.slug,
   intakeRoot,collectionRoot,outputRoot});
  assert.deepEqual(await run('prepare'),{revision:5,changes:4,state:'inactive',reviewChecked:false});
  const folder=join(outputRoot,propertyId,'revision-5');
  const manifest=JSON.parse(await readFile(join(folder,'candidate.json')));
  assert.equal(manifest.proposedRoomTotal,18);
  assert.equal(manifest.facts['room.0'].night,610);
  assert.equal(manifest.facts['service.0.en'].price,62);
  assert.equal(manifest.approved,false);
  const checklist=join(folder,'review.json'),evidence=JSON.parse(await readFile(checklist));
  evidence.reviewer=manager.userId;
  for(const row of Object.values(evidence.checks)){
   row.sourceReference='QA fixture reference';
   row.checkedAt=Date.now();
  }
  await writeFile(checklist,JSON.stringify(evidence));
  await assert.rejects(run('verify'),/rights check/);
  evidence.checks.hero.rightsReference='QA only';
  await writeFile(checklist,JSON.stringify(evidence));
  assert.deepEqual(await run('verify'),{revision:5,changes:4,state:'inactive',reviewChecked:true});
  await run('assemble');
  assert.match((await run('verify-draft')).draftSha256,/^[0-9a-f]{64}$/);
  const inactive=JSON.parse(await readFile(join(folder,'profile-draft.json')));
  assert.equal(inactive.rooms[0].night,610);
  assert.equal(inactive.contacts.email.value,'proposed@example.org');
  assert.equal(inactive.services[0].translations.en.detail,'Fictional breakfast in the winter garden');
  assert.equal(inactive.proposedMedia.hero.file,'hero.webp');
  assert.equal(inactive.approved,false);
  const versions=url+'/versions';
  const reviewer=manager.page;
  const capture=async (name,screen=reviewer)=>{
   const output=process.env.FACTORY_VERSION_QA;
   for(const [width,height] of [[1920,1080],[1440,960],[1280,800],[1024,768],[768,1024],[720,900],[673,841],[390,844],[360,740],[344,882],[320,700],[844,390]]){
    await screen.setViewportSize({width,height});
    await screen.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))});
    assert.ok(await screen.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow '+width);
    if(output&&[1440,1280,768,720,390,344,320].includes(width)){
     await mkdir(output,{recursive:true});
     await screen.screenshot({path:join(output,name+'-'+width+'.jpg'),fullPage:true,quality:85});
    }
   }
   await screen.setViewportSize({width:1440,height:960});
  };
  assert.equal((await reviewer.goto(url)).status(),200);
  await reviewer.getByRole('link',{name:'Profile versions'}).click();
  await reviewer.waitForURL(versions);
  assert.equal(await reviewer.locator('.version-spread h2').textContent(),'Revision 5');
  await capture('pending');
  const stagedPhoto=origin+await reviewer.locator('.version-spread img').getAttribute('src');
  assert.equal((await other.page.request.get(stagedPhoto)).status(),403);
  assert.equal((await page.request.get(stagedPhoto)).status(),403);
  const form=await reviewer.locator('.activation-form').evaluate(el=>Object.fromEntries(new FormData(el)));
  const post=(f,from=origin)=>reviewer.request.post(versions,{headers:{Origin:from},form:f,maxRedirects:0});
  Object.assign(form,{reason:'QA review',confirm:'yes'});
  assert.equal((await post({...form,csrf:'incorrect'})).status(),403);
  assert.equal((await post(form,'https://example.org')).status(),403);
  assert.equal((await post({...form,actor:manager.userId})).status(),400);
  const apply=async(name,reason)=>{
   await reviewer.fill('[name=reason]',reason);
   await reviewer.keyboard.press('Tab');
   assert.equal(await reviewer.evaluate(()=>document.activeElement.name),'confirm');
   await reviewer.keyboard.press('Space');
   await reviewer.getByRole('button',{name}).click();
   await reviewer.waitForURL(versions+'?show=current');
  };
  await apply('Accept revision 5','Checked hotel records and photo rights');
  assert.equal((await post(form)).status(),409);
  assert.equal((await page.request.get(stagedPhoto)).status(),200);
  assert.match(await reviewer.locator('.version-data').textContent(),/GEL 610/);
  await capture('accepted');

  await page.getByRole('link',{name:'Rooms & rates'}).click();
  await page.fill('[name=night]','640');
  await page.getByRole('button',{name:'Save proposal'}).click();
  await page.waitForURL('**&updated=6');
  async function propose(n,values,asset=null){
   for(const [key,value] of Object.entries(values)){
    const input=page.locator('[name='+key+']');
    if(key==='terms'||key==='origin')await input.selectOption(value);
    else await input.fill(value);
   }
   if(asset){
    await page.setInputFiles('[name=photo]',join(__dirname,'fixtures/genesis',asset+'.webp'));
    await page.locator('form:has([name=photo]) [name=confirm]').check();
   }
   await page.getByRole('button',{name:'Save proposal'}).click();
   await page.waitForURL('**&updated='+n);
  }
  await page.getByRole('link',{name:'English'}).click();
  await page.getByRole('link',{name:'Hotel story'}).click();
  await propose(7,{value:'Each morning, the scent of warm bread drifts from the courtyard into the reading room.',source:'QA · Hotel editor'});
  await page.getByRole('link',{name:'Edit RU version'}).click();
  await propose(8,{value:'По утрам из внутреннего двора в библиотеку доносится аромат свежего хлеба.',source:'QA · Редактор'});
  await capture('story',page);
  await page.getByRole('link',{name:'Amenities'}).click();
  await propose(9,{name:'Reading room',terms:'included',value:'The library opens onto the courtyard from 8 am until sunset.',source:'QA · Amenities'});
  await page.getByRole('link',{name:'Review changes · 7'}).click();
  assert.match(await page.locator('.inventory-issues').textContent(),/RU copy/);
  assert.equal(await page.getByRole('button',{name:'Request private review'}).count(),0);
  await page.getByRole('link',{name:'Amenities'}).click();
  await page.getByRole('link',{name:'Edit RU version'}).click();
  await propose(10,{name:'Библиотека',terms:'included',value:'Библиотека с выходом во двор открыта с 8 утра до заката.',source:'QA · Удобства'});
  await capture('amenities',page);
  await page.getByRole('link',{name:'Room details'}).click();
  await propose(11,{value:'Tall windows overlook the courtyard.',source:'QA · Rooms'});
  await page.getByRole('link',{name:'Edit RU version'}).click();
  await propose(12,{value:'Высокие окна выходят во внутренний двор.',source:'QA · Номера'});
  await page.locator('.inventory-picker summary').focus();
  await page.keyboard.press('Enter');
  await page.locator('.intake-fields a[href$="category-0"]').click();
  const rights={origin:'original-generated',rights:'Local QA only',source:'QA · Art direction'};
  await propose(13,{...rights,alt:'Fictional terrace at sunset'},'lake');
  const roomPhoto=origin+await page.locator('.intake-crops img').first().getAttribute('src');
  assert.equal((await page.request.get(roomPhoto)).status(),200);
  assert.equal((await other.page.request.get(roomPhoto)).status(),403);
  await capture('category',page);
  await page.getByRole('link',{name:'Photography'}).click();
  await page.getByRole('link',{name:'Hotel logo'}).click();
  await propose(14,{...rights,alt:'Juniper Court QA wordmark'},'juniper-mark');
  await capture('mark',page);
  await page.getByRole('link',{name:'Review changes · 12'}).click();
  assert.equal(await page.locator('.intake-comparison').count(),12);
  await page.check('[name=confirm]');
  await page.getByRole('button',{name:'Request private review'}).click();
  await page.waitForURL('**&updated=15');
  await run('prepare');
  const path15=join(outputRoot,propertyId,'revision-15','review.json');
  const update=JSON.parse(await readFile(path15));
  update.reviewer=manager.userId;
  for(const row of Object.values(update.checks)){
   row.sourceReference='QA independent review';
   if(Object.hasOwn(row,'rightsReference'))row.rightsReference='QA image rights';
   row.checkedAt=Date.now();
  }
  await writeFile(path15,JSON.stringify(update));
  await run('assemble');
  await run('verify-draft');
  const assembled=JSON.parse(await readFile(join(outputRoot,propertyId,'revision-15','profile-draft.json')));
  assert.equal(assembled.content['amenity.0.ru'].terms,'included');
  assert.equal(assembled.content['roomcopy.0.en'].category,'Terrace suite');
  assert.equal(assembled.content['story.ru'].approved,false);
  assert.equal(assembled.proposedMedia['category-0'].category,'Terrace suite');
  assert.equal(assembled.proposedMedia.logo.approved,false);
  await reviewer.goto(versions);
  assert.match(await reviewer.locator('.version-changes').textContent(),/From GEL 610To GEL 640/);
  await apply('Accept revision 15','Revised reference rate');
  assert.match(await reviewer.locator('.version-data').textContent(),/GEL 640/);
  assert.match(await reviewer.locator('.version-data').textContent(),/Библиотека/);
  const categoryURL=origin+await reviewer.locator('[data-slot=category-0] img').getAttribute('src');
  assert.equal((await reviewer.request.get(categoryURL)).status(),200);
  assert.equal((await other.page.request.get(categoryURL)).status(),403);
  assert.equal(await reviewer.locator('.version-identity [data-slot=logo] img').count(),1);
  assert.match(await reviewer.locator('.room-illustrated').textContent(),/Высокие окна/);
  assert.match(await reviewer.locator('.room-illustrated').textContent(),/GEL 640/);
  await capture('localized');
  await reviewer.getByRole('link',{name:'Restore point'}).click();
  await reviewer.getByText('Compare 9 changes').click();
  assert.match(await reviewer.locator('.version-changes').textContent(),/From GEL 640To GEL 610/);
  await capture('restore');
  await apply('Restore revision 5','Return to earlier room rate');
  assert.match(await reviewer.locator('.version-data').textContent(),/GEL 610/);
  assert.doesNotMatch(await reviewer.locator('.version-data').textContent(),/GEL 640/);
  assert.equal(await reviewer.locator('#decisions li').count(),3);
  assert.equal((await reviewer.request.get(categoryURL)).status(),403);
  assert.doesNotMatch(await reviewer.locator('.version-data').textContent(),/Библиотека/);
  await capture('restored');
  await reviewer.getByText('Return to original profile').click();
  await apply('Restore original profile','Close the review');
  assert.equal(await reviewer.locator('.version-spread h2').textContent(),'Original profile');
  assert.equal((await reviewer.request.get(stagedPhoto)).status(),403);
  assert.equal((await other.page.request.get(versions)).status(),403);
  await require('./verify-factory-owner.cjs')({application,session,manager,other,propertyId,page:await page.context().newPage(),url});
  await require('./verify-factory-revenue.cjs')({application,session,manager,other,propertyId,page:await page.context().newPage(),url,get});
  await require('./verify-factory-proposal.cjs')({manager,other,page:await page.context().newPage(),url,get,fixture});
  await require('./verify-factory-quality.cjs')({manager,other,page:await page.context().newPage(),url,get,fixture});
  const historyPath=url+'/history?version='+before.version;
  for(const account of [manager,other]){
   assert.equal((await account.page.request.get(historyPath)).status(),403);
   await assert.rejects(application.execute(account.session.token,{action:'site.history',propertyId,input:{version:1,page:1}}));
  }
  assert.doesNotMatch(await (await manager.page.request.get(url)).text(),/Website history/);
  const historyPage=await page.context().newPage();
  await historyPage.goto(historyPath);
  assert.match(await historyPage.locator('main').innerText(),/Your first draft is saved/);
  await require('./factory-viewport.cjs')(historyPage,process.env.FACTORY_HISTORY_QA,'.mast nav').capture('first');
  await historyPage.close();
  const publishing=url+'/publishing?version='+before.version;
  for(const account of [manager,other]){
   assert.equal((await account.page.request.get(publishing)).status(),403);
  }
  assert.doesNotMatch(await (await manager.page.request.get(url+'/quality?version='+before.version)).text(),/href="[^"]*publishing/);
  await require('./verify-factory-growth.cjs')({manager,other,propertyId,application,url,get});
  const worker=await verifyHospitality();
  await assert.rejects(application.execute(worker.session.token,{action:'growth.history',propertyId}),/Access denied/);
  await application.revokeSession(manager.session.token);
  assert.equal((await reviewer.request.get(url+'/growth?version='+before.version)).status(),403);
  assert.equal((await reviewer.request.get(versions)).status(),403);
  await page.check('[name=confirm]');
  await page.getByRole('button',{name:'Withdraw request'}).click();
  await page.waitForURL('**&updated=16');
  await assert.rejects(run('verify'),/No current request/);
  await assert.rejects(run('verify-draft'),/No current request/);
  await page.getByRole('link',{name:'Photography'}).click();
  const currentPhoto=origin+await page.locator('.intake-crops img').first().getAttribute('src');
  assert.equal((await page.request.get(currentPhoto)).status(),200);
  assert.deepEqual(await get('site.get'),before);
  const review=await (await page.request.get(url+'/profile')).text();
  assert.match(review,/qa-signature@example.org/);
  assert.doesNotMatch(review,/proposed@example.org|winter garden|GEL 610/);
  for(const path of [url+'/intake',url+'/profile',url+'/sections',url+'/website?page=home&version=12',url+'/guest?version=12',url+'/owner?version=12',url+'/staff?version=12',url+'/growth?version=12',url+'/revenue?version=12',url+'/proposal?version=12',url+'/quality?version=12',currentPhoto])assert.equal((await other.page.request.get(path)).status(),403);
  await require('./verify-factory-sections.cjs')({page,other:other.page,origin,url,get,fixture});
  await require('./verify-factory-guest.cjs')({page,other:other.page,url,origin,get,fixture});
  const current=await get('site.get');
  assert.equal((await page.request.get(url+'/quality?version='+before.version)).status(),409);
  await page.goto(url+'/quality?version='+current.version+'&view=pages');
  assert.match(await page.locator('.register li').first().innerText(),/2 unavailable/);
  assert.match(await page.locator('.register li').first().innerText(),/1 link omitted/);
  assert.doesNotMatch(await page.content(),/Terrace suite|Morning in the suite|private receipt/);
  await require('./factory-viewport.cjs')(page,process.env.FACTORY_QUALITY_QA,'.mast nav').capture('withdrawn');
  console.log('PASS · G20 · old version blocked, two withdrawn sources and one omitted link in the reviewed view');
  const history=await get('growth.history');
  assert.equal(history.length,Math.min(12,current.version));
  assert.equal(history[0].version,current.version);
  assert.doesNotMatch(JSON.stringify(history),/"(spec|title|body|created_by|sections)":/);
  assert.equal((await page.request.get(url+'/growth?version='+before.version)).status(),409);
  await page.goto(url+'/growth?version='+current.version);
  assert.equal(await page.locator('img').count(),0);
  await page.locator('nav a[href$=history]').click();
  assert.equal(await page.locator('dl:first-of-type dt').count(),history.length);
  await page.locator('details.series summary').press('Enter');
  assert.ok(await page.locator('details.series dt').first().isVisible());
  console.log('PASS · G16 · '+history.length+' saved versions, withdrawn photo omitted, stale link blocked, no old copy');

  assert.equal((await page.request.get(url+'/revenue?version='+before.version)).status(),409);
  assert.equal((await page.request.get(url+'/staff?version='+before.version)).status(),409);
  assert.equal((await page.request.get(url+'/owner?version='+before.version)).status(),409);
  await page.goto(url+'/owner?version='+current.version);
  assert.equal(await page.locator('.balances').count(),1);
  assert.equal(await page.locator('img').count(),0);
  await page.goto(url+'/owner?version='+current.version+'&view=property');
  assert.doesNotMatch(await page.content(),/qa-signature@example.org|proposed@example.org/);
  assert.deepEqual(await get('site.get'),current);
  console.log('PASS · G14 · stale dashboard denied, withdrawn profile photo omitted, unchanged SiteSpec');
  // Two explicit fixture edits exercise disappearance and return of an actual flag.
  const revision=structuredClone(current);
  revision.pages.find(p=>p.slug==='contact').body='Ask our reception team about directions, accessible arrival options and the best way to reach the hotel.';
  const save=(version,spec)=>application.execute(session.token,{action:'site.save',propertyId,input:{version,spec}});
  await save(current.version,revision);
  await save(current.version+1,current);
  const recent=await get('growth.history');
  assert.equal(recent.length,12);
  assert.ok(recent[0].changes.returned.includes('contact/short_content'));
  assert.ok(recent[1].changes.removed.includes('contact/short_content'));
  await page.goto(url+'/growth?version='+recent[0].version+'&view=history');
  assert.match(await page.locator('main').innerText(),/Returned · contact/);
  assert.doesNotMatch(await page.content(),/accessible arrival options/);
  await require('./factory-viewport.cjs')(page,process.env.FACTORY_GROWTH_QA,'.mast nav').capture('versions');
  console.log('PASS · G16 · removed and returned contact flags after two fixture edits, window bounded at 12 of 14');
  // Disposable load fixture. Copy only an unconfirmed request, with fresh IDs.
  const revenueBefore=await get('owner.revenue');
  execFileSync('docker',[...docker,id,'psql','-X','-U','postgres','-d',db,'-v','ON_ERROR_STOP=1'],{
   input:`INSERT INTO atl_private.reservations(org_id,property_id,room_type_id,arrival,departure,guests,currency,total,quote,channel)
    SELECT r.org_id,r.property_id,r.room_type_id,r.arrival,r.departure,r.guests,r.currency,r.total,r.quote,r.channel
    FROM (SELECT * FROM atl_private.reservations WHERE property_id='${propertyId}' AND status='requested' AND channel='ota' LIMIT 1) r
    CROSS JOIN generate_series(1,501);`});
  const revenueAfter=await get('owner.revenue');
  const pending=s=>s.groups.find(g=>g.status==='requested'&&g.channel==='ota').bookings;
  assert.equal(pending(revenueAfter)-pending(revenueBefore),501);
  assert.equal((await get('owner.snapshot')).reservations.length,500);
  const totals=s=>s.groups.filter(g=>g.status==='confirmed').reduce((n,g)=>n+g.total,0);
  assert.ok(totals(revenueBefore)>0);
  assert.equal(totals(revenueAfter),totals(revenueBefore));
  console.log('PASS · G17 · 501 additional requests leave confirmed totals intact beyond the 500-row owner preview');
  // Start G21 with its own five-minute synthetic profile grant. The earlier
  // viewport sweeps can outlast the initial invitation on a slow QA worker.
  await issue(fixture.dir,300000);
  const oldRelease=await require('./verify-factory-publishing.cjs')({page:await page.context().newPage(),other,url,origin,get,save,
   property,fixture,firstReview,factoryProfiles});
  if(process.env.FACTORY_ACTIVATION_QA){
   const output=process.env.FACTORY_ACTIVATION_QA;
   await mkdir(output,{recursive:true});
   await page.goto(url+'/owner?version=16&view=property');
   await require('./factory-viewport.cjs')(page,output,null).capture('entry');
  }
  const audit=()=>execFileSync('docker',[...docker,id,'psql','-X','-U','postgres','-d',db,'-At','-c',
   `select action from atl_private.audit_events where property_id='${propertyId}' and action like 'site.restored:%' order by created_at`],{encoding:'utf8'}).trim();
  await require('./verify-factory-history.cjs')({page:await page.context().newPage(),url,origin,access,save,fixture,
   other,oldRelease,audit,propertyId});
  // Demote the second synthetic owner after review. An editor may still
  // save an ordinary draft but cannot use the owner recovery command.
  const membership=sql=>execFileSync('docker',[...docker,id,'psql','-X','-U','postgres','-d',db,'-v','ON_ERROR_STOP=1'],{input:sql});
  membership(`INSERT INTO atl_private.memberships(org_id,user_id,role)
    SELECT org_id,'${other.userId}','owner' FROM atl_private.properties WHERE id='${propertyId}'`);
  const initial=await get('site.get');
  const decision={version:initial.version,source:12};
  const compare=await access('site.compare',decision,other.session);
  assert.ok(compare.changed);
  membership(`UPDATE atl_private.memberships SET role='manager',property_id='${propertyId}'
    WHERE user_id='${other.userId}' AND org_id=(SELECT org_id FROM atl_private.properties WHERE id='${propertyId}')`);
  await assert.rejects(access('site.restore',{...decision,confirm:true,stamp:compare.stamp},other.session));
  assert.equal((await other.page.request.get(url+'/history?version='+initial.version)).status(),403);
  assert.deepEqual(await get('site.get'),initial);
  console.log('PASS · G22 · lost ownership after comparison blocks restoration while session remains valid');
  await require('./verify-factory-activation.cjs')({page:await page.context().newPage(),url,origin,access,save,fixture,
   other,property,sql,owner,factoryProfiles,firstReview,issue,application,foundationPool:pools.foundationPool});
  await require('./verify-architect-postgres.cjs')({page:await page.context().newPage(),url,origin,access,fixture,other,property,sql,owner,issue,application,session,foundationPool:pools.foundationPool,factoryProfiles});
  await application.revokeSession(session.token);
  assert.equal((await page.request.get(url+'/activation?version=19')).status(),403);
  assert.equal((await page.request.get(historyPath)).status(),403);
  assert.equal((await page.request.get(publishing)).status(),403);
  for(const path of [url+'/intake',url+'/profile',url+'/sections',url+'/website?page=home&version=12',url+'/guest?version=12',url+'/owner?version=12',url+'/staff?version=12',url+'/growth?version=12',url+'/revenue?version=12',url+'/proposal?version=12',url+'/quality?version=12',currentPhoto])assert.equal((await page.request.get(path)).status(),403);
  await application.revokeSession(other.session.token);
  console.log('PASS · persistent studio · three synthetic identities · onboarding, email, WebP, room and service, inactive assembly, draft verification, manager acceptance, bilingual story, amenities, category photo and copy, logo, two revisions, rollback, baseline reset, withdrawal, unchanged proof, owner boundary and revoked session');
 }finally{
  await browser?.close();
  server?.close();
  await Promise.all(Object.values(pools).map(p=>p.end()));
  await rm(root,{recursive:true,force:true});
 }
}
import('./verify-isolated-db.mjs').then(({verifyIsolatedDB})=>verifyIsolatedDB({afterFixtures:exercise}))
 .then(result=>console.log(JSON.stringify(result))).catch(e=>{console.error(e.message);process.exitCode=1});
