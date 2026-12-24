// Optional local acceptance test. Uses the same external Playwright setup as
// verify-flagship-cover.cjs. Never reaches production or submits guest data.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const {createServer}=await import('../src/server.mjs');
 const server=createServer();
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'});
 const origin='http://127.0.0.1:'+server.address().port;
 try{
  const p=await browser.newPage({reducedMotion:'no-preference'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.fulfill({status:204}));
  const scenes=[
   ['#l04 .im-web-property-signature','GENESIS','RESERVE'],
   ['#l15 .av-story','AURORA','HORIZON'],
   ['#fp-offers .fp-room','YIELD','RESERVE'],
   ['#l08 .fp-pass','MEMORY','LOYALTY'],
   ['#l12 .r2-command-overview','GENESIS','PULSE']
  ];
  for(const [width,height] of [[1440,900],[834,1112],[390,844],[344,882],[690,840],[844,390]]){
   await p.setViewportSize({width,height});
   await p.goto(origin);
   await p.locator('.li-toggle').waitFor({state:'visible',timeout:5000});
   assert.equal(await p.locator('.magnum-arrival-scene [data-agent]').count(),0);
   for(const [selector,...names] of scenes){
    const host=p.locator(selector).first();
    await host.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    const overlay=host.locator('.li-layer');
    await overlay.waitFor({state:'attached',timeout:5000});
    assert.deepEqual(await overlay.locator('[data-agent]').evaluateAll(list=>list.map(e=>e.dataset.agent)),names);
    assert.equal(await overlay.evaluate(e=>e.inert&&getComputedStyle(e).pointerEvents==='none'&&e.getAttribute('aria-hidden')==='true'),true);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    await overlay.waitFor({state:'detached',timeout:3000});
   }
   console.log(width+' × '+height+' · five paired entrances and exits');
  }
  await p.locator('.fp-pass').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  await p.locator('.fp-pass .li-layer').waitFor({state:'attached'});
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.locator('.li-layer').waitFor({state:'detached',timeout:3000});
  await p.locator('.fp-pass summary').click();
  assert.equal(await p.locator('.fp-pass details').evaluate(e=>e.open),true);
  assert.equal(await p.locator('video').evaluateAll(v=>v.every(e=>e.paused)),true);
  const modes=p.locator('#fp-experience .fp-picker button');
  assert.equal(await modes.count(),9);
  for(const button of await modes.all()){
   await button.click();
   const id=await button.getAttribute('data-mode');
   const active=p.locator('#fp-experience :is(.r2-choice-panel,.fp-guest-view):visible');
   assert.equal(await active.count(),1,id);
   assert.ok(await active.evaluate((el,id)=>el.classList.contains('r2-guest-'+id)||el.id==='fp-guest-'+id,id),id);
   assert.equal(await p.locator('.fp-picker [aria-pressed=true]').count(),1);
  }
  await p.locator('.fp-guest-view [data-visit=card]').click();
  await p.locator('#fp-guest-card summary').click();
  assert.ok(await p.locator('#fp-guest-card details[open]').isVisible());
  // Use real pointer clicks. A DOM click would miss an obscured film control.
  for(const [width,height] of [[344,882],[1440,900],[844,390]]){
   await p.setViewportSize({width,height});
   await p.goto(origin);
   await p.locator('.fp-picker').waitFor();
   const controls=p.locator('.sc-projector button');
   assert.equal(await controls.count(),6);
   for(const button of await controls.all()){
    await button.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}));
    await button.click({timeout:5000});
    const clip=button.locator('..').locator('video');
    await p.waitForFunction(v=>v.currentTime>0,await clip.elementHandle(),{timeout:7000});
    await button.click({timeout:5000});
    assert.ok(await clip.evaluate(v=>v.paused&&v.muted&&v.playsInline));
   }
   console.log(width+' × '+height+' · six films played and paused');
  }
  assert.deepEqual(errors,[]);
  console.log('Reduced motion, invitation, console and media passed');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
