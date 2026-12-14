import {stagingConfig,poolRoles} from './staging-config.mjs';
const signatures=Object.freeze({
 identity:['vault_issue_staff(uuid,text,integer)','vault_resolve_staff(text)','flow_guest(text,text,jsonb)'],
 foundation:['bridge_onboard(text,text,jsonb,jsonb)','bridge_projects()','unity_properties()','bridge_save_draft(uuid,integer,jsonb)'],
 operations:['continuum_list(uuid)','unity_team(uuid)','flow_assign(uuid,uuid,uuid,integer)','flow_advance(uuid,uuid,integer,text)'],
 rate:['staging_allow_attempt(text)']
});
async function transaction(pool,role,work){
 const c=await pool.connect();let begun=false,discard=false,committing=false;
 try{await c.query('BEGIN');begun=true;await c.query('SET LOCAL ROLE '+role);const r=await work(c);committing=true;await c.query('COMMIT');return r}
 catch(e){discard=committing||!begun;if(begun)try{await c.query('ROLLBACK')}catch{discard=true}throw e}
 finally{c.release(discard)}
}
export async function verifyStagingPool(pool,kind,login){
 const role=poolRoles[kind];if(!role)throw Error('Unknown staging pool');
 return transaction(pool,role,async c=>{
  const result=await c.query("select session_user::text as login,current_user::text as role,(select not (rolsuper or rolbypassrls or rolcreaterole or rolcreatedb or rolinherit or rolreplication) from pg_roles where rolname=session_user) as restricted,(select count(*)::int from pg_roles where rolname like 'atl\\_%' escape '\\' and pg_has_role(session_user,oid,'MEMBER') and rolname<>session_user) as memberships,current_setting('server_version_num')::int>=150000 as version_ok,not exists(select 1 from pg_class t join pg_namespace n on n.oid=t.relnamespace where n.nspname='atl_private' and t.relkind in ('r','p') and (not t.relrowsecurity or not t.relforcerowsecurity)) as rls");
  const x=result.rows[0];if(x?.login!==login||x.role!==role||x.restricted!==true||x.memberships!==1||x.version_ok!==true||x.rls!==true)throw Error('Unsafe staging database role or schema');
  for(const signature of signatures[kind]){
   const r=await c.query("select coalesce(has_function_privilege(current_user,to_regprocedure($1),'EXECUTE'),false) as ok",['atl_private.'+signature]);
   if(r.rows[0]?.ok!==true)throw Error('Staging database migration required');
  }
  return true;
 });
}
export function createStagingRateGuard(pool){
 return async (_req,action)=>{
  if(!['login','register','google','callback','guest','logout'].includes(action))return false;
  try{return await transaction(pool,poolRoles.rate,async c=>(await c.query('select atl_private.staging_allow_attempt($1::text) as result',[action])).rows[0]?.result===true)}catch{return false}
 };
}
export async function prepareStaging({env,Pool,createClient,compose}={}){
 const cfg=stagingConfig(env);
 if(typeof Pool!=='function'||typeof createClient!=='function'||typeof compose!=='function')throw Error('Reviewed runtime drivers required');
 const pools={};
 async function closePools(){await Promise.allSettled(Object.values(pools).map(p=>p.end()))}
 try{
  for(const [kind,p] of Object.entries(cfg.pools)){pools[kind]=new Pool(p.options);pools[kind].on('error',()=>{ /* provider errors are not printed with credentials */ });await verifyStagingPool(pools[kind],kind,p.login)}
  const server=compose({pools:{identityPool:pools.identity,foundationPool:pools.foundation,operationsPool:pools.operations,commercialMode:false},createClient,supabaseUrl:cfg.supabaseUrl,publishableKey:cfg.publishableKey,origin:cfg.origin,sessionKey:cfg.sessionKey,allowAttempt:createStagingRateGuard(pools.rate),runtimeMode:'isolated-staging'});
  return {server,port:cfg.port,bind:cfg.bind,closePools};
 }catch(e){await closePools();throw e}
}
