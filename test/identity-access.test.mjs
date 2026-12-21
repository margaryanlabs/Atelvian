import test from 'node:test';import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createSessionCookies} from '../src/session-cookies.mjs';
import {createSupabaseIdentity} from '../src/supabase-identity.mjs';
import {createAccountHandler} from '../src/account-access.mjs';
const raw='a'.repeat(43),csrf='b'.repeat(43),actor={userId:'10000000-0000-4000-8000-000000000001'};
test('native authenticated encryption, expiry, duplicate and cross-cookie rejection',()=>{
 let clock=1000;const c=createSessionCookies({key:randomBytes(32).toString('base64url'),now:()=>clock});
 const h=c.set('staff',{raw,csrf},2000),pair=h.split(';')[0];assert.match(h,/Secure; HttpOnly; SameSite=Lax/);assert.ok(!h.includes(raw));assert.deepEqual(c.resolveStaffSession({headers:{cookie:pair}}),{raw,csrf});
 assert.equal(c.resolveGuestSession({headers:{cookie:pair.replace('atl-staff','atl-guest')}}),null);
 assert.equal(c.resolveStaffSession({headers:{cookie:pair+'; '+pair}}),null);
 const i=pair.indexOf('=')+6;assert.equal(c.resolveStaffSession({headers:{cookie:pair.slice(0,i)+(pair[i]==='A'?'B':'A')+pair.slice(i+1)}}),null);
 clock=2000;assert.equal(c.resolveStaffSession({headers:{cookie:pair}}),null);
});
test('provider verifies user via server getUser and never trusts supplied session user',async()=>{
 let confirmed=true,anon=false,count=0;const createClient=(url,key,opts)=>({auth:{signInWithPassword:async()=>({data:{session:{access_token:'fixture',user:{id:'untrusted'}}}}),getUser:async()=>{count++;return {data:{user:{id:actor.userId,email:'test@example.invalid',email_confirmed_at:confirmed?'2027-01-01':null,is_anonymous:anon}}}}}});
 const p=createSupabaseIdentity({createClient,url:'https://sample.supabase.co',publishableKey:'sb_publishable_fixture',origin:'https://hotel.example'});
 assert.deepEqual((await p.password('test@example.invalid','test-password')).actor,actor);
 confirmed=false;await assert.rejects(p.password('test@example.invalid','test-password'));confirmed=true;anon=true;await assert.rejects(p.password('test@example.invalid','test-password'));assert.equal(count,3);
});
test('account denies missing rate guard or nonpersistent app',()=>{assert.throws(()=>createAccountHandler({}));});

test('account form pages support native same-origin POST without allowing opaque or foreign origins',async()=>{
 const origin='https://studio.example';
 let calls=0;
 const handler=createAccountHandler({origin,
  application:{mode:'persistent_candidate',issueVerifiedActor(){},revokeSession(){},resolveGuest(){}},
  provider:{password(){},google(){},exchange(){}},cookies:{set:()=>'fixture',clear:()=>'expired',read:()=>({csrf})},
  allowAttempt:()=>{calls++;return true}});
 async function request(method,url,source){
  const headers={};
  const req={method,url,headers:{host:'studio.example',origin:source,'content-type':'application/x-www-form-urlencoded'},
   async *[Symbol.asyncIterator](){yield Buffer.from('csrf='+csrf)}};
  await handler(req,{setHeader(k,v){headers[k]=v},writeHead(status,h){Object.assign(headers,h,{status})},end(){}});
  return headers;
 }
 for(const action of ['login','register','guest','logout']){
  const page=await request('GET','/account/'+action);
  assert.equal(page.status,200);
  assert.equal(page['Referrer-Policy'],'same-origin');
  for(const source of [undefined,'null','https://other.example'])
   assert.equal((await request('POST','/account/'+action,source)).status,403);
 }
 assert.equal(calls,0);
 assert.equal((await request('GET','/account/callback?code=invalid'))['Referrer-Policy'],undefined);
});

test('guest form enforces the private scope, budget, CSRF and single-field exchange without echoing credentials',async()=>{
 const origin='https://studio.example',code='x'.repeat(22),now=Date.now();
 const cookies=createSessionCookies({key:randomBytes(32).toString('base64url'),now:()=>now});
 let allowed=true,enabled=false,attempts=0;
 const handler=createAccountHandler({origin,now:()=>now,cookies,
  application:{mode:'persistent_candidate',issueVerifiedActor(){},revokeSession(){},resolveGuest(){},
   async redeemPairing(value,permitted){
    attempts++;
    if(value!==code||!permitted('hotel'))throw Error('Access denied');
    return {token:raw,expiresAt:now+7200000};
   }},
  factoryPublishing:{reservationDesk:p=>p==='hotel'&&enabled},allowAttempt:(_,action)=>allowed&&action==='guest',
  provider:{password(){},google(){},exchange(){}}});
 async function request(method,body='',query=''){
  const response={headers:{}};
  await handler({method,url:'/account/guest'+query,headers:{host:'studio.example',origin,
   cookie:cookies.set('form',{csrf},now+600000).split(';')[0],'content-type':'application/x-www-form-urlencoded'},
   async *[Symbol.asyncIterator](){yield Buffer.from(body)}},{
   setHeader(k,v){response.headers[k]=v},writeHead(status,h){response.status=status;Object.assign(response.headers,h)},
   end(value){response.body=value}});
  return response;
 }
 const body=new URLSearchParams({code,csrf}).toString();
 assert.equal((await request('GET','','?code='+code)).status,400);
 assert.equal((await request('POST',body+'&stayId=other')).status,403);
 assert.equal((await request('POST',body+'&code='+code)).status,400);
 assert.equal((await request('POST','code='+code)).status,403);
 allowed=false;
 assert.equal((await request('POST',body)).status,429);
 assert.equal(attempts,0);
 allowed=true;
 assert.equal((await request('POST',body)).status,403);
 enabled=true;
 const result=await request('POST',body);
 assert.equal(result.status,303);
 assert.equal(result.headers.Location,'/stay');
 const cookie=result.headers['Set-Cookie'][0];
 assert.match(cookie,/Max-Age=3600/);
 assert.equal(cookies.resolveGuestSession({headers:{cookie:cookie.split(';')[0]}}).raw,raw);
 for(const value of [code,raw])assert.ok(!JSON.stringify(result).includes(value));
});
