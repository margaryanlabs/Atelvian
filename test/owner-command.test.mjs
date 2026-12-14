import test from 'node:test';
import assert from 'node:assert/strict';
import {createOwnerExperience} from '../src/owner-experience.mjs';
import {createServer} from '../src/server.mjs';
test('owner experience is derived from existing synthetic application and offers nine views',async()=>{
 const owner=createOwnerExperience();
 for(const view of ['overview','reservations','rooms','guests','operations','finance','website','growth','membership']){
  const r=await owner.page('view='+view);assert.equal(r.status,200);assert.match(r.html,/owner-command/);assert.match(r.html,/Fictional hotel/);assert.equal((r.html.match(/aria-current="page"/g)||[]).length,1);assert.doesNotMatch(r.html,/method="post"|name="csrf"/);
 }
 const h=await owner.page('view=finance');assert.match(h.html,/GEL 180\.00/);assert.match(h.html,/Not measured/);
 const o=await owner.page('view=operations');assert.match(o.html,/Housekeeping/);
 const empty=await owner.page('view=reservations&status=cancelled');assert.match(empty.html,/No reservations yet/);
});
test('owner experience fails closed on seed failure',async()=>{
 const o=createOwnerExperience({scenarioFactory:async()=>{throw Error('private detail')}});const r=await o.page();assert.equal(r.status,503);assert.doesNotMatch(r.html,/private detail/);
});
test('public owner experience does not expose local role switching or mutations',async()=>{
 const s=createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));
 try{const url='http://127.0.0.1:'+s.address().port;const p=await fetch(url+'/workspace-demo?view=reservations');assert.equal(p.status,200);assert.equal(p.headers.get('x-robots-tag'),'noindex, nofollow');assert.match(await p.text(),/Reservation ledger/);assert.equal((await fetch(url+'/workspace-demo',{method:'POST'})).status,405);assert.equal((await fetch(url+'/imperial?tab=owner')).status,404)}finally{await new Promise(r=>s.close(r))}
});
