import test from 'node:test';
import assert from 'node:assert/strict';
import {stagingConfig,poolRoles} from '../src/staging-config.mjs';
import {verifyStagingPool,createStagingRateGuard,prepareStaging,stagingSignatures} from '../src/staging-runtime.mjs';
const env={ATELVIAN_STAGE_APPROVAL:'ISOLATED_SYNTHETIC_STAGING',ATELVIAN_ORIGIN:'https://stage.example',ATELVIAN_SUPABASE_URL:'https://sample.supabase.co',ATELVIAN_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fixture',ATELVIAN_SESSION_KEY:'a'.repeat(43),ATELVIAN_DB_CA:'-----BEGIN CERTIFICATE-----\nfixture\n-----END CERTIFICATE-----'};
for(const k of Object.keys(poolRoles))env['ATELVIAN_DB_'+k.toUpperCase()+'_URL']='postgresql://atl_stage_'+k+':fixture@db.example:5432/staging';
test('configuration rejects unsafe defaults and mixed endpoints',()=>{
 const c=stagingConfig(env);assert.equal(c.bind,'127.0.0.1');assert.equal(c.pools.identity.options.ssl.rejectUnauthorized,true);
 for(const patch of [{ATELVIAN_STAGE_APPROVAL:''},{NODE_TLS_REJECT_UNAUTHORIZED:'0'},{ATELVIAN_ORIGIN:'http://stage.example'},{ATELVIAN_DB_RATE_URL:'postgresql://atl_stage_rate:fixture@other.example:5432/staging'},{ATELVIAN_DB_IDENTITY_URL:env.ATELVIAN_DB_IDENTITY_URL+'?sslmode=disable'},{ATELVIAN_BIND:'0.0.0.0'}])assert.throws(()=>stagingConfig({...env,...patch}));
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
