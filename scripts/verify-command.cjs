// Optional Chromium acceptance against the local, read-only owner snapshot.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const {join}=require('node:path');
const widths=[[320,640],[344,760],[390,844],[530,740],[600,800],[699,820],[700,850],[720,900],[768,1024],[829,390],[884,690],[1024,768],[1100,820],[1280,800],[1440,900],[1920,1080]];
async function main(){
 const {createServer}=await import('../src/server.mjs');
 const server=createServer().listen(0,'127.0.0.1');
 await once(server,'listening');
 let browser;
 try{
  const origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'});
  const page=await browser.newPage({reducedMotion:'reduce'});
  const l=s=>page.locator(s);
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.method()!=='GET')errors.push(r.method())});
  page.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)errors.push(r.status())});
  const views=['overview','reservations','rooms','guests','operations','finance','website','growth','membership'];
  const open=view=>page.goto(origin+'/workspace-demo?view='+view,{waitUntil:'domcontentloaded'});
  async function verify(label){
   const report=await page.evaluate(()=>{
    const bad=[...document.querySelectorAll('main h1,main h2,main h3,.owner-table-scroll,td,td span,.owner-metric,main a,summary,.owner-sidebar a,.ux-ticket,.sv-room-signal')].filter(el=>{
     if(!el.getClientRects().length)return false;
     const r=el.getBoundingClientRect();
     return r.left< -1||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+2;
    }).map(x=>[x.tagName,x.className,x.textContent.trim().slice(0,45)]);
    return {overflow:document.documentElement.scrollWidth-innerWidth,bad};
   });
   assert.deepEqual(report,{overflow:0,bad:[]},label+' '+JSON.stringify(report));
  }
  for(const [width,height] of widths){
   await page.setViewportSize({width,height});
   const shot=async(name,selector)=>{
    if(!process.env.COMMAND_SHOTS||![344,720,1440].includes(width))return;
    if(selector)await l(selector).first().evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    await page.screenshot({path:join(process.env.COMMAND_SHOTS,width+'-'+name+'.jpg'),quality:88});
   };
   for(const view of views){
    await open(view);
    const nav=l('.owner-nav:visible,.im-owner-quick:visible');
    assert.equal(await nav.count(),1);
    assert.equal(await nav.locator('a').count(),9);
    assert.equal(await nav.locator('a[aria-current]').getAttribute('href'),'/workspace-demo?view='+view);
    await verify(width+' '+view);
    if(view==='overview'){
     await shot(view);
     await l('[data-priority=requested] a').click();
     assert.equal(new URL(page.url()).searchParams.get('queue'),'requested');
     await l('.ux-ticket summary').press('Enter');
     assert.ok(await l('.ux-ticket .sv-room-signal').isVisible());
     await verify(width+' inspection');
     await shot('inspection','#workboard');
     await l('.ux-board summary').click();
     assert.equal(await l('.sv-task-lane:visible').count(),5);
     await verify(width+' lanes');
     await l('#workboard nav a').nth(3).click();
     assert.match(await l('#workboard .owner-empty').innerText(),/No matching/);
     await l('#workboard nav a').first().click();
     assert.equal(await l('.ux-ticket').count(),1);
    }
    if(view==='reservations'||view==='finance'){
     assert.deepEqual(await l('td span:last-child').allTextContents(),['2027-01-01 — 2027-01-02','2','Confirmed','Unpaid','GEL 180.00']);
     const stacked=await l('.owner-table-scroll').evaluate(e=>e.clientWidth<=608);
     assert.equal(await l('td span:first-child:visible').count(),stacked?5:0);
     assert.ok(await l('td time').evaluateAll(times=>times.length===2&&times.every(t=>t.getClientRects().length===1)));
     if(view==='reservations'){
      await shot(view,'#reservations');
      await l('#reservations a').last().click();
      assert.ok(await l('.owner-empty').isVisible());
      await l('#reservations a').nth(1).click();
      assert.equal(await l('td time').count(),2);
     }
    }
   }
   if(width<700){
    await l('.im-owner-quick summary').press('Enter');
    await verify(width+' More');
    await l('.im-owner-quick a[href$=rooms]').click();
    assert.ok(await l('.owner-room-grid').isVisible());
   }
   console.log(width,'passed');
  }
  assert.deepEqual(errors,[]);
  console.log('Passed',views.length*widths.length,'workspace views, queue, detail, filters and keyboard');
 }finally{await browser?.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
