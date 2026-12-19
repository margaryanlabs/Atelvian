// Called only by verify-factory-postgres after the profile workflow has finished.
const assert=require('node:assert/strict');
const {mkdir}=require('node:fs/promises');
const {join}=require('node:path');
module.exports=async function exerciseSections({page,other,url,origin,get,fixture}){
 const dir=process.env.FACTORY_SECTION_QA;
 if(dir)await mkdir(dir,{recursive:true});
 const sizes=[[1920,1080],[1440,960],[1280,800],[1024,768],[768,1024],[720,900],[673,841],[390,844],[360,740],[344,882],[320,700],[844,390]];
 const capture=async name=>{
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   await page.evaluate(async()=>{
    await document.fonts.ready;
    for(const image of document.images)image.loading='eager';
    // Let <picture> select the resized source before decoding its current candidate.
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    await Promise.all([...document.images].map(async(image,index)=>{
     try{await image.decode()}catch{throw Error('Image '+index+' failed to decode at '+innerWidth)}
    }));
   });
   const issues=await page.evaluate(()=>{
    const failures=document.documentElement.scrollWidth>innerWidth+1?['overflow']:[];
    for(const n of document.querySelectorAll('.sb-byline span'))if(n.offsetHeight>28)failures.push('split number');
    for(const el of document.querySelectorAll('.sb-builder :is(button,a,summary,select,input:not([type=hidden],[type=checkbox])),.sb-stream :is(a,summary)')){
     const box=el.getBoundingClientRect();
     if(box.width&&(box.left< -1||box.right>innerWidth+1||box.height<43.9))failures.push(el.outerHTML.slice(0,75));
    }
    return failures;
   });
   assert.deepEqual(issues,[],name+' at '+width+'px '+JSON.stringify(issues));
   if(dir&&[1440,1280,768,720,390,344,320].includes(width))
    await page.screenshot({path:join(dir,name+'-'+width+'.jpg'),quality:86,fullPage:true});
  }
  await page.setViewportSize({width:1280,height:800});
 };
 const route=url+'/sections',site=()=>get('site.get');
 const rows=async()=>(await site()).pages.find(x=>x.slug==='home').sections;
 const click=async selector=>page.locator(selector).click();
 const open=async kind=>{
  if(await page.locator('.sb-library:not([open])').count())await click('.sb-library summary');
  await click('.sb-library a[href*="add='+kind+'"]');
 };
 const save=async()=>{
  const v=(await site()).version;
  await click('#section-editor button[value=save]');
  await page.waitForSelector('#order');
  assert.equal((await site()).version,v+1);
 };
 const fill=async(title,body)=>{
  await page.fill('#section-editor [name=title]',title);
  if(body)await page.fill('#section-editor [name=body]',body);
 };
 page.setDefaultTimeout(7000);
 assert.equal((await other.request.get(route)).status(),403);
 await page.goto(url+'?page=home');
 await page.fill('#page-editor [name=title]','A courtyard in Tbilisi');
 await page.fill('#page-editor [name=body]','Behind a timber gate, eighteen rooms look onto a garden of juniper and stone. A fictional hotel study.');
 await page.getByRole('button',{name:'Save private draft'}).click();
 const baseline=await site();
 await page.getByRole('link',{name:'Preview saved site'}).click();
 assert.equal(await page.locator('.factory-caption h2').innerText(),'A courtyard in Tbilisi');
 const original=page.url();
 await capture('before');
 await page.getByRole('link',{name:'Return to editor'}).click();
 await page.getByRole('link',{name:'Page sections'}).click();
 assert.equal(await page.locator('.sb-outline li').count(),0);
 await capture('library');
 await open('feature');
 await fill('Morning in the suite','The first light falls across the linen. Open the shutters to hear the courtyard waking below.');
 await page.selectOption('#section-editor [name=subject]','interior');
 await click('button[value=preview]');
 assert.match(await page.locator('[role=status]').innerText(),/Unsaved preview/);
 assert.equal(await page.locator('.sb-feature img').count(),1);
 assert.deepEqual(await site(),baseline);
 await capture('preview');
 const fields=await page.locator('#section-editor form').evaluate(f=>Object.fromEntries(new FormData(f)));
 const submit=actor=>actor.request.post(route,{headers:{Origin:origin},form:{...fields,action:'save'},maxRedirects:0});
 await save();
 assert.equal((await submit(page)).status(),409);
 assert.equal((await submit(other)).status(),403);
 assert.match(await (await page.request.get(original)).text(),/Reopen the saved draft/);
 await open('rooms');
 await fill('Rooms and nightly rates');
 await save();
 await open('link');
 await fill('Find your room','Compare the terrace suite, courtyard room and loft.');
 await page.selectOption('#section-editor [name=target]','rooms');
 await save();
 await open('question');
 await fill('Where is breakfast served?','Join us in the garden room overlooking the courtyard.');
 await save();
 const question=page.locator('.sb-outline li').filter({hasText:'Where is breakfast'});
 await question.locator('[value=earlier]').press('Enter');
 await page.waitForSelector('.sb-outline li:nth-child(3):has-text("Where is breakfast")');
 await question.locator('[value=hide]').click();
 assert.equal(await page.locator('.sb-question').count(),0);
 assert.equal((await rows())[2].hidden,true);
 await question.locator('[value=show]').click();
 await question.locator('.sb-edit').click();
 await fill('Where is breakfast served?','Follow the stone path to the garden room on the east side of the courtyard.');
 await save();
 await open('text');
 await fill('Temporary note','This passage will be removed.');
 await save();
 await page.locator('.sb-edit').last().click();
 await click('.sb-remove summary');
 await page.check('.sb-remove [name=confirm]');
 await click('[value=remove]');
 await page.waitForSelector('#order');
 const final=await site(),stored=await rows();
 assert.deepEqual(stored.map(r=>r.kind),['feature','rooms','question','link']);
 assert.equal(final.version,baseline.version+10);
 assert.deepEqual(final.pages.slice(1),baseline.pages.slice(1));
 assert.doesNotMatch(JSON.stringify(stored),/\.webp|Terrace suite|Temporary note|profile.json/);
 await capture('editor');
 await page.getByRole('link',{name:'Preview saved site'}).click();
 assert.match(await page.locator('.sb-rooms').innerText(),/Terrace suite/);
 await page.locator('.sb-question summary').press('Enter');
 assert.match(await page.locator('.sb-question p').innerText(),/east side/);
 await capture('after');
 const {filtered,capture:websiteCapture}=await require('./verify-factory-website.cjs')({page,other,fixture,url,sizes,site,final});
 const photo=origin+await page.locator('.sb-feature img').getAttribute('src');
 const proof=page.url();
 await click('.sb-link a');
 assert.equal(new URL(page.url()).searchParams.get('page'),'rooms');
 assert.match(await page.locator('.factory-caption').innerText(),/Terrace suite/);
 fixture.review.inventory.approved=false;
 fixture.review.media.suite.approved=false;
 await fixture.save();
 assert.equal((await page.request.get(photo)).status(),404);
 await page.goto(proof);
 assert.equal(await page.locator('.sb-absent').count(),2);
 assert.doesNotMatch(await page.locator('.sb-stream').innerText(),/Terrace suite/);
 await page.goto(filtered);
 assert.equal(await page.locator('.feature,.inventory,.invitation').count(),0);
 assert.doesNotMatch(await page.locator('main').textContent(),/Terrace suite|Morning in the suite|withheld|GEL 580/);
 await websiteCapture('withdrawn');
 assert.deepEqual(await site(),final);
 console.log('PASS · G12 · withdrawn inventory and photography excluded from reviewed website at all sizes');
 console.log('PASS · G11 · 10 versioned saves, unsaved proof, keyboard order, hide, show, edit, remove, stale replay, cross-property rejection, inventory and image withdrawal · 5 views × '+sizes.length+' Chromium viewports');
};
