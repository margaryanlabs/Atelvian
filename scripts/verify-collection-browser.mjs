// Optional QA harness. Start scripts/preview-collection.mjs on loopback first.
// Use an isolated playwright-core installation, no runtime dependency.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright-core')
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const url='http://127.0.0.1:'+Number(process.argv[2]||3000)+'/private-collection/preview'
let errors=0
for(let [width,height] of [[344,800],[720,900],[1440,900],[768,1024],[390,844]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<1100,reducedMotion:'reduce'})
 p.on('pageerror',e=>{errors++;console.error(e)})
 p.setDefaultTimeout(8000)
 const l=s=>p.locator(s),click=s=>l(s).first().click(),txt=s=>l(s).first().textContent(),wait=ms=>p.waitForTimeout(ms)
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 const check=async(label,fn)=>{try{await fn();console.log(width,label,'OK')}catch(e){errors++;console.error(width,label,e.message.slice(0,460),e.stack.split('\n').filter(i=>i.includes('.mjs:'))[0])}}
 await check('chapters',async()=>{
  for(let i=0;i<15;i++){
   await click('[data-show=chapters].counter')
   await l('#chapters nav a').nth(i).click()
   await wait(150)
   assert.equal(+await txt('[data-current]'),i+1)
  }
  await click('.rn-finale-bottom a')
  await wait(100)
  assert.equal(+await txt('[data-current]'),1)
 })
 await check('studio',async()=>{
  await p.goto(url+'#website')
  const select=l('[data-sg-mode-select]')
  for(let mode of ['auto','desktop','tablet','mobile','fold']){
   if(await select.isVisible())await select.selectOption(mode)
   else await click(mode==='auto'?'[data-pf-auto-mode]':'[data-sg-mode-button='+mode+']')
   for(let i=0;i<4;i++){
    await click('[data-pf-slide="'+i+'"]:visible')
    assert.equal(await l('[data-sg-viewer]').getAttribute('data-pf-active-page'),String(i))
    assert.equal(await l('[data-sg-viewer]').getAttribute('data-sg-requested'),mode)
    assert.equal(await l('.rn-device-pair:visible').count(),1)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
  }
  for(let i=0;i<5;i++){
   const expand=l('[data-sg-expand]')
   await expand.evaluate(e=>e.scrollIntoView({block:'center'}))
   await wait(150)
   const y=await p.evaluate(()=>scrollY)
   await expand.click()
   await l('[data-sg-dialog][open]').waitFor()
   if(i%2)await p.goBack()
   else await p.keyboard.press('Escape')
   await expand.waitFor({state:'visible'})
   await p.waitForFunction(()=>document.activeElement?.hasAttribute('data-sg-expand'))
   assert(await expand.isVisible())
   assert(await expand.evaluate(e=>e===document.activeElement))
   assert(Math.abs(await p.evaluate(()=>scrollY)-y)<=16)
  }
  await p.setViewportSize({width:width===344?720:344,height:850})
  await wait(180)
  assert.equal(await select.inputValue(),'fold')
  assert.equal(await l('[data-sg-viewer]').getAttribute('data-pf-active-page'),'3')
  await p.setViewportSize({width,height})
 })
 await p.goto(url+'#discovery')
 await check('discovery',async()=>{
  for(let i=0;i<7;i++){
   if(i)await click('[data-pf-next]')
   assert.equal(await txt('[data-pf-frame-number]'),(i+1)+' / 7')
   assert.equal(await l('#rn-discovery-stage-'+Math.max(0,i-4)+':visible').count(),1)
   if(i<5)assert(await l('.sg-provider-'+i).isVisible())
  }
  await click('[data-pf-reset]')
  assert(await l('.sg-provider-0').isVisible())
  await l('.sg-search-tabs button').nth(3).click()
  assert(await l('.sg-provider-3').isVisible())
  await click('[data-rn-step="1"]')
  await click('[data-rn-step="2"]')
  await click('[data-rn-step="0"]')
  assert(await l('.sg-provider-3').isVisible())
 })
 await check('expanded journey motion',async()=>{
  await p.emulateMedia({reducedMotion:'no-preference'})
  await click('[data-sg-search-expand]')
  const dialog=l('[data-sg-search-dialog][open]')
  await dialog.waitFor()
  await click('[data-pf-play]')
  await dialog.locator('.dx-animating [data-sg-result]:visible').waitFor()
  await p.waitForFunction(()=>{
   const el=document.querySelector('[data-sg-search-dialog] .sg-provider:not([hidden]) [data-sg-result]')
   return el&&getComputedStyle(el).opacity==='1'&&el.getAnimations().every(a=>a.playState==='finished')
  })
  assert.equal(await dialog.locator('.sg-provider:visible [data-sg-result]').evaluate(el=>el.inert),false)
  assert.equal(await dialog.locator('[data-pf-film]').getAttribute('data-playing'),'true')
  await click('[data-pf-play]')
  assert.equal(await dialog.locator('[data-pf-film]').getAttribute('data-playing'),'false')
  const opacity=await dialog.locator('.sg-provider:visible').evaluate(el=>{
   let value=1
   for(let n=el;n;n=n.parentElement)value*=Number(getComputedStyle(n).opacity)
   return value
  })
  assert.equal(opacity,1)
  await p.keyboard.press('Escape')
  await l('[data-sg-search-expand]').waitFor()
  await p.emulateMedia({reducedMotion:'reduce'})
 })
 await check('local photo controls',async()=>{
  await l('.sg-search-tabs button').last().click()
  const gallery=l('.dx-gallery')
  const slide=i=>gallery.locator('[data-dx-slide="'+i+'"]')
  for(const [from,key,to] of [[0,'ArrowRight',1],[1,'End',2],[2,'ArrowRight',0],[0,'ArrowLeft',2],[2,'Home',0]]){
   await slide(from).press(key)
   assert(await slide(to).evaluate(e=>e===document.activeElement))
   assert.equal(await slide(to).getAttribute('aria-pressed'),'true')
   assert.equal(await txt('[data-dx-position]'),(to+1)+' / 3')
   assert.equal(await gallery.locator('[data-dx-shot]:visible').count(),1)
   assert(await gallery.locator('[data-dx-shot="'+to+'"]').isVisible())
   assert.equal(await txt('[data-pf-frame-number]'),'5 / 7')
  }
  const swipe=(dx,dy,multi=false)=>gallery.evaluate((el,{dx,dy,multi})=>{
   const touch=(x,y)=>({identifier:1,clientX:x,clientY:y})
   const fire=(name,touches,changedTouches=[])=>el.dispatchEvent(Object.assign(new Event(name,{bubbles:true}),{touches,changedTouches}))
   fire('touchstart',[touch(150,100)])
   if(multi)fire('touchmove',[touch(145,100),touch(200,90)])
   fire('touchend',[],[touch(150+dx,100+dy)])
  },{dx,dy,multi})
  await swipe(-90,10)
  assert.equal(await txt('[data-dx-position]'),'2 / 3')
  await swipe(10,110)
  await swipe(90,0,true)
  assert.equal(await txt('[data-dx-position]'),'2 / 3')
  await click('[data-pf-reset]')
  assert.equal(await txt('[data-dx-position]'),'1 / 3')
 })
 await check('booking',async()=>{
  await click('[data-pf-room="2"]')
  const total=()=>txt('[data-pf-stay-total]')
  assert.equal(await total(),'€820.00')
  await click('[data-pf-price]')
  assert.notEqual(await total(),'€820.00')
  await l('#booking [name=guests]').fill('99')
  assert.equal(await total(),'—')
  await l('#booking [name=guests]').fill('2')
  await click('[data-pf-price]')
  assert.equal(await total(),'€820.00')
 })
 await check('revenue',async()=>{
  assert.equal(await txt('[data-savings]'),'€2,195.51')
  assert.equal(await txt('[data-year]'),'€26,346.06')
  await l('[data-exchange]').fill('1')
  assert.equal(await txt('[data-savings]'),'€2,146.51')
  assert.equal(await txt('[data-year]'),'€25,259.06')
  await l('[data-exchange]').fill('')
  assert.equal(await txt('[data-year]'),'€26,346.06')
  for(let v of [0,10,40,20]){
   await click('[data-rn-preset="'+v+'"]')
   assert.equal(await txt('[data-share-change]'),'+'+v/2)
  }
 })
 await check('guest',async()=>{
  assert.equal(await l('.rn-guest-feature-links a:visible').count(),3)
  await click('#guest summary')
  assert.equal(await l('.rn-guest-feature-links a:visible').count(),9)
 })
 await check('roles',async()=>{
  for(let i=0;i<5;i++){
   if(i)await click('[data-sg-ops-next]')
   assert(await l('.sg-ops-panel').nth(i).isVisible())
   assert.equal(await l('.sg-ops-devices section:visible').count(),width<640?1:width<=1050?2:3)
   for(let btn of await l('.pc-roles button:visible').all())await btn.click()
  }
  assert(await l('[data-sg-ops-next]').isDisabled())
  await click('[data-sg-ops-reset]')
 })
 await check('owner',async()=>{
  assert.deepEqual(await l('.sg-exec-bar strong').allTextContents(),[580,340,410,580,340,410,580].map(v=>'€'+v+'.00'))
  assert.equal(await txt('.sg-exec-donut text'),'57%')
  await click('#owner summary')
  assert.equal(await l('.rn-owner-preview-side a:visible').count(),6)
 })
 await check('growth',async()=>{
  assert.deepEqual(await l('.sg-growth-kpis strong').allTextContents(),['1/6','5','—','—'])
  await click('#growth summary')
  assert.equal(await l('.rn-growth-checklist article:visible').count(),6)
 })
 await check('design',async()=>{
  assert.equal(await l('.rn-concept-card:visible').count(),4)
  await click('#atelier summary')
  assert.equal(await l('.rn-concept-card:visible').count(),12)
 })
 await check('ecosystem',async()=>{
  for(let btn of await l('[data-sg-module]').all()){
   await btn.click()
   let id=await btn.getAttribute('data-sg-module')
   assert.equal(await l('[data-sg-module-detail]:visible').getAttribute('data-sg-module-detail'),id)
   assert.equal(await l('[aria-current=step] [data-sg-step]:visible').getAttribute('data-sg-node'),id)
   const href=await l('[data-sg-module-detail]:visible a').getAttribute('href')
   assert.equal((await p.request.get(new URL(href,url).href)).status(),200)
  }
 })
 await check('offer',async()=>{
  for(let btn of await l('#activation summary').all())await btn.click()
  assert.deepEqual(await l('#proposal .pair strong').allTextContents(),['$499.00','$49.00'])
  await click('#proposal .pc-offer-action a')
  await p.waitForURL('**/invitation?**')
 })
 await check('review only',async()=>{
  let posts=0
  p.on('request',r=>{if(r.method()==='POST')posts++})
  await p.goto(url+'#booking')
  await click('[data-pf-room="2"]')
  await click('[data-rn-booking] button.cta')
  await l('#review').waitFor()
  assert.match(await txt('#review'),/€820.00/)
  assert.equal(posts,0)
  assert.equal(await l('#review [name=consent]').isChecked(),false)
 })
 if(width===344)await check('cover to inner and back',async()=>{
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready)
  for(const id of ['website','booking','guest','invisible','owner','proposal']){
   const target=l('#'+id)
   await target.evaluate(e=>e.scrollIntoView())
   await wait(300)
   for(const viewport of [{width:720,height:900},{width,height}]){
    await p.setViewportSize(viewport)
    await wait(400)
    const top=(await target.boundingBox()).y
    const header=(await l('.mast').boundingBox()).height
    assert(Math.abs(top-header)<=16,id)
   }
  }
 })
 await p.close()
}
await b.close()
console.log('errors',errors)
process.exitCode=errors?1:0
