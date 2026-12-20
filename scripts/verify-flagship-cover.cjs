const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const {createServer}=await import('../src/server.mjs');
 const server=createServer();
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'});
 const origin='http://127.0.0.1:'+server.address().port;
 let count=0;
 try{
  const page=await browser.newPage({viewport:{width:344,height:882},reducedMotion:'reduce'});
  await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  await page.goto(origin+'/');
  for(let run=1;run<=10;run++){
   for(const theme of ['signature','heritage','metropolitan']){
    await page.locator('label[for=im-web-'+theme+']').first().click();
    for(const slug of ['home','rooms','restaurant','experiences','gallery','reservations']){
     await page.locator('label[for=r2-web-'+slug+']').first().click();
     const result=await page.evaluate(()=>[...document.querySelectorAll('.im-web-property')].filter(p=>p.getClientRects().length)
       .flatMap(p=>[...p.querySelectorAll('.r2-web-page')].filter(x=>x.getClientRects().length).map(x=>[p.className,x.className])));
     assert.equal(result.length,1);
     assert.ok(result[0][0].includes('im-web-property-'+theme)&&result[0][1].includes('r2-web-'+slug));
     count++;
    }
   }
  }
  console.log('PASS · Chromium cover 344 × 882 · '+count+' pointer selections, ten cycles, three themes and six pages');
 }finally{await browser.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
