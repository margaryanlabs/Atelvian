// Disposable synthetic property. Keep chapter links and owner decisions on
// the same private origin as the approved G12 and G13 projections.
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {mkdir}=require('node:fs/promises');
const frames=require('./factory-viewport.cjs');

module.exports=async function library({page,url,fixture,property,origin,browser,other,manager,access,sql}){
 const {openings,navigation}=await import('../src/design-library.mjs');
 const {libraryPath}=await import('../src/design-library-view.mjs');
 const output=process.env.LIBRARY_QA;
 if(output)await mkdir(output,{recursive:true,mode:0o700});
 const path=url+'/architect?version=1&page=home';
 const errors=[];
 const go=async link=>assert.equal((await page.goto(link)).status(),200);
 const status=async(p,link)=>(await p.request.get(link)).status();
 const post=(link,form)=>page.request.post(link,{form,headers:{origin},maxRedirects:0});
 const capture=async(name,selector=null)=>frames(page,output,selector).capture(name);
 const click=name=>page.getByRole('link',{name,exact:true}).press('Enter');
 const body=()=>page.locator('body').innerText();
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(new URL(r.url()).origin!==origin)errors.push(r.resourceType())});
 page.on('response',r=>{if(['image','stylesheet'].includes(r.request().resourceType())&&!r.ok())errors.push(r.status())});
 await go(path);
 await capture('entry','.mast nav');
 await click('Library');
 await page.locator('.library').waitFor();
 await page.selectOption('[name=layout]','terrace');
 await page.selectOption('[name=navigation]','priority');
 await page.getByRole('button',{name:'Preview design'}).press('Enter');
 await page.waitForSelector('[data-scene=terrace]');
 const selected=page.url();
 assert.equal(await page.locator('script,form[method=post]').count(),0);
 assert.equal((await page.request.get(selected)).headers()['content-security-policy'].includes("form-action 'self'"),true);
 await capture('library');
 await page.locator('.leaf a').last().press('Enter');
 await page.waitForSelector('[data-scene=arch]');
 assert.equal(await page.inputValue('[name=navigation]'),'priority');
 await page.locator('.leaf a').first().press('Enter');
 await page.waitForSelector('[data-scene=terrace]');
 await click('← Architect');
 await page.waitForSelector('.web[data-layout=terrace]');
 await capture('pair','.mast nav');
 await click('Cinema');
 await page.waitForSelector('.ready');
 await page.locator('.current .destination').click();
 await page.waitForSelector('.library-opening');
 assert.equal(await page.locator('.priority').count(),1);
 await page.locator('.opening .destination').click();
 await page.waitForURL(/read=rooms/);
 await page.getByRole('link',{name:/^← Architect/}).press('Enter');
 assert.equal(await page.inputValue('[name=layout]'),'terrace');
 assert.equal(await page.inputValue('[name=navigation]'),'priority');
 await go(selected);
 await click('Reset to saved');
 await page.waitForSelector('.opening.editorial');
 assert.equal(await page.inputValue('[name=navigation]'),'auto');
 const variants=['menu','centered','index','rail','inline','priority'];
 const {sizes}=frames(page);
 let checked=0;
 const check=async(title)=>{
  const issues=await page.evaluate(async()=>{
   await document.fonts.ready;
   const problems=[];
   if(document.documentElement.scrollWidth>innerWidth+1)problems.push('width');
   if(document.querySelectorAll('h1').length!==1)problems.push('heading');
   for(const el of document.querySelectorAll('a:not(.skip),summary,select,button')){
    if(!el.checkVisibility({contentVisibilityAuto:true}))continue;
    const box=el.getBoundingClientRect();
    if(box.width<43.9||box.height<43.9||box.left< -1||box.right>innerWidth+1)
     problems.push([el.tagName,el.textContent.trim().slice(0,30),box.width,box.height]);
   }
   for(const img of document.querySelectorAll('.opening img')){
    await img.decode();
    if(!img.alt||img.width<40||img.height<60)problems.push('photo');
   }
   if([...document.links].some(a=>a.origin!==location.origin))problems.push('external');
   return problems;
  });
  assert.deepEqual(issues,[],title+' '+JSON.stringify(issues));
 };
 for(const [i,layout] of Object.keys(openings).entries()){
  const nav=variants[i%variants.length];
  const view=path+'&surface=website&layout='+layout+'&navigation='+nav;
  await go(view);
  assert.equal(await page.locator('.opening img').count(),['gallery','diptych'].includes(layout)?2:1);
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   await check(layout+' '+width);
   if(output&&[1440,390,344,720].includes(width))
    await page.screenshot({path:join(output,layout+'-'+width+'.jpg'),quality:86,fullPage:true});
   checked++;
  }
  await page.setViewportSize({width:344,height:882});
  await page.locator('.mast summary').press('Enter');
  await check(layout+' expanded');
  if(output&&i<variants.length)
   await page.screenshot({path:join(output,'nav-'+nav+'-344.jpg'),quality:86,fullPage:true});
  assert.equal(await page.locator('.mast nav:visible [aria-current=page]').count(),1);
  await page.locator('.mast nav:visible a').nth(1).press('Enter');
  await page.waitForURL(/read=rooms/);
  assert.equal(new URL(page.url()).searchParams.get('navigation'),nav);
 }
 assert.equal(Object.keys(navigation).length,new Set(variants).size);
 await go(selected);
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});
  await check('library '+width);
 }
 await page.setViewportSize({width:320,height:700});
 await page.evaluate(()=>document.documentElement.style.fontSize='200%');
 await check('library double');
 assert.equal(await page.locator('.library form').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),1);
 if(output)await page.screenshot({path:join(output,'double-320.jpg'),quality:86,fullPage:true});
 console.log(JSON.stringify({browser:browser.version(),openings:Object.keys(openings).length,nav:variants.length,checked,sizes}));
 assert.deepEqual(errors,[]);
 if(!access)return;
 const draft=await access('site.get');
 const stays=()=>sql(`select count(*) from atl_private.stays where property_id='${property.id}'`);
 const count=stays(),plan=await access('billing.get');
 const review=selected.replace('surface=library','surface=review');
 assert.notEqual(selected,review);
 assert.equal(await status(other.page,selected),403);
 assert.equal(await status(manager.page,selected),200);
 await manager.page.goto(review);
 assert.equal(await manager.page.locator('form[method=post]').count(),0);
 assert.equal(await status(page,selected+'&navigation=rail'),400);
 assert.equal(await status(page,origin+libraryPath),200);
 await go(review);
 assert.match(await body(),/Key pages/);
 await capture('review','.mast nav');
 const form=await page.locator('form[method=post]').evaluate(el=>({...Object.fromEntries(new FormData(el)),confirm:'yes'}));
 assert.equal((await post(review.replace('priority','rail'),form)).status(),409);
 assert.equal((await post(selected,form)).status(),400);
 assert.deepEqual(await access('site.get'),draft);
 await page.check('[name=confirm]');
 await page.locator('button[type=submit],form[method=post] button').first().click();
 await page.waitForURL(/version=2/);
 const second=await access('site.get');
 assert.equal(second.navigation,'priority');
 assert.equal(second.pages[0].layout,'terrace');
 assert.equal((await post(review,form)).status(),409);
 assert.equal(await status(page,selected),409);
 await go(url+'/website?page=home&version=2');
 assert.equal(await page.locator('.mast.priority').count(),1);
 await capture('saved');
 const attempt=spec=>access('site.save',{version:2,spec},manager.session);
 await assert.rejects(attempt({...second,navigation:'rail'}));
 const swapped=structuredClone(second);
 swapped.pages[0].layout='salon';
 await assert.rejects(attempt(swapped));
 assert.deepEqual(await access('site.get'),second);
 await go(url+'/architect?version=2&navigation=rail&surface=review');
 await page.check('[name=confirm]');
 await page.locator('form[method=post] button').click();
 await page.waitForURL(/version=3/);
 const third=await access('site.get');
 assert.equal(third.navigation,'rail');
 assert.deepEqual(third.pages,second.pages);
 const rollback=url+'/history?version=3&source=2';
 await go(rollback);
 assert.match(await body(),/Navigation changed/);
 await capture('recovery','.mast nav');
 await go(rollback+'&preview=home');
 assert.equal(await page.locator('.mast.priority').count(),1);
 await go(rollback);
 await page.check('[name=confirm]');
 await page.locator('form[method=post] button').click();
 await page.waitForURL(/version=4/);
 assert.deepEqual(await access('site.get'),{...second,version:4});
 // Ordinary editorial permission still permits a text edit with these
 // choices intact. Use the resulting copy to inspect the populated designs.
 const copy=structuredClone(second);
 copy.pages[0].body='Through the archway, the courtyard opens onto a shaded terrace. The path along the water starts just beyond the garden.';
 await access('site.save',{version:4,spec:copy},manager.session);
 assert.deepEqual(await access('site.get'),{...copy,version:5});
 for(const layout of Object.keys(openings)){
  await go(url+'/architect?version=5&layout='+layout+'&navigation=rail&surface=website');
  assert.match(await body(),/Through the archway/);
  for(const [width,height] of [[1440,960],[344,882]]){
   await page.setViewportSize({width,height});
   await check(layout+' populated '+width);
   if(output&&['folio','terrace','dusk'].includes(layout))
    await page.screenshot({path:join(output,'copy-'+layout+'-'+width+'.jpg'),quality:86,fullPage:true});
  }
 }
 console.log('PASS · manager copy edit preserved the composition and navigation · 24 populated website checks');
 fixture.review.media.villa.approved=false;
 await fixture.save();
 await go(url+'/architect?version=5&surface=library');
 assert.equal(await page.locator('.opening img').count(),0);
 assert.match(await body(),/No approved cover/);
 await capture('limited');
 assert.equal(stays(),count);
 assert.deepEqual(await access('billing.get'),plan);
 assert.deepEqual(errors,[]);
 console.log('PASS · owner decision, denied substitution and replay, manager and project boundaries, navigation-only recovery, media withdrawal, unchanged plan and stay count');
};
