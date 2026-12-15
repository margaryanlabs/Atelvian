import test from 'node:test';
import assert from 'node:assert/strict';
import {stagingConfig,poolRoles} from '../src/staging-config.mjs';
import {verifyStagingPool,createStagingRateGuard,prepareStaging,stagingSignatures} from '../src/staging-runtime.mjs';
const env={ATELVIAN_STAGE_APPROVAL:'ISOLATED_SYNTHETIC_STAGING',ATELVIAN_ORIGIN:'https://stage.example',ATELVIAN_SUPABASE_PROJECT_REF:'abcdefghijklmnopqrst',ATELVIAN_SUPABASE_URL:'https://abcdefghijklmnopqrst.supabase.co',ATELVIAN_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fixture',ATELVIAN_SESSION_KEY:'a'.repeat(43),ATELVIAN_DB_CA:'-----BEGIN CERTIFICATE-----\nfixture\n-----END CERTIFICATE-----'};
for(const k of Object.keys(poolRoles))env['ATELVIAN_DB_'+k.toUpperCase()+'_URL']='postgresql://atl_stage_'+k+':fixture@db.abcdefghijklmnopqrst.supabase.co:5432/postgres';
test('configuration rejects unsafe defaults and mixed endpoints',()=>{
 const c=stagingConfig(env);assert.equal(c.bind,'127.0.0.1');assert.equal(c.pools.identity.options.ssl.rejectUnauthorized,true);
 for(const patch of [{ATELVIAN_STAGE_APPROVAL:''},{NODE_TLS_REJECT_UNAUTHORIZED:'0'},{ATELVIAN_ORIGIN:'http://stage.example'},{ATELVIAN_DB_RATE_URL:'postgresql://atl_stage_rate:fixture@other.example:5432/postgres'},{ATELVIAN_DB_IDENTITY_URL:env.ATELVIAN_DB_IDENTITY_URL+'?sslmode=disable'},{ATELVIAN_BIND:'0.0.0.0'}])assert.throws(()=>stagingConfig({...env,...patch}));
});
function pool(kind,unsafe=false,fail=false){const calls=[];return {calls,connect:async()=>({query:async(sql,args)=>{calls.push(sql);if(sql.includes('session_user::text'))return {rows:[{login:'atl_stage_'+kind,role:poolRoles[kind],restricted:!unsafe,memberships:1,version_ok:true,rls:true}]};if(sql.includes('has_function_privilege'))return {rows:[{ok:!fail}]};if(sql.includes('staging_allow_attempt'))return {rows:[{result:!fail}]};return {rows:[]}},release(){}})}}
test('preflight requires restricted role and installed functions',async()=>{assert.equal(await verifyStagingPool(pool('identity'),'identity','atl_stage_identity'),true);await assert.rejects(verifyStagingPool(pool('identity',true),'identity','atl_stage_identity'));await assert.rejects(verifyStagingPool(pool('identity',false,true),'identity','atl_stage_identity'))});
test('rate guard uses transaction and fails closed',async()=>{const p=pool('rate');assert.equal(await createStagingRateGuard(p)({},'login'),true);assert.ok(p.calls.includes('SET LOCAL ROLE atl_rate_executor'));assert.equal(await createStagingRateGuard(pool('rate',false,true))({},'login'),false);assert.equal(await createStagingRateGuard(p)({},'other'),false)});

test('preflight checks every configured function, including defaulted draft parameter',async()=>{
 let checked=0;
 for(const [kind,signatures] of Object.entries(stagingSignatures)){
  assert.equal(new Set(signatures).size,signatures.length);
  const seen=[];const p=pool(kind);const connect=p.connect;
  p.connect=async()=>{const c=await connect(),query=c.query;c.query=async(sql,args)=>{if(sql.includes('has_function_privilege'))seen.push(args[0]);return query(sql,args)};return c};
  assert.equal(await verifyStagingPool(p,kind,'atl_stage_'+kind),true);
  assert.deepEqual(seen,signatures.map(s=>'atl_private.'+s));checked+=seen.length;
 }
 assert.equal(checked,41);
 assert.ok(stagingSignatures.foundation.includes('bridge_draft(uuid,integer)'));
});
test('one missing late operation blocks startup',async()=>{
 const p=pool('operations'),connect=p.connect;
 p.connect=async()=>{const c=await connect(),query=c.query;c.query=async(sql,args)=>args?.[0]==='atl_private.aurora_report(uuid)'?{rows:[{ok:false}]}:query(sql,args);return c};
 await assert.rejects(verifyStagingPool(p,'operations','atl_stage_operations'),/migration required/);
});

test('hosted Auth and every database login are pinned to one explicit project',()=>{
 const ref=env.ATELVIAN_SUPABASE_PROJECT_REF;
 const pooled={...env};
 for(const k of Object.keys(poolRoles))pooled['ATELVIAN_DB_'+k.toUpperCase()+'_URL']='postgresql://atl_stage_'+k+'.'+ref+':fixture@aws-0-eu-central-1.pooler.supabase.com:5432/postgres';
 assert.equal(stagingConfig(pooled).projectRef,ref);
 for(const patch of [
  {ATELVIAN_SUPABASE_PROJECT_REF:''},
  {ATELVIAN_SUPABASE_URL:'https://zzzzzzzzzzzzzzzzzzzz.supabase.co'},
  {ATELVIAN_DB_RATE_URL:pooled.ATELVIAN_DB_RATE_URL.replace(ref,'zzzzzzzzzzzzzzzzzzzz')},
  {ATELVIAN_DB_RATE_URL:pooled.ATELVIAN_DB_RATE_URL.replace('.'+ref,'')},
  {ATELVIAN_DB_RATE_URL:pooled.ATELVIAN_DB_RATE_URL.replace(':5432',':6543')},
  {ATELVIAN_DB_RATE_URL:pooled.ATELVIAN_DB_RATE_URL.replace('/postgres','/another')},
  {ATELVIAN_DB_RATE_URL:pooled.ATELVIAN_DB_RATE_URL.replace('pooler.supabase.com','pooler.supabase.com.example')}
 ])assert.throws(()=>stagingConfig({...pooled,...patch}));
});

test('non-loopback staging requires independent access digest, not just edge flag',()=>{
 const external={...env,ATELVIAN_BIND:'0.0.0.0',ATELVIAN_PRIVATE_EDGE:'YES'};
 assert.throws(()=>stagingConfig(external),/access digest required/);
 assert.throws(()=>stagingConfig({...external,ATELVIAN_STAGE_ACCESS_SHA256:'fixture'}));
 assert.equal(stagingConfig({...external,ATELVIAN_STAGE_ACCESS_SHA256:'a'.repeat(64)}).stageAccessDigest,'a'.repeat(64));
});
