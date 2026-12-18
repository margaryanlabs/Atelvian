// Optional local browser acceptance. Uses the existing SSR server and Playwright.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const {join}=require('node:path');
const sizes=[[320,640],[344,760],[360,800],[390,844],[430,932],[600,800],[690,829],[720,900],[768,1024],[829,390],[884,690],[1024,768],[1280,800],[1440,900],[1920,1080]];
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
  page.setDefaultTimeout(6000);
  page.on('pageerror',e=>failures.push(e.message));
  page.on('request',r=>{if(r.method()!=='GET')failures.push(r.method())});
  page.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)failures.push(r.status())});
  const resize=(width,height)=>page.setViewportSize({width,height});
  const l=s=>page.locator(s);
  const get=query=>page.goto(origin+'/guest-demo?'+query,{waitUntil:'domcontentloaded'});
  async function shot(name){
   if(!process.env.GUEST_SHOTS)return;
   await page.evaluate(async()=>Promise.all([...document.images].filter(x=>x.loading!=='lazy').map(img=>img.decode().catch(()=>{}))));
   await page.screenshot({path:join(process.env.GUEST_SHOTS,name+'.jpg'),quality:88});
  }
  const nav=l('.stay-nav a');
  const views=['home','concierge','dining','requests','hotel'];
  for(const [width,height] of sizes){
   await resize(width,height);
   await get('view=home&step=2&service=cleaning&item=transfer&quantity=3');
   for(const [i,view] of views.entries()){
    if(i)await nav.nth(i).click();
    const q=new URL(page.url()).searchParams;
    assert.deepEqual(['view','step','service','item','quantity'].map(key=>q.get(key)),[view,'2','cleaning','transfer','3']);
    const geometry=await page.evaluate(()=>{
     const main=document.querySelector('main'),nav=document.querySelector('.stay-nav'),box=main.getBoundingClientRect();
     const outside=[...document.querySelectorAll('.stay-nav a, .stay-header a,main h1, main h2,main h3,main .stay-tile,main .stay-button,select')].filter(el=>{
      const rect=el.getBoundingClientRect();
      return rect.width&&(rect.left< -1||rect.right>innerWidth+1||el.scrollWidth>el.clientWidth+2);
     }).map(e=>e.textContent.trim().slice(0,40));
     return {
      overlap:box.top<document.querySelector('.stay-header').getBoundingClientRect().bottom-1||box.bottom>nav.getBoundingClientRect().top+1,
      overflow:document.documentElement.scrollWidth>innerWidth||main.scrollWidth>main.clientWidth+1||document.documentElement.scrollHeight>innerHeight+1,
      targets:[...nav.children].filter(a=>a.offsetHeight>=44&&a.offsetWidth>=44&&a.getBoundingClientRect().bottom<=innerHeight+1).length,
      outside
     };
    });
    assert.deepEqual(geometry,{overlap:false,overflow:false,targets:5,outside:[]},width+' '+view+' '+JSON.stringify(geometry));
    if(view==='home'&&height>=640)assert.ok(await l('.stay-hero .stay-button').evaluate(b=>b.getBoundingClientRect().bottom<=document.querySelector('main').getBoundingClientRect().bottom));
    if([320,344,720,1440].includes(width))await shot(width+'-'+view);
   }
  }
  console.log('Guest views passed',sizes.length*views.length);
  await resize(344,760);
  await get('view=home&service=cleaning&step=4&rating=5');
  await l('.stay-tile').nth(1).click();
  assert.equal(await l('#selection h2').innerText(),'Fresh towels');
  await l('.mj-current-request a').click();
  assert.match(await l('main').innerText(),/Sample rating: 5/);
  await page.goBack();
  assert.equal(await l('#selection h2').innerText(),'Fresh towels');
  await page.goForward();
  assert.match(await l('main').innerText(),/Sample rating: 5/);
  await nav.nth(1).click();
  await l('#selection .stay-button').click();
  assert.equal(await l('.ux-tracking h2').innerText(),'Fresh towels');
  for(let step=0;step<5;step++){
   assert.equal(await l('.im-care-progress [aria-current]').count(),1);
   assert.equal(await l('.im-care-progress [aria-current] span').innerText(),String(step+1));
   assert.equal(await l('a[href*="/staff-demo"]').count(),0);
   if(step<4)await l('.ux-tracking .stay-button').click();
  }
  await l('.stay-ratings a').nth(3).click();
  await nav.nth(2).click();
  await l('.im-service-card').nth(1).locator('a.stay-button').click();
  await l('select[name=quantity]').selectOption('3');
  await l('#service-review button').click();
  assert.match(await l('#service-review').innerText(),/195\.00/);
  for(let n=0;n<10;n++){
   for(const w of [720,344]){
    await resize(w,780);
    assert.equal(await l('select[name=quantity]').inputValue(),'3');
    assert.equal(await nav.nth(2).getAttribute('aria-current'),'page');
   }
  }
  await nav.nth(3).focus();
  await page.keyboard.press('Enter');
  assert.match(await l('main').innerText(),/Sample rating: 4/);
  await l('.ux-room').click();
  await l('#privacy a').click();
  await l('.stay-tile').first().click();
  assert.match(await l('#selection a').innerText(),/Review privacy settings/);
  await l('#selection a').click();
  assert.equal(await l('#privacy a').innerText(),'Turn off');
  await get('view=requests&service=cleaning&step=4&dnd=1');
  assert.equal(await l('.im-care-progress [aria-current],a[href*="/staff-demo"]').count(),0);
  await shot('344-privacy');
  assert.deepEqual(failures,[]);
  console.log('Passed history, rating, quantity, resize ×10, keyboard and privacy');
 }finally{await browser?.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
