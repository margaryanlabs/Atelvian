import test from 'node:test';
import assert from 'node:assert/strict';
import {probeHostedConnectivity} from '../src/hosted-connectivity.mjs';
const ref='abcdefghijklmnopqrst',env={ATELVIAN_SUPABASE_PROJECT_REF:ref,ATELVIAN_SUPABASE_URL:'https://'+ref+'.supabase.co',ATELVIAN_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fixture'};
test('hosted probe uses only the pinned Auth settings and direct PostgreSQL endpoint',async()=>{
 let fetches=0,dials=0;
 const result=await probeHostedConnectivity(env,{fetcher:async(url,options)=>{
  fetches++;assert.equal(url,env.ATELVIAN_SUPABASE_URL+'/auth/v1/settings');assert.equal(options.method,'GET');assert.equal(options.redirect,'error');assert.equal(options.headers.apikey,env.ATELVIAN_SUPABASE_PUBLISHABLE_KEY);
  return {ok:true,json:async()=>({external:{email:true,google:false},unrelated:'private fixture'})};
 },dial:async(host,port)=>{dials++;assert.equal(host,'db.'+ref+'.supabase.co');assert.equal(port,5432);return true}});
 assert.deepEqual(result,{authReachable:true,emailProvider:true,googleProvider:false,directPostgresTcp:true,postgresAuthenticated:false,productionReady:false});
 assert.equal(fetches,1);assert.equal(dials,1);
});
test('probe refuses mixed projects, privileged keys and disabled TLS before network',async()=>{
 for(const patch of [{ATELVIAN_SUPABASE_URL:'https://other.example'},{ATELVIAN_SUPABASE_PUBLISHABLE_KEY:'sb_secret_fixture'},{NODE_TLS_REJECT_UNAUTHORIZED:'0'}]){
  let calls=0;const unused=async()=>{calls++;throw Error('network')};
  await assert.rejects(probeHostedConnectivity({...env,...patch},{fetcher:unused,dial:unused}));assert.equal(calls,0);
 }
});
test('probe reports failures and never implies database authentication',async()=>{
 const r=await probeHostedConnectivity(env,{fetcher:async()=>{throw Error('private detail')},dial:async()=>false});
 assert.deepEqual(r,{authReachable:false,emailProvider:null,googleProvider:null,directPostgresTcp:false,postgresAuthenticated:false,productionReady:false});
});
