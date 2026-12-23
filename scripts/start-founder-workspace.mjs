// Deliberate private workspace entry point. Do not deploy before cutover gates.
import {Pool} from 'pg';
import {createClient} from '@supabase/supabase-js';
import {verifyStagingPool,createStagingRateGuard} from '../src/staging-runtime.mjs';
import {commercialTransaction} from '../src/commercial-transaction.mjs';
import {createPersistentApplication} from '../src/persistent-application.mjs';
import {createSessionCookies} from '../src/session-cookies.mjs';
import {createSupabaseIdentity} from '../src/supabase-identity.mjs';
import {composeBrowser} from '../src/identity-runtime.mjs';
import {prepareFounderWorkspace} from '../src/founder-workspace-runtime.mjs';
let runtime;
try{
 runtime=await prepareFounderWorkspace({env:process.env,Pool,createClient,verifyPool:verifyStagingPool,commercialTransaction,rateGuard:createStagingRateGuard,createApplication:createPersistentApplication,createCookies:createSessionCookies,createIdentity:createSupabaseIdentity,composeBrowser});
 await new Promise((resolve,reject)=>{runtime.server.once('error',reject);runtime.server.listen(runtime.port,runtime.bind,()=>{runtime.server.removeListener('error',reject);resolve()})});
 console.log('ATELVIAN private Founder workspace listening; public production remains closed.');
 let closing=false;const stop=()=>{if(closing)return;closing=true;runtime.server.close(async()=>{await runtime.closePools();process.exit(0)});setTimeout(()=>process.exit(1),12000).unref()};
 process.on('SIGTERM',stop);process.on('SIGINT',stop);
}catch{if(runtime)await runtime.closePools();console.error('Private Founder workspace startup refused; verify cutover and restricted production configuration.');process.exitCode=1}
