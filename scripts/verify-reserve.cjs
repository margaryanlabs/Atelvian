// Optional browser acceptance using an existing Playwright installation and local SSR.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const {join}=require('node:path');

async function main(){
 const {createServer}=await import('../src/server.mjs');
 const server=createServer().listen(0,'127.0.0.1');
 await once(server,'listening');
 let browser;
 try{
  const origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'});
  const page=await browser.newPage({reducedMotion:'reduce'});
  const failures=[];
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>failures.push(e.message));
  page.on('request',r=>{if(r.method()!=='GET')failures.push(r.method())});
  page.on('response',r=>{if(r.status()>=400)failures.push(r.status())});
  const resize=(width,height)=>page.setViewportSize({width,height});
  const get=route=>page.goto(origin+'/booking-demo'+route,{waitUntil:'domcontentloaded'});
  const byName=name=>page.getByRole('link',{name,exact:true});
  const press=async locator=>{
   await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),locator.press('Enter')]);
  };
  const widths=[320,344,360,390,412,430,480,600,673,720,768,820,829,1024,1280,1440,1920];
  const stay='?arrival=2028-02-28&departure=2028-03-02&guests=2';
  const cases={dates:'',error:stay.replace('03-02','02-28'),calendar:stay+'&step=dates&calendar=2028-02&pick=departure',rooms:stay,chosen:stay+'&room=terrace&step=rooms',review:stay+'&room=terrace'};
  for(const width of widths){
   await resize(width,width===829?390:width===320?640:width<700?844:900);
   for(const [name,path] of Object.entries(cases)){
    await get(path);
    const result=await page.evaluate(async()=>{
     const images=Array.from(document.images);
     await Promise.all(images.map(i=>{i.loading='eager';return i.decode()}));
     const summary=document.querySelector('.sv-stay-summary');
     return {
      overflow:document.documentElement.scrollWidth-innerWidth,
      quote:summary&&getComputedStyle(summary.querySelector('.im-reserve-quote')).position,
      summary:summary&&getComputedStyle(summary).position,
      current:document.querySelectorAll('[aria-current="step"]').length,
      clipped:[...document.querySelectorAll('.reserve-copy,.sv-room-price>div,.reserve-party,.reserve-progress li,.reserve-review aside,.sv-stay-summary>div,.reserve-search input,.reserve-search select')].filter(e=>e.scrollWidth>e.clientWidth+2).map(x=>x.className)
     };
    });
    assert.equal(result.overflow,0,width+' '+name);
    assert.deepEqual(result.clipped,[],width+' '+name+' clipped text');
    assert.equal(result.current,1);
    if(result.quote){
     assert.equal(result.quote,'static');
     if(width<=960)assert.equal(result.summary,'static');
    }
    if(process.env.RESERVE_SHOTS)await page.screenshot({path:join(process.env.RESERVE_SHOTS,width+'-'+name+'.jpg'),quality:84,fullPage:true});
   }
  }
  await get('');
  await page.locator('[name=arrival]').fill('2028-02-29');
  await page.locator('[name=guests]').selectOption('3');
  for(let n=0;n<10;n++){await resize(344,844);await resize(720,850)}
  assert.equal(await page.locator('[name=arrival]').inputValue(),'2028-02-29');
  await press(page.locator('.reserve-calendar-toggle'));
  await press(byName('Choose check-out, Choose date'));
  await press(byName('Next month'));
  await press(byName('Choose check-out Mar 3, 2028'));
  assert.equal(await page.locator('.reserve-room').count(),2);
  await press(byName('Select room · Terrace Suite'));
  assert.equal(await page.locator('.sv-reserve-total dd').textContent(),'$417.00');
  await press(byName('Change room'));
  assert.equal(await page.locator('[data-selected] h2').textContent(),'Terrace Suite');
  await page.goBack();
  await press(byName('Edit dates and guests'));
  await page.locator('[name=guests]').selectOption('6');
  await press(page.locator('.reserve-search .ga-button'));
  assert.equal(await page.locator('.reserve-room h2').textContent(),'Ivory Residence');
  assert.ok(await page.locator('[role=alert]').isVisible());
  await press(byName('Select room · Ivory Residence'));
  assert.equal(await page.locator('.sv-reserve-total dd').textContent(),'$657.00');
  await press(byName('Start a new sample stay'));
  assert.equal(await page.locator('[name=arrival]').inputValue(),'');
  assert.deepEqual(failures,[]);
  console.log(widths.length*Object.keys(cases).length+' viewport / state checks, keyboard journey, capacity correction, Back, restart and 10 resize cycles passed.');
 }finally{
  await browser?.close();
  server.close();
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
