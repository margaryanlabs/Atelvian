// Offline import/constructor smoke only: no provider calls and no database connection.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const lockBytes=readFileSync(new URL('../package-lock.json',import.meta.url));
assert.equal(createHash('sha256').update(lockBytes).digest('hex'),'6a77cc1ff859b089a1b3a4ea971498571c1434c00d4d9cec0477f7d88f971e28','Generated lock must match Render evidence');
const lock=JSON.parse(lockBytes);
const pkg=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
for(const [name,version] of Object.entries(pkg.dependencies)){
 assert.equal(lock.packages[''].dependencies[name],version);
 assert.equal(lock.packages['node_modules/'+name].version,version);
 const installed=JSON.parse(readFileSync(new URL('../node_modules/'+name+'/package.json',import.meta.url),'utf8'));
 assert.equal(installed.version,version);
}
const [{Pool},{createClient}]=await Promise.all([import('pg'),import('@supabase/supabase-js')]);
const pool=new Pool({max:1,connectionTimeoutMillis:1000});
assert.equal(typeof pool.connect,'function');
assert.equal(pool.totalCount,0);
await pool.end();
const client=createClient('https://example.invalid','sb_publishable_fixture',{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
for(const method of ['signInWithPassword','signUp','signInWithOAuth','exchangeCodeForSession','getUser'])assert.equal(typeof client.auth[method],'function');
console.log('ATL_RUNTIME_DRIVER_SMOKE_OK: locked pg and Supabase SDK imported; no network connection attempted.');
