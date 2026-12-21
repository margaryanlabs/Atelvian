// Check the real login on each transaction, including after connection reuse.
// Keep role selection static and independent of application input.
const roles=Object.freeze({
 commercial:'atl_commercial_executor',intake:'atl_intake_executor',budget:'atl_budget_executor'
});
const isolation=`SELECT (
 current_user=$1::name AND session_user<>current_user
 AND (SELECT rolcanlogin AND NOT (rolsuper OR rolbypassrls OR rolcreaterole OR rolcreatedb OR rolinherit OR rolreplication)
  FROM pg_catalog.pg_roles WHERE rolname=session_user)
 AND (SELECT NOT (rolcanlogin OR rolsuper OR rolbypassrls OR rolcreaterole OR rolcreatedb OR rolinherit OR rolreplication)
  FROM pg_catalog.pg_roles WHERE rolname=current_user)
 AND pg_catalog.pg_has_role(session_user,current_user,'MEMBER')
 AND NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname NOT IN (session_user,current_user)
  AND pg_catalog.pg_has_role(session_user,oid,'MEMBER'))
 AND NOT pg_catalog.has_schema_privilege(session_user,'atl_private','USAGE,CREATE')
 AND NOT pg_catalog.has_schema_privilege(current_user,'atl_private','CREATE')
 AND NOT EXISTS (SELECT FROM pg_catalog.pg_class t JOIN pg_catalog.pg_namespace n ON n.oid=t.relnamespace
  WHERE n.nspname='atl_private' AND t.relkind IN ('r','p')
   AND (NOT t.relrowsecurity OR NOT t.relforcerowsecurity))
 AND (current_user='atl_commercial_executor' OR NOT pg_catalog.has_any_column_privilege(
  current_user,'atl_private.presentation_requests','SELECT,INSERT,UPDATE,REFERENCES'))
) AS isolated`;

export async function commercialTransaction(pool,kind,work){
 if(typeof kind!=='string'||!Object.hasOwn(roles,kind))throw Error('Invalid commercial capability');
 const role=roles[kind],client=await pool.connect();
 let begun=false,committing=false,verified=false,discard=false;
 try{
  await client.query('BEGIN');
  begun=true;
  await client.query('SET LOCAL ROLE '+role);
  await client.query('SET LOCAL search_path = pg_catalog');
  const {rows}=await client.query(isolation,[role]);
  if(rows.length!==1||rows[0].isolated!==true)throw Error('Commercial database isolation required');
  verified=true;
  const result=await work(client);
  committing=true;
  await client.query('COMMIT');
  return result;
 }catch(error){
  discard=!verified||committing;
  if(begun)try{await client.query('ROLLBACK')}catch{discard=true}
  throw error;
 }finally{client.release(discard)}
}
