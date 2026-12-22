// Offline layout and native controls. No application credentials or transport.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {randomUUID}=require('node:crypto');
(async()=>{
 const {renderInbox}=await import('../src/founder-inbox-view.mjs');
 const {renderStay,renderTeam}=await import('../src/unity-workspace.mjs');
 const {renderOwnerBrief}=await import('../src/factory-owner-view.mjs');
 const {compareInventory}=await import('../src/factory-inventory.mjs');
 const request=randomUUID(),at='2027-01-01T10:00:00Z';
 const row={request_id:request,received_at:at,hotel_name:'Example House',size:'medium',goal:'guest',
  state:'qualified',version:2,review:{revision:1,at,country:'GE',city:'Test',method:'owner_confirmation'}};
 const html=renderInbox({total:1,open:1,closed:0,repeats:0,rows:[row]},{request},'fixture');
 const {staffCSS}=await import('../src/factory-staff-view.mjs');
 const workers=[randomUUID(),randomUUID()].map(id=>({id,role:'housekeeping'}));
 const team=renderTeam({propertyId:randomUUID(),name:'Example House',scope:'property',workers,
  tasks:[{id:request,kind:'cleaning',room:'204',status:'accepted',recovery:true,version:3,assignedTo:workers[0].id}]},'fixture');
 const stay=renderStay({room:{label:'204',version:1,dnd:false},requests:[
  {id:request,kind:'towels',version:2,status:'assigned',read:false},
  {id:randomUUID(),kind:'cleaning',status:'completed',rating:3,version:6,read:true,followedUp:false}]},'fixture');
 const reconciliation=compareInventory({inventory:true,rooms:[{name:'Suite',count:3,night:150,guests:2}]},
  [{name:'Suite',count:2,rate:14999,capacity:2}],'GEL');
 const owner=renderOwnerBrief({base:'/studio/project/'+request,version:1,name:'Example House',city:'Test',
  view:'property',zone:'UTC',asOf:at,collection:'signature',content:[{slug:'home',reviewed:true}],
  reviewed:1,profileActive:true,categories:1,currency:'GEL',reconciliation},{});
 const overview=renderOwnerBrief({base:'/studio/project/'+request,version:1,name:'Example House',city:'Test',
  view:'overview',zone:'UTC',asOf:at,collection:'signature',profileActive:true,counts:{requested:0},
  rooms:{total:2},service:{},amounts:{confirmedCount:0},rowCount:0,reconciliation,
  onboarding:{lang:'en',pending:[{label:'Registered rooms and rates',target:'inventory'}],plan:'pending',complete:false,
   quote:{currency:'GEL',setup:100,monthly:20,total:340,expiresAt:Date.parse(at)}}},{slots:{}});
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:900}});
   await page.route('**/*',route=>route.abort());
   const show=async(text,...styles)=>{
    await page.setContent(text.replace(/<link[^>]*>/g,''));
    for(const file of styles)await page.addStyleTag({content:readFileSync('public/'+file+'.css','utf8')});
   };
   const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+'px overflow');
   await show(html,'founder-inbox');
   await page.locator('.sales > summary').click();
   for(const n of [1,3,6,12,24]){
    await page.locator('.sales input[value="'+n+'"]').check();
    assert.equal(await page.locator('.offers strong:visible').count(),4);
    assert.equal(await page.locator('[data-months="'+n+'"]:visible').count(),4);
   }
   await page.locator('.offers summary').first().click();
   await fits();
   await show(team);
   await page.addStyleTag({content:staffCSS});
   assert.equal(await page.getByText('Guest follow-up',{exact:true}).count(),1);
   await page.locator('.control summary').click();
   await page.locator('select').selectOption(workers[1].id);
   assert.equal(await page.locator('form').evaluate(f=>f.checkValidity()),false);
   await page.locator('.handoff input').check();
   assert.ok(await page.locator('form').evaluate(f=>f.checkValidity()));
   await fits();
   await show(stay,'styles');
   await page.locator('a[href="#inbox"]').click();
   assert.equal(await page.locator('#inbox button:visible').count(),1);
   await fits();
   await page.getByText('Still need help?').click();
   await page.locator('#live input[name=confirm]').check();
   assert.ok(await page.locator('#live form').evaluate(f=>f.checkValidity()));
   await fits();
   await show(owner,'factory-website','factory-owner');
   assert.match(await page.locator('main').innerText(),/GEL 149.99/);
   await fits();
   await show(overview,'factory-website','factory-owner');
   assert.match(await page.locator('main').innerText(),/GEL 340/);
   assert.equal(await page.getByText('Compare registered rooms').count(),1);
   await fits();
   await page.close();
   console.log('PASS · founder, shift handoff, guest and owner at '+width);
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
