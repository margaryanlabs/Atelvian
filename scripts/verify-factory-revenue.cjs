// Local PostgreSQL fixture only. Keep the G14 two-reservation baseline,
// then use native requests and confirmations to exercise distinct channels.
const assert=require('node:assert/strict');
module.exports=async function verifyRevenue({application,session,manager,other,propertyId,page,url,get}){
 const output=process.env.FACTORY_REVENUE_QA;
 if(output)await require('node:fs/promises').mkdir(output,{recursive:true});
 const {capture,sizes}=require('./factory-viewport.cjs')(page,output,'.mast nav');
 const call=(action,input={},token=session.token)=>application.execute(token,{propertyId,action,input});
 const draft=await get('site.get');
 const path=url+'/revenue?version='+draft.version;
 for(const actor of [manager,other]){
  await assert.rejects(call('owner.revenue',{role:'owner'},actor.session.token),/Access denied/);
  assert.equal((await actor.page.request.get(path)).status(),403);
 }
 assert.doesNotMatch(await (await manager.page.request.get(url)).text(),/Revenue Intelligence/);
 await page.goto(url+'/owner?version='+draft.version);
 await capture('before');
 await page.getByRole('link',{name:'Revenue Intelligence'}).press('Enter');
 assert.equal(page.url(),path+'&view=overview');
 const response=await page.request.get(path);
 assert.equal(response.status(),200);
 assert.match(response.headers()['cache-control'],/no-store/);
 assert.match(response.headers()['x-robots-tag'],/noindex/);
 assert.match(response.headers()['content-security-policy'],/form-action 'self'/);
 assert.match(await page.locator('.balance').innerText(),/GEL 370.00[\s\S]+GEL 110.00[\s\S]+GEL 260.00/);
 await capture('matched');
 await page.goto(path+'&view=return');
 assert.match(await page.locator('main').innerText(),/No eligible OTA/);
 const typeId=(await get('booking.list'))[0].typeId;
 const day=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
 for(const [n,channel] of [[38,'ota'],[42,'unknown'],[48,'direct_phone']]){
  const b=await call('booking.request',{typeId,arrival:day(n),departure:day(n+2),guests:1,requestKey:'qa-revenue-'+n,channel});
  await call('booking.confirm',{bookingId:b.id,version:b.version});
 }
 const before=await get('booking.list');
 const report=await get('owner.revenue');
 assert.equal(report.groups.length,5);
 assert.doesNotMatch(JSON.stringify(report),/guest|receipt|typeId|roomId|qa-revenue/);
 await page.goto(url);
 await page.getByRole('link',{name:'Revenue Intelligence'}).click();
 assert.match(await page.locator('.balance').innerText(),/GEL 1480.00/);
 assert.match(await page.locator('.columns').innerText(),/50.00%/);
 await capture('overview');
 const go=async view=>page.locator('nav a[href*="view='+view+'"]').press('Enter');
 await go('channels');
 assert.equal(await page.locator('li meter').count(),6);
 assert.match(await page.locator('ol').innerText(),/Unknown[\s\S]*25.00%/);
 await capture('channels');
 await page.locator('summary').press('Enter');
 await page.fill('[name=from]',day(38));
 await page.fill('[name=to]',day(38));
 await page.getByRole('button',{name:'Apply dates'}).click();
 assert.match(await page.locator('h2').first().innerText(),/1 confirmed/);
 assert.match(await page.locator('li').nth(3).innerText(),/100.00%/);
 await go('return');
 assert.equal(new URL(page.url()).searchParams.get('from'),day(38));
 assert.match(await page.locator('.model').innerText(),/GEL 370.00/);
 const fields={commission:'18',shift:'50',directCostRate:'3',fixed:'5',setup:'10'};
 for(const [k,v] of Object.entries(fields))await page.fill('[name='+k+']',v);
 const csrf=await page.locator('[name=csrf]').inputValue(),basis=await page.locator('[name=basis]').inputValue();
 const post=(patch={})=>page.request.post(page.url().split('#')[0],{headers:{origin:new URL(url).origin},form:{...fields,csrf,basis,...patch}});
 assert.equal((await post({csrf:'bad'})).status(),403);
 assert.equal((await post({basis:'0'})).status(),409);
 assert.equal((await post({commission:'102'})).status(),400);
 assert.equal((await post({currency:'USD'})).status(),400);
 await page.getByRole('button',{name:'Calculate estimate'}).click();
 assert.match(await page.locator('#estimate h2').innerText(),/GEL 12.75/);
 assert.doesNotMatch(page.url(),/commission|directCostRate|setup|csrf/);
 assert.doesNotMatch(await page.locator('.period').innerText(),/through/);
 await capture('estimate');
 // The OTA booking is the only confirmed agency reservation in this fixture.
 const start=day(38).slice(0,7)+'-01';
 const end=new Date(Date.UTC(Number(start.slice(0,4)),Number(start.slice(5,7)),0)).toISOString().slice(0,10);
 await page.goto(path+'&view=return&from='+start+'&to='+end);
 for(const [k,v] of Object.entries(fields))await page.fill('[name='+k+']',v);
 await page.getByRole('button',{name:'Calculate estimate'}).click();
 assert.match(await page.locator('.result').innerText(),/GEL 263.00[\s\S]*0.44 months/);
 await capture('monthly');
 await require('./verify-factory-scenarios.cjs')({page,path,manager,other,start,end,fields,day,origin:new URL(url).origin});
 await page.locator('summary').press('Enter');
 await page.setViewportSize({width:320,height:700});
 await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 console.log('PASS · G17 · calendar-month return and payback, single-day filter, expanded dates and estimate at 320 px with doubled text');
 await go('acquisition');
 assert.match(await page.locator('main').innerText(),/No acquisition data/);
 await capture('acquisition');
 await page.goto(path+'&view=overview&from='+day(99)+'&to='+day(99));
 assert.match(await page.locator('.balance').innerText(),/No confirmed/);
 await capture('empty');
 for(const suffix of ['&view=constructor','&version=4','&from=2025-02-29&to=2025-03-01','&propertyId=another'])
  assert.equal((await page.request.get(path+suffix)).status(),400);
 assert.deepEqual(await get('booking.list'),before);
 assert.deepEqual(await get('site.get'),draft);
 console.log('PASS · G17 · owner scope, five bookings, channel mix, inclusive arrivals, cash, request-only cost model, no ledger mutation · '+sizes.length+' viewports');
 await page.close();
};
