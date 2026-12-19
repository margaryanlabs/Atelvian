// Only called in the isolated three-identity PostgreSQL exercise.
const assert=require('node:assert/strict');
const {mkdir}=require('node:fs/promises');
const {join}=require('node:path');

module.exports=async function exerciseWebsite({page,other,fixture,url,sizes,site,final}){
 const output=process.env.FACTORY_WEBSITE_QA;
 if(output)await mkdir(output,{recursive:true});
 const proof=page.url();
 const capture=async name=>{
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   const issues=await page.evaluate(async before=>{
    await document.fonts.ready;
    for(const image of document.images)image.loading='eager';
    // Let <picture> select the resized source before decoding its current candidate.
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    await Promise.all([...document.images].map(async(image,index)=>{
     try{await image.decode()}catch{throw Error('Image '+index+' failed to decode at '+innerWidth)}
    }));
    const issues=[];
    if(document.documentElement.scrollWidth>innerWidth+1)issues.push('overflow');
    if(!before){
     if(document.querySelectorAll('h1').length!==1)issues.push('headings');
     for(const a of document.querySelectorAll('a:not(.skip),summary')){
      const b=a.getBoundingClientRect();
      if(!a.checkVisibility({contentVisibilityAuto:true}))continue;
      if(b.width<43.9||b.height<43.9||b.left< -1||b.right>innerWidth+1||!a.innerText.trim())issues.push([a.textContent,b.width,b.height]);
     }
     for(const img of document.images)if(!img.alt&&!img.closest('.identity'))issues.push('alt');
     for(const a of document.links)if(a.origin!==location.origin)issues.push('external');
    }
    return issues;
   },name==='before');
   assert.deepEqual(issues,[],name+' at '+width+'px '+JSON.stringify(issues));
   if(output&&[1440,1280,768,720,390,344,320].includes(width))
    await page.screenshot({path:join(output,name+'-'+width+'.jpg'),quality:86,fullPage:true});
  }
  await page.setViewportSize({width:1280,height:800});
 };
 await capture('before');
 const pending=JSON.parse(await page.locator('.website-copy-review textarea').inputValue());
 assert.equal(pending.version,final.version);
 assert.equal(pending.pages.home.approved,false);
 const open=()=>page.getByRole('link',{name:'Open hotel website',exact:true}).click();
 await open();
 const draftURL=page.url();
 const response=await page.request.get(draftURL);
 assert.equal(response.status(),200);
 assert.equal(response.headers()['cache-control'],'no-store');
 assert.match(response.headers()['content-security-policy'],/img-src 'self';/);
 assert.match(response.headers()['x-robots-tag'],/noindex/);
 assert.doesNotMatch(await response.text(),/profile\.json|QA fixture|data-selected|csrf|<script|pending record|Temporary note/);
 assert.equal((await other.request.get(draftURL)).status(),403);
 assert.equal((await page.request.get(draftURL+'&view=reviewed')).status(),404);
 assert.equal((await page.request.get(draftURL.replace('version='+final.version,'version=1'))).status(),409);
 assert.equal((await page.request.get(draftURL+'&page=rooms')).status(),400);
 assert.equal((await page.request.post(draftURL)).status(),405);
 assert.equal(await page.locator('.feature img').count(),1);
 await page.locator('details.question summary').press('Enter');
 assert.match(await page.locator('details.question').innerText(),/east side/);
 await capture('website');
 await page.locator('.invitation a').click();
 assert.equal(new URL(page.url()).searchParams.get('page'),'rooms');
 assert.equal(await page.locator('.inventory article').count(),3);
 assert.doesNotMatch(await page.locator('main').innerText(),/will be supplied/);
 await capture('rooms');
 await page.setViewportSize({width:344,height:882});
 await page.locator('.menu summary').press('Enter');
 await page.locator('.menu a[href*="page=contact"]').press('Enter');
 assert.match(await page.locator('.facts').innerText(),/qa-signature@example.org/);
 await page.locator('.review>a').click();
 assert.equal(new URL(page.url()).searchParams.get('page'),'contact');
 await page.goto(proof);
 await page.locator('.factory-proof-controls summary').click();
 await page.selectOption('[name=collection]','heritage');
 await page.click('.factory-proof-controls button');
 await open();
 assert.equal(await page.locator('.gallery .covers img').count(),2);
 const images=await page.locator('.gallery img,.feature img').evaluateAll(images=>images.map(i=>i.src));
 assert.equal(images.length,2);
 assert.equal(new Set(images).size,2);
 assert.match(images[1],/suite\.webp$/);
 assert.match(await page.locator('.gallery-caption').innerText(),/Morning in the suite/);
 await capture('gallery');
 await page.locator('.invitation a').click();
 assert.equal(new URL(page.url()).searchParams.get('collection'),'heritage');
 await page.locator('.review>a').click();
 assert.equal(new URL(page.url()).searchParams.get('collection'),'heritage');
 // Only this synthetic fixture receives a private text review. No new grants for other data.
 fixture.review.website=pending;
 for(const slug of ['home','rooms'])Object.assign(pending.pages[slug],{approved:true,source:'QA copy',approvedAt:Date.now()-1000});
 await fixture.save();
 await page.goto(draftURL);
 await page.locator('.review summary').click();
 await page.getByRole('link',{name:'Show reviewed pages'}).click();
 const filtered=page.url();
 assert.equal(new URL(filtered).searchParams.get('view'),'reviewed');
 assert.equal(await page.locator('a[href*="page=contact"]').count(),0);
 await page.locator('.invitation a').click();
 assert.equal(new URL(page.url()).searchParams.get('view'),'reviewed');
 const rooms=page.url();
 pending.pages.rooms.approved=false;
 await fixture.save();
 assert.equal((await page.request.get(rooms)).status(),404);
 await page.goto(filtered);
 assert.equal(await page.locator('.invitation,a[href*="page=rooms"]').count(),0);
 assert.equal(await page.locator('.inventory article').count(),3);
 assert.deepEqual(await site(),final);
 await page.goto(proof);
 console.log('PASS · G12 · TLS property website, keyboard and compact navigation, room inventory, gallery trial, page approval and withdrawal · 4 views × '+sizes.length+' Chromium viewports');
 return {filtered,capture};
};
