// Only the disposable TLS identity harness can mount this synthetic workflow.
const assert=require('node:assert/strict');
const frames=require('./factory-viewport.cjs');
module.exports=async function verify({mount,login,browser,origin,sql,pools}){
 const context=await browser.newContext({ignoreHTTPSErrors:true,reducedMotion:'reduce'});
 await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
 const page=await context.newPage();
 page.setDefaultTimeout(8000);
 const request=origin+'/request-demo',inbox=origin+'/studio/inbox';
 await page.goto(request);
 assert.equal(await page.locator('form').count(),0);
 let permitted=false;
 const {presentationGuard}=await import('../src/presentation-budget.mjs');
 // Independent workers share the same PostgreSQL minute. Retry the test
 // once if the clock crossed a boundary during the concurrent requests.
 const capacity=5;
 const worker=()=>presentationGuard(pools.budgetPool,capacity,()=>true);
 const workers=[worker(),worker()];
 // Simulate configuration drift on disposable credentials, without
 // changing the application or trusting separate pool object identities.
 const deny=async(change,restore)=>{
  sql(change);
  try{await assert.rejects(worker()({}),/isolation required/)}
  finally{sql(restore)}
  assert.equal(sql('select count(*) from atl_private.presentation_budget'),'0');
 };
 await deny('grant atl_intake_executor to qa_factory_budget','revoke atl_intake_executor from qa_factory_budget');
 await deny('grant usage on schema atl_private to qa_factory_budget','revoke usage on schema atl_private from qa_factory_budget');
 await deny('grant select(email) on atl_private.presentation_requests to atl_budget_executor',
  'revoke select(email) on atl_private.presentation_requests from atl_budget_executor');
 await deny('alter table atl_private.presentation_requests no force row level security',
  'alter table atl_private.presentation_requests force row level security');
 console.log('PASS · budget login overlap, direct schema usage, column privilege and RLS drift rejected');
 const minute=()=>sql("select floor(extract(epoch from clock_timestamp())/60)");
 for(let n=0;n<2;n++){
  sql('truncate atl_private.presentation_budget');
  const start=minute();
  const race=await Promise.all(Array.from({length:12},(_,i)=>workers[i%2]({})));
  const afterRestart=await worker()({});
  const changed=await presentationGuard(pools.budgetPool,99,()=>true)({});
  if(start!==minute()&&!n)continue;
  assert.equal(race.filter(Boolean).length,capacity);
  assert.equal(afterRestart,false);
  assert.equal(changed,false);
  assert.equal(sql('select used from atl_private.presentation_budget'),'5');
  break;
 }
 sql('truncate atl_private.presentation_budget');
 const config={attemptsPerMinute:20,allowRequest:async()=>permitted,privacyApproved:true,privacyPage:()=>'<p>Local QA only</p>'};
 mount(config);
 const founder=await login('founder@example.invalid');
 assert.equal((await founder.page.goto(inbox)).status(),403);
 sql(`insert into atl_private.commercial_founders(user_id) values('${founder.user.id}')`);
 await page.goto(origin+'/pricing');
 const cta=page.locator('a[href="/request-demo"]:visible').first();
 await cta.press('Enter');
 await page.waitForURL(request);
 const exercise=async(status)=>{
  for(const [key,val] of Object.entries({name:'Fictional Owner',hotel:'Juniper Court',email:'guest@example.invalid'}))
   await page.fill('[name='+key+']',val);
  await page.selectOption('[name=size]','medium');
  await page.selectOption('[name=goal]','design');
  await page.check('[name=consent]');
  const form=await page.locator('form').evaluate(el=>Object.fromEntries(new FormData(el)));
  const posted=page.waitForResponse(r=>r.url()===request&&r.request().method()==='POST');
  await page.getByRole('button',{name:/Request a presentation/}).press('Enter');
  const response=await posted;
  assert.equal(response.request().headers().origin,origin);
  assert.equal(response.status(),status);
  assert.equal(response.headers()['referrer-policy'],'same-origin');
  await page.waitForSelector(status===201?'.welcome-receipt':'[role=alert]');
  assert.doesNotMatch(await page.content(),/guest@example|Fictional Owner|Juniper Court/);
  return form;
 };
 const capture=frames(page,process.env.FLAGSHIP_INTAKE_QA,null).capture;
 await capture('request');
 const blocked=await exercise(429);
 assert.equal(sql('select count(*) from atl_private.presentation_requests'),'0');
 assert.equal(sql('select count(*) from atl_private.presentation_budget'),'0');
 permitted=true;
 const post=(form,from=origin)=>page.request.post(request,{headers:{Origin:from},form});
 assert.equal((await post(blocked,'null')).status(),403);
 assert.equal((await post(blocked,'https://other.invalid')).status(),403);
 assert.equal((await post({...blocked,consent:'no'})).status(),400);
 sql('grant atl_commercial_executor to qa_factory_intake');
 try{assert.equal((await post(blocked)).status(),503)}
 finally{sql('revoke atl_commercial_executor from qa_factory_intake')}
 assert.equal(sql('select count(*) from atl_private.presentation_requests'),'0');
 const saved=await exercise(201);
 await capture('receipt');
 assert.equal((await post(saved)).status(),201);
 assert.equal(sql('select count(*) from atl_private.presentation_requests'),'1');
 assert.equal((await page.request.get(inbox)).status(),401);
 mount(config);
 const review=founder.page;
 sql('grant atl_budget_executor to qa_factory_commercial');
 try{assert.equal((await review.goto(inbox)).status(),403)}
 finally{sql('revoke atl_budget_executor from qa_factory_commercial')}
 console.log('PASS · intake credential overlap blocked before writing, founder overlap denied before reads');
 assert.equal((await review.goto(inbox)).status(),200);
 await review.getByRole('link',{name:/Review Juniper Court/}).click();
 assert.equal(await review.locator('article').count(),1);
 assert.equal(await review.inputValue('[name=request]'),saved.requestId);
 assert.doesNotMatch(await review.content(),/guest@example|Fictional Owner/);
 await review.check('[name=confirm]');
 await review.getByText('Qualify request').click();
 await review.waitForSelector('.status:text("Qualified")');
 // Exhaust the shared limit on the isolated database, then recompose.
 for(let n=0;n<2;n++){
  const start=minute();
  sql("update atl_private.presentation_budget set minute_start=date_bin('1 minute',clock_timestamp(),timestamptz 'epoch'),used=capacity");
  mount(config);
  const limited=await post(saved);
  if(start!==minute()&&!n)continue;
  assert.equal(limited.status(),429);
  break;
 }
 console.log('PASS · presentation budget · 12 concurrent attempts, 5 accepted, changed configuration and restart denied, browser 429');
 mount();
 assert.equal((await post(saved)).status(),503);
 assert.equal((await review.goto(inbox)).status(),404);
 assert.equal(sql("select count(*) from atl_private.presentation_requests where state='qualified'"),'1');
 console.log('PASS · Flagship pricing CTA → form → 429 retry → 201 → PostgreSQL → authenticated founder qualification · replay, origin, isolation, restart, disable and 24 viewport checks');
};
