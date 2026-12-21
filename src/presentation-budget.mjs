// An independent source check must pass before consuming shared capacity.
// Never derive an identity from an untrusted proxy header or store the request.
export function presentationGuard(pool,attemptsPerMinute,allowSource){
 if(typeof pool?.connect!=='function'||typeof allowSource!=='function'||
  !Number.isInteger(attemptsPerMinute)||attemptsPerMinute<1||attemptsPerMinute>2147483647)
  throw Error('Presentation budget configuration required');
 return async req=>{
  if(await allowSource(req)!==true)return false;
  const client=await pool.connect();
  let begun=false,committing=false,discard=false;
  try{
   await client.query('BEGIN');
   begun=true;
   await client.query('SET LOCAL ROLE atl_budget_executor');
   const {rows}=await client.query('SELECT atl_private.presentation_attempt($1::integer) AS result',[attemptsPerMinute]);
   if(rows.length!==1||typeof rows[0].result!=='boolean')throw Error('Budget unavailable');
   committing=true;
   await client.query('COMMIT');
   return rows[0].result;
  }catch(err){
   discard=!begun||committing;
   if(begun)try{await client.query('ROLLBACK')}catch{discard=true}
   throw err;
  }finally{client.release(discard)}
 };
}
