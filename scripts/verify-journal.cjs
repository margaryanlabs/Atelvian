const assert=require('node:assert/strict');
const {join}=require('node:path');
const {randomUUID}=require('node:crypto');
const frames=require('./factory-viewport.cjs');

module.exports=async function journal({page,url,fixture,origin,manager,other,access}){
 const {reviewedSite}=await import('./fixtures/genesis/release.mjs');
 const {issue}=await import('../src/private-collection/hotels.mjs');
 const {roomEditions}=await import('../src/design-library.mjs');
 const {journalPath,roomPath}=await import('../src/design-library-view.mjs');
 const output=process.env.JOURNAL_QA;
 const {sizes}=frames(page);
 for(const row of Object.values(fixture.review.content))Object.assign(row,{approved:true,approvedAt:Date.now()-1,source:'Fictional QA'});
 await fixture.save();
 await issue(fixture.dir,300000);
 const spec=reviewedSite(await access('site.get'));
 const section=(kind,title,extra={})=>({id:randomUUID(),kind,title,hidden:false,...extra});
 spec.pages[1].sections=[
  section('rooms','Choose your room'),
  section('feature','A garden retreat',{body:'Settle into the shade beside the pool.',subject:'hero'}),
  section('feature','Evening light',{body:'The last of the sun reaches the water.',subject:'exterior'}),
  section('services','During your stay')
 ];
 spec.pages[0].sections=[section('story','Our story')];
 await access('site.save',{version:1,spec});
 const go=async path=>assert.equal((await page.goto(path)).status(),200);
 const path=url+'/architect?version=2&page=rooms&surface=library';
 await go(url+'/website?page=rooms&version=2');
 assert.equal(await page.locator('.inventory article').count(),3);
 if(output)for(const [width,height] of sizes.filter(([w])=>[1440,390].includes(w))){
  await page.setViewportSize({width,height});
  await page.evaluate(()=>Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()})));
  await page.screenshot({path:join(output,'classic-'+width+'.jpg'),quality:88,fullPage:true});
 }
 await page.setViewportSize({width:1440,height:960});
 await go(path);
 for(const edition of Object.keys(roomEditions)){
  await page.selectOption('[name=edition]',edition);
  await page.getByRole('button',{name:'Preview design'}).press('Enter');
  await page.waitForSelector('.edition-'+edition);
  assert.ok(await page.evaluate(()=>[...document.images].every(i=>!i.complete||i.naturalWidth>0)));
  assert.equal(await page.locator('.journal-register img').count(),2);
  assert.equal(await page.locator('.journal-register li').count(),3);
  assert.equal(await page.locator('.journal-plates img').count(),2);
  assert.equal((await page.request.get(origin+roomPath)).status(),200);
  await frames(page,output).capture(edition);
  await page.setViewportSize({width:320,height:700});
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),edition);
  await page.setViewportSize({width:1440,height:960});
 }
 assert.equal((await access('site.get')).version,2);
 console.log('PASS · Six room and gallery designs, 12 sizes each, double text, unchanged draft');
 await page.selectOption('[name=edition]','journal');
 await page.getByRole('button',{name:'Preview design'}).press('Enter');
 await page.waitForSelector('.journal-register');
 await page.getByRole('link',{name:'Reset to saved'}).click();
 await page.waitForSelector('.inventory');
 assert.equal(await page.inputValue('[name=edition]'),'classic');
 await page.selectOption('[name=edition]','journal');
 await page.getByRole('button',{name:'Preview design'}).press('Enter');
 await page.waitForSelector('.journal-register');
 const selected=page.url();
 assert.equal(await page.locator('.journal-plates img').count(),2);
 assert.equal(await page.locator('.journal-register li').count(),3);
 assert.equal(await page.locator('.journal-directory').count(),1);
 assert.equal((await page.request.get(origin+journalPath)).status(),200);
 assert.equal((await other.page.request.get(selected)).status(),403);
 await page.getByRole('link',{name:'Review changes →'}).click();
 const review=page.url();
 assert.match(await page.innerText('.decision'),/Hotel Journal/);
 await manager.page.goto(review);
 assert.equal(await manager.page.locator('form[method=post]').count(),0);
 await page.check('[name=confirm]');
 await page.locator('form[method=post] button').press('Enter');
 await page.waitForURL(/version=3/);
 const saved=await access('site.get');
 assert.equal(saved.edition,'journal');
 await assert.rejects(access('site.save',{version:3,spec:{...saved,edition:'classic'}},manager.session));
 const rooms=url+'/website?page=rooms&version=3';
 await go(rooms);
 const check=async()=>{
  assert.deepEqual(await page.evaluate(async()=>{
   for(const img of document.images){img.loading='eager';await img.decode()}
   const issues=[];
   const title=document.querySelector('h1');
   if(parseFloat(getComputedStyle(document.documentElement).fontSize)===16&&title.offsetHeight>1.5*parseFloat(getComputedStyle(title).lineHeight))issues.push('title split at '+innerWidth);
   if(document.documentElement.scrollWidth>innerWidth+1)issues.push('width');
   if(new Set([...document.images].map(i=>i.src)).size!==document.images.length)issues.push('duplicate');
   if([...document.links].some(a=>a.origin!==location.origin))issues.push('external');
   if(document.querySelector('script,form'))issues.push('interaction');
   return issues;
  }),[]);
 };
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});
  await check();
  if(output&&[1440,768,390,344,320].includes(width))await page.screenshot({path:join(output,'rooms-'+width+'.jpg'),quality:88,fullPage:true});
 }
 await page.setViewportSize({width:320,height:720});
 await page.evaluate(()=>document.documentElement.style.fontSize='200%');
 await check();
 await page.locator('.journal-register a').press('Enter');
 await page.waitForSelector('.journal-directory');
 assert.match(await page.innerText('main'),/qa-signature@example.org/);
 await go(url+'/website?page=home&version=3');
 assert.equal(await page.locator('.journal-column').count(),1);
 await go(url+'/history?version=3&source=2');
 assert.match(await page.innerText('main'),/Site details changed/);
 await page.check('[name=confirm]');
 await page.locator('form[method=post] button').click();
 await page.waitForURL(/version=4/);
 assert.equal((await access('site.get')).edition,undefined);
 await go(url+'/history?version=4&source=3');
 await page.check('[name=confirm]');
 await page.locator('form[method=post] button').click();
 await page.waitForURL(/version=5/);
 assert.equal((await access('site.get')).edition,'journal');
 fixture.review.media.coastal.approved=false;
 await fixture.save();
 await go(url+'/website?page=rooms&version=5');
 assert.equal(await page.locator('.journal-plates img').count(),1);
 assert.doesNotMatch(await page.innerText('main'),/Evening light/);
 await go(url+'/architect?version=5&page=rooms&surface=library&edition=portraits');
 await page.getByRole('link',{name:'Review changes →'}).click();
 await page.check('[name=confirm]');
 await page.locator('form[method=post] button').click();
 await page.waitForURL(/version=6/);
 assert.equal((await access('site.get')).edition,'portraits');
 await go(url+'/website?page=rooms&version=6');
 await check();
 const portrait=page.locator('.journal-register li').nth(1).locator('img');
 const asset=new URL(await portrait.getAttribute('src'),origin);
 assert.ok(asset.pathname.endsWith('/alpine.webp'));
 assert.equal((await other.page.request.get(asset.href)).status(),403);
 fixture.review.media.alpine.approved=false;
 await fixture.save();
 await page.reload();
 assert.equal(await portrait.count(),0);
 assert.match(await page.innerText('.journal-register'),/Courtyard room/);
 assert.notEqual((await page.request.get(asset.href)).status(),200);
 await go(url+'/history?version=6&source=5');
 await page.check('[name=confirm]');
 await page.locator('form[method=post] button').click();
 await page.waitForURL(/version=7/);
 assert.equal((await access('site.get')).edition,'journal');
 console.log('PASS · Journal · owner selection, role boundary, 12 sizes, 200% text, contact, services, story, G22 round trip, media withdrawal');
};
