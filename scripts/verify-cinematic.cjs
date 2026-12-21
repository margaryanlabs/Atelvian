// Private V1 only. Called by the isolated PostgreSQL / TLS Studio harness.
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {mkdir,unlink}=require('node:fs/promises');
const {gzipSync}=require('node:zlib');
const viewport=require('./factory-viewport.cjs');

module.exports=async function cinema({page,url,fixture,origin,other,manager,browser}){
 const {cinemaPlayer,cinemaCSS,cinemaPolicy}=await import('../src/cinematic-view.mjs');
 const output=process.env.CINEMA_QA;
 if(output)await mkdir(output,{recursive:true,mode:0o700});
 const {capture,sizes}=viewport(page,output,'#chapters','step');
 const path=url+'/architect?version=1&page=home';
 const tour=path+'&surface=cinema';
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',r=>{if(new URL(r.url()).origin!==origin||r.method()!=='GET')errors.push(r.resourceType())});
 await page.emulateMedia({reducedMotion:'no-preference'});
 assert.equal((await page.goto(path)).status(),200);
 await viewport(page,output,'.mast nav').capture('entry');
 const ready=()=>page.waitForSelector('body.ready');
 const response=page.waitForResponse(r=>r.request().isNavigationRequest());
 await page.getByRole('link',{name:'Cinema',exact:true}).press('Enter');
 assert.equal((await response).headers()['content-security-policy'],cinemaPolicy);
 await ready();
 const play=page.locator('#play'),chapter=page.locator('#chapters a');
 const current=key=>page.waitForSelector('#film-'+key+'.current');
 const wide=()=>page.setViewportSize({width:1440,height:960});
 const pulse=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const activePhotos=()=>page.evaluate(()=>document.querySelector('.current picture').getAnimations().length);
 const finish=()=>page.evaluate(()=>document.querySelector('#chapters [aria-current] i').getAnimations()[0].finish());
 const still=async name=>{
  if(output)await page.screenshot({path:join(output,name+'.jpg'),quality:88,fullPage:true});
 };
 assert.equal(await page.locator('form').count(),0);
 assert.equal(await chapter.count(),3);
 const hero=await page.locator('#film-website img').first().evaluate(el=>el.src);
 await capture('opening');
 await play.press('Enter');
 await page.waitForSelector('.playing');
 assert.equal(await activePhotos(),0);
 await page.keyboard.press('Escape');
 assert.equal(await play.innerText(),'Resume');
 await chapter.first().press('ArrowRight');
 await current('rooms');
 assert.equal(await chapter.nth(1).evaluate(a=>a===document.activeElement),true);
 await capture('rooms');
 await chapter.nth(1).press('End');
 await current('guide');
 await capture('guide');
 assert.equal(await page.locator('.shot[inert]').count(),2);
 await chapter.last().press('Home');
 await current('website');
 await wide();
 await pulse();
 const expand=page.locator('#expand');
 await expand.click();
 await page.waitForFunction(()=>!!document.fullscreenElement);
 await page.keyboard.press('Escape');
 await page.waitForFunction(()=>!document.fullscreenElement);
 const box=()=>page.locator('#chapters').boundingBox();
 const anchor=await box();
 await play.press('Enter');
 await page.waitForSelector('.playing');
 assert.equal(await activePhotos(),1);
 await page.waitForTimeout(300);
 await play.press('Enter');
 await pulse();
 const position=()=>page.evaluate(()=>document.querySelector('[aria-current] i').getAnimations()[0].currentTime);
 const t=await position();
 assert.ok(t>0);
 await page.waitForTimeout(110);
 assert.equal(await position(),t);
 await still('paused-1440');
 await play.press('Enter');
 await finish();
 await current('rooms');
 await page.keyboard.press('Escape');
 await pulse();
 assert.equal(await page.locator('.current').evaluate(a=>getComputedStyle(a).opacity),'1');
 assert.deepEqual(await box(),anchor);
 await play.press('Enter');
 await finish();
 await current('guide');
 await finish();
 await page.waitForFunction(()=>document.querySelector('#play').innerText==='Replay');
 await play.click();
 await current('website');
 await page.locator('.current .destination').focus();
 assert.equal(await play.innerText(),'Resume');
 await play.click();
 await page.emulateMedia({reducedMotion:'reduce'});
 await play.waitFor({state:'hidden'});
 assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
 await chapter.last().click();
 await current('guide');
 await chapter.last().press('ArrowLeft');
 await current('rooms');
 await page.locator('.current .destination').click();
 await page.waitForURL(/surface=website&read=rooms/);
 assert.equal(await page.locator('script').count(),0);
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto(tour+'&collection=heritage&layout=gallery&lang=ru');
 await ready();
 assert.equal(await page.locator('.current img').count(),2);
 assert.equal(await page.locator('#film-guide .caption').getAttribute('lang'),'ru');
 await capture('gallery');
 await page.locator('.return').click();
 await page.waitForURL(/collection=heritage.*layout=gallery&lang=ru$/);
 const plain=await browser.newContext({javaScriptEnabled:false,ignoreHTTPSErrors:true,viewport:{width:390,height:844}});
 try{
  await plain.addCookies(await page.context().cookies(origin));
  await plain.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  const book=await plain.newPage();
  assert.equal((await book.goto(tour)).status(),200);
  assert.equal(await book.locator('.shot:visible .destination').count(),3);
  assert.equal(await book.locator('button:visible').count(),0);
  await book.locator('#chapters a').last().click();
  assert.ok(book.url().endsWith('#film-guide'));
  if(output)await book.screenshot({path:join(output,'static-390.jpg'),quality:86,fullPage:true});
  await book.locator('#film-guide .destination').click();
  await book.waitForURL(/surface=guide/);
 }finally{await plain.close()}
 for(const setting of ['cpu','data']){
  const low=await page.context().newPage();
  await low.emulateMedia({reducedMotion:'no-preference'});
  await low.addInitScript(v=>{
   if(v==='cpu')Object.defineProperty(navigator,'hardwareConcurrency',{value:2});
   else Object.defineProperty(navigator.connection,'saveData',{value:true});
  },setting);
  await low.goto(tour+'#film-rooms');
  await low.waitForSelector('#film-rooms.current');
  assert.equal(await low.locator('#play').isVisible(),false);
  await low.close();
 }
 fixture.review.media.villa.focus='right';
 await fixture.save();
 await wide();
 await page.goto(tour);
 await ready();
 assert.deepEqual(await page.locator('.current picture').evaluate(el=>[
  getComputedStyle(el.querySelector('img')).objectPosition,
  parseFloat(getComputedStyle(el).transformOrigin)===el.offsetWidth||
  Math.abs(parseFloat(getComputedStyle(el).transformOrigin)-el.offsetWidth)<1
 ]),['100% 50%',true]);
 const bytes=await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.initiatorType==='img').map(r=>r.encodedBodySize));
 const status=async (p,x)=>(await p.request.get(x)).status();
 assert.equal(await status(page,tour+'&focus=top'),400);
 assert.equal(await status(page,tour.replace('version=1','version=2')),409);
 if(other){
  assert.equal(await status(manager.page,tour),200);
  assert.equal(await status(other.page,tour),403);
 }
 fixture.review.media.villa.approved=false;
 await fixture.save();
 assert.equal(await status(page,hero),404);
 await page.goto(tour);
 await ready();
 assert.equal(await page.locator('.current').getAttribute('data-layout'),'type-only');
 assert.equal(await page.locator('img').evaluateAll((imgs,h)=>imgs.some(i=>i.src===h),hero),false);
 await capture('limited');
 await unlink(join(fixture.dir,'access.json'));
 assert.equal(await status(page,tour),403);
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({viewports:sizes,chromium:browser.version(),gzipBytes:{player:gzipSync(cinemaPlayer).length,
  styles:gzipSync(cinemaCSS).length},imageBytes:bytes,errors}));
};
