import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createSessionCookies} from '../src/session-cookies.mjs';
test('real AES-GCM cookie integrity, purpose binding, expiry, duplicate rejection',()=>{
 let clock=1000;const c=createSessionCookies({key:randomBytes(32).toString('base64url'),now:()=>clock}),raw='a'.repeat(43),csrf='b'.repeat(43);
 const h=c.set('staff',{raw,csrf},3000),pair=h.split(';')[0];assert.match(h,/Secure; HttpOnly; SameSite=Lax/);assert.ok(!h.includes(raw));assert.deepEqual(c.resolveStaffSession({headers:{cookie:pair}}),{raw,csrf});
 assert.equal(c.resolveGuestSession({headers:{cookie:pair.replace('atl-staff','atl-guest')}}),null);
 assert.equal(c.resolveStaffSession({headers:{cookie:pair+'; '+pair}}),null);
 const i=pair.indexOf('=')+6;assert.equal(c.resolveStaffSession({headers:{cookie:pair.slice(0,i)+(pair[i]==='A'?'B':'A')+pair.slice(i+1)}}),null);
 clock=3000;assert.equal(c.resolveStaffSession({headers:{cookie:pair}}),null);
});
