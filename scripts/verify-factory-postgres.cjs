// Explicit disposable QA only. Synthetic upstream actors, real PostgreSQL sessions,
// persistent dispatcher, TLS studio and Chromium. No external identity or DB URL.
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
const {chromium}=require('playwright');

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
 const {createFactoryIntake}=await import('../src/factory-intake.mjs');
 const {createFactoryProfiles}=await import('../src/factory-profiles.mjs');
 const {fixtureProfile}=await import('./fixtures/genesis/profile.mjs');
 const root=await mkdtemp(join(tmpdir(),'genesis-db-'));
 const pools={};
 let browser,server,studio;
 try{
  for(const role of ['identity','foundation','operations']){
   const user='qa_factory_'+role;
   execFileSync('docker',[...docker,id,'psql','-X','-U','postgres','-d',db,'-v','ON_ERROR_STOP=1'],{
    input:`CREATE ROLE ${user} LOGIN NOINHERIT NOBYPASSRLS; GRANT atl_${role}_executor TO ${user};`});
   const pool=new Pool({user,database:db,host:'127.0.0.1',port:5432,ssl:false,max:2,
    connectionTimeoutMillis:8000,query_timeout:8000,stream:()=>localStream(id)});
   pools[role+'Pool']=pool;
   const {rows}=await pool.query('SELECT current_user AS actor, current_database() AS db');
   assert.deepEqual(rows,[{actor:user,db}]);
  }
  const application=createPersistentApplication(pools);
  const cookies=createSessionCookies({key:randomBytes(32).toString('base64url')});
  const key=join(root,'key.pem'),cert=join(root,'cert.pem');
  execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=localhost','-keyout',key,'-out',cert],{stdio:'ignore'});
  const app=createServer({privateStudio:(req,res)=>studio(req,res)});
  server=tls({key:await readFile(key),cert:await readFile(cert)},app.listeners('request')[0]);
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const origin='https://127.0.0.1:'+server.address().port;
  const deps={origin,application,resolveSession:cookies.resolveStaffSession,newRequestId:randomUUID};
  studio=createPrivateStudio(deps);
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'});
  async function owner(){
   const session=await application.issueVerifiedActor({userId:randomUUID()},600);
   const sealed=cookies.set('staff',{raw:session.token,csrf:randomBytes(32).toString('base64url')},session.expiresAt);
   const [name,value]=sealed.split(';')[0].split('=');
   const context=await browser.newContext({ignoreHTTPSErrors:true,reducedMotion:'reduce'});
   await context.addCookies([{url:origin,name,value,secure:true,httpOnly:true,sameSite:'Lax'}]);
   await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
   const page=await context.newPage();
   page.setDefaultTimeout(10000);
   return {session,page};
  }
  const {session,page}=await owner(),other=await owner();
  assert.equal((await page.goto(origin+'/studio')).status(),200);
  for(const [k,v] of Object.entries({name:'Juniper Court',city:'Tbilisi',country:'GE',currency:'GEL',timezone:'Asia/Tbilisi',roomCount:'18'}))await page.fill('[name='+k+']',v);
  await page.selectOption('[name=collection]','signature');
  await page.check('[name=confirm]');
  await page.click('button[type=submit]');
  await page.waitForURL('**/studio/project/*',{waitUntil:'domcontentloaded'});
  const url=page.url(),propertyId=url.split('/').at(-1);
  const get=action=>application.execute(session.token,{action,propertyId});
  const property=await get('hotel.get');
  assert.equal(property.dna.name,'Juniper Court');
  const before=await get('site.get');
  const collectionRoot=join(root,'collection');
  await mkdir(collectionRoot,{mode:0o700});
  const now=Date.now(),fixture=await fixtureProfile(collectionRoot,property,'signature',now);
  const factoryProfiles=createFactoryProfiles({root:collectionRoot,bindings:[fixture.binding]});
  const intakeRoot=join(root,'intake');
  await mkdir(join(intakeRoot,propertyId),{recursive:true,mode:0o700});
  const factoryIntake=createFactoryIntake({root:intakeRoot,propertyIds:[propertyId]});
  studio=createPrivateStudio({...deps,factoryProfiles,factoryIntake});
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
  const outputRoot=join(root,'offline');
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
  evidence.reviewer='Synthetic QA reviewer';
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
  await page.check('[name=confirm]');
  await page.getByRole('button',{name:'Withdraw request'}).click();
  await page.waitForURL('**&updated=6');
  await assert.rejects(run('verify'),/No current request/);
  await assert.rejects(run('verify-draft'),/No current request/);
  await page.getByRole('link',{name:'Photography'}).click();
  const currentPhoto=origin+await page.locator('.intake-crops img').first().getAttribute('src');
  assert.equal((await page.request.get(currentPhoto)).status(),200);
  assert.deepEqual(await get('site.get'),before);
  const review=await (await page.request.get(url+'/profile')).text();
  assert.match(review,/qa-signature@example.org/);
  assert.doesNotMatch(review,/proposed@example.org|winter garden|GEL 610/);
  for(const path of [url+'/intake',url+'/profile',currentPhoto])assert.equal((await other.page.request.get(path)).status(),403);
  await application.revokeSession(session.token);
  for(const path of [url+'/intake',url+'/profile',currentPhoto])assert.equal((await page.request.get(path)).status(),403);
  await application.revokeSession(other.session.token);
  console.log('PASS · persistent studio · two synthetic identities · onboarding, email, WebP, room and service, inactive assembly, draft verification, withdrawal, unchanged proof, owner boundary and revoked session');
 }finally{
  await browser?.close();
  server?.close();
  await Promise.all(Object.values(pools).map(p=>p.end()));
  await rm(root,{recursive:true,force:true});
 }
}
import('./verify-isolated-db.mjs').then(({verifyIsolatedDB})=>verifyIsolatedDB({afterFixtures:exercise}))
 .then(result=>console.log(JSON.stringify(result))).catch(e=>{console.error(e.message);process.exitCode=1});
