// No automatic package installation or migration. Fails before opening a socket.
import {readFile} from 'node:fs/promises';
import {prepareStaging} from '../src/staging-runtime.mjs';
import {stagingConfig} from '../src/staging-config.mjs';
import {composeIdentityRuntime} from '../src/identity-runtime.mjs';
async function start(){
 stagingConfig(process.env);
 const pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
 const lock=JSON.parse(await readFile(new URL('../package-lock.json',import.meta.url),'utf8'));
 for(const name of ['pg','@supabase/supabase-js']){
  const version=pkg.dependencies?.[name];
  if(!/^\d+\.\d+\.\d+$/.test(version??'')||lock.packages?.['']?.dependencies?.[name]!==version||lock.packages?.['node_modules/'+name]?.version!==version||!lock.packages?.['node_modules/'+name]?.integrity)throw Error('Reviewed exact dependency lock required');
 }
 const [{Pool},{createClient}]=await Promise.all([import('pg'),import('@supabase/supabase-js')]);
 const r=await prepareStaging({env:process.env,Pool,createClient,compose:composeIdentityRuntime});
 try{
  await new Promise((resolve,reject)=>{r.server.once('error',reject);r.server.listen(r.port,r.bind,()=>{r.server.removeListener('error',reject);resolve()})});
 }catch(e){await r.closePools();throw e}
 console.log('ATELVIAN isolated staging listening; not production-ready.');
 let closing=false;const stop=()=>{if(closing)return;closing=true;r.server.close(async()=>{await r.closePools();process.exit(0)});setTimeout(()=>process.exit(1),15000).unref()};
 process.once('SIGTERM',stop);process.once('SIGINT',stop);
}
start().catch(()=>{console.error('ATELVIAN staging refused to start. Check approval, configuration, reviewed lock, database roles and migrations.');process.exitCode=1});
