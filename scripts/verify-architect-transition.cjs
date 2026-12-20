// Disposable PostgreSQL only. V1 pilot or the full GENESIS sequence.
const assert=require('node:assert/strict');
const {dirname,join}=require('node:path');
const {readFile,writeFile,rename,unlink}=require('node:fs/promises');

module.exports=async function verifyTransition({page,url,origin,access,fixture,other,property,sql,foundationPool,factoryProfiles}){
 const {prepareDesignReview}=await import('../src/factory-profiles.mjs');
 const output=process.env.ARCHITECT_TRANSITION_QA;
 const {capture,sizes}=require('./factory-viewport.cjs')(page,output,'.mast nav');
 const id=property.id;
 const post=(p,path,form)=>p.request.post(path,{form,headers:{origin},maxRedirects:0});
 const formOn=p=>p.locator('form[method=post]').evaluate(el=>({...Object.fromEntries(new FormData(el)),confirm:'yes'}));
 const stays=()=>sql(`select to_jsonb(s) from atl_private.stays s where property_id='${id}' order by id`);
 const originalStays=stays();
 const get=()=>access('site.get');
 const draft=await get(),n=draft.version;
 const plan=await access('billing.get');
 const read=()=>Promise.all(['profile.json','studio-review.json','access.json'].map(f=>readFile(join(fixture.dir,f))));
 const files=await read();
 const path=url+'/architect?version='+n+'&page=home&collection=alpine&surface=review';
 const file=join(fixture.dir,'studio-design-alpine.json');
 const approval=await prepareDesignReview(dirname(fixture.dir),fixture.slug,id,'alpine');
 const install=async patch=>{
  await writeFile(file+'.tmp',JSON.stringify({...approval,approved:true,approvedAt:Date.now()-100,
   source:'QA only',expiresAt:Date.now()+180000,...patch}),{mode:0o600});
  await rename(file+'.tmp',file);
 };
 const goto=async path=>assert.equal((await page.goto(path)).status(),200);
 const history=(version,source)=>url+'/history?version='+version+'&source='+source;
 const audit=()=>sql(`select count(*) from atl_private.audit_events where property_id='${id}' and action like 'site.design:${n+1}:%'`);
 // Test a withdrawal after the request has passed HTTP checks but before SQL runs.
 const revokeDuringWait=async(path,form)=>{
  const blocker=await foundationPool.connect();
  try{
   await blocker.query('BEGIN');
   await blocker.query("select pg_advisory_xact_lock(hashtextextended('site:'||$1::text,0))",[id]);
   const waiting=post(page,path,form);
   let queued=false;
   for(let i=0;i<60&&!queued;i++){
    await new Promise(resolve=>setTimeout(resolve,50));
    queued=sql("select count(*) from pg_locks where locktype='advisory' and not granted")==='1';
   }
   assert.ok(queued);
   await unlink(file);
   await blocker.query('COMMIT');
   assert.equal((await waiting).status(),409);
  }finally{await blocker.query('ROLLBACK');blocker.release()}
 };
 await goto(path);
 assert.equal(await page.locator('form').count(),0);
 await capture('restricted');
 await install({});
 await other.page.goto(path);
 assert.equal(await other.page.locator('form').count(),0);
 await assert.rejects(access('site.save',{version:n,spec:{...draft,collection:'alpine'}}));
 await goto(path);
 const old=await formOn(page);
 await install({source:'Updated private authority'});
 assert.equal((await post(page,path,old)).status(),409);
 await goto(path);
 await revokeDuringWait(path,await formOn(page));
 assert.deepEqual(await get(),draft);
 await install({});
 await goto(path);
 await capture('approved');
 await page.setViewportSize({width:320,height:700});
 await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await goto(path);
 const form=await formOn(page);
 const media=await page.locator('.transition img').getAttribute('src');
 // Force a failure inside the write, after the draft function but before commit.
 sql(`alter table atl_private.audit_events add constraint qa_interrupt_design check(action not like 'site.design:${n+1}:%') not valid`);
 try{
  assert.equal((await post(page,path,form)).status(),409);
  assert.equal(audit(),'0');
  assert.deepEqual(await get(),draft);
 }finally{sql('alter table atl_private.audit_events drop constraint qa_interrupt_design')}
 await page.getByRole('checkbox').press('Space');
 await page.getByRole('button',{name:/Save design/}).press('Enter');
 await page.locator('.pair').waitFor({timeout:5000});
 assert.equal(audit(),'1');
 assert.equal((await post(page,path,form)).status(),409);
 assert.equal((await page.request.get(new URL(media,url).href)).status(),404);
 const saved=await get();
 assert.deepEqual(saved,{...draft,version:n+1,collection:'alpine'});
 const projected=await factoryProfiles.inspect(property,saved);
 assert.equal(projected.state,'active');
 assert.equal(projected.reviewedPages,undefined);
 await capture('saved');
 await goto(url+'/website?page=home&version='+saved.version);
 assert.equal(await page.locator('body.alpine').count(),1);
 const alternateMedia=await page.locator('.opening img').first().getAttribute('src');
 assert.equal((await page.request.get(new URL(alternateMedia,url).href)).status(),200);
 await goto(url+'/guest?lang=en&version='+saved.version);
 assert.equal(await page.locator('body.alpine.guide').count(),1);
 // G22 can withdraw the hero while leaving the interior in the G12 gallery.
 // An alternate must never reinstate that hero or substitute another photo.
 const hero=projected.photos.find(p=>p.name===projected.slots.hero);
 const guideImage=page.locator('.stage img');
 assert.equal(await guideImage.count(),hero?1:0);
 if(hero)assert.equal(await guideImage.getAttribute('src'),hero.url);
 else assert.equal(await page.locator('img[src*="villa.webp"]').count(),0);
 await unlink(file);
 assert.equal((await page.request.get(new URL(alternateMedia,url).href)).status(),404);
 assert.equal((await page.request.get(url+'/architect?version='+saved.version)).status(),403);
 const undo=history(n+1,n);
 await goto(undo);
 await capture('restore');
 const recovery=await formOn(page);
 assert.equal((await post(page,undo,recovery)).status(),303);
 assert.equal((await post(page,undo,recovery)).status(),409);
 assert.deepEqual(await get(),{...draft,version:n+2});
 assert.equal((await factoryProfiles.inspect(property,await get())).state,'active');
 const redo=history(n+2,n+1);
 await goto(redo);
 assert.equal(await page.locator('form').count(),0);
 await capture('withdrawn');
 const comparison=await access('site.compare',{version:n+2,source:n+1});
 await assert.rejects(access('site.restore',{version:n+2,source:n+1,confirm:true,stamp:comparison.stamp}));
 await install({});
 await goto(redo);
 await revokeDuringWait(redo,await formOn(page));
 assert.equal((await get()).version,n+2);
 await install({});
 await goto(redo);
 assert.equal((await post(page,redo,await formOn(page))).status(),303);
 assert.deepEqual(await get(),{...saved,version:n+3});
 await goto(history(n+3,n));
 assert.equal((await post(page,history(n+3,n),await formOn(page))).status(),303);
 assert.deepEqual(await get(),{...draft,version:n+4});
 assert.deepEqual(await read(),files);
 assert.deepEqual(await access('billing.get'),plan);
 assert.equal(stays(),originalStays);
 console.log('PASS · ARCHITECT transition · '+sizes.length+' sizes, alternate permission, interrupted audit, lock-time withdrawals, replay, G12/G13, denied and approved G22 recovery, unchanged files, plan and stays');
};
