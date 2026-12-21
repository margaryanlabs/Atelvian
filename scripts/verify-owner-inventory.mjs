import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {verifyIsolatedDB} from '../scripts/verify-isolated-db.mjs';
import {createPostgresAdapter} from '../src/postgres-adapter.mjs';
await verifyIsolatedDB({afterFixtures:async({id,db})=>{
 const fixture=readFileSync('database/tests/007_flow.sql','utf8').split('set local role atl_identity_executor;')[0];
 const property='20000000-0000-0000-0000-000000000001';
 const owner={userId:'30000000-0000-0000-0000-000000000001'};
 const adapter=createPostgresAdapter({connect:async()=>({
 release(){},query(sql,args){
 if(!sql.includes('jsonb_build_object'))return {};
 const input=fixture+`update atl_private.room_types set base_rate=12345;
 set local role atl_operations_executor;
 select set_config('atelvian.actor_id','${owner.userId}',true);
 prepare snapshot(uuid) as ${sql};
 execute snapshot('${args[0]}');
 select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000002',true);
 execute snapshot('${args[0]}');
 select 'finish';
 rollback;`;
 const out=execFileSync('docker',['--context','default','exec','-i',id,'psql','-XAtq','-U','postgres','-d',db,'-v','ON_ERROR_STOP=1'],{input,encoding:'utf8'}).trim().split('\n');
 assert.equal(out.at(-2),'30000000-0000-0000-0000-000000000002');
 return {rows:[{result:JSON.parse(out.at(-3))}]};
 }
 })});
 const snapshot=await adapter.ownerSnapshot(owner,property);
 assert.deepEqual(snapshot.staffing,{housekeeping:1,maintenance:1});
 assert.deepEqual(snapshot.inventory,[{name:'Double',rate:12345,count:1,capacity:2}]);
 console.log('PASS owner snapshot and denied housekeeping');
}});
