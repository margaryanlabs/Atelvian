// Synthetic fixture only. No outbound communication or public release.
const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const {join,dirname}=require('node:path');
const {writeFile,unlink}=require('node:fs/promises');
module.exports=async function verify({pools,owner,other,manager,sql,application,origin,page,access,url,
 property,fixture,factoryProfiles,before,session}){
 const {createPresentationStore}=await import('../src/presentation-store.mjs');
 const {prepareOfferReview}=await import('../src/factory-profiles.mjs');
 const {reviewedSite,reviewPages,reviewSession,releaseFixture}=await import('./fixtures/genesis/release.mjs');
 const store=createPresentationStore(pools.intakePool);
 const founder=await owner();
 sql(`insert into atl_private.commercial_founders(user_id) values('${founder.userId}')`);
 const crm=(action,propertyId,input)=>application.execute(founder.session.token,{action,propertyId,input});
 const lead=async email=>{
  const requestId=randomUUID();
  await store.save({requestId,hotel:'Juniper Court',name:'QA',size:'medium',goal:'design',email,
   consentScope:'presentation_contact',privacyVersion:'request-v1'});
  await crm('founder.presentation_transition',requestId,{version:1,state:'qualified'});
  await crm('founder.review.v1',requestId,{version:2,revision:0,method:'business_register',country:'GE',city:'Tbilisi',evidence:randomUUID()});
  return requestId;
 };
 const request=await lead('qa-signature@example.org'),wrong=await lead('other@example.org');
 const record=async()=> (await crm('founder.inbox.v1',null,{request})).rows[0];
 await access('billing.enroll');
 await crm('founder.entitlement',property.id,{expectedVersion:0,plan:'professional',state:'trial',
  expiresAt:Date.now()+3600000,evidenceRef:'Private fixture'});
 await access('site.save',{version:before.version,spec:reviewedSite(before)});
 const draft=await access('site.get');
 fixture.review.website=reviewPages(property,draft,Date.now()-100);
 await fixture.save();
 const profile=await factoryProfiles.inspect(property,draft);
 const write=(name,data)=>writeFile(join(fixture.dir,name+'.json'),JSON.stringify(data),{mode:0o600});
 const quality=reviewSession(property,draft,profile,Date.now()-10);
 await write('studio-quality',quality);
 const path=url+'/publishing?version='+draft.version;
 await page.goto(path+'&view=checks');
 assert.equal(await page.locator('textarea').count(),1,await page.innerText('main'));
 await write('studio-release',releaseFixture(JSON.parse(await page.locator('textarea').inputValue()),Date.now()-1));
 await page.goto(path);
 await page.check('[name=confirm]');
 await page.getByText('Stage candidate').click();
 await page.waitForSelector('a[href*="release="]');
 assert.equal(await page.locator('.handoff form').count(),0);
 await page.getByRole('link',{name:'Launch review'}).press('Enter');
 assert.equal(await page.locator('.results article').count(),process.argv[2]==='--information-pilot'?1:3,await page.innerText('main'));
 assert.equal(await page.locator('form').count(),0);
 assert.equal((await manager.page.request.get(page.url())).status(),403);
 assert.equal((await other.page.request.get(page.url())).status(),403);
 assert.doesNotMatch(await page.content(),/PRIVATE TEST|evidenceRef|sourceRef|application\/ld\+json/);
 if(process.argv[2]==='--information-pilot'){
  for(const id of [property.id,property.id.toUpperCase()]){
   const rooms=origin+'/team/'+id+'/rooms';
   assert.equal((await page.request.get(rooms)).status(),403);
   assert.equal((await page.request.post(rooms,{headers:{Origin:origin},form:{action:'pair'}})).status(),403);
  }
  const desk=origin+'/team/'+property.id+'/reservations';
  assert.equal((await page.request.get(desk)).status(),403);
  assert.equal((await page.request.get(origin+'/team/'+property.id.toUpperCase()+'/reservations')).status(),403);
  assert.equal(await page.locator('.answers').count(),0);
  assert.equal(await page.locator('#service-coverage').count(),0);
  assert.doesNotMatch(await page.innerText('main'),/courtyard opens|terrace suite|Commercial terms|price and coverage|Registered rooms|Housekeeping visits/i);
 }else{
  assert.match(await page.innerText('main'),/Term · trial/);
  assert.match(await page.innerText('main'),/Registered rooms/);
  assert.equal(await page.locator('.answers article').count(),7);
  const source=page.locator('.answers article').filter({hasText:'Can I call the hotel?'}).locator('a').first();
  const sourceURL=new URL(await source.getAttribute('href'),origin);
  assert.equal(sourceURL.origin,origin);
  assert.equal(sourceURL.searchParams.get('page'),'contact');
  assert.equal((await page.request.get(sourceURL.href)).status(),200);
  assert.equal((await other.page.request.get(sourceURL.href)).status(),403);
  assert.equal(await page.getByRole('link',{name:'Reconcile rooms and rates'}).count(),1);
  assert.match(await page.innerText('main'),/Commercial review pending/);
 }
 await require('./factory-viewport.cjs')(page,process.env.HANDOFF_QA,'.mast nav').capture('launch');
 console.log('PASS · owner launch review, authorized scope and search preview · 12 sizes');
 const review=url+'/owner?version='+draft.version+'&view=property';
 const checkPage=await page.context().newPage();
 if(process.argv[2]==='--handoff-pilot'){
  const item=await access('commerce.service',{name:'Breakfast for two',category:'dining',unitPrice:6199});
  await page.reload();
  const coverage=page.locator('#service-coverage');
  assert.match(await coverage.innerText(),/Review service offers/);
  assert.doesNotMatch(await coverage.innerText(),/61.99|Breakfast for two/);
  await checkPage.goto(url+'/owner?version='+draft.version);
  assert.match(await checkPage.innerText('main'),/Compare service names and prices/);
  await checkPage.goto(page.url());
  await checkPage.getByRole('link',{name:'Compare services and prices'}).click();
  await checkPage.waitForURL(review+'#services');
  const body=await checkPage.innerText('#services');
  assert.match(body,/Price differs/);
  assert.match(body,/GEL 62.00/);
  assert.match(body,/GEL 61.99/);
  assert.ok(!(await checkPage.content()).includes(item.id));
  for(const person of [manager,other])assert.equal((await person.page.request.get(review)).status(),403);
  await require('./factory-viewport.cjs')(checkPage,process.env.HANDOFF_QA,'.mast nav').capture('service-comparison');
  await checkPage.locator('#services a[href*="/team/"]').click();
  await checkPage.waitForURL(origin+'/team/'+property.id+'/services#catalog');
  await checkPage.locator('#catalog summary').click();
  const edit=checkPage.locator('#catalog details');
  await edit.locator('input[name=price]').fill('62.00');
  await edit.locator('input[name=confirm]').check();
  await require('./factory-viewport.cjs')(checkPage,process.env.HANDOFF_QA,'.desk nav').capture('price-editor');
  await edit.locator('button').click();
  await checkPage.getByText('GEL 62.00',{exact:true}).waitFor();
  await checkPage.goto(review);
  assert.match(await checkPage.innerText('#services'),/Name and price match/);
  await page.reload();
  assert.match(await coverage.innerText(),/Names and prices match/);
  await checkPage.goto(url+'/owner?version='+draft.version);
  assert.doesNotMatch(await checkPage.innerText('main'),/Compare service names and prices/);
  await access('commerce.active',{serviceId:item.id,version:item.version+1,active:false});
  await page.reload();
  assert.match(await coverage.innerText(),/Review service offers/);
  assert.equal(await coverage.locator('li').filter({hasText:'Hidden at the desk'}).locator('strong').innerText(),'1');
  await checkPage.goto(review);
  assert.match(await checkPage.innerText('#services'),/Hidden at the desk/);
  console.log('PASS · owner service price mismatch, desk navigation, hidden offer, foreign denial and 12 sizes');
 }else if(process.argv[2]==='--information-pilot'){
  assert.equal((await checkPage.goto(review)).status(),200);
  assert.equal(await checkPage.locator('#services').count(),0);
  assert.equal((await checkPage.request.get(origin+'/team/'+property.id+'/services')).status(),403);
 }
 await checkPage.close();

 await page.goto(path);
 if(process.argv[2]==='--information-pilot'){
  return await require('./verify-information.cjs')({page,path,origin,other,manager,founder,fixture,application,session});
 }
 if(process.argv[2]==='--inquiry-pilot'){
  return await require('./verify-inquiry.cjs')({page,path,origin,other,manager,founder,access,fixture,application,session,crm,property});
 }
 assert.equal(await page.getByText('Rehearse a stay inquiry').count(),0);
 const offer=await prepareOfferReview(dirname(fixture.dir),fixture.slug,property.id);
 Object.assign(offer.languages.en,{approved:true,source:'Synthetic approval',approvedAt:Date.now()-100});
 await write('studio-offer',offer);
 await page.reload();
 const panel=page.locator('.handoff'),fields=panel.locator('form');
 assert.equal(await fields.count(),1,await page.innerText('main'));
 const capture=require('./factory-viewport.cjs')(page,process.env.HANDOFF_QA,'.mast nav').capture;
 await capture('link');
 const form=await fields.evaluate(el=>Object.fromEntries(new FormData(el)));
 Object.assign(form,{confirm:'yes',request,revision:'1'});
 const post=(patch={})=>page.request.post(path,{headers:{origin},form:{...form,...patch},maxRedirects:0});
 for(const person of [founder,manager,other]){
  assert.equal((await person.page.request.get(path)).status(),403);
  await assert.rejects(application.ownerHandoff(person.session.token,property.id,{},null));
 }
 await assert.rejects(access('owner.handoff',{...form}),/Access denied/);
 assert.equal((await post({csrf:'wrong'})).status(),403);
 assert.equal((await post({mailbox:'other@example.org'})).status(),400);
 assert.equal((await post({request:wrong})).status(),409);
 assert.equal((await post({revision:'2'})).status(),409);
 await fields.locator('[name=request]').fill(request);
 await fields.locator('[name=revision]').fill('1');
 await fields.locator('[name=confirm]').check();
 await fields.locator('button').press('Enter');
 assert.equal(await panel.count(),1,await page.innerText('body'));
 assert.match(await panel.innerText(),/Presentation linked/);
 await capture('linked');
 assert.equal((await post()).status(),409);
 const row=await record();
 assert.ok(row.review.decision.linked);
 const handoffs=()=>crm('founder.inbox.v1',null,{view:'handoffs'});
 assert.deepEqual((await handoffs()).rows.map(r=>r.request_id),[request]);
 await founder.page.goto(origin+'/studio/command');
 await founder.page.getByRole('link',{name:/Owner decisions/}).click();
 await founder.page.waitForURL('**/inbox?view=handoffs');
 await founder.page.locator('article a').click();
 await founder.page.waitForURL('**/inbox?request='+request);
 assert.match(await founder.page.innerText('main'),/Owner linked/);
 assert.ok(!(await founder.page.content()).includes(property.id));
 assert.doesNotMatch(JSON.stringify(row),/example.org|scope|release|studio|USD/);
 assert.ok(!JSON.stringify(row).includes(property.id));
 for(const href of await panel.locator('a').evaluateAll(links=>links.map(a=>a.href))){
  assert.equal((await page.request.get(href)).status(),200);
  assert.equal((await founder.page.request.get(href)).status(),403);
 }
 await unlink(join(fixture.dir,'studio-offer.json'));
 await page.reload();
 assert.match(await panel.innerText(),/Link suspended/);
 assert.equal(await panel.locator('a').count(),0);
 await write('studio-offer',offer);
 await page.reload();
 assert.match(await panel.innerText(),/Presentation linked/);
 const related=await lead('QA-SIGNATURE@example.org');
 await crm('founder.hold.v1',related,{version:2,evidence:randomUUID()});
 await page.reload();
 assert.match(await panel.innerText(),/Link suspended/);
 assert.equal(await panel.locator('a').count(),0);
 assert.equal((await record()).held,true);
 assert.equal((await handoffs()).total,0);
 await crm('founder.withdraw.v1',request,{version:2,evidence:randomUUID()});
 await page.reload();
 assert.match(await panel.innerText(),/Link suspended/);
 await fields.locator('[name=confirm]').check();
 await fields.locator('button').click();
 await page.waitForSelector('.handoff h2:text("Connect a request")');
 assert.equal(sql('select count(*) from atl_private.presentation_handoffs where revoked_at is not null'),'1');
 assert.equal((await post({sequence:'1'})).status(),409);
 assert.equal(await page.getByText('Open candidate').count(),1);
 // Follow the launch finding, preview without writing, then save one
 // reference and rehearse independent review for the new edition.
 await page.goto(path+'&view=launch');
 const answer=page.locator('.answers article').filter({hasText:'What are the breakfast arrangements?'});
 const repair=answer.locator('a');
 const editURL=new URL(await repair.getAttribute('href'),origin);
 assert.equal(editURL.searchParams.get('add'),'restaurant');
 assert.equal(editURL.searchParams.get('version'),String(draft.version));
 assert.equal((await other.page.request.get(editURL.href)).status(),403);
 await repair.click();
 await page.fill('#section-editor [name=title]','Morning table');
 await page.getByRole('button',{name:'Preview changes'}).click();
 await page.waitForSelector('#unsaved');
 assert.match(await page.innerText('#section-sample'),/Morning table/);
 assert.equal((await access('site.get')).version,draft.version);
 const [saveResult]=await Promise.all([page.waitForResponse(r=>r.request().method()==='POST'),page.getByRole('button',{name:'Save section'}).click()]);
 assert.equal(saveResult.status(),303,await page.innerText('h1'));
 await page.waitForSelector('.sb-edit:has-text("Morning table")');
 const revised=await access('site.get');
 assert.equal(revised.version,draft.version+1);
 assert.equal((await page.request.get(editURL.href)).status(),409);
 assert.equal((await page.request.get(path+'&view=launch')).status(),409);
 const reviewPath=url+'/publishing?version='+revised.version;
 await page.goto(reviewPath);
 await page.waitForSelector('h2:text("Access suspended")');
 await page.check('.decision [name=confirm]');
 await page.getByText('Revoke candidate',{exact:true}).click();
 await page.waitForSelector('h2:text("Review required")');
 fixture.review.website=reviewPages(property,revised,Date.now()-100);
 await fixture.save();
 await write('studio-quality',reviewSession(property,revised,await factoryProfiles.inspect(property,revised),Date.now()-10));
 await page.goto(reviewPath+'&view=checks');
 await write('studio-release',releaseFixture(JSON.parse(await page.locator('textarea').inputValue()),Date.now()-1));
 await page.goto(reviewPath);
 await page.check('.decision [name=confirm]');
 await page.getByText('Stage candidate',{exact:true}).click();
 await page.waitForSelector('a[href*="release="]');
 await page.goto(reviewPath+'&view=launch');
 const source=new URL(await answer.locator('a').first().getAttribute('href'),origin);
 assert.ok(source.searchParams.has('release'));
 assert.equal((await other.page.request.get(source.href)).status(),403);
 await page.goto(source.href);
 assert.match(await page.innerText('main'),/Morning table/);
 console.log('PASS · HORIZON placement, preview, draft, stale links, reapproval and staged answer');
 await application.revokeSession(session.token);
 assert.equal((await page.request.get(path)).status(),403);
 console.log('PASS · G19/G21 · private association, identity isolation, replay, approved email, offer withdrawal, consent withdrawal, removal, revoked session and 24 viewport checks');
};
