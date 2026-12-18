// Read-only L12–14 verification. Requires Playwright and an installed browser.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const {join}=require('node:path');

async function main(){
 const {createServer}=await import('../src/server.mjs');
 const {sampleServices}=await import('../src/sample-services.mjs');
 const server=createServer().listen(0,'127.0.0.1');
 await once(server,'listening');
 let browser;
 try{
  const origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'});
  const p=await browser.newPage({reducedMotion:'reduce'});
  const l=s=>p.locator(s),errors=[];
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(r.method()!=='GET')errors.push(r.method())});
  p.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)errors.push(r.status())});
  const item=l('#ux-item'),quantity=l('#ux-quantity'),total=l('.ux-total strong:visible');
  const widths=[[320,640],[344,760],[390,844],[600,800],[720,900],[768,1024],[829,390],[884,690],[1024,768],[1440,900]];
  async function inspect(selector){
   const geometry=await l(selector).evaluate(root=>[...root.querySelectorAll('h3,button,select,a,label,dd,li,summary')].filter(el=>{
    const r=el.getBoundingClientRect();
    return r.width&&(r.left< -1||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+2);
   }).map(el=>[el.tagName,el.className,el.textContent.slice(0,20)]));
   assert.deepEqual(geometry,[],selector+' '+JSON.stringify(geometry));
  }
  await p.goto(origin+'/',{waitUntil:'domcontentloaded'});
  for(const [width,height] of widths){
   await p.setViewportSize({width,height});
   const shot=async(name,selector)=>{
    if(!process.env.COMMAND_SHOTS||![344,720,1440].includes(width))return;
    await l(selector).evaluate(el=>{
     const bar=document.querySelector('body>header');
     const pad=bar&&getComputedStyle(bar).position==='sticky'?bar.offsetHeight+8:0;
     window.scrollBy({top:el.getBoundingClientRect().top-pad,behavior:'instant'});
    });
    await p.evaluate(()=>Promise.all([...document.images].filter(i=>i.getBoundingClientRect().width&&i.getBoundingClientRect().top<innerHeight&&i.getBoundingClientRect().bottom>0).map(i=>i.decode().catch(()=>{}))));
    await p.screenshot({path:join(process.env.COMMAND_SHOTS,width+'-'+name+'.jpg'),quality:88});
   };
   for(const id of ['overview','reservations','rooms','operations','finance']){
    await l('label[for=r2-command-'+id+']').click();
    const panel=l('#l12 .r2-choice-panel:visible');
    assert.equal(await panel.count(),1);
    assert.ok(await panel.locator('a[href="/workspace-demo?view='+id+'"]').count());
    await inspect('#l12');
    if(id==='overview')await shot('command','.im-command-center');
   }
   for(const [i,id] of ['assigned','accepted','progress','complete','privacy'].entries()){
    await l('label[for=r2-ops-'+id+']').click();
    const panel=l('#l13 .r2-choice-panel:visible');
    assert.equal(await panel.count(),1);
    const step=i===4?1:i;
    assert.equal(await panel.locator('[aria-current=step] span').textContent(),'0'+(step+1));
    assert.equal(await panel.locator('.sv-room-signal dd').nth(1).textContent(),i===4?'Do not disturb':'Off');
    assert.ok(await panel.locator('.sv-room-occupancy').isVisible());
    await inspect('#l13');
    if(i===4)await shot('privacy','.im-living-hotel');
   }
   for(const x of sampleServices){
    await item.selectOption(x.key);
    assert.equal(await l('#l14 .im-service-card:visible').getAttribute('data-service'),x.key);
    const media=await l('#l14 .im-service-card:visible figure.royale-photo').boundingBox();
    assert.ok(media.width>220&&media.height>=150,JSON.stringify(media));
    for(let n=1;n<=10;n++){
     await quantity.selectOption(String(n));
     assert.equal(await total.innerText(),'GEL '+(n*x.unitPrice/100).toFixed(2));
    }
    await inspect('#l14');
    if(x.key==='breakfast'){
     await quantity.selectOption('2');
     await shot('commerce','.im-commerce-luxury');
    }
   }
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   console.log(width,'passed');
  }
  for(const [i,x] of sampleServices.entries()){
   await p.setViewportSize({width:[344,720,1440][i],height:900});
   if(i)await p.goto(origin+'/',{waitUntil:'domcontentloaded'});
   await item.selectOption(x.key);
   await quantity.selectOption('3');
   const expected='GEL '+(x.unitPrice*3/100).toFixed(2);
   await l('.mj-commerce-selection button').click();
   assert.equal(new URL(p.url()).hash,'#service-review');
   const lastTotal=()=>l('.im-service-quote dd').last().textContent();
   assert.equal(await lastTotal(),expected);
   await l('#service-review a[href*="staff-demo"]').click();
   assert.equal(await lastTotal(),expected);
   await l('a[href*="guest-demo"][href*="quantity=3"]').click();
   assert.equal(await lastTotal(),expected);
  }
  assert.deepEqual(errors,[]);
  console.log('Passed 50 command and 50 room states, 300 quotes and 3 guest/staff round trips');
 }finally{await browser?.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
