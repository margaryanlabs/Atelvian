// Disposable PostgreSQL fixture only, after the G11 and G12 workflows.
const assert=require('node:assert/strict');
const {mkdir}=require('node:fs/promises');
const {join}=require('node:path');

module.exports=async function verifyGuest({page,other,url,origin,get,fixture}){
 const output=process.env.FACTORY_GUEST_QA;
 if(output)await mkdir(output,{recursive:true});
 const sizes=[[1920,1080],[1440,960],[1280,800],[1024,768],[768,1024],[720,900],[673,841],[390,844],[360,740],[344,882],[320,700],[844,390]];
 const before=await get('site.get');
 const capture=async name=>{
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   const issues=await page.evaluate(async guide=>{
    await document.fonts.ready;
    for(const img of document.images)img.loading='eager';
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    await Promise.all([...document.images].map(i=>i.decode()));
    const problems=[];
    if(document.documentElement.scrollWidth>innerWidth+1)problems.push('overflow');
    if(guide){
     if(document.querySelectorAll('h1').length!==1)problems.push('heading');
     if(document.querySelectorAll('.guide-nav [aria-current=page]').length!==1)problems.push('current');
     for(const el of document.querySelectorAll('a:not(.skip),summary,button,input:not([type=hidden])')){
      if(!el.checkVisibility({contentVisibilityAuto:true}))continue;
      const b=el.getBoundingClientRect();
      if(b.height<43.9||b.width<43.9||b.left< -1||b.right>innerWidth+1)problems.push([el.tagName,el.textContent.slice(0,45),b.width,b.height]);
     }
     if([...document.links].some(a=>a.origin!==location.origin))problems.push('external');
     if(document.querySelector('img:not([alt])'))problems.push('alt');
    }
    return problems;
   },name!=='before');
   assert.deepEqual(issues,[],name+' '+width+' '+JSON.stringify(issues));
   if(output&&[1440,1280,768,720,390,344,320].includes(width))
    await page.screenshot({path:join(output,name+'-'+width+'.jpg'),fullPage:true,quality:86});
  }
  await page.setViewportSize({width:390,height:844});
 };
 await page.goto(url+'/profile');
 await capture('before');
 await page.getByRole('link',{name:'Return to editor'}).click();
 await page.getByRole('link',{name:'Guest guide',exact:true}).click();
 const home=page.url();
 const response=await page.request.get(home);
 assert.equal(response.status(),200);
 assert.equal(response.headers()['cache-control'],'no-store');
 assert.match(response.headers()['x-robots-tag'],/noindex/);
 assert.equal((await other.request.get(home)).status(),403);
 assert.equal((await page.request.get(home+'&stayId=1')).status(),400);
 assert.equal((await page.request.get(home.replace('version='+before.version,'version=1'))).status(),409);
 assert.doesNotMatch(await page.content(),/proposed@example.org|Room 204|winter garden|welcome envelope|QA fixture/);
 const image=origin+await page.locator('main img').getAttribute('src');
 await capture('arrival');
 const tab=async view=>page.locator('.guide-nav a[href*="view='+view+'"]').press('Enter');
 const language=async lang=>{
  await page.locator('.languages summary').press('Enter');
  await page.locator('.languages a[lang='+lang+']').press('Enter');
  assert.equal(await page.locator('html').getAttribute('lang'),lang);
 };
 await tab('dining');
 assert.match(await page.locator('main').innerText(),/7:30/);
 await language('ru');
 assert.match(await page.locator('main').innerText(),/Завтрак/);
 await tab('services');
 await page.locator('.service-list summary').first().press('Enter');
 assert.match(await page.locator('.service-list').innerText(),/Завтрак на двоих/);
 assert.match(await page.locator('.service-list').innerText(),/GEL 62/);
 await capture('services');
 await tab('concierge');
 const ask=async (question,topic)=>{
  await page.fill('#question',question);
  await page.locator('#question').press('Enter');
  await page.waitForURL('**&topic='+topic+'#answer');
  assert.equal(await page.locator('#question').inputValue(),'');
  assert.ok(!decodeURIComponent(page.url()).includes(question));
 };
 await ask('Когда завтрак?','breakfast');
 const result=page.url();
 assert.match(await page.locator('#answer').innerText(),/7:30/);
 assert.equal(await page.locator('#answer time').count(),1);
 await capture('answer');
 await language('hy');
 assert.doesNotMatch(await page.locator('#answer').innerText(),/7:30|Завтрак|breakfast/i);
 assert.equal(await page.locator('#answer time').count(),0);
 await language('ka');
 assert.equal(await page.locator('#answer time').count(),0);
 await language('en');
 await ask('request towels','stay');
 assert.match(await page.locator('#answer').innerText(),/No request was sent/);
 await ask('Private test 4281','unknown');
 assert.doesNotMatch(await page.content(),/Private test 4281/);
 await tab('hotel');
 assert.match(await page.locator('#desk').innerText(),/qa-signature@example.org/);
 await capture('guide');
 await page.goto(result);
 await page.reload();
 assert.match(await page.locator('#answer').innerText(),/7:30/);
 fixture.review.stay.ru.breakfast.approved=false;
 fixture.review.contacts.email.approved=false;
 fixture.review.media.villa.approved=false;
 await fixture.save();
 await page.reload();
 assert.match(await page.locator('#answer').innerText(),/Нет проверенного ответа/);
 assert.doesNotMatch(await page.content(),/7:30|qa-signature@example.org/);
 await capture('withdrawn');
 await language('en');
 assert.match(await page.locator('#answer').innerText(),/7:30/);
 assert.equal((await page.request.get(image)).status(),404);
 await page.goto(home);
 assert.equal(await page.locator('img').count(),0);
 assert.deepEqual(await get('site.get'),before);
 console.log('PASS · G13 · arrival, dining, service terms, native questions, stay boundary, contact and media withdrawal, language isolation · 6 states × '+sizes.length+' Chromium viewports');
};
