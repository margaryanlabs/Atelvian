const assert=require('node:assert/strict');
module.exports=async function verifyArchitect({page,url,hotel,projects,draft,first}){
 const output=process.env.ARCHITECT_QA;
 const frames=require('./factory-viewport.cjs');
 const {capture}=frames(page,output,'.mast nav');
 const enter=name=>page.getByRole('link',{name,exact:true}).press('Enter');
 if(first)await frames(page,output,null).capture('entry');
 await enter('Design studio');
 await page.locator('.guide-study').waitFor();
 const path=url+'/architect?version='+draft.version;
 const check=async()=>{
  const text=await page.locator('main').innerText();
  assert.ok(text.includes(hotel.dna.name));
  for(const other of projects)if(hotel.id!==other.id)assert.ok(!text.includes(other.dna.name));
  assert.equal(await page.locator('.picker option').filter({hasText:/saved/i}).count(),2);
  assert.equal(await page.locator('[name=collection] option').count(),12);
  assert.equal(await page.locator('form[method=post]').count(),0);
 };
 await check();
 if(first){
  await capture('signature');
  await page.setViewportSize({width:1440,height:960});
  assert.ok(await page.evaluate(()=>Math.abs(document.querySelector('.web').getBoundingClientRect().bottom-
   document.querySelector('.web .images').getBoundingClientRect().bottom)<1));
  await page.locator('select[name=collection]').selectOption('heritage');
  await page.locator('select[name=layout]').selectOption('gallery');
  await page.locator('select[name=lang]').selectOption('ru');
  await page.getByRole('button',{name:'Preview together'}).press('Enter');
  await page.locator('.guide-study[lang=ru]').waitFor();
  await capture('gallery');
  await page.setViewportSize({width:720,height:900});
  assert.ok(await page.evaluate(()=>{const h=document.querySelectorAll(".caption h2");return Math.abs(h[0].getBoundingClientRect().top-h[1].getBoundingClientRect().top)<1}));
  assert.ok(await page.evaluate(()=>Math.abs(document.querySelector('.web').getBoundingClientRect().top-
   document.querySelector('.guide-study').getBoundingClientRect().top)<1));
  await page.setViewportSize({width:390,height:844});
  await enter('Open website');
  await page.locator('.opening.gallery').waitFor();
  await frames(page,output,null).capture('website');
  await page.locator('a[href*="read=rooms"]:visible').first().press('Enter');
  await page.waitForURL(/read=rooms/);
  await page.getByRole('link',{name:/^← Architect/}).press('Enter');
  assert.equal(await page.inputValue('select[name=page]'),'home');
  assert.equal(await page.inputValue('select[name=layout]'),'gallery');
  await enter('Open guide');
  await page.locator('.guide').waitFor();
  await frames(page,output,null).capture('guide');
  await page.locator('a[href*="view=concierge"]').last().press('Enter');
  await page.waitForURL(/view=concierge/);
  assert.equal(await page.locator('form').count(),0);
  await page.getByRole('link',{name:/^← Architect/}).press('Enter');
  await enter('Review changes');
  await page.locator('.decision').waitFor();
  assert.match(await page.locator('main').innerText(),/approved hotel profile/);
  assert.equal(await page.locator('form').count(),0);
  await capture('review');
  for(const [name,collection] of [['panorama','alpine'],['reverse','metropolitan']]){
   await page.goto(path+'&collection='+collection);
   await capture(name);
  }
  const {collectionIds}=await import('../src/collections.mjs');
  for(const [i,id] of collectionIds.entries()){
   const lang=['en','ka','hy','ru'][i%4];
   await page.goto(path+'&collection='+id+'&lang='+lang);
   assert.equal(await page.inputValue('[name=collection]'),id);
   assert.equal(await page.locator('.guide-study').getAttribute('lang'),lang);
   await check();
   await page.setViewportSize({width:320,height:700});
   await page.locator('.specs summary').press('Enter');
   await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'double text · '+id);
  }
 }
 await page.goto(url);
};
