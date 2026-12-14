import test from 'node:test';
import assert from 'node:assert/strict';
import {guestPreviewState} from '../src/guest-experience.mjs';
import {replayGuestExperience,guestExperiencePage} from '../src/guest-experience-adapter.mjs';
import {createServer} from '../src/server.mjs';
test('each sample service advances through real reference operations',async()=>{
 for(const kind of ['cleaning','towels','maintenance'])for(let i=0;i<5;i++){const data=await replayGuestExperience(guestPreviewState('service='+kind+'&step='+i));assert.equal(data.request.status,['requested','assigned','accepted','in_progress','completed'][i]);}
 const d=await replayGuestExperience(guestPreviewState('service=cleaning&step=4&dnd=1'));assert.equal(d.blocked,true);assert.equal(d.request,null);
 assert.equal((await replayGuestExperience(guestPreviewState('service=maintenance&step=4&rating=5'))).request.rating,5);
});
test('guest routes provide safe isolated content',async()=>{
 for(const view of ['home','concierge','requests','dining','hotel']){const p=await guestExperiencePage('view='+view);assert.equal(p.status,200);assert.match(p.html,/noindex,nofollow/);assert.equal((p.html.match(/aria-current="page"/g)||[]).length,1);}
 assert.match((await guestExperiencePage('view=hotel')).html,/07:00 to 10:00/);
 assert.match((await guestExperiencePage('view=dining&item=transfer')).html,/GEL 65\.00/);
});
test('public HTTP is preview only',async()=>{const s=createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));try{const b='http://127.0.0.1:'+s.address().port;const r=await fetch(b+'/guest-demo?service=cleaning&step=4');assert.equal(r.status,200);assert.match(await r.text(),/Service complete/);assert.equal((await fetch(b+'/guest-demo',{method:'POST'})).status,405)}finally{await new Promise(r=>s.close(r))}});
