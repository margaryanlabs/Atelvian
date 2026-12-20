// Disposable PostgreSQL fixture only. No API evidence or external transport.
const assert=require('node:assert/strict');
module.exports=async function verifyGrowth({manager,other,propertyId,application,url,get}){
 const page=await manager.page.context().newPage(),output=process.env.FACTORY_GROWTH_QA;
 if(output)await require('node:fs/promises').mkdir(output,{recursive:true});
 const {capture,sizes}=require('./factory-viewport.cjs')(page,output,'.mast nav');
 const before=await get('site.get');
 const read=token=>application.execute(token,{propertyId,action:'growth.history'});
 await assert.rejects(read(other.session.token),/Access denied/);
 assert.deepEqual(await read(manager.session.token),await get('growth.history'));
 await page.goto(url+'/report');
 await capture('before');
 await page.goto(url);
 await page.getByRole('link',{name:'Growth Observatory'}).press('Enter');
 const path=url+'/growth?version='+before.version;
 assert.equal(page.url(),path+'&view=overview');
 const response=await page.request.get(path);
 assert.equal(response.status(),200);
 assert.match(response.headers()['cache-control'],/no-store/);
 assert.match(response.headers()['content-security-policy'],/form-action 'none'/);
 assert.equal(await page.locator('main img').count(),1);
 for(const view of ['overview','aurora','horizon','actions','history']){
  await page.locator('.mast nav a[href$="view='+view+'"]').press('Enter');
  assert.equal(await page.locator('form,script,iframe').count(),0);
  assert.doesNotMatch(await page.locator('main').innerText(),/GEL 610|qa-signature@|undefined|NaN|\bnull\b/);
  if(view==='horizon'){
   assert.match(await page.locator('main').innerText(),/No provider observations/);
   await page.locator('summary').press('Enter');
   assert.equal(await page.locator('details li').count(),16);
  }
  if(view==='actions')assert.ok(await page.locator('.plan li').count()>0);
  if(view==='history')assert.match(await page.locator('main').innerText(),/First draft in this window/);
  await capture(view);
 }
 for(const suffix of ['&view=constructor','&view=history&view=overview','&version=1','&hotel=another'])
  assert.equal((await page.request.get(path+suffix)).status(),400);
 assert.equal((await page.request.post(path)).status(),405);
 assert.equal((await other.page.request.get(path+'&view=history')).status(),403);
 await page.goto(path+'&view=aurora');
 await page.locator('.issue a').first().click();
 assert.equal(await page.locator('#page-editor').count(),1);
 assert.deepEqual(await get('site.get'),before);
 await page.close();
 console.log('PASS · G16 · manager, owner, unrelated account, read-only navigation, report and five views · '+sizes.length+' viewport sizes');
};
