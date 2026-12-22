// Runs only after the isolated database and TLS Studio have been created.
const assert=require('node:assert/strict');
const {dirname,join}=require('node:path');
const {writeFile,unlink}=require('node:fs/promises');
module.exports=async function verifyActivation({page,url,origin,access,save,fixture,other,property,sql,owner,factoryProfiles,firstReview,issue,application,foundationPool}){
 const {prepareOfferReview}=await import('../src/factory-profiles.mjs');
 const {reviewSession}=await import('./fixtures/genesis/release.mjs');
 const output=process.env.FACTORY_ACTIVATION_QA;
 const {capture,sizes}=require('./factory-viewport.cjs')(page,output,'.mast nav');
 const id=property.id,write=(name,record)=>writeFile(join(fixture.dir,name),JSON.stringify(record),{mode:0o600});
 const audit=()=>sql(`select action from atl_private.audit_events where property_id='${id}' and action like 'billing.enrolled:%'`);
 const enter=name=>page.getByRole('link',{name,exact:true}).press('Enter');
 const formOn=p=>p.locator('form').evaluate(el=>({...Object.fromEntries(new FormData(el)),confirm:'yes'}));
 const post=(p,path,form,from=origin)=>p.request.post(path,{form,headers:{origin:from},maxRedirects:0});
 const first=await access('site.get'),old=url+'/activation?version='+first.version;
 Object.assign(fixture.review,firstReview);
 await fixture.save();
 await issue(fixture.dir,300000);
 const outsider=await owner();
 for(const account of [other,outsider]){
  assert.equal((await account.page.request.get(old)).status(),403);
  assert.equal((await account.page.request.get(old+'&view=checks')).status(),403);
 }
 const second=await owner();
 sql(`insert into atl_private.memberships(org_id,user_id,role)
  select org_id,'${second.userId}','owner' from atl_private.properties where id='${id}'`);
 await second.page.goto(old);
 const decision=await formOn(second.page);
 sql(`update atl_private.memberships set role='manager',property_id='${id}' where user_id='${second.userId}'
  and org_id=(select org_id from atl_private.properties where id='${id}')`);
 assert.equal((await post(second.page,old,decision)).status(),403);
 await page.goto(old);
 const stale=await formOn(page);
 await save(first.version,first);
 assert.equal((await post(page,old,stale)).status(),409);
 const draft=await access('site.get'),path=url+'/activation?version='+draft.version;
 await page.goto(url+'/owner?version='+draft.version+'&view=property');
 await enter('Activation');
 await page.waitForURL(path);
 const initial=await formOn(page);
 // Rotate the invitation while the owner decision waits for the site lock.
 const blocker=await foundationPool.connect();
 try{
  await blocker.query('BEGIN');
  await blocker.query("select pg_advisory_xact_lock(hashtextextended('site:'||$1::text,0))",[id]);
  const waiting=post(page,path,initial);
  let queued=false;
  for(let i=0;i<40&&!queued;i++){
   await new Promise(resolve=>setTimeout(resolve,50));
   queued=sql("select count(*) from pg_locks where locktype='advisory' and not granted")==='1';
  }
  assert.ok(queued);
  await issue(fixture.dir,300000);
  await blocker.query('COMMIT');
  assert.equal((await waiting).status(),409);
 }finally{await blocker.query('ROLLBACK');blocker.release()}
 assert.equal((await post(page,path,initial)).status(),409);
 fixture.review.inventory.approved=false;
 await fixture.save();
 await page.reload();
 assert.equal(await page.locator('form').count(),0);
 await capture('blocked');
 fixture.review.inventory.approved=true;
 await fixture.save();
 const response=await page.reload();
 assert.equal(response.headers()['cache-control'],'no-store');
 assert.match(response.headers()['x-robots-tag'],/noindex/);
 assert.match(response.headers()['content-security-policy'],/form-action 'self'/);
 await capture('preview');
 const form=await formOn(page);
 for(const arg of ['&view=plans','&plan=active','&version=2','&view=checks&view=checks'])
  assert.equal((await page.request.get(path+arg)).status(),400);
 for(const input of [{confirm:'no'},{plan:'starter'},{state:'active'},{actor:id},{version:'20'}])
  assert.equal((await post(page,path,{...form,...input})).status(),400);
 assert.equal((await post(page,path,{...form,csrf:'bad'})).status(),403);
 assert.equal((await post(page,path,form,'https://other.example.org')).status(),403);
 assert.equal((await post(page,path,{...form,stamp:'obsolete'})).status(),409);
 assert.equal((await post(page,path+'&view=checks',form)).status(),400);
 const command={recheck:async()=>true,version:draft.version,confirm:true,scope:form.stamp,expiresAt:Date.now()+60000};
 for(const change of [{version:first.version},{expiresAt:Date.now()-1},{plan:'professional'}])
  await assert.rejects(access('billing.enroll',{...command,...change}));
 assert.equal((await access('billing.get')).enrolled,false);
 assert.equal(audit(),'');
 await page.setViewportSize({width:320,height:700});
 await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await page.locator('[type=checkbox]').press('Space');
 await page.getByRole('button',{name:'Register preview'}).press('Enter');
 await page.getByRole('heading',{name:'Preview registered'}).waitFor();
 assert.equal(await page.locator('form').count(),0);
 assert.equal((await access('billing.get')).enrolled,true);
 assert.equal((await post(page,path,form)).status(),409);
 await access('billing.enroll');
 assert.equal(audit(),'billing.enrolled:'+draft.version+':'+form.stamp);
 await capture('enrolled');
 const founder=await owner();
 sql(`insert into atl_private.commercial_founders(user_id) values('${founder.userId}')`);
 const assign=(expectedVersion,plan,state,who=founder.session)=>access('founder.entitlement',
  {expectedVersion,plan,state,expiresAt:Date.now()+3600000,evidenceRef:'PRIVATE COMMERCIAL REF'},who);
 await assert.rejects(access('founder.entitlement_audit'));
 await assert.rejects(access('founder.entitlement',{plan:'professional',state:'active',expectedVersion:0,
  expiresAt:Date.now()+3600000,evidenceRef:'PRIVATE TEST'}));
 await assign(0,'starter','trial');
 await page.reload();
 assert.match(await page.locator('main').innerText(),/exceeds the plan by 8 rooms/);
 await capture('trial');
 const daily=await page.context().newPage();
 const overview=url+'/owner?version='+draft.version;
 const checklist=daily.locator('#onboarding ul');
 const openTask=label=>checklist.getByRole('link',{name:label}).press('Enter');
 await daily.goto(overview);
 assert.match(await checklist.innerText(),/The hotel has .* rooms. The plan covers up to/);
 await require('./factory-viewport.cjs')(daily,output,'.mast nav').capture('onboarding');
 for(const [label,anchor] of [['Facts reviewed','check-facts'],['Media reviewed','check-rights']]){
  await openTask(label);
  await daily.waitForURL('**#'+anchor);
  assert.equal(await daily.locator(':target').getAttribute('id'),anchor);
  await daily.goto(overview);
 }
 await openTask('Plan covers this hotel');
 await daily.waitForURL(path);
 assert.equal(await daily.locator('form').count(),0);
 await assign(1,'professional','active');
 await assert.rejects(assign(1,'professional','suspended'));
 const grant=await prepareOfferReview(dirname(fixture.dir),fixture.slug,id);
 Object.assign(grant.languages.en,{approved:true,source:'QA only',approvedAt:Date.now()-100});
 await write('studio-offer.json',grant);
 const profile=await factoryProfiles.inspect(property,draft);
 await write('studio-quality.json',reviewSession(property,draft,profile,Date.now()-10));
 await page.reload();
 assert.match(await page.locator('main').innerText(),/Plan active/);
 await capture('active');
 await enter('Review activation checks');
 await page.waitForURL('**view=checks');
 assert.equal(await page.locator('form').count(),0);
 const review=JSON.parse(await page.locator('textarea').inputValue());
 assert.ok(review.checks.operations);
 for(const row of Object.values(review.checks))Object.assign(row,{approved:true,checkedAt:Date.now()-1,evidence:'PRIVATE QA REF'});
 assert.equal(review.schemaVersion,2);
 assert.equal(review.checks.price.monthly,null);
 assert.equal(review.checks.planFit.modules,null);
 assert.match(await page.innerText('.comparison'),/USD 499[\s\S]*USD 49[\s\S]*USD 1,087/);
 await enter('Hotel proposal');
 await enter('Check price and modules');
 await page.waitForURL('**view=checks');
 Object.assign(review.checks.price,{currency:'USD',setup:499,monthly:50});
 Object.assign(review.checks.planFit,{plan:'professional',modules:['website','operations']});
 await write('studio-activation.json',review);
 await page.reload();
 assert.equal(await page.locator('.checks section').last().getByText('Pending',{exact:true}).count(),2);
 await daily.goto(overview);
 for(const [label,key] of [['Agreed setup and monthly price','price'],['Proposal covers','planFit']]){
  await openTask(label);
  await daily.waitForURL('**#operator-'+key);
  assert.match(await daily.innerText(':target'),/Pending/);
  await daily.getByRole('link',{name:'Owner onboarding'}).press('Enter');
  await daily.waitForURL('**#onboarding');
  assert.equal(await daily.locator(':target').getAttribute('id'),'onboarding');
 }
 review.checks.price.monthly=49;
 review.checks.planFit.modules.push('commerce','reservations');
 await write('studio-activation.json',review);
 await page.reload();
 assert.match(await page.locator('.intro').innerText(),/All listed checks/);
 assert.doesNotMatch(await page.content(),/PRIVATE|studio-activation|qa-signature@|monthlyUsd|bookingUrl|csrf/);
 await daily.goto(overview);
 assert.equal(await checklist.locator('[href*="#operator-"]').count(),0);
 assert.match(await daily.innerText('main'),/USD 1,087/);
 assert.match(await daily.innerText('main'),/Registered rooms and rates/);
 assert.doesNotMatch(await daily.content(),/PRIVATE QA REF|PRIVATE COMMERCIAL REF|Private checks complete/);
 await daily.getByText('Compare registered rooms',{exact:true}).click();
 await daily.waitForURL('**#inventory');
 await daily.getByText('Inventory review',{exact:true}).waitFor();
 await capture('checks');
 await page.locator('summary').press('Enter');
 await capture('operator');
 await unlink(join(fixture.dir,'studio-offer.json'));
 await daily.goto(url+'/owner?version='+draft.version);
 assert.match(await daily.innerText('main'),/No current approved proposal/);
 assert.doesNotMatch(await daily.innerText('main'),/USD 1,087/);
 await openTask('Current proposal');
 await daily.waitForURL('**/proposal?**');
 assert.equal(await daily.locator('#investment').count(),0);
 await daily.close();
 console.log('PASS · owner checklist at 12 sizes, plan capacity, keyboard navigation to quality and agreement, return and current inventory');
 console.log('PASS · verified owner terms, operational mismatch and offer withdrawal');
 await page.reload();
 assert.equal(await page.locator('textarea').count(),0);
 assert.doesNotMatch(await page.locator('.intro').innerText(),/All listed checks/);
 await write('studio-offer.json',grant);
 // Observe a real expiry through MERIDIAN's database clock.
 const expiry=Date.now()+2200;
 await access('founder.entitlement',{plan:'professional',state:'trial',expectedVersion:2,
  expiresAt:expiry,evidenceRef:'PRIVATE TERM'},founder.session);
 await new Promise(resolve=>setTimeout(resolve,Math.max(0,expiry-Date.now()+100)));
 assert.equal((await access('billing.get')).effectiveState,'expired');
 await page.goto(path);
 assert.match(await page.locator('main').innerText(),/Plan expired/);
 assert.equal(await page.locator('form').count(),0);
 await capture('expired');
 await enter('Checks');
 await page.waitForURL('**view=checks');
 await assign(3,'professional','suspended');
 await page.reload();
 assert.equal(await page.locator('textarea').count(),0);
 await enter('Plan');
 await page.waitForURL(path);
 assert.match(await page.locator('main').innerText(),/Plan suspended/);
 assert.equal(await page.locator('form').count(),0);
 await capture('suspended');
 const events=await access('founder.entitlement_audit',{},founder.session);
 assert.deepEqual(events.map(x=>x.version),[4,3,2,1]);
 assert.deepEqual(await access('site.get'),draft);
 await unlink(join(fixture.dir,'access.json'));
 assert.equal((await page.request.get(path)).status(),403);
 assert.equal((await post(page,path,form)).status(),403);
 assert.equal(audit(),'billing.enrolled:'+draft.version+':'+form.stamp);
 // The Foundation operation also has to serialize two independent requests.
 const onboarding=await access('hotel.onboard',{requestKey:require('node:crypto').randomUUID(),confirmDraft:true,
  dna:{...property.dna,name:'Second courtyard'},collection:'signature'},outsider.session);
 const secondId=onboarding.property.id;
 assert.notEqual(secondId,id);
 const enroll=()=>application.execute(outsider.session.token,{propertyId:secondId,action:'billing.enroll',
  input:{...command,version:1,expiresAt:Date.now()+60000,scope:'a'.repeat(64)}});
 await assert.rejects(access('billing.enroll',command,outsider.session));
 const pair=await Promise.allSettled([enroll(),enroll()]);
 assert.equal(pair.filter(r=>r.status==='fulfilled').length,1);
 assert.equal(sql(`select count(*) from atl_private.audit_events where property_id='${secondId}' and action like 'billing.enrolled:%'`),'1');
 assert.equal((await access('billing.get')).state,'suspended');
 await page.close();
 console.log('PASS · G23 · '+sizes.length+' sizes, private enrollment, independent founder audit, plan limits and expiry, approval loss, invitation rotation during lock wait and revocation, role loss, CSRF, stale draft, replay and concurrent enrollment');
};
