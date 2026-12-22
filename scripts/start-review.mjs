// Only the separate synthetic Render service uses this entry point.
import {Pool} from 'pg';
import {rootCertificates} from 'node:tls';
import {createHash} from 'node:crypto';
import {commercialTransaction} from '../src/commercial-transaction.mjs';
import {stagingConfig,poolRoles} from '../src/staging-config.mjs';
import {verifyStagingPool,createStagingRateGuard} from '../src/staging-runtime.mjs';
import {protectStagingServer} from '../src/private-stage-gate.mjs';
import {createReview} from '../src/live-review.mjs';
const env=process.env, pools={};
let phase='config';
async function start(){
 if(env.RENDER_GIT_BRANCH!=='integration/sovereign-live-review-128'||env.ATELVIAN_SUPABASE_PROJECT_REF!=='hoiklwslvmxyeaarzgvd'||
 env.ATELVIAN_ORIGIN!=='https://'+env.RENDER_EXTERNAL_HOSTNAME||!/^atelvian-review[-a-z0-9]*\.onrender\.com$/.test(env.RENDER_EXTERNAL_HOSTNAME)||
 env.NODE_TLS_REJECT_UNAUTHORIZED==='0'||env.ATELVIAN_BIND!=='0.0.0.0')throw Error();
 const cfg=stagingConfig(env);
 if(createHash('sha256').update(Buffer.from(env.REVIEW_ACCESS,'base64url')).digest('hex')!==cfg.stageAccessDigest)throw Error();
 const base=cfg.pools.identity.options;
 const host=new URL(base.connectionString).hostname;
 if(!/^aws-\d+-eu-central-1\.pooler\.supabase\.com$/.test(host))throw Error();
 for(const kind of [...Object.keys(poolRoles),'commercial','intake','budget']){
  phase=kind;
  const login='atl_stage_'+kind;
  const connectionString=env['ATELVIAN_DB_'+kind.toUpperCase()+'_URL'], u=new URL(connectionString);
  if(u.protocol!=='postgresql:'||u.hostname!==host||u.port!=='5432'||u.username!==login+'.'+cfg.projectRef||
   u.pathname!=='/postgres'||!u.password||u.search||u.hash)throw Error();
  const pool=new Pool({...base,connectionString,ssl:{rejectUnauthorized:true,ca:[cfg.pools.identity.options.ssl.ca,...rootCertificates],servername:host},application_name:'atelvian-review-'+kind});
  pools[kind+'Pool']=pool;
  pool.on('error',()=>console.error('review pool disconnected',kind));
  if(Object.hasOwn(poolRoles,kind))await verifyStagingPool(pool,kind,login);
  else await commercialTransaction(pool,kind,async c=>{
   if((await c.query("select session_user as login")).rows[0].login!==login)throw Error();
  });
 }
 console.log('Review PostgreSQL preflight passed for seven pools');
 phase='composition';
 const server=await createReview({origin:cfg.origin,pools,sessionKey:cfg.sessionKey,env,allowAttempt:createStagingRateGuard(pools.ratePool)});
 protectStagingServer(server,{origin:cfg.origin,digest:cfg.stageAccessDigest});
 server.listen(cfg.port,cfg.bind,()=>console.log('Private synthetic review ready'));
 const close=()=>{server.close(async()=>{await Promise.allSettled(Object.values(pools).map(p=>p.end()));process.exit(0)});setTimeout(()=>process.exit(1),12000).unref()};
 process.on('SIGTERM',close);process.on('SIGINT',close);
}
start().catch(err=>{
 const code=String(err.code||'');
 const category=/tenant or user not found/i.test(err.message)?'wrong pooler':/^[A-Z0-9_]{4,50}$/.test(code)?code:'refused';
 console.error('Review start failed',phase,category);
 process.exit(1);
});
