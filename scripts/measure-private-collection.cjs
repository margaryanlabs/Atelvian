/* Optional Chromium laboratory measurement. Use only the synthetic public preview.
   PC_MEASURE_URL=http://127.0.0.1:3000/private-collection/preview node scripts/measure-private-collection.cjs
   This is not a field Core Web Vitals measurement or a load test. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const target=new URL(process.env.PC_MEASURE_URL||'http://127.0.0.1:3000/private-collection/preview');
assert.ok(['http:','https:'].includes(target.protocol)&&target.pathname==='/private-collection/preview'&&!target.username&&!target.password&&!target.hash&&!target.search,'Only a synthetic preview URL without credentials or query is allowed');
async function main(){
 const browser=await chromium.launch({executablePath:process.env.PC_CHROMIUM});
 const results=[];
 try{
  for(const [width,height] of [[1440,900],[829,690],[390,844]]){
   const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
   try{
    const page=await context.newPage();
    await page.route('**/*',route=>new URL(route.request().url()).origin===target.origin?route.continue():route.abort());
    await page.addInitScript(()=>{
     const m={lcp:null,cls:0,windowStart:null,lastShift:null,windowValue:0};
     window.__pcLab=m;
     try{new PerformanceObserver(list=>{for(const e of list.getEntries())m.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true})}catch{}
     try{new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput){
       if(m.windowStart===null||e.startTime-m.lastShift>1000||e.startTime-m.windowStart>5000){m.windowStart=e.startTime;m.windowValue=0}
       m.lastShift=e.startTime;m.windowValue+=e.value;m.cls=Math.max(m.cls,m.windowValue);
     }}).observe({type:'layout-shift',buffered:true})}catch{}
    });
    // Do not use route interception during the cache measurement: Playwright routing disables HTTP cache.
    await page.unroute('**/*');
    for(const visit of ['first-navigation','repeat-navigation']){
     const response=await page.goto(target.href+'?lang=ru',{waitUntil:'load',timeout:90000});
     assert.equal(response.status(),200);
     assert.equal(new URL(page.url()).origin,target.origin);
     assert.equal(new URL(page.url()).pathname,target.pathname);
     await page.evaluate(()=>document.fonts.ready);
     await page.waitForTimeout(2000);
     const m=await page.evaluate(()=>{
      const nav=performance.getEntriesByType('navigation')[0];
      const resources=performance.getEntriesByType('resource');
      const assets=resources.filter(r=>['css','script','img','link'].includes(r.initiatorType));
      return {lcpMs:window.__pcLab.lcp,cls:window.__pcLab.cls,ttfbMs:nav.responseStart-nav.requestStart,documentTransfer:nav.transferSize,resourceTransfer:resources.reduce((s,r)=>s+r.transferSize,0),assetEncodedBytes:assets.reduce((s,r)=>s+r.encodedBodySize,0),requests:resources.length,external:resources.filter(r=>new URL(r.name).origin!==location.origin).length,overflow:document.documentElement.scrollWidth>innerWidth+1};
     });
     assert.equal(m.external,0,'Unexpected external resource');
     results.push({width,height,visit,...m});
    }
   }finally{await context.close()}
  }
  console.log(JSON.stringify({scope:'Unthrottled synthetic Chromium lab; repeat navigation in same browser context; no INP or field claims',results},null,2));
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
