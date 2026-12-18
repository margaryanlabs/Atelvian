/* Optional browser QA. Uses an installed Playwright and an ephemeral loopback server. */
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const {execFileSync}=require('node:child_process');
const {readFileSync}=require('node:fs');
const {createServer:tlsServer}=require('node:https');
const {mkdtemp,copyFile,mkdir,rm}=require('node:fs/promises');
const {tmpdir}=require('node:os');
const {join}=require('node:path');

async function audit(browser,origin,code) {
  const root=origin+'/private-collection';
  const errors=[];
  const page=await browser.newPage({ignoreHTTPSErrors:true,reducedMotion:'reduce',viewport:{width:1440,height:900}});
  await page.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
  page.setDefaultTimeout(12000);
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',req=>{if (!req.url().startsWith(origin+'/private-collection')) errors.push(req.url())});
  page.on('response',r=>{if(r.status()>=400 && !(r.url()===root+'/qa' && r.status()===401)) errors.push(r.url()+' '+r.status())});
  async function shot(name) {
    if(process.env.PC_SHOTS) await page.screenshot({path:join(process.env.PC_SHOTS,name+'.png')});
  }
  async function verify() {
    await page.evaluate(async()=>{
      await document.fonts.ready;
      const images=[...document.images];
      const deferred=images.filter(i=>i.hasAttribute('data-pf-src'));
      if(deferred.some(i=>i.getClientRects().length&&!i.closest('[hidden]')))throw Error('Visible deferred image was not activated');
      await Promise.all(images.filter(i=>!i.hasAttribute('data-pf-src')).map(i=>{i.loading='eager';return i.decode()}));
    });
    const overflow=await page.evaluate(()=>[...document.querySelectorAll('h1,h2,h3,.cta,button,select,input,.row,.sample,.paper,.start')]
      .filter(el=>el.offsetWidth && (el.getBoundingClientRect().right>innerWidth+1 || el.getBoundingClientRect().left< -1))
      .map(el=>el.outerHTML.slice(0,100)));
    assert.deepEqual(overflow,[],page.url()+' width '+page.viewportSize().width+' '+JSON.stringify(overflow));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  // P01 — computed styles, not a check for the presence of CSS strings.
  async function verifyVisualFoundation(){
    const report=await page.evaluate(()=>{
      const rgb=value=>value.match(/[\d.]+/g).slice(0,3).map(Number);
      const luminance=color=>rgb(color).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
      const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
      const checks=[];
      for(const id of ['owner','growth','revenue','ecosystem']){
        const scene=document.getElementById(id),background=getComputedStyle(scene).backgroundColor;
        for(const selector of ['.rn-editorial-head h2','.rn-editorial-head h2 i','.rn-editorial-head .rn-kicker','.rn-editorial-head>p','.rn-editorial-foot>small']){
          const el=scene.querySelector(selector);
          if(el)checks.push({id,selector,contrast:contrast(getComputedStyle(el).color,background)});
        }
      }
      const score=document.querySelector('#growth .sg-growth-kpis article strong');
      const range=document.createRange();
      range.selectNodeContents(score);
      const owner=document.querySelector('#owner .rn-owner-preview');
      return {checks,score:score.textContent,lines:range.getClientRects().length,scoreFits:score.scrollWidth<=score.clientWidth+1,ownerFits:owner.scrollWidth<=owner.clientWidth+1};
    });
    for(const c of report.checks)assert.ok(c.contrast>=4.5,JSON.stringify(c));
    assert.match(report.score,/^\d+\/\d+$/);
    assert.equal(report.lines,1);
    assert.ok(report.scoreFits&&report.ownerFits,JSON.stringify(report));
  }
  const click=selector=>page.locator(selector).first().click();
  async function submit(selector) {
    await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),click(selector)]);
  }
  await page.goto(root);
  await verify();
  assert.equal(await page.locator('.scene.rn-opening').count(),15);
  assert.equal(await page.locator('img[data-pf-src]:not([src])').count(),12);
  for(const [width,height] of [[1440,900],[829,690],[390,844],[320,620]]){
    await page.setViewportSize({width,height});
    await verifyVisualFoundation();
    await verify();
  }
  await page.setViewportSize({width:1440,height:900});

  await shot('desktop');
  for(const id of ['guest','invisible','owner','invitation']){
    await page.locator('#'+id).scrollIntoViewIfNeeded();
    await shot('desktop-'+id);
  }
  // Opt-in diagnostics on a real viewport; no writes to the hotel session.
  await page.setViewportSize({width:829,height:690});
  await page.goto(root+'/preview?lang=ru&qa=visual');
  await page.locator('[data-pf-visual-qa] summary').click();
  await page.locator('[data-pf-qa-run]').click();
  const deviceReport=JSON.parse(await page.locator('[data-pf-qa-output]').inputValue());
  assert.equal(deviceReport.viewport.width,829);
  assert.equal(deviceReport.viewport.height,690);
  assert.equal(deviceReport.scenes.length,15);
  assert.equal(deviceReport.operations.roles.length,2);
  assert.ok(deviceReport.operations.sameRow);
  assert.equal(deviceReport.performance.externalResourceCount,0);
  const resourceBudget=deviceReport.performance.resourceBudget;
  assert.equal(resourceBudget.sameOriginCount+resourceBudget.externalResourceCount,deviceReport.performance.resourceCount);
  assert.equal(resourceBudget.totals.count,resourceBudget.sameOriginCount);
  assert.equal(resourceBudget.totals.transferBytes,deviceReport.performance.transferredResourceBytes);
  assert.ok(resourceBudget.groups.image.count>=1&&resourceBudget.groups.style.count>=1);
  assert.ok(deviceReport.performance.imageInventory.deferred>0);
  assert.ok(deviceReport.performance.imageInventory.loaded<=deviceReport.performance.imageInventory.total);

  await page.goto(root+'/preview?lang=ru');
  assert.equal(await page.locator('[data-pf-visual-qa]').count(),0);
  await page.setViewportSize({width:1440,height:900});
  // P07: real-browser chapter jumps and background animation suspension.
  await page.goto(root+'/preview#arrival');
  await page.evaluate(()=>document.getElementById('chapters').showModal());
  await page.waitForFunction(()=>document.body.classList.contains('pf-motion-suspended'));
  assert.equal(await page.locator('#arrival .backdrop').evaluate(el=>getComputedStyle(el).animationPlayState),'paused');
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!document.body.classList.contains('pf-motion-suspended'));
  await page.locator('#owner').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await page.waitForFunction(()=>document.querySelector('[data-current]').textContent==='09');
  await page.locator('#arrival').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await page.waitForFunction(()=>document.querySelector('[data-current]').textContent==='01');
  // P13.5: target-local motion and dynamic reduced-motion opt-out.
  // Pause the test animation so scheduling delays cannot hide an already-finished transition.
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(root+'/preview#arrival');
  await page.locator('#identity .rn-editorial-head').evaluate(el=>{
    const native=el.animate.bind(el);
    el.dataset.qaMotionCalls='0';
    el.animate=(...args)=>{const animation=native(...args);animation.pause();el.dataset.qaMotionCalls=String(Number(el.dataset.qaMotionCalls)+1);return animation};
  });
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('#identity .rn-editorial-head').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await page.waitForFunction(()=>document.querySelector('#identity .rn-editorial-head').dataset.qaMotionCalls==='1');
  assert.ok(await page.locator('#identity .rn-editorial-head').evaluate(el=>el.getAnimations().length>0));
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>document.querySelector('#identity .rn-editorial-head').getAnimations().length===0);
  assert.ok(await page.locator('#identity .rn-editorial-head').isVisible());
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('#identity .rn-editorial-head').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  assert.equal(await page.locator('#identity .rn-editorial-head').getAttribute('data-qa-motion-calls'),'1');
  await page.locator('#arrival').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await page.waitForFunction(()=>document.querySelector('[data-current]').textContent==='01');

  await page.emulateMedia({reducedMotion:'reduce'});
  await click('.start .cta');
  await page.waitForFunction(()=>document.querySelector('[data-current]').textContent==='02');
  await page.waitForFunction(()=>Math.abs(document.getElementById('identity').getBoundingClientRect().top-document.querySelector('.mast').getBoundingClientRect().height)<16);
  await page.evaluate(()=>document.activeElement?.blur());
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(()=>document.querySelector('[data-current]').textContent==='03');
  const chooseMode=async mode=>{
    const select=page.locator('[data-sg-mode-select]');
    if(await select.isVisible())await select.selectOption(mode);
    else await page.locator(mode==='auto'?'[data-pf-auto-mode]':'[data-sg-mode-button="'+mode+'"]').click();
    assert.equal(await page.locator('[data-sg-viewer]').getAttribute('data-sg-requested'),mode);
  };
  const choosePage=i=>page.locator('[data-pf-slide="'+i+'"]:visible').click();
  for(let i=0;i<4;i++){
    await choosePage(i);
    assert.ok(await page.locator('.rn-device-pair').nth(i).isVisible());
    assert.equal(await page.locator('.rn-device-pair:visible').count(),1);
  }
  for(const [width,height] of [[1440,900],[829,690],[390,844]]){
    await page.setViewportSize({width,height});
    await page.locator('#website').scrollIntoViewIfNeeded();
    await chooseMode('auto');
    assert.equal(await page.locator('[data-pf-auto-mode]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('[data-sg-viewer]').getAttribute('data-sg-mode'),width===390?'mobile':width===829?'tablet':'desktop');
    for(const mode of ['desktop','fold','mobile']){
      await chooseMode(mode);
      assert.equal(await page.locator('[data-sg-viewer]').getAttribute('data-sg-mode'),mode);
      assert.equal(await page.locator('.rn-device-pair:visible').count(),1);
      assert.equal(await page.locator('.rn-browser:visible').count(),mode==='mobile'?0:1);
      assert.equal(await page.locator('.rn-phone:visible').count(),mode==='mobile'?1:0);
      assert.equal(await page.locator('.rn-device-pair:visible img[data-pf-src]:visible').count(),0);
      await verify();
    }
    await chooseMode('mobile');
    await page.locator('.rn-device-pair:visible .rn-phone [data-pf-slide="2"]').click();
    assert.ok(await page.locator('.rn-device-pair').nth(2).isVisible());
    await chooseMode('fold');
    assert.ok(await page.locator('.rn-device-pair').nth(2).isVisible());
    const geometry=await page.locator('.rn-device-pair:visible .rn-browser .pf-site-viewport').evaluate(el=>({columns:getComputedStyle(el).gridTemplateColumns.split(' ').length,scroll:getComputedStyle(el).overflowY}));
    assert.equal(geometry.columns,width>600?2:1);
    assert.equal(geometry.scroll,'auto');
    await choosePage(2);
    await page.locator('[data-sg-expand]').click();
    assert.ok(await page.locator('[data-sg-dialog]').isVisible());
    assert.equal(await page.locator('[data-sg-dialog]').evaluate(el=>getComputedStyle(el).display),'grid');
    const frame=await page.locator('[data-sg-dialog] .rn-device-pair:visible .rn-browser').evaluate(el=>({width:el.getBoundingClientRect().width,overflow:el.scrollWidth-el.clientWidth}));
    assert.ok(frame.width>0&&frame.overflow<=2);
    assert.equal(await page.locator('[data-sg-expand]').getAttribute('aria-expanded'),'true');
    assert.ok(await page.locator('[data-sg-expand]').isHidden());
    await page.locator('[data-sg-dialog]').evaluate(d=>{const r=d.getBoundingClientRect();d.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+5,clientY:r.top+5,button:0}))});
    assert.ok(await page.locator('[data-sg-dialog]').isVisible());
    assert.equal(await page.locator('[data-sg-dialog] [data-sg-viewer]').count(),1);
    assert.ok(await page.locator('.rn-device-pair').nth(2).isVisible());
    await shot('signature-viewer-'+width);
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!document.querySelector('[data-sg-dialog]').open&&!history.state?.atelvianStudioPreview&&document.activeElement?.hasAttribute('data-sg-expand'));
    assert.equal(await page.locator('[data-sg-expand]').getAttribute('aria-expanded'),'false');
    assert.ok(await page.locator('[data-sg-expand]').evaluate(el=>document.activeElement===el));
    assert.equal(await page.locator('[data-sg-dialog] [data-sg-viewer]').count(),0);
    assert.ok(await page.locator('.rn-device-pair').nth(2).isVisible());
  }
  // P13.3: resize in a single session instead of resetting Auto at each size.
  await page.setViewportSize({width:829,height:690});
  await chooseMode('auto');
  await choosePage(1);
  const studio=page.locator('[data-sg-viewer]');
  const activeBrowser=page.locator('.rn-device-pair:visible .rn-browser .pf-site-viewport');
  const activePhone=page.locator('.rn-device-pair:visible .rn-phone .pf-site-viewport');
  const rememberScroll=el=>{el.scrollTop=Math.min(80,el.scrollHeight-el.clientHeight);el.dispatchEvent(new Event('scroll'));return el.scrollTop};
  const foldOffset=await activeBrowser.evaluate(rememberScroll);
  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(()=>document.querySelector('[data-sg-viewer]').dataset.sgMode==='mobile');
  assert.ok(await page.locator('.rn-device-pair').nth(1).isVisible());
  const mobileOffset=await activePhone.evaluate(rememberScroll);
  await page.setViewportSize({width:829,height:690});
  await page.waitForFunction(()=>document.querySelector('[data-sg-viewer]').dataset.sgMode==='tablet');
  assert.equal(await activeBrowser.evaluate(el=>el.scrollTop),foldOffset);
  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(()=>document.querySelector('[data-sg-viewer]').dataset.sgMode==='mobile');
  assert.equal(await activePhone.evaluate(el=>el.scrollTop),mobileOffset);
  await chooseMode('mobile');
  await page.setViewportSize({width:829,height:690});
  assert.equal(await studio.getAttribute('data-sg-mode'),'mobile');
  await chooseMode('auto');
  assert.equal(await studio.getAttribute('data-sg-mode'),'tablet');
  assert.ok(await page.locator('.rn-device-pair').nth(1).isVisible());
  // P13.4: touch-direction semantics and compact dialog geometry at narrow widths.
  await page.setViewportSize({width:320,height:700});
  await chooseMode('auto');
  await choosePage(1);
  await page.locator('[data-sg-expand]').click();
  assert.equal(await page.locator('[data-sg-dialog] .rn-phone:visible .pf-site-navigation:visible').count(),1);
  const activeMobileFigure=page.locator('.rn-device-pair:visible .rn-phone .pf-site-viewport figure');
  const swipe=async(dx,dy,multi=false)=>activeMobileFigure.evaluate((el,{dx,dy,multi})=>{
    const x=150,y=120;
    const point=(identifier,clientX,clientY)=>({identifier,clientX,clientY});
    const send=(type,touches,changedTouches)=>{
      const event=new Event(type,{bubbles:true});
      Object.defineProperties(event,{touches:{value:touches},changedTouches:{value:changedTouches}});
      (el.querySelector('img')??el).dispatchEvent(event);
    };
    send('touchstart',[point(1,x,y)],[]);
    if(multi)send('touchmove',[point(1,x-20,y),point(2,x+20,y)],[]);
    send('touchend',[],[point(1,x+dx,y+dy)]);
  },{dx,dy,multi});
  await swipe(-90,8);
  assert.ok(await page.locator('.rn-device-pair').nth(2).isVisible());
  await swipe(-12,100);
  assert.ok(await page.locator('.rn-device-pair').nth(2).isVisible());
  await swipe(90,0,true);
  assert.ok(await page.locator('.rn-device-pair').nth(2).isVisible());
  await swipe(90,5);
  assert.ok(await page.locator('.rn-device-pair').nth(1).isVisible());
  const mobileGeometry=await page.locator('[data-sg-dialog] .rn-phone:visible .pf-site-navigation').evaluate(el=>({overflow:el.scrollWidth-el.clientWidth,rows:new Set([...el.children].map(c=>Math.round(c.getBoundingClientRect().top+c.getBoundingClientRect().height/2))).size,controls:[...el.querySelectorAll('button')].every(b=>b.getBoundingClientRect().height>=44)}));
  assert.ok(mobileGeometry.overflow<=2&&mobileGeometry.controls);
  assert.equal(mobileGeometry.rows,2);
  assert.ok(await activePhone.evaluate(el=>el.clientHeight>=300));
  assert.ok(await page.locator('[data-sg-dialog] .rn-phone .pf-site-navigation:visible').isVisible());
  await page.locator('[data-sg-dialog] [data-close]').click();
  await page.waitForFunction(()=>!document.querySelector('[data-sg-dialog]').open&&!history.state?.atelvianStudioPreview&&document.activeElement?.hasAttribute('data-sg-expand'));
  assert.ok(await page.locator('.rn-device-pair').nth(1).isVisible());
  await page.setViewportSize({width:1440,height:900});
  await click('.counter');
  await click('#chapters a[href="#discovery"]');
  for(let i=0;i<5;i++){
    await page.locator('.imperial-search .tab-bar button').nth(i).click();
    assert.ok(await page.locator('.imperial-search article').nth(i).isVisible());
    assert.equal(await page.locator('.imperial-search article:visible').count(),1);
  }
  await page.locator('[data-sg-search-expand]').click();
  assert.ok(await page.locator('[data-sg-search-dialog]').isVisible());
  assert.notEqual(await page.locator('[data-sg-search-dialog]').evaluate(el=>getComputedStyle(el).display),'grid');
  assert.equal(await page.locator('[data-sg-search-dialog] [data-sg-search]').count(),1);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('[data-pf-reset]').click();
  await page.locator('[data-pf-play]').click();
  await page.locator('[data-pf-film][data-playing="true"]').waitFor();
  await page.locator('.sg-search-tabs button').last().click();
  assert.equal(await page.locator('[data-pf-film]').getAttribute('data-playing'),'false');
  assert.ok(await page.locator('.sg-provider:visible [data-sg-result]').isVisible());
  await shot('signature-discovery-expanded');
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!document.querySelector('[data-sg-search-dialog]').open&&!history.state?.atelvianStudioPreview&&document.activeElement?.hasAttribute('data-sg-search-expand'));
  assert.equal(await page.locator('[data-sg-search-dialog] [data-sg-search]').count(),0);
  assert.ok(await page.locator('.sg-provider-4').isVisible());
  await page.emulateMedia({reducedMotion:'reduce'});
  const lastDiscovery=page.locator('.imperial-search .tab-bar button').last();
  await lastDiscovery.press('ArrowRight');
  assert.ok(await page.locator('.imperial-search article').first().isVisible());
  await page.locator('.imperial-search .tab-bar button').first().press('End');
  assert.ok(await page.locator('.imperial-search article').last().isVisible());
  for(const step of [1,2,0]){
    await page.locator('[data-rn-step="'+step+'"]').click();
    assert.ok(await page.locator('#rn-discovery-stage-'+step).isVisible());
    assert.equal(await page.locator('[data-rn-panel]:visible').count(),1);
  }
  await page.locator('[data-rn-next="1"]').click();
  await page.locator('[data-rn-next="2"]').click();
  assert.match(await page.locator('#rn-discovery-stage-2 a.cta').getAttribute('href'),/#reserve$/);
  await page.locator('[data-rn-step="0"]').click();
  assert.ok(await page.locator('.imperial-search article').last().isVisible());
  // P03: deliberate playback, manual seek and interruption, preserving nested tabs.
  await page.locator('[data-pf-reset]').click();
  assert.equal(await page.locator('[data-pf-frame-number]').textContent(),'1 / 7');
  assert.ok(await page.locator('[data-pf-play]').isDisabled());
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('[data-pf-play]').click();
  await page.waitForFunction(()=>document.querySelector('[data-pf-frame-number]').textContent==='2 / 7',{},{timeout:8000});
  await page.locator('[data-pf-play]').click();
  assert.equal(await page.locator('[data-pf-film]').getAttribute('data-playing'),'false');
  await page.locator('[data-pf-next]').click();
  assert.equal(await page.locator('[data-pf-frame-number]').textContent(),'3 / 7');
  await page.locator('[data-rn-step="1"]').click();
  assert.ok(await page.locator('#rn-discovery-stage-1').isVisible());
  await page.locator('[data-pf-next]').click();
  assert.ok(await page.locator('#rn-discovery-stage-2').isVisible());
  assert.ok(await page.locator('[data-pf-next]').isDisabled());
  await page.locator('[data-pf-prev]').click();
  assert.ok(await page.locator('#rn-discovery-stage-1').isVisible());
  await page.locator('[data-pf-prev]').click();
  assert.ok(await page.locator('.sg-provider-4').isVisible());
  await page.emulateMedia({reducedMotion:'reduce'});
  await verify();
  await shot('renaissance-discovery');
  await click('.counter');
  await click('#chapters a[href="#invisible"]');
  for(let i=0;i<5;i++){
    await page.locator('.imperial-operations .tab-bar button').nth(i).click();
    const panel=page.locator('.imperial-operations article').nth(i);
    assert.ok(await panel.isVisible());
    assert.equal(await panel.locator('.sg-ops-devices > section').count(),3);
    assert.equal(await page.locator('.imperial-operations article:visible').count(),1);
  }
  assert.ok(await page.locator('[data-sg-ops-next]').isDisabled());
  await page.locator('[data-sg-ops-reset]').click();
  assert.ok(await page.locator('.sg-ops-panel').first().isVisible());
  await page.locator('[data-sg-ops-next]').click();
  assert.ok(await page.locator('.sg-ops-panel').nth(1).isVisible());
  await page.setViewportSize({width:829,height:690});
  for(const [width,height,count] of [[829,690,2],[344,800,1],[1440,900,3]]){
    await page.setViewportSize({width,height});
    const roles=await page.locator('.sg-ops-panel:visible .sg-ops-devices > section:visible').evaluateAll(els=>els.map(e=>e.getBoundingClientRect().toJSON()));
    assert.equal(roles.length,count);
    assert.ok(roles.every((r,i)=>r.width>0&&Math.abs(r.top-roles[0].top)<2&&(!i||r.left>=roles[i-1].right-1)));
    await verify();
    if(width===829)await shot('perfection-operations-fold');
  }
  await shot('signature-living-operations');
  await click('.counter');
  await click('#chapters a[href="#revenue"]');
  await page.locator('[data-rn-preset="0"]').click();
  assert.equal(await page.locator('[data-rn-gross]').textContent(),new Intl.NumberFormat('en',{style:'currency',currency:'EUR'}).format(0));
  await page.locator('[data-rn-preset="40"]').click();
  assert.equal(await page.locator('[data-rn-preset="40"]').getAttribute('aria-pressed'),'true');
  await page.locator('[data-rn-preset="20"]').click();
  assert.equal(await page.locator('[data-pf-scenario="20"] [data-pf-net]').textContent(),await page.locator('[data-savings]').evaluate(el=>el.value));
  await page.locator('#revenue details:has([data-pf-break-even]) > summary').click();
  assert.ok(await page.locator('[data-pf-break-even]').isHidden());
  await page.locator('[data-exchange]').fill('1');
  assert.ok(await page.locator('[data-pf-break-even]').isVisible());
  await page.locator('[data-roi-field="otaShare"]').fill('0');
  assert.equal(await page.locator('[data-pf-break-even]').textContent(),'—');
  await page.locator('[data-roi-field="otaShare"]').fill('50');
  await shot('renaissance-revenue');
  const rate=page.locator('[data-roi-field="adr"]');
  await rate.fill('100');
  const initial=await page.locator('[data-savings]').textContent();
  await rate.fill('200');
  assert.notEqual(await page.locator('[data-savings]').textContent(),initial);
  await page.locator('[data-roi-field="otaShare"]').fill('100');
  await page.locator('[data-roi-field="shift"]').fill('0');
  assert.equal(await page.locator('[data-direct-after]').textContent(),'0.0%');
  await page.locator('[data-roi-field="shift"]').fill('100');
  assert.equal(await page.locator('[data-direct-after]').textContent(),'100.0%');
  await page.locator('[data-roi-field="shift"]').fill('20');
  const old=await page.locator('[data-savings]').textContent();
  await page.locator('[data-shift]').press('ArrowRight');
  assert.notEqual(await page.locator('[data-savings]').textContent(),old);
  await click('.counter');
  await click('#chapters a[href="#booking"]');
  await page.locator('[data-pf-room="1"]').click();
  assert.equal(await page.locator('[data-rn-booking] select[name=room]').inputValue(),'1');
  assert.equal(await page.locator('[data-pf-nights]').textContent(),'2');
  assert.equal(await page.locator('[data-pf-stay-total]').textContent(),new Intl.NumberFormat('en',{style:'currency',currency:'EUR'}).format(680));
  await page.locator('[data-rn-booking] select[name=room]').selectOption('1');
  assert.ok(await page.locator('[data-rn-room="1"]').isVisible());
  assert.equal(await page.locator('[data-rn-room]:visible').count(),1);
  await page.locator('[data-rn-booking] select[name=room]').selectOption('0');
  await page.locator('[data-rn-booking] input[name=extra][value="1"]').check();
  assert.equal(await page.locator('[data-pf-stay-total]').textContent(),new Intl.NumberFormat('en',{style:'currency',currency:'EUR'}).format(1400));
  await shot('renaissance-booking');
  await submit('.booking button');
  await page.locator('#review').waitFor();
  await page.locator('#review input[type=checkbox]').check();
  await submit('#review button');
  await page.locator('.notice').waitFor();
  await submit('.notice a');
  assert.match(await page.locator('#inquiries').innerText(),/Suite Bellagio/);
  await submit('.rn-owner-sidebar-foot a[href*="/growth?"]');
  await submit('.rn-commercial-header > a');
  await submit('.mast a[href*="/guest?"]');
  assert.ok(await page.locator('[data-guest-view="home"]').isVisible());
  assert.match(await page.locator('.rn-guest-stay-cover img').getAttribute('src'),/suite\.webp$/);
  for(const width of [1440,829,390]){
    await page.setViewportSize({width,height:900});
    assert.equal(await page.locator('.sg-guest-companion').isVisible(),width>740);
    await verify();
    await shot('signature-guest-'+width);
  }
  await page.setViewportSize({width:1440,height:900});
  await shot('renaissance-guest-home');
  await submit('.rn-guest-rail a[href*="view=stay"]');
  assert.ok(await page.locator('#stay-guide').isVisible());
  await submit('.rn-guest-rail a[href*="view=concierge"]');
  assert.ok(await page.locator('#concierge').isVisible());
  await shot('renaissance-guest-concierge');
  await submit('[data-guest-view]:visible .quick button[value="breakfast"]');
  assert.match(await page.locator('.answer').innerText(),/7:30/);
  await submit('[data-guest-view]:visible .quick button[value="towels"]');
  await submit('.answer button');
  await submit('#requests a[href*="/owner?"]');
  await submit('#requests button');
  await submit('#requests a[href*="view=housekeeping"]');
  for(let i=0;i<3;i++) await submit('#requests button');
  await submit('#requests a[href*="/guest?"]');
  assert.match(await page.locator('#requests').innerText(),/Completed/);
  console.log('Browser: chapters, SEO/GEO, calculator, booking → owner, guest → staff → guest');
  await page.goto(root+'/preview#ecosystem');
  assert.equal(await page.locator('.rn-ecosystem-nodes a').count(),6);
  assert.equal(await page.locator('.rn-activation-stages article').count(),6);
  await page.locator('[data-sg-journey="service"]').click();
  assert.equal(await page.locator('[data-sg-ecosystem]').getAttribute('data-active'),'guest');
  await page.locator('[data-sg-route-next]').click();
  assert.equal(await page.locator('[data-sg-ecosystem]').getAttribute('data-active'),'staff');
  await page.locator('[data-sg-route-reset]').click();
  assert.equal(await page.locator('[data-sg-ecosystem]').getAttribute('data-active'),'guest');
  await page.locator('[data-sg-route-next]').click();
  assert.equal(await page.locator('[data-pf-route-count]').textContent(),'2 / 4');
  assert.ok(await page.locator('[data-pf-segment="service:1"]').evaluate(el=>el.classList.contains('current')));
  await page.locator('[data-pf-route-prev]').click();
  assert.equal(await page.locator('[data-pf-route-count]').textContent(),'1 / 4');
  assert.equal(await page.locator('.pf-route-segment.current').count(),0);
  await page.setViewportSize({width:829,height:690});
  await verify();
  await page.locator('.pf-activation details').nth(4).locator('summary').click();
  assert.ok(await page.locator('.pf-activation details').nth(4).evaluate(el=>el.open));
  assert.equal(await page.locator('.pf-activation details[open]').count(),1);
  assert.equal(await page.locator('.pf-activation-gate:visible').count(),6);
  await verify();
  await shot('perfection-activation-fold');
  await shot('renaissance-commercial');
  // P09.3: standalone concepts respect live motion preferences and retain content.
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(root+'/preview/collection?concept=signature&lang=en');
  const material=page.locator('#concept-materials');
  await material.scrollIntoViewIfNeeded();
  assert.ok(await material.isVisible());
  assert.equal(await page.locator('.pf-concept-enter').count(),0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('.pf-concept-next').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>[...document.querySelectorAll('.pf-concept-enter')].every(el=>getComputedStyle(el).animationName==='pf-concept-arrive'));
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>!document.querySelector('.pf-concept-enter'));
  assert.ok(await page.locator('.pf-concept-next a').isVisible());
  await page.locator('.pf-concept-story-nav a[href="#concept-materials"]').click();
  assert.ok(page.url().endsWith('#concept-materials'));
  for(const width of [1440,829,390]){
    await page.setViewportSize({width,height:900});
    await page.goto(root+'/preview#atelier');
    assert.equal(await page.locator('.rn-concept-card').count(),12);
    const links=await page.locator('.rn-concept-card').evaluateAll(nodes=>nodes.map(a=>a.href));
    for(const href of links){
      await page.goto(href);
      await verify();
      assert.equal(await page.locator('.rn-concept-hero .rn-study, .rn-concept-hero .rn-concept-art, .rn-concept-hero .sg-concept-photo').count(),1);
      assert.ok(await page.locator('.rn-concept-apply .sov-web a').isVisible());
      assert.equal(await page.locator('.pf-brand-mark').count(),2);
      assert.equal(await page.locator('.pf-brand-palette>div').count(),4);
      assert.equal(await page.locator('input[name=op][value=inquiry]').count(),0);
    }
    console.log('Browser: 12 fictional concepts at '+width);
  }
  await page.setViewportSize({width:829,height:690});
  for(const [period,count] of [[3,3],[7,7],[30,7]]){
    await page.goto(root+'/preview/owner?view=analytics&period='+period+'&lang=en');
    assert.ok(await page.locator('.pf-executive-workspace').isVisible());
    assert.equal(await page.locator('.rn-owner-sidebar').isVisible(),false);
    assert.equal(await page.locator('.pf-exec-table tbody tr').count(),count);
    assert.match(await page.locator('.pf-exec-toolbar nav [aria-current]').textContent(),new RegExp('^'+period+' '));
    await verify();
  }
  await page.goto(root+'/preview/growth?mode=lab&lang=en');
  assert.ok(await page.locator('[data-pf-growth-lab]').isVisible());
  assert.equal(await page.locator('.sg-growth-actions').count(),0);
  assert.equal(await page.locator('[data-pf-lab-ctr]').textContent(),'5.0%');
  const labField=key=>page.locator('[data-pf-lab-field="'+key+'"]');
  async function enterCount(key,value){
    const field=labField(key);
    await field.fill(value);
    // Commit the dependent limits before selecting the next number.
    await field.blur();
    assert.equal(await field.inputValue(),value);
  }
  await enterCount('impressions','0');
  assert.equal(await page.locator('[data-pf-lab-ctr]').textContent(),'—');
  assert.equal(await page.locator('[data-pf-lab-conversion]').textContent(),'—');
  assert.equal(await labField('clicks').inputValue(),'0');
  assert.equal(await labField('inquiries').inputValue(),'0');
  await enterCount('impressions','100');
  await enterCount('clicks','20');
  await enterCount('inquiries','2');
  assert.equal(await page.locator('[data-pf-lab-ctr]').textContent(),'20.0%');
  assert.equal(await page.locator('[data-pf-lab-conversion]').textContent(),'10.0%');
  await page.locator('[data-pf-lab-reset]').click();
  assert.equal(await page.locator('[data-pf-lab-ctr]').textContent(),'5.0%');
  assert.equal(await page.locator('[data-pf-lab-conversion]').textContent(),'5.0%');
  await verify();
  await page.goto(root+'/preview/growth?lang=en');
  assert.equal(await page.locator('[data-pf-growth-lab]').count(),0);
  assert.ok(await page.locator('.sg-growth-actions').isVisible());
  for(const [width,height] of [[1920,1080],[1440,900],[1100,800],[1024,768],[884,690],[829,690],[768,1024],[740,900],[600,800],[390,844],[320,620],[884,400]]) {
    await page.setViewportSize({width,height});
    for(const suffix of ['','?lang=ru','/website?design=signature','/website?design=heritage','/website?design=metropolitan&lang=ru',
      '/website?design=coastal',...['imperial','mediterranean','alpine','nordic','urban-loft','wellness','desert','avant-garde'].map(id=>'/website?design='+id+'&lang=ru'),'/guest?lang=ru','/guest?view=concierge&lang=ru','/guest?view=services&lang=ru','/guest?view=stay&lang=ru',...['dining','experiences','requests','guide','notifications','feedback'].map(id=>'/guest?view='+id+'&lang=ru'),'/owner?lang=ru','/owner?view=reception&lang=ru','/owner?view=housekeeping&lang=ru','/owner?view=maintenance&lang=ru','/owner?view=economics&lang=ru','/owner?view=reservations&lang=ru','/owner?view=analytics&period=3&lang=ru','/owner?view=analytics&period=30&lang=ru','/growth?lang=ru','/growth?mode=lab&lang=ru','/invitation?lang=ru']) {
      await page.goto(root+'/preview'+suffix);
      await verify();
      if(width===390||width===1440) await shot(width+'-'+suffix.replace(/[^a-z]/gi,''));
    }
    await page.goto(root+'/preview/owner?lang=ru');
    const nav=page.locator('[data-sg-owner-nav]');
    assert.equal(await nav.evaluate(el=>el.open),width>1100);
    if(width<=1100){
      await nav.locator('summary').click();
      assert.equal(await nav.evaluate(el=>el.open),true);
      await verify();
      await nav.locator('summary').click();
      assert.equal(await nav.evaluate(el=>el.open),false);
    }
    console.log('Browser: adaptive route matrix at '+width+'×'+height);
  }
  await page.setViewportSize({width:390,height:844});
  await page.goto(root+'/preview');
  await page.locator('.imperial-chapter-shortcut').click();
  assert.ok(await page.locator('#chapters').isVisible());
  await page.locator('#chapters a[href="#arrival"]').click();
  assert.equal(await page.locator('#chapters').isVisible(),false);
  await click('.menu-toggle');
  await submit('#menu .invitation-link');
  await page.locator('select[name=collection]').selectOption('coastal');
  await submit('.sg-invitation-workflow form button[type=submit], .sg-invitation-workflow form button')
  await page.locator('.letter input[type=checkbox]').check();
  await submit('.sg-invitation-workflow form button');
  assert.match(await page.locator('.letter [role=status]').innerText(),/Coastal/);
  await page.reload();
  assert.match(await page.locator('.letter [role=status]').innerText(),/Demo complete/);
  await page.goto(root+'/qa#key='+code,{waitUntil:'commit'});
  await page.locator('.arrival').waitFor();
  assert.equal(page.url(),root+'/qa');
  await click('.menu-toggle');
  await submit('#menu .invitation-link');
  await submit('.sg-invitation-workflow form button');
  await page.locator('.letter input[type=checkbox]').check();
  await submit('.sg-invitation-workflow form button');
  assert.match(await page.locator('.letter [role=status]').innerText(),/Invitation accepted/);
  await submit('.colophon button');
  await page.locator('[data-unlock]').waitFor();
  assert.deepEqual(errors,[]);
  console.log('Browser: mobile demo + private fragment redemption, acceptance and logout. No external requests or page errors.');
}

async function main(){
  const root=await mkdtemp(join(tmpdir(),'pc-browser-'));
  const dir=join(root,'qa');
  const {issue}=await import('../src/private-collection/hotels.mjs');
  const {createServer}=await import('../src/server.mjs');
  process.env.ATELVIAN_COLLECTION_DIR=root;
  let browser,server;
  try {
    // WebKit requires TLS for secure cookies even on 127.0.0.1.
    const key=join(root,'key.pem'),cert=join(root,'cert.pem');
    execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=localhost',
      '-addext','subjectAltName=IP:127.0.0.1','-keyout',key,'-out',cert],{stdio:'ignore'});
    server=tlsServer({key:readFileSync(key),cert:readFileSync(cert)},createServer().listeners('request')[0]);
    await mkdir(dir);
    await copyFile(join(__dirname,'../src/private-collection/preview.json'),join(dir,'profile.json'));
    const code=await issue(dir);
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    browser=process.env.PC_ENGINE==='webkit'
      ?await webkit.launch({executablePath:process.env.PC_WEBKIT})
      :await chromium.launch({executablePath:process.env.PC_CHROMIUM});
    await audit(browser,'https://127.0.0.1:'+server.address().port,code);
  } finally {
    await browser?.close();
    server?.close();
    await rm(root,{recursive:true,force:true});
  }
}
main().catch(err=>{console.error(err);process.exitCode=1});
