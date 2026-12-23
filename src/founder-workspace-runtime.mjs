// Private, real-identity release candidate. No synthetic provider, public guest
// routes, publication, intake, new signup, migration, role provisioning or fallback.
const roles=Object.freeze({identity:'atl_identity_executor',foundation:'atl_foundation_executor',operations:'atl_operations_executor',commercial:'atl_commercial_executor',rate:'atl_rate_executor'});
const stageRoles=['budget','commercial','foundation','identity','intake','operations','rate'].map(k=>'atl_stage_'+k);
const origin='https://atelvian-founder.onrender.com',projectRef='hoiklwslvmxyeaarzgvd';
export const founderEmail='atelvian@gmail.com';
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const fail=label=>{throw Error('Founder workspace refused: '+label)};
const need=(env,key)=>typeof env[key]==='string'&&env[key].trim()?env[key]:fail(key);
export function founderWorkspaceConfig(env){
 if(env.ATELVIAN_FOUNDER_WORKSPACE_APPROVAL!=='VERIFIED_BACKUP_REVIEW_RETIRED')fail('explicit cutover approval required');
 if(env.ATELVIAN_ORIGIN!==origin||env.RENDER_EXTERNAL_HOSTNAME!==new URL(origin).host||env.ATELVIAN_SUPABASE_PROJECT_REF!==projectRef||env.ATELVIAN_SUPABASE_URL!=='https://'+projectRef+'.supabase.co')fail('host or project mismatch');
 if(env.NODE_TLS_REJECT_UNAUTHORIZED==='0'||Object.keys(env).some(k=>k.startsWith('REVIEW_')||k.startsWith('ATELVIAN_STAGE_')||k==='ATELVIAN_SETUP_APPROVAL'))fail('review/setup configuration not allowed');
 const founderId=need(env,'ATELVIAN_FOUNDER_UUID');if(!uuid.test(founderId))fail('founder UUID');
 const publishableKey=need(env,'ATELVIAN_SUPABASE_PUBLISHABLE_KEY');if(!/^sb_publishable_[A-Za-z0-9_-]+$/.test(publishableKey))fail('publishable key');
 const sessionKey=need(env,'ATELVIAN_SESSION_KEY');if(!/^[A-Za-z0-9_-]{43}$/.test(sessionKey)||Buffer.from(sessionKey,'base64url').length!==32)fail('session key');
 const ca=need(env,'ATELVIAN_DB_CA');if(!ca.includes('-----BEGIN CERTIFICATE-----')||!ca.includes('-----END CERTIFICATE-----'))fail('DB certificate');
 const port=Number(env.PORT);if(!Number.isInteger(port)||port<1||port>65535)fail('port');
 const pools={},endpoints=new Set(),credentials=new Set();
 for(const [kind,role] of Object.entries(roles)){
  const key='ATELVIAN_DB_'+kind.toUpperCase()+'_URL',connectionString=need(env,key);let u;
  try{u=new URL(connectionString)}catch{fail(key)}
  const login='atl_prod_'+kind;
  const direct=u.hostname==='db.'+projectRef+'.supabase.co'&&u.username===login;
  const pooled=/^aws-[0-9]+-eu-central-1\.pooler\.supabase\.com$/.test(u.hostname)&&u.username===login+'.'+projectRef;
  if(u.protocol!=='postgresql:'||!u.password||u.pathname!=='/postgres'||u.search||u.hash||u.port!=='5432'||!(direct||pooled))fail(key);
  endpoints.add(u.hostname);credentials.add(decodeURIComponent(u.password));
  pools[kind]={login,role,options:{connectionString,ssl:{ca,rejectUnauthorized:true,servername:u.hostname},max:2,connectionTimeoutMillis:5000,idleTimeoutMillis:10000,statement_timeout:10000,application_name:'atelvian-founder-'+kind}};
 }
 if(endpoints.size!==1||credentials.size!==Object.keys(roles).length)fail('distinct credentials and common database required');
 return {origin,projectRef,supabaseUrl:env.ATELVIAN_SUPABASE_URL,founderId,publishableKey,sessionKey,port,pools};
}
// Independently validate the unprivileged login, not just the role it can assume.
async function verifyLogin(pool,p){
 const c=await pool.connect();let discard=false;
 try{
  const {rows}=await c.query(`SELECT session_user::text AS login,current_user::text AS current,
   (SELECT rolcanlogin AND NOT (rolsuper OR rolbypassrls OR rolcreaterole OR rolcreatedb OR rolinherit OR rolreplication) FROM pg_roles WHERE rolname=session_user) AS restricted,
   (SELECT NOT (rolcanlogin OR rolsuper OR rolbypassrls OR rolcreaterole OR rolcreatedb OR rolinherit OR rolreplication) FROM pg_roles WHERE rolname=$1) AS executor_restricted,
   pg_has_role(session_user,$1,'MEMBER') AS member,
   NOT EXISTS(SELECT FROM pg_roles WHERE rolname NOT IN(session_user,$1) AND pg_has_role(session_user,oid,'MEMBER')) AS exclusive,
   NOT has_schema_privilege(session_user,'atl_private','USAGE,CREATE') AS no_direct_access`,[p.role]);
  const r=rows[0];if(rows.length!==1||r.login!==p.login||r.current!==p.login||r.restricted!==true||r.executor_restricted!==true||r.member!==true||r.exclusive!==true||r.no_direct_access!==true)fail('login isolation');
 }catch(e){discard=true;throw e}finally{c.release(discard)}
}
export async function verifyFounderCutover(pool,cfg,commercialTransaction){
 return commercialTransaction(pool,'commercial',async c=>{
  const {rows}=await c.query(`SELECT (SELECT count(*)::int FROM pg_roles WHERE rolname=ANY($1::text[])) AS known_roles,
   NOT EXISTS(SELECT FROM pg_roles WHERE rolname LIKE 'atl_stage\\_%' ESCAPE '\\' AND rolcanlogin) AS all_disabled,
   NOT EXISTS(SELECT FROM pg_stat_activity WHERE usename LIKE 'atl_stage\\_%' ESCAPE '\\') AS disconnected`,[stageRoles]);
  const r=rows[0];if(rows.length!==1||r.known_roles!==7||r.all_disabled!==true||r.disconnected!==true)fail('synthetic Review is still accessible');
  await c.query("SELECT set_config('atelvian.actor_id',$1,true)",[cfg.founderId]);
  const result=await c.query(`SELECT atl_private.meridian_is_founder() AS enabled,
   (SELECT count(*)::int FROM pg_policies WHERE schemaname='atl_private' AND tablename='properties' AND ((policyname='commercial_founder_portfolio' AND permissive='PERMISSIVE') OR (policyname='commercial_founder_portfolio_guard' AND permissive='RESTRICTIVE'))) AS policies,
   has_column_privilege(current_user,'atl_private.properties','id','SELECT') AND has_column_privilege(current_user,'atl_private.properties','name','SELECT') AND has_column_privilege(current_user,'atl_private.properties','city','SELECT') AND has_column_privilege(current_user,'atl_private.properties','country','SELECT') AND has_column_privilege(current_user,'atl_private.properties','room_count','SELECT') AS projection`);
  const f=result.rows[0];if(result.rows.length!==1||f.enabled!==true||f.policies!==2||f.projection!==true)fail('founder grant or migration 043 missing');
  // Read-only probe. Do not return portfolio data to logs or diagnostics.
  await c.query('SELECT p.id,p.name,p.city,p.country,p.room_count,t.plan,t.state,t.expires_at FROM atl_private.properties p LEFT JOIN atl_private.entitlements t ON t.property_id=p.id LIMIT 1');
  return true;
 });
}
const accountPaths=new Set(['/account/login','/account/logout','/account/recovery','/account/reset']);
export function privateFounderBoundary({origin,founderId,application,cookies,handler,isFounder}){
 const host=new URL(origin).host;
 return async(req,res)=>{
  const send=(status,body,type='text/plain; charset=utf-8',extra={})=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff',...extra});res.end(body)};
  try{
   if(req.headers.host!==host)return send(403,'Unavailable');
   const raw=String(req.url??'').split('?')[0];
   if(!raw.startsWith('/')||raw.startsWith('//')||raw.includes('%')||raw.includes('\\')||new URL(raw,origin).pathname!==raw)return send(400,'Invalid path');
   if(req.method==='GET'&&req.url==='/health')return send(200,JSON.stringify({status:'ok',mode:'founder-private-workspace',productionReady:false,applicationAccess:true,publicGuestAccess:false,publication:false}),'application/json');
   if(req.method==='GET'&&raw==='/')return send(303,'','text/plain',{Location:'/studio/command'});
   if(req.method==='GET'&&raw==='/styles.css')return await handler(req,res);
   if(accountPaths.has(raw)&&['GET','POST'].includes(req.method))return await handler(req,res);
   if(!(raw==='/studio'||raw.startsWith('/studio/'))||!['GET','POST'].includes(req.method))return send(404,'Unavailable in private Founder workspace');
   let actor=null;try{const session=cookies.resolveStaffSession(req);if(session)actor=await application.resolveStaff(session.raw)}catch{}
   if(actor?.userId!==founderId||await isFounder()!==true)return req.method==='GET'?send(303,'','text/plain',{Location:'/account/login'}):send(401,'Founder sign-in required');
   return await handler(req,res);
  }catch{if(res.headersSent)res.destroy();else send(503,'Founder workspace unavailable')}
 };
}
export function restrictFounderProvider(provider,founderId){
 const verify=r=>{if(r?.actor?.userId!==founderId)fail('verified identity mismatch');return r};
 return Object.freeze({
  password:async(email,password,register)=>{if(register||email!==founderEmail)fail('private sign-in only');return verify(await provider.password(email,password,false))},
  google:async()=>fail('Google sign-in closed'),exchange:async()=>fail('registration callback closed'),
  requestRecovery:async email=>{if(email!==founderEmail)fail('private recovery only');return provider.requestRecovery(email)},
  completeRecovery:async(code,state,password)=>{if(state?.email!==founderEmail)fail('private recovery only');return verify(await provider.completeRecovery(code,state,password))}
 });
}
export async function prepareFounderWorkspace({env,Pool,createClient,verifyPool,commercialTransaction,rateGuard,createApplication,createCookies,createIdentity,composeBrowser}){
 const cfg=founderWorkspaceConfig(env),pools={};
 const closePools=()=>Promise.allSettled(Object.values(pools).map(pool=>pool.end()));
 try{
  for(const [kind,p] of Object.entries(cfg.pools)){
   const pool=pools[kind]=new Pool(p.options);pool.on('error',()=>{});
   await verifyLogin(pool,p);
   if(kind!=='commercial')await verifyPool(pool,kind,p.login);
  }
  await verifyFounderCutover(pools.commercial,cfg,commercialTransaction);
  const application=createApplication({identityPool:pools.identity,foundationPool:pools.foundation,operationsPool:pools.operations,commercialPool:pools.commercial,commercialMode:true,settingsEnabled:true,inboxEnabled:true,portfolioEnabled:true,accessEnabled:false,timingEnabled:false});
  const cookies=createCookies({key:cfg.sessionKey});
  const provider=restrictFounderProvider(createIdentity({createClient,url:cfg.supabaseUrl,publishableKey:cfg.publishableKey,origin:cfg.origin,restrictedEmail:founderEmail,restrictedUserId:cfg.founderId}),cfg.founderId);
  const server=composeBrowser({application,cookies,provider,origin:cfg.origin,allowAttempt:rateGuard(pools.rate),runtimeMode:'isolated-staging',leadIntake:null,factoryProfiles:null,factoryIntake:null,factoryAdoption:null,factoryPublishing:null,founderOnly:true});
  const handler=server.listeners('request')[0];if(typeof handler!=='function'||server.listeners('request').length!==1)fail('unexpected server boundary');
  const isFounder=()=>commercialTransaction(pools.commercial,'commercial',async c=>{
   await c.query("SELECT set_config('atelvian.actor_id',$1,true)",[cfg.founderId]);
   return (await c.query('SELECT atl_private.meridian_is_founder() AS enabled')).rows[0]?.enabled===true;
  });
  server.removeListener('request',handler);server.on('request',privateFounderBoundary({origin:cfg.origin,founderId:cfg.founderId,application,cookies,handler,isFounder}));
  return {server,port:cfg.port,bind:'0.0.0.0',closePools};
 }catch(e){await closePools();throw e}
}
