// Only the disposable cluster created by the isolated verifier is reachable.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {verifyIsolatedDB} from './verify-isolated-db.mjs';

await verifyIsolatedDB({afterFixtures:async({id,db})=>{
 const docker=(args,input)=>execFileSync('docker',['--context','default',...args],
  {input,encoding:'utf8',timeout:30000}).trim();
 const sql=input=>docker(['exec','-i',id,'psql','-XAtq','-U','postgres','-d',db,'-v','ON_ERROR_STOP=1'],input);
 const fixture=readFileSync(new URL('../database/tests/007_flow.sql',import.meta.url),'utf8');
 const setup=fixture.slice(0,fixture.indexOf('reset role;'));
 assert.ok(setup.includes('fixture_task'));
 sql(setup+'commit;');
 const view="atl_private.guest_pulse(repeat('a',64),'view','{}')";
 const read=()=>sql("set role atl_identity_executor; select "+view+"#>>'{requests,0,read}';");
 assert.equal(read(),'true');
 const orders="atl_private.order_pulse(repeat('a',64),'order_inbox','{}')";
 const checkOrders=()=>sql("set role atl_identity_executor; select "+orders+";");
 sql(`begin;
 set local role atl_operations_executor;
 select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
 select set_config('atelvian.item',atl_private.aurora_service('20000000-0000-0000-0000-000000000001','Tea','dining',250)->>'id',true);
 set local role atl_identity_executor;
 select set_config('atelvian.actor_id','',true);
 select set_config('atelvian.item_order',atl_private.aurora_guest(repeat('a',64),'order',
  jsonb_build_object('serviceId',current_setting('atelvian.item'),'quantity',1,'version',1,'requestKey','test-order'))->>'id',true);
 set local role atl_operations_executor;
 select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
 select atl_private.aurora_transition('20000000-0000-0000-0000-000000000001',current_setting('atelvian.item_order')::uuid,1,'accepted');
 commit;`);
 const [notice]=JSON.parse(checkOrders());
 assert.equal(notice.status,'accepted');
 sql(`set role atl_identity_executor; select atl_private.order_pulse(repeat('a',64),'order_read',
   jsonb_build_object('orderId','${notice.id}','version',2));`);
 assert.equal(checkOrders(),'[]');
 docker(['restart',id]);
 for(let i=0;i<60;i++){
  try{docker(['exec',id,'pg_isready','-U','postgres','-d',db]);break}
  catch{await wait(250)}
 }
 assert.equal(read(),'true');
 assert.equal(checkOrders(),'[]');
 sql(`begin;
 set local role atl_identity_executor;
 select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
 select atl_private.vault_revoke_guest('20000000-0000-0000-0000-000000000001','70000000-0000-0000-0000-000000000001');
 commit;`);
 for(const expression of [orders,"atl_private.order_pulse(repeat('a',64),'order_read','{}')",view,"atl_private.guest_pulse(repeat('a',64),'read','{}')"]){
  sql(`set role atl_identity_executor;
   do $$ begin perform ${expression}; raise exception 'revoked access';
   exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end $$;`);
 }
 console.log('PASS · task and order receipts persisted after restart and revoked capability denied');
}});
