// Optional browser checks for the three native, no-script landing experiences.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const {join}=require('node:path');
const {readFile}=require('node:fs/promises');

async function run(){
 const {createServer}=await import('../src/server.mjs');
 const {guestTabs,careStages,careReplayHandoff}=await import('../src/guest-presentation.mjs');
 const {brandAsset}=await import('../src/brand-studio.mjs');
 const server=createServer().listen(0,'127.0.0.1');
 await once(server,'listening');
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'});
  const page=await browser.newPage({reducedMotion:'reduce'});
  const origin='http://127.0.0.1:'+server.address().port;
  page.setDefaultTimeout(5500);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.method()!=='GET')errors.push(r.method())});
  const l=s=>page.locator(s);
  const active=l('.ux-journey .r2-choice-panel:visible');
  const sizes=[[320,640],[344,760],[390,844],[600,800],[720,900],[768,1024],[829,390],[884,690],[1024,768],[1440,900]];
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
  for(const [width,height] of sizes){
   const capture=process.env.GUEST_SHOTS&&[344,720,1440].includes(width);
   async function shot(name,selector){
    if(!capture)return;
    if(selector)await l(selector).evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));
    await page.screenshot({path:join(process.env.GUEST_SHOTS,width+'-'+name+'.jpg'),quality:88});
   }
   await page.setViewportSize({width,height});
   for(const [key] of guestTabs){
    await l('.r2-guest-nav label[for=r2-guest-'+key+']').click();
    assert.equal(await l('.r2-guest-device .r2-choice-panel:visible').count(),1);
    const panel=l('.r2-guest-'+key);
    const result=await panel.evaluate(el=>{
     const nav=document.querySelector('.r2-guest-nav');
     const ok=[...nav.children].every(label=>label.clientHeight>=42&&label.offsetWidth>=44&&label.scrollWidth<=label.clientWidth+1);
     return ok&&el.getBoundingClientRect().bottom<=nav.getBoundingClientRect().top+1&&el.scrollWidth<=el.clientWidth+1;
    });
    assert.ok(result,width+' '+key+' phone overflow or controls');
    const url=new URL(await l('.ux-guest-open a:visible').getAttribute('href'),origin);
    assert.equal(url.searchParams.get('view')??'home',key);
    if(key==='requests')assert.equal(url.searchParams.get('step'),'2');
    if(key==='home')await shot('phone','.sv-guest-device-stage');
   }
   if(width===344){
    const home=l('.r2-guest-home');
    await l('label[for=r2-guest-home]').click();
    await home.evaluate(el=>{el.scrollTop=140});
    await l('label[for=r2-guest-concierge]').click();
    await l('label[for=r2-guest-home]').click();
    assert.equal(await home.evaluate(el=>el.scrollTop),140);
   }
   await l('#r2-guest-hotel').focus();
   await page.keyboard.press('ArrowLeft');
   assert.ok(await l('#r2-guest-requests').isChecked());
   for(const [i,[id,title]] of careStages.entries()){
    const key=id==='in_progress'?'progress':id;
    await l('.r2-service-tabs label[for=r2-service-'+key+']').click();
    for(const role of ['guest','team']){
     await l('label[for=im-synapse-perspective-'+role+']').click();
     assert.equal(await active.count(),1);
     assert.equal(await active.locator('.sv-synapse-event strong').innerText(),title);
     assert.equal(await active.locator('.r2-service-guest').isVisible(),role==='guest');
     assert.equal(await active.locator('.r2-service-staff').isVisible(),role==='team');
     const dest=role==='guest'?'/guest-demo?view=requests&service=cleaning&step='+i:careReplayHandoff('cleaning',i);
     const links=active.locator('a:visible');
     assert.equal(await links.count(),dest?1:0);
     if(dest)assert.equal(await links.getAttribute('href'),dest);
     assert.ok(await active.evaluate(el=>el.scrollWidth<=el.clientWidth+1),width+' '+role+' '+id);
     if(i===2)await shot('synapse-'+role,'.im-synapse');
    }
   }
   await active.locator('.mj-synapse-navigation label').last().click();
   assert.ok(await l('#r2-service-requested').isChecked());
   await active.locator('.mj-synapse-assign').click();
   assert.ok(await l('#r2-service-assigned').isChecked());
   await active.locator('.mj-synapse-navigation label').first().click();
   assert.ok(await l('#r2-service-requested').isChecked());
   await l('#r2-service-requested').focus();
   await page.keyboard.press('ArrowRight');
   assert.ok(await l('#r2-service-assigned').isChecked());
   await shot('gallery','.sovereign-physical');
   for(const key of ['welcome','room-sign','reception','dining-card','guest-guide']){
    const card=l('.r2-object-'+key);
    const toggle=card.locator('.ux-object-tools button');
    await toggle.click();
    const dialog=card.locator('[popover]:popover-open');
    await dialog.waitFor();
    assert.equal(await l('[popover]:popover-open').count(),1);
    const rect=await dialog.locator('svg').boundingBox();
    assert.ok(rect.width>=220&&rect.x>=0&&rect.x+rect.width<=width+1,JSON.stringify({key,width,rect}));
    assert.ok(Math.abs(rect.height/rect.width-794/560)<.005);
    if(key==='room-sign')await shot('proof');
    if(width===720){
     const [download]=await Promise.all([page.waitForEvent('download'),dialog.locator('a').click()]);
     const asset=brandAsset('signature',key);
     assert.equal(download.suggestedFilename(),asset.filename);
     assert.equal(await readFile(await download.path(),'utf8'),asset.svg);
    }
    if(key==='welcome')await dialog.locator('button').click();
    else await page.keyboard.press('Escape');
    await dialog.waitFor({state:'hidden'});
    await card.locator('summary').click();
    assert.ok(await card.locator('.mj-brand-specimen-guide').isVisible());
    await card.locator('summary').click();
   }
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   console.log(width,'passed');
  }
  assert.deepEqual(errors,[]);
  console.log('Passed 50 guest panels, 100 perspective states, 50 proof views and 5 file downloads');
 }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
