const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const frames=require('./factory-viewport.cjs');
module.exports=async function verify({pools,owner,other,manager,sql,application,origin,page:hotel,access,propertyId}){
 const {createPresentationStore}=await import('../src/presentation-store.mjs');
 const store=createPresentationStore(pools.intakePool);
 const {page,userId,session}=await owner();
 const url=origin+'/studio/command';
 const read=()=>application.execute(session.token,{action:'founder.command.v1'});
 const evidence=async()=> (await application.execute(session.token,{action:'founder.command.v2'})).contact;
 const call=(action,propertyId,input)=>application.execute(session.token,{action,propertyId,input});
 for(const p of [hotel,other.page,manager.page,page])assert.equal((await p.goto(url)).status(),403);
 sql(`insert into atl_private.commercial_founders(user_id) values('${userId}')`);
 const capture=async name=>{
  const body=await page.content();
  for(const value of [userId,propertyId,'Juniper','example.invalid','Private owner','<form','<script','mailto:'])
   assert.ok(!body.includes(value));
  await frames(page,process.env.COMMAND_QA).capture(name);
  await page.setViewportSize({width:320,height:700});
  assert.ok(await page.evaluate(()=>{
   document.documentElement.style.fontSize='200%';
   return document.documentElement.scrollWidth<=innerWidth+1;
  }));
  await page.evaluate(()=>document.documentElement.style.fontSize='');
 };
 await page.goto(origin+'/studio');
 await page.getByRole('link',{name:'Founder Command'}).press('Enter');
 await page.waitForURL(url);
 await page.waitForSelector('.command');
 assert.match(await page.innerText('main'),/No open requests/);
 await capture('empty');
 assert.equal((await page.request.get(url+'?hotel='+propertyId)).status(),400);
 assert.equal((await page.request.post(url,{headers:{origin},form:{}})).status(),405);
 await assert.rejects(call('founder.command.v1',propertyId,{}));
 const lead=async()=>{
  const requestId=randomUUID();
  await store.save({requestId,hotel:'Juniper Court',name:'Private owner',size:'medium',goal:'design',
   email:'private@example.invalid',consentScope:'presentation_contact',privacyVersion:'request-v1'});
  return requestId;
 };
 const [a,b,c,d]=[await lead(),await lead(),await lead(),await lead()];
 const transition=(id,state)=>call('founder.presentation_transition',id,{version:1,state});
 await transition(a,'qualified');
 await transition(b,'qualified');
 await transition(c,'closed');
 await call('founder.review.v1',a,{version:2,revision:0,method:'owner_confirmation',country:'AM',city:'Dilijan',evidence:randomUUID()});
 await access('billing.enroll');
 assert.equal((await read()).terms.preview,1);
 const assign=(expectedVersion,state)=>call('founder.entitlement',propertyId,{plan:'professional',expectedVersion,state,
  expiresAt:Date.now()+86400000,evidenceRef:'Private fixture'});
 await assign(0,'trial');
 const snapshot=await read();
 assert.deepEqual(snapshot.requests,{received:1,qualified:2,closed:1,recent:4,unchecked:1,excluded:1,ready:0,contacted:0});
 assert.deepEqual(snapshot.terms,{preview:0,active:0,expired:0,trial:1,suspended:0,due:1});
 assert.deepEqual(Object.keys(snapshot).sort(),['at','requests','terms']);
 const response=await page.reload();
 assert.match(response.headers()['cache-control'],/private, no-store/);
 assert.match(response.headers()['content-security-policy'],/form-action 'none'/);
 assert.match(await page.innerText('main'),/3 open/);
 await capture('command');
 await page.getByRole('link',{name:'Repeat enquiries'}).click();
 await page.waitForSelector('article');
 assert.equal(await page.locator('article').count(),1);
 await page.getByRole('link',{name:'Founder Command'}).click();
 await page.waitForURL(url);
 await page.getByRole('link',{name:'Platform settings'}).click();
 await page.waitForURL(origin+'/studio/platform');
 await call('founder.withdraw.v1',a,{version:2,evidence:randomUUID()});
 await call('founder.withdraw.v1',d,{version:1,evidence:randomUUID()});
 await assign(1,'suspended');
 const changed=await read();
 assert.deepEqual(changed.requests,{received:0,qualified:1,closed:1,recent:2,unchecked:1,excluded:0,ready:0,contacted:0});
 assert.equal(changed.terms.due,0);
 assert.equal(changed.terms.suspended,1);
 const empty={held:0,checked:0,sent:0,delivered:0,response:0};
 assert.deepEqual(await evidence(),empty);
 await call('founder.review.v1',b,{version:2,revision:0,method:'owner_confirmation',country:'GE',city:'Tbilisi',evidence:randomUUID()});
 const {replyDraft}=await import('../src/founder-reply.mjs');
 const {rows}=await call('founder.inbox.v1',null,{request:b});
 const record=rows.find(row=>row.request_id===b);
 for(const channel of ['email','whatsapp']){
  const {scope}=replyDraft(record,channel);
  await call('founder.reply.v1',b,{version:2,revision:1,sequence:0,decision:'approve',channel,evidence:randomUUID(),scope});
  if(channel==='email')assert.deepEqual(await evidence(),{...empty,checked:1});
  for(const kind of ['sent','response']){
   sql(`begin; set local role atl_outcome_executor;
    select atl_private.attest_reply('${b}',1,'${channel}',1,'${scope}','${kind}',clock_timestamp(),'${randomUUID()}'); commit;`);
  }
  assert.deepEqual(await evidence(),{...empty,checked:1,sent:1,response:1});
 }
 await page.goto(url);
 assert.match(await page.innerText('main'),/Custodian reports/i);
 await capture('evidence');
 await call('founder.review.v1',b,{version:2,revision:1,method:'owner_confirmation',country:'GE',city:'Batumi',evidence:randomUUID()});
 assert.deepEqual(await evidence(),{...empty,checked:1});
 await call('founder.hold.v1',c,{version:2,evidence:randomUUID()});
 assert.deepEqual(await evidence(),{...empty,held:1});
 await assign(2,'trial');
 sql(`update atl_private.entitlements set expires_at=now() where property_id='${propertyId}'`);
 assert.equal((await read()).terms.expired,1);
 assert.equal((await read()).terms.due,0);
 sql(`update atl_private.commercial_founders set enabled=false where user_id='${userId}'`);
 await assert.rejects(read());
 await assert.rejects(evidence());
 assert.equal((await page.goto(url)).status(),403);
 console.log('PASS · aggregate Founder Command · 36 viewport checks, multi-channel evidence, new review and address hold, enlarged text, live receipt states, repeats, withdrawal, plan expiry, suspension, revocation');
};
