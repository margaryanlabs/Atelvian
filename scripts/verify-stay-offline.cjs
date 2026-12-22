// Chromium treats loopback as a secure context. Only synthetic data is served.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const {createServer}=await import('../src/server.mjs');
 const {createUnity}=await import('../src/unity-workspace.mjs');
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 let handler,active=true;
 const calls=[];
 const server=createServer({unity:(req,res)=>handler(req,res)});
 const listen=port=>new Promise(resolve=>server.listen(port,'127.0.0.1',resolve));
 const stop=()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections()});
 try{
  await listen(0);
  const port=server.address().port,host='127.0.0.1:'+port,url='http://'+host;
  handler=createUnity({origin:'https://'+host,resolveStaffSession:async()=>null,
   resolveGuestSession:async()=>active?{raw:'r'.repeat(43),csrf:'x'.repeat(43)}:null,
   factoryPublishing:{reservationDesk:()=>true},
   application:{mode:'persistent_candidate',accessEnabled:true,resolveGuest:async()=>({propertyId:'10000000-0000-0000-0000-000000000001'}),
    async execute(raw,{action}){
    calls.push(action);
    if(action==='guest.memory_read')return {consented:true,values:{language:'ru'}};
    if(action==='guest.order_summary')return {total:1,rows:[{id:'20000000-0000-0000-0000-000000000001',name:'Private tea',version:2,status:'accepted'}]};
    return {room:{label:'PRIVATE-204',version:1,dnd:false},requests:[]};
   }}});
  const page=await browser.newPage({viewport:{width:390,height:844}});
  page.setDefaultTimeout(8000);
  await page.goto(url+'/stay');
  assert.match(await page.innerText('body'),/PRIVATE-204/);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  assert.equal(await page.evaluate(async()=>(await navigator.serviceWorker.ready).scope),url+'/stay');
  await page.context().setOffline(true);
  await page.locator('#stay-connection').waitFor({state:'visible'});
  await page.getByRole('button',{name:/Request service/}).first().click();
  assert.deepEqual(calls,['guest.view','guest.order_summary','guest.memory_read']);
  await page.getByRole('button',{name:/Mark order as read/}).click();
  assert.deepEqual(calls,['guest.view','guest.order_summary','guest.memory_read']);
  await page.getByRole('button',{name:'Save language',exact:false}).click();
  assert.deepEqual(calls,['guest.view','guest.order_summary','guest.memory_read']);
  await page.context().setOffline(false);
  await stop();
  const offline=await page.goto(url+'/stay?topic=reception&locale=en');
  assert.equal(offline.status(),503);
  assert.equal(offline.headers()['cache-control'],'no-store');
  assert.match(await page.innerText('body'),/Connection lost/);
  assert.doesNotMatch(await page.content(),/PRIVATE-204|Private tea|xxxxxxx|topic=|<form/);
  assert.deepEqual(await page.evaluate(()=>caches.keys()),[]);
  active=false;
  await listen(port);
  const [denied]=await Promise.all([page.waitForResponse(url+'/stay'),page.getByText('Try again',{exact:false}).click()]);
  assert.equal(denied.status(),401);
  await page.waitForLoadState();
  assert.doesNotMatch(await page.content(),/PRIVATE-204|Connection lost/);
  assert.deepEqual(calls,['guest.view','guest.order_summary','guest.memory_read']);
  assert.deepEqual(await page.evaluate(()=>caches.keys()),[]);
  console.log('PASS · offline guard, public fallback, empty cache and 401 on reconnect');
 }finally{
  if(server.listening)await stop();
  await browser.close();
 }
})().catch(error=>{console.error(error);process.exitCode=1});
