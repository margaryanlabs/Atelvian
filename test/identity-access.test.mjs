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
