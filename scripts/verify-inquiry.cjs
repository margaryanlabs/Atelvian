const assert=require('node:assert/strict');
const frames=require('./factory-viewport.cjs');
module.exports=async function verify({page,path,origin,other,manager,founder,access,fixture,application,session,crm,property}){
 const enter=path+'&view=inquiry';
 const capture=async name=>{
  await frames(page,process.env.INQUIRY_QA,'nav').capture(name);
  for(const width of [1440,344,320]){
   await page.setViewportSize({width,height:800});
   assert.ok(await page.locator('figure').evaluate(el=>el.offsetHeight>110&&el.querySelector('img').naturalWidth>0));
  }
  if(name!=='result-ru'){
   assert.equal(await page.locator('input[type=date]').first().evaluate(el=>getComputedStyle(el,'::before').content),'none');
   await page.evaluate(()=>document.documentElement.style.fontSize='200%');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await page.evaluate(()=>document.documentElement.style.fontSize='');
  }
 };
 const before=await access('site.get');
 await page.getByText('Rehearse a stay inquiry').press('Enter');
 await page.waitForURL(enter);
 for(const person of [other,manager,founder])assert.equal((await person.page.request.get(enter)).status(),403);
 assert.equal((await page.request.get(enter+'&lang=de')).status(),400);
 assert.equal((await page.request.get(enter+'&lang=en&lang=ru')).status(),400);
 assert.equal((await page.request.get(enter+'&arrival=2027-01-01')).status(),400);
 await capture('inquiry');
 await page.getByText('RU',{exact:true}).click();
 await page.waitForURL(enter+'&lang=ru');
 await capture('inquiry-ru');
 const day=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
 await page.fill('[name=arrival]',day(5));
 await page.fill('[name=departure]',day(8));
 await page.fill('[name=guests]','2');
 await page.selectOption('[name=room]','1');
 await page.fill('[name=notes]','Late arrival <script>');
 await page.check('[name=confirm]');
 const form=await page.locator('form').evaluate(el=>Object.fromEntries(new FormData(el)));
 const post=patch=>page.request.post(enter,{headers:{origin},form:{...form,...patch}});
 assert.equal((await post({csrf:'incorrect'})).status(),403);
 assert.equal((await post({scope:'changed'})).status(),409);
 for(const patch of [{arrival:day(-1)},{departure:day(5)},{guests:'3'},{contact:'guest@example.org'},{recipient:'other'},{room:'5'}])
  assert.equal((await post(patch)).status(),422);
 await page.getByText('Проверить запрос').press('Enter');
 await page.waitForSelector('dl');
 assert.match(await page.innerText('dl'),/Courtyard room/);
 assert.match(await page.innerText('dl'),/Late arrival <script>/);
 assert.doesNotMatch(await page.content(),/<script|mailto:|qa-signature@|bookingUrl|tel:|<form/);
 await capture('result-ru');
 await page.setViewportSize({width:320,height:680});
 await page.evaluate(()=>document.documentElement.style.fontSize='200%');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.deepEqual(await access('site.get'),before);
 fixture.review.contacts.email.approved=false;
 await fixture.save();
 assert.equal((await post({})).status(),410);
 fixture.review.contacts.email.approved=true;
 await fixture.save();
 assert.equal((await post({})).status(),200);
 await crm('founder.entitlement',property.id,{expectedVersion:1,plan:'professional',state:'suspended',
  expiresAt:Date.now()+3600000,evidenceRef:'Synthetic withdrawal'});
 assert.equal((await post({})).status(),410);
 await application.revokeSession(session.token);
 assert.equal((await page.request.get(enter)).status(),403);
 console.log('PASS · private inquiry · 36 EN/RU viewport checks, fictional email, local dates, capacity, CSRF, withdrawal, role and term isolation, no site edits');
};
