// Explicit staging only. No production fallback, no secrets in error messages.
export const poolRoles=Object.freeze({identity:'atl_identity_executor',foundation:'atl_foundation_executor',operations:'atl_operations_executor',rate:'atl_rate_executor'});
const need=(env,k)=>{const v=env[k];if(typeof v!=='string'||!v.trim())throw Error('Missing '+k);return v};
const invalid=k=>{throw Error('Invalid '+k)};
function https(env,k){let u;try{u=new URL(need(env,k))}catch{return invalid(k)}if(u.protocol!=='https:'||u.origin!==env[k]||u.username||u.password)invalid(k);return u.origin}
export function stagingConfig(env){
 if(env.ATELVIAN_STAGE_APPROVAL!=='ISOLATED_SYNTHETIC_STAGING')throw Error('Explicit isolated staging approval required');
 if(env.NODE_TLS_REJECT_UNAUTHORIZED==='0')throw Error('TLS verification required');
 const origin=https(env,'ATELVIAN_ORIGIN'),supabaseUrl=https(env,'ATELVIAN_SUPABASE_URL');
 const projectRef=need(env,'ATELVIAN_SUPABASE_PROJECT_REF');
 if(!/^[a-z0-9]{20}$/.test(projectRef)||supabaseUrl!=='https://'+projectRef+'.supabase.co')invalid('ATELVIAN_SUPABASE_PROJECT_REF');
 const publishableKey=need(env,'ATELVIAN_SUPABASE_PUBLISHABLE_KEY'),sessionKey=need(env,'ATELVIAN_SESSION_KEY'),ca=need(env,'ATELVIAN_DB_CA');
 if(!/^sb_publishable_[A-Za-z0-9_-]+$/.test(publishableKey))invalid('ATELVIAN_SUPABASE_PUBLISHABLE_KEY');
 if(!/^[A-Za-z0-9_-]{43}$/.test(sessionKey)||Buffer.from(sessionKey,'base64url').length!==32)invalid('ATELVIAN_SESSION_KEY');
 if(!ca.includes('-----BEGIN CERTIFICATE-----')||!ca.includes('-----END CERTIFICATE-----'))invalid('ATELVIAN_DB_CA');
 const port=Number(env.PORT??3000);if(!Number.isInteger(port)||port<1||port>65535)invalid('PORT');
 const bind=env.ATELVIAN_BIND??'127.0.0.1';if(!['127.0.0.1','0.0.0.0'].includes(bind))invalid('ATELVIAN_BIND');
 if(bind==='0.0.0.0'&&env.ATELVIAN_PRIVATE_EDGE!=='YES')throw Error('Private authenticated edge required');
 const stageAccessDigest=env.ATELVIAN_STAGE_ACCESS_SHA256??'';
 if((bind==='0.0.0.0'||stageAccessDigest)&&!/^[a-f0-9]{64}$/.test(stageAccessDigest))throw Error('Private staging access digest required');
 const pools={},endpoints=new Set(),users=new Set();
 for(const [kind,role] of Object.entries(poolRoles)){
  const k='ATELVIAN_DB_'+kind.toUpperCase()+'_URL';let u;
  try{u=new URL(need(env,k))}catch{return invalid(k)}
  if(!['postgres:','postgresql:'].includes(u.protocol)||!u.hostname||!u.password||u.search||u.hash||!/^\/[A-Za-z0-9_]+$/.test(u.pathname)||(u.port&&u.port!=='5432'))invalid(k);
  const login='atl_stage_'+kind,username=decodeURIComponent(u.username);
  // Hosted Supabase only. The session pooler host is shared between projects;
  // the project suffix is mandatory on custom role names there.
  const direct=u.hostname==='db.'+projectRef+'.supabase.co'&&username===login;
  const pooled=/^aws-[0-9]+-[a-z0-9-]+\.pooler\.supabase\.com$/.test(u.hostname)&&username===login+'.'+projectRef;
  if(!(direct||pooled)||u.pathname!=='/postgres')invalid(k);
  endpoints.add(u.hostname+':'+(u.port||'5432')+u.pathname);users.add(username);
  pools[kind]={role,login,options:{connectionString:env[k],ssl:{ca,rejectUnauthorized:true},max:2,connectionTimeoutMillis:5000,idleTimeoutMillis:10000,statement_timeout:10000,application_name:'atelvian-staging-'+kind}};
 }
 if(endpoints.size!==1||users.size!==4)throw Error('Four distinct logins on one isolated database endpoint required');
 return {origin,supabaseUrl,projectRef,publishableKey,sessionKey,port,bind,pools,stageAccessDigest};
}
