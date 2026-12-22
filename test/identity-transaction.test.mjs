import test from 'node:test';
import assert from 'node:assert/strict';
import {createIdentityVault} from '../src/identity-vault.mjs';
const token='a'.repeat(43),userId='10000000-0000-4000-8000-000000000001';
function fixture(fail=[]){
 const calls=[];let released;
 const pool={connect:async()=>({query:async(sql,args)=>{
  calls.push(sql);if(fail.some(x=>sql.startsWith(x)))throw Error('database unavailable');
  return {rows:[{result:userId}]};
 },release:discard=>{released=discard}})};
 return {vault:createIdentityVault(pool),calls,released:()=>released};
}
test('identity pool discards connection after ambiguous BEGIN failure',async()=>{
 const f=fixture(['BEGIN']);await assert.rejects(f.vault.resolveStaff(token));assert.deepEqual(f.calls,['BEGIN']);assert.equal(f.released(),true);
});
test('identity pool discards connection after COMMIT or rollback failure',async()=>{
 for(const fail of [['COMMIT'],['SELECT atl_private.vault_resolve_staff','ROLLBACK']]){
  const f=fixture(fail);await assert.rejects(f.vault.resolveStaff(token));assert.ok(f.calls.includes('ROLLBACK'));assert.equal(f.released(),true);
 }
});
test('identity pool reuses connection only after successful transaction or rollback',async()=>{
 const f=fixture();assert.deepEqual(await f.vault.resolveStaff(token),{userId});assert.equal(f.released(),false);
 const bad=fixture(['SELECT atl_private.vault_resolve_staff']);await assert.rejects(bad.vault.resolveStaff(token));assert.equal(bad.calls.at(-1),'ROLLBACK');assert.equal(bad.released(),false);
});


test('verified password recovery revokes all staff sessions for exactly the provider UUID under the issue lock',async()=>{
 const calls=[];
 const pool={connect:async()=>({query:async(sql,args)=>{calls.push({sql,args});return {rows:[{result:3}]}},release(){}})};
 const vault=createIdentityVault(pool);
 await assert.rejects(vault.revokeVerifiedActor({userId:'untrusted-email'}));
 assert.equal(calls.length,0);
 assert.equal(await vault.revokeVerifiedActor({userId}),3);
 const lock=calls.findIndex(c=>c.sql.includes('pg_advisory_xact_lock'));
 const change=calls.findIndex(c=>c.sql.includes('UPDATE atl_private.staff_sessions'));
 assert.ok(lock>0&&change>lock);
 assert.deepEqual(calls[lock].args,[userId]);assert.deepEqual(calls[change].args,[userId]);
 assert.match(calls[change].sql,/WHERE user_id=\$1::uuid AND revoked_at IS NULL/);
 assert.equal(calls.at(-1).sql,'COMMIT');
});
