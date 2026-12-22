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


test('recovery uses a separate PKCE flow, verified matching identity and no password change on a login code',async()=>{
 const email='founder@example.invalid',verifier='pkce-verifier/PASSWORD_RECOVERY';
 let redirectType='PASSWORD_RECOVERY',confirmed=true,verifiedEmail=email,updated=0,signedOut=0;
 const p=createSupabaseIdentity({url:'https://sample.supabase.co',publishableKey:'sb_publishable_fixture',origin:'https://hotel.example',createClient:(url,key,{auth:{storage}})=>({auth:{
  async resetPasswordForEmail(address,opts){assert.equal(address,email);assert.equal(opts.redirectTo,'https://hotel.example/account/reset');storage.setItem('atl-provider-code-verifier',verifier);return {data:{}}},
  async exchangeCodeForSession(code){assert.equal(code,'recovery-code');assert.equal(storage.getItem('atl-provider-code-verifier'),verifier);return {data:{session:{access_token:'mock'},redirectType}}},
  async getUser(){return {data:{user:{id:actor.userId,email:verifiedEmail,email_confirmed_at:confirmed?'2026-12-22':null}}}},
  async updateUser({password}){assert.equal(password,'long-test-password');updated++;return {data:{user:{id:actor.userId}}}},
  async signOut({scope}){assert.equal(scope,'global');signedOut++;return {error:null}}
 }})});
 const flow=await p.requestRecovery(email);
 assert.deepEqual(flow,{'atl-provider-code-verifier':verifier});
 const state={...flow,purpose:'recovery',email};
 await assert.rejects(p.completeRecovery('recovery-code',{...state,purpose:'signin'},'long-test-password'));
 redirectType=null;await assert.rejects(p.completeRecovery('recovery-code',state,'long-test-password'));
 redirectType='PASSWORD_RECOVERY';confirmed=false;await assert.rejects(p.completeRecovery('recovery-code',state,'long-test-password'));
 confirmed=true;verifiedEmail='different@example.invalid';await assert.rejects(p.completeRecovery('recovery-code',state,'long-test-password'));
 verifiedEmail=email;await assert.rejects(p.completeRecovery('recovery-code',state,'short'));
 assert.equal(updated,0);
 assert.deepEqual(await p.completeRecovery('recovery-code',state,'long-test-password'),{actor});
 assert.equal(updated,1);assert.equal(signedOut,1);
});

test('recovery HTTP flow binds CSRF, origin, purpose and PKCE cookie; never establishes a staff session',async()=>{
 const origin='https://studio.example', now=Date.now(),password='long-test-password',code='recovery-code';
 const cookies=createSessionCookies({key:randomBytes(32).toString('base64url'),now:()=>now});
 let requested=0,changed=0,allowed=true,providerError=false,established=0,revoked=0;
 const handler=createAccountHandler({origin,now:()=>now,cookies,
   application:{mode:'persistent_candidate',async issueVerifiedActor(){established++;throw Error('must not sign in')},revokeSession(){},resolveGuest(){},async revokeVerifiedActor(a){assert.deepEqual(a,actor);revoked++;return 2}},
   provider:{password(){},google(){},exchange(){throw Error('must not sign in')},
     async requestRecovery(email){requested++;assert.equal(email,'founder@example.invalid');if(providerError)throw Error('unavailable');return {'atl-provider-code-verifier':'fixture'}},
     async completeRecovery(value,state,pass){assert.equal(value,code);assert.equal(state.email,'founder@example.invalid');assert.equal(pass,password);changed++;return {actor}}},
   allowAttempt:(_,action)=>allowed&&['login','callback'].includes(action)});
 const jar=new Map();
 async function request(method,url,params={},overrides={}){
   const res={headers:{}};
   const request={method,url,headers:{host:'studio.example',origin,'content-type':'application/x-www-form-urlencoded',cookie:[...jar.values()].join('; '),...overrides},
    async *[Symbol.asyncIterator](){yield Buffer.from(new URLSearchParams(params).toString())}};
   await handler(request,{setHeader(k,v){res.headers[k]=v},writeHead(status,h){res.status=status;Object.assign(res.headers,h)},end(value){res.body=value}});
   for(const h of res.headers['Set-Cookie']??[]){const pair=h.split(';')[0],name=pair.split('=')[0];if(pair.endsWith('='))jar.delete(name);else jar.set(name,pair)}
   return res;
 }
 const currentCsrf=()=>cookies.read({headers:{cookie:[...jar.values()].join('; ')}},'form')?.csrf;
 assert.match((await request('GET','/account/login')).body,/Forgot your password/);
 assert.equal((await request('POST','/account/recovery',{csrf:currentCsrf(),email:'founder@example.invalid'})).status,400);
 assert.equal((await request('GET','/account/recovery')).status,200);
 let fields={csrf:currentCsrf(),email:'founder@example.invalid'};
 assert.equal((await request('POST','/account/recovery',fields,{origin:'https://other.example'})).status,403);
 allowed=false;assert.equal((await request('POST','/account/recovery',fields)).status,429);
 allowed=true;assert.equal(requested,0);
 providerError=true;const unknown=await request('POST','/account/recovery',fields);assert.equal(unknown.status,200);
 providerError=false;await request('GET','/account/recovery');fields.csrf=currentCsrf();
 const known=await request('POST','/account/recovery',fields);assert.equal(known.status,200);assert.equal(known.body,unknown.body);
 assert.equal((await request('GET','/account/callback?code='+code)).status,403);
 await request('GET','/account/recovery');fields.csrf=currentCsrf();await request('POST','/account/recovery',fields);
 const redirect=await request('GET','/account/reset?code='+code);
 assert.equal(redirect.status,303);assert.equal(redirect.headers.Location,'/account/reset');
 assert.ok(!JSON.stringify(redirect).includes(code));
 const form=await request('GET','/account/reset');assert.equal(form.status,200);assert.ok(!form.body.includes(code));
 assert.equal((await request('POST','/account/reset',{csrf:currentCsrf(),password,confirm:'different'})).status,400);
 assert.equal((await request('POST','/account/reset',{csrf:currentCsrf(),password,confirm:password},{origin:'https://other.example'})).status,403);
 assert.equal(changed,0);
 const result=await request('POST','/account/reset',{csrf:currentCsrf(),password,confirm:password});
 assert.equal(result.status,200);assert.match(result.body,/Password updated/);assert.equal(changed,1);assert.equal(revoked,1);assert.equal(established,0);
 assert.ok(!JSON.stringify(result).includes(password));
 assert.equal((await request('GET','/account/reset')).status,403);
});
