import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyIsolatedDB} from '../scripts/verify-isolated-db.mjs';
const id='a'.repeat(64),imageId='sha256:'+'b'.repeat(64);
function fixture({endpoint='unix:///var/run/docker.sock',fail=false,fresh=true}={}){
 const calls=[];
 const run=(a,opts)=>{calls.push({a,opts});if(a[0]==='context')return endpoint;if(a[0]==='image')return imageId;if(a[0]==='run')return id;if(a.includes('-At'))return fresh?'t':'f';if(a.includes('-f')&&a[0]==='exec'&&fail)throw Error('SQL failure');return ''};
 const opts={env:{ATELVIAN_CONFIRM_DISPOSABLE:'YES_DISPOSABLE'},run,list:dir=>[dir+'/001_fixture.sql'],read:()=>Buffer.from('select 1;'),pause:async()=>{},name:'atelvian-qa-fixture-0001',log:()=>{}};
 return {calls,opts};
}
test('isolated runner requires explicit approval and local endpoint',async()=>{
 const f=fixture();await assert.rejects(verifyIsolatedDB({...f.opts,env:{}}),/confirmation/);assert.equal(f.calls.length,0);
 const r=fixture({endpoint:'tcp://remote.example:2376'});await assert.rejects(verifyIsolatedDB(r.opts),/Local Docker/);assert.equal(r.calls.length,1);
});
test('runner uses only reviewed local image and removes the isolated container and its anonymous volumes after success',async()=>{
 const f=fixture(),result=await verifyIsolatedDB(f.opts);assert.deepEqual(result,{migrations:1,fixtures:1,imageId});
 const args=f.calls.find(x=>x.a[0]==='run').a;assert.ok(args.includes('--pull=never'));assert.equal(args[args.indexOf('--network')+1],'none');assert.equal(args.at(-1),imageId);for(const x of ['-p','--publish','-v','--mount'])assert.ok(!args.includes(x));
 assert.equal(f.calls.filter(x=>x.a[0]==='exec'&&x.a.includes('-f')).length,2);assert.deepEqual(f.calls.at(-1).a,['rm','-f','--volumes',id]);
});
test('runner cleans up when a SQL fixture fails or fresh database check fails',async()=>{
 for(const patch of [{fail:true},{fresh:false}]){const f=fixture(patch);await assert.rejects(verifyIsolatedDB(f.opts));assert.deepEqual(f.calls.at(-1).a,['rm','-f','--volumes',id]);}
});
test('optional integration exercise runs after serial fixtures, still cleans up on failure',async()=>{
 const {opts,calls}=fixture();
 await assert.rejects(verifyIsolatedDB({...opts,afterFixtures:async context=>{
  assert.deepEqual(context,{id,db:'atelvian_test_isolated'});
  assert.equal(calls.filter(x=>x.a[0]==='exec'&&x.a.includes('-f')).length,2);
  throw Error('Integration interrupted');
 }}),/Integration interrupted/);
 assert.deepEqual(calls.at(-1).a,['rm','-f','--volumes',id]);
});
