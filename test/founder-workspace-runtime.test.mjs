import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {founderWorkspaceConfig,verifyFounderCutover,privateFounderBoundary,restrictFounderProvider,prepareFounderWorkspace,founderEmail} from '../src/founder-workspace-runtime.mjs';
import {createSupabaseIdentity} from '../src/supabase-identity.mjs';
const host='atelvian-founder.onrender.com',origin='https://'+host,ref='hoiklwslvmxyeaarzgvd';
const founderId='5ba32101-60ab-49d7-ad28-779980997211',other='88888888-8888-4888-8888-888888888888';
const kinds=['identity','foundation','operations','commercial','rate'];
function env(){return {ATELVIAN_FOUNDER_WORKSPACE_APPROVAL:'VERIFIED_BACKUP_REVIEW_RETIRED',ATELVIAN_ORIGIN:origin,RENDER_EXTERNAL_HOSTNAME:host,ATELVIAN_SUPABASE_PROJECT_REF:ref,ATELVIAN_SUPABASE_URL:'https://'+ref+'.supabase.co',ATELVIAN_FOUNDER_UUID:founderId,ATELVIAN_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fake_test_only',ATELVIAN_SESSION_KEY:Buffer.alloc(32,1).toString('base64url'),ATELVIAN_DB_CA:'-----BEGIN CERTIFICATE----- test-only -----END CERTIFICATE-----',PORT:'10000',...Object.fromEntries(kinds.map(k=>['ATELVIAN_DB_'+k.toUpperCase()+'_URL','postgresql://atl_prod_'+k+'.'+ref+':pass-'+k+'@aws-0-eu-central-1.pooler.supabase.com:5432/postgres']))}}
test('private config accepts distinct restricted production login names and exact project/host',()=>{
 const c=founderWorkspaceConfig(env());assert.equal(c.founderId,founderId);assert.equal(Object.keys(c.pools).length,5);assert.equal(c.pools.commercial.login,'atl_prod_commercial');assert.equal(c.pools.rate.options.ssl.rejectUnauthorized,true);
});
test('configuration denies missing approval, synthetic settings, TLS bypass, wrong project, host and shared secrets',()=>{
 for(const change of [{ATELVIAN_FOUNDER_WORKSPACE_APPROVAL:''},{REVIEW_ACCESS:'fixture'},{ATELVIAN_SETUP_APPROVAL:'FOUNDER_IDENTITY_ONLY'},{NODE_TLS_REJECT_UNAUTHORIZED:'0'},{ATELVIAN_SUPABASE_PROJECT_REF:'x'.repeat(20)},{RENDER_EXTERNAL_HOSTNAME:'other.onrender.com'},{ATELVIAN_DB_RATE_URL:env().ATELVIAN_DB_RATE_URL.replace('atl_prod_rate','atl_stage_rate')},{ATELVIAN_DB_RATE_URL:env().ATELVIAN_DB_RATE_URL.replace('pass-rate','pass-identity')}])assert.throws(()=>founderWorkspaceConfig({...env(),...change}),/refused/);
});
test('configuration errors do not reveal connection credentials',()=>{
 const bad={...env(),ATELVIAN_DB_RATE_URL:'postgresql://secret:password@example.com:5432/postgres'};
 assert.throws(()=>founderWorkspaceConfig(bad),e=>!e.message.includes('secret')&&!e.message.includes('password'));
});
function checkTx(changes={},founderChanges={}){
 return async(_pool,kind,work)=>{
  assert.equal(kind,'commercial');const queries=[];
  return work({query:async(sql,args)=>{
   queries.push(sql);
   if(sql.includes('known_roles'))return {rows:[{known_roles:7,all_disabled:true,disconnected:true,...changes}]};
   if(sql.includes('set_config')){assert.deepEqual(args,[founderId]);return {rows:[{}]}}
   if(sql.includes('meridian_is_founder'))return {rows:[{enabled:true,policies:2,projection:true,...founderChanges}]};
   assert.match(sql,/SELECT p.id,p.name/);return {rows:[]};
  }});
 };
}
test('cutover preflight confirms real grant, disabled stage roles, and portfolio projection',async()=>assert.equal(await verifyFounderCutover({},founderWorkspaceConfig(env()),checkTx()),true));
test('cutover refuses every unclosed review boundary',async()=>{
 for(const change of [{known_roles:6},{all_disabled:false},{disconnected:false}])await assert.rejects(()=>verifyFounderCutover({},founderWorkspaceConfig(env()),checkTx(change)),/Review is still accessible/);
});
test('cutover refuses absent Founder grant or missing portfolio migration/grants',async()=>{
 for(const change of [{enabled:false},{policies:1},{projection:false}])await assert.rejects(()=>verifyFounderCutover({},founderWorkspaceConfig(env()),checkTx({},change)),/grant or migration/);
});
function simulate(boundary,url,method='GET',headers={host}){
 return new Promise((resolve,reject)=>{const res={headersSent:false,writeHead(status,headers){this.status=status;this.headers=headers;this.headersSent=true;return this},end(body){resolve({status:this.status,headers:this.headers,body})},destroy(){reject(Error('response destroyed'))}};Promise.resolve(boundary({url,method,headers},res)).catch(reject)});
}
function boundary(actor=null,active=true){
 return privateFounderBoundary({origin,founderId,application:{resolveStaff:async()=>({userId:actor})},cookies:{resolveStaffSession:()=>actor?{raw:'fixture'}:null},handler:async(_req,res)=>{res.writeHead(209,{});res.end('existing server')},isFounder:async()=>active});
}
test('health explicitly distinguishes private workspace from public production readiness',async()=>{
 const r=await simulate(boundary(),'/health');assert.equal(r.status,200);assert.deepEqual(JSON.parse(r.body),{status:'ok',mode:'founder-private-workspace',productionReady:false,applicationAccess:true,publicGuestAccess:false,publication:false});
});
test('anonymous GET is redirected, POST denied, no alternate account enters studio',async()=>{
 assert.equal((await simulate(boundary(),'/studio/command')).headers.Location,'/account/login');
 assert.equal((await simulate(boundary(),'/studio','POST')).status,401);
 assert.equal((await simulate(boundary(other),'/studio/portfolio')).status,303);
 assert.equal((await simulate(boundary(founderId,false),'/studio/portfolio')).status,303);
 assert.equal((await simulate(boundary(founderId,true),'/studio/portfolio')).status,209);
});
test('review, registration, guest, public intake, team and internal routes remain closed',async()=>{
 for(const path of ['/review','/account/register','/account/google','/account/callback','/account/guest','/stay','/team','/request-demo','/internal/action','/private-collection'])for(const method of ['GET','POST'])assert.equal((await simulate(boundary(founderId),path,method)).status,404);
});
test('rejects URL/path normalization and unexpected Host',async()=>{
 for(const path of ['//studio','/studio/../team','/studio%2fcommand','/studio\\command','https://evil.test/studio'])assert.equal((await simulate(boundary(founderId),path)).status,400);
 assert.equal((await simulate(boundary(founderId),'/studio','GET',{host:'evil.test'})).status,403);
});
test('existing password and recovery handlers remain reachable, while signup is closed',async()=>{
 for(const path of ['/account/login','/account/logout','/account/recovery','/account/reset?code=fixture'])assert.equal((await simulate(boundary(),path)).status,209);
});
test('provider boundary allows only verified expected founder and does not issue a fake account',async()=>{
 let calls=0;const p=restrictFounderProvider({password:async()=>{calls++;return {actor:{userId:founderId}}},requestRecovery:async()=>({}),completeRecovery:async()=>({actor:{userId:other}})},founderId);
 assert.equal((await p.password(founderEmail,'fixture',false)).actor.userId,founderId);
 await assert.rejects(()=>p.password(founderEmail,'fixture',true),/private sign-in/);await assert.rejects(()=>p.password('other@example.org','fixture',false),/private sign-in/);
 assert.equal(calls,1);await assert.rejects(()=>p.completeRecovery('fixture',{email:founderEmail},'fixture'),/identity mismatch/);
});
test('underlying Supabase provider rejects UUID mismatch before password reset mutation',async()=>{
 let mutated=0;
 const p=createSupabaseIdentity({url:'https://'+ref+'.supabase.co',origin,publishableKey:'sb_publishable_test',restrictedEmail:founderEmail,restrictedUserId:founderId,createClient:()=>({auth:{
  exchangeCodeForSession:async()=>({data:{session:{access_token:'fixture'},redirectType:'PASSWORD_RECOVERY'}}),
  getUser:async()=>({data:{user:{id:other,email:founderEmail,email_confirmed_at:'yes'}}}),
  updateUser:async()=>{mutated++;return {data:{user:{id:other}}}}
 }})});
 await assert.rejects(()=>p.completeRecovery('abcdefgh',{purpose:'recovery',email:founderEmail,'atl-provider-code-verifier':'fixture'},'sample-password-123'),/Verified recovery identity required/);
 assert.equal(mutated,0);
});
test('composition fails closed on preflight and closes every opened pool',async()=>{
 const opened=[];let composed=false;
 class Pool{constructor(o){this.o=o;opened.push(this)}on(){}async end(){this.closed=true}async connect(){return {query:async()=>({rows:[{login:'bad',current:'bad'}]}),release(){}}}} 
 await assert.rejects(()=>prepareFounderWorkspace({env:env(),Pool,composeBrowser(){composed=true}}),/login isolation/);
 assert.equal(composed,false);assert.equal(opened.length,1);assert.equal(opened[0].closed,true);
});
test('composition reuses existing real account and commercial Founder modules, without guest or publishing activation',async()=>{
 const opened=[];let opts,composeOpts,identityOpts;
 class Pool{constructor(o){this.o=o;opened.push(this)}on(){}async end(){this.closed=true}async connect(){const login=new URL(this.o.connectionString).username.split('.')[0];return {query:async()=>({rows:[{login,current:login,restricted:true,executor_restricted:true,member:true,exclusive:true,no_direct_access:true}]}),release(){}}}}
 const r=await prepareFounderWorkspace({env:env(),Pool,createClient(){},verifyPool:async()=>true,commercialTransaction:checkTx(),rateGuard:()=>()=>true,
 createApplication:o=>(opts=o,{}),createCookies:()=>({}),createIdentity:o=>(identityOpts=o,{}),composeBrowser:o=>(composeOpts=o,createServer((_req,res)=>res.end('application')))});
 assert.equal(opened.length,5);assert.equal(opts.commercialMode,true);assert.equal(opts.portfolioEnabled,true);assert.equal(opts.settingsEnabled,true);assert.equal(opts.accessEnabled,false);
 assert.equal(identityOpts.restrictedEmail,founderEmail);assert.equal(identityOpts.restrictedUserId,founderId);assert.equal(composeOpts.founderOnly,true);assert.equal(composeOpts.factoryPublishing,null);assert.equal(composeOpts.leadIntake,null);
 await r.closePools();assert.ok(opened.every(p=>p.closed));
});

test('Founder-only account page hides signup and Google; valid existing password leads to Founder Command',async()=>{
 const {createAccountHandler}=await import('../src/account-access.mjs');
 const now=Date.now(),csrf='a'.repeat(43);
 let issued=0;
 const handler=createAccountHandler({origin,founderOnly:true,now:()=>now,
 application:{mode:'persistent_candidate',async issueVerifiedActor(actor){assert.equal(actor.userId,founderId);issued++;return {token:'b'.repeat(43),expiresAt:now+900000}},revokeSession(){},resolveGuest(){}},
 provider:{async password(){return {actor:{userId:founderId}}},google(){throw Error('must not call')},exchange(){throw Error('must not call')}},
 cookies:{set:()=> 'fixture',clear:()=> 'expired',read:()=>({csrf}),resolveStaffSession:()=>null},allowAttempt:()=>true});
 async function request(method,url,body=''){
  const response={headers:{}};
  await handler({method,url,headers:{host,origin,'content-type':'application/x-www-form-urlencoded'},async *[Symbol.asyncIterator](){yield Buffer.from(body)}},{
   setHeader(k,v){response.headers[k]=v},writeHead(status,h){response.status=status;Object.assign(response.headers,h)},end(value){response.body=value}});
  return response;
 }
 const page=await request('GET','/account/login');assert.equal(page.status,200);assert.doesNotMatch(page.body,/Continue with Google|Create an account|\/account\/register/);
 for(const route of ['/account/register','/account/guest','/account/google','/account/callback'])assert.equal((await request('GET',route)).status,404);
 const result=await request('POST','/account/login',new URLSearchParams({email:founderEmail,password:'fixture-password',csrf}).toString());
 assert.equal(result.status,303);assert.equal(result.headers.Location,'/studio/command');assert.equal(issued,1);
});
