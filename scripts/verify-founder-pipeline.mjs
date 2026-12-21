import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {verifyIsolatedDB} from './verify-isolated-db.mjs';
import {inboxBridge} from '../src/founder-inbox.mjs';

await verifyIsolatedDB({afterFixtures:async({id,db})=>{
 const fixture=name=>readFileSync(new URL('../database/tests/'+name+'.sql',import.meta.url),'utf8');
 const query=inboxBridge((actor,sql)=>sql,x=>x)({},{view:'due'});
 const check=(setup,actor,expected)=>{
  const input=`${setup}
   reset role;
   set local role atl_commercial_executor;
   select set_config('atelvian.actor_id','30000000-0000-0000-0000-00000000000${actor}',true);
   prepare pipeline(uuid,text,integer) as ${query};
   ${['followup','due','expired','removed'].map(view=>`execute pipeline(null,'${view}',0);`).join('\n')}
   rollback;`;
  const out=execFileSync('docker',['--context','default','exec','-i',id,'psql','-XAtq','-U','postgres','-d',db,'-v','ON_ERROR_STOP=1'],{input,encoding:'utf8'});
  const results=out.trim().split('\n').slice(-4).map(x=>JSON.parse(x));
  assert.deepEqual(results.map(x=>x.total),expected);
  assert.doesNotMatch(JSON.stringify(results),/@|evidence_id|property_id|draft_scope/);
 };
 const owner=fixture('020_presentation_handoff');
 const linked=owner.split(" perform atl_private.presentation_handoff(p,'unlink'")[0]+'end $$;';
 check(linked,2,[0,1,0,0]);
 check(linked+" reset role; update atl_private.presentation_handoffs set linked_at=now()-interval '2 days',expires_at=now()-interval '1 day';",2,[0,0,1,0]);
 check(owner.split('rollback;')[0],2,[0,0,0,1]);
 const replies=fixture('026_reply_outcomes');
 check(replies.split('do $$ begin\n perform atl_private.sovereign_hold')[0],9,[1,0,0,0]);
 check(replies.split('rollback;')[0],9,[0,0,0,0]);
 console.log('PASS · responses, held mailboxes, approaching deadlines, expiration and removal');
}});
