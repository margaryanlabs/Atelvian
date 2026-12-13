// Accepts a trusted pg-compatible Pool. No driver installation or live connection here.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const requireId=x=>{if(typeof x!=='string'||!uuid.test(x))throw Error('Invalid UUID');return x};
const version=x=>{if(!Number.isSafeInteger(x)||x<1||x>2147483647)throw Error('Invalid version');return x};
export function createPostgresAdapter(pool){
 if(!pool||typeof pool.connect!=='function')throw Error('Pool required');
 async function transaction(actor,fn){
  const userId=requireId(actor?.userId);
  const client=await pool.connect();let begun=false,discard=false;
  try{
   await client.query('BEGIN');begun=true;
   await client.query("SELECT set_config('atelvian.actor_id', $1, true)",[userId]);
   const result=await fn(client);
   await client.query('COMMIT');begun=false;return result;
  }catch(e){
   if(begun){try{await client.query('ROLLBACK')}catch{discard=true}}else discard=true;
   throw e;
  }finally{client.release(discard)}
 }
 async function scalar(actor,sql,params){
  return transaction(actor,async c=>{const r=await c.query(sql,params);return r.rows[0]?.result??null})
 }
 function confirm(actor,p,b,v){return scalar(actor,'SELECT atl_private.confirm_reservation($1::uuid,$2::uuid,$3::integer) AS result',[requireId(p),requireId(b),version(v)])}
 function cancel(actor,p,b,v){return scalar(actor,'SELECT atl_private.cancel_unpaid_reservation($1::uuid,$2::uuid,$3::integer) AS result',[requireId(p),requireId(b),version(v)])}
 function cash(actor,p,b,v,{receiptId,amount}){
  if(typeof receiptId!=='string'||!receiptId.trim()||receiptId.trim().length>120||!Number.isSafeInteger(amount)||amount<=0)throw Error('Invalid receipt');
  return scalar(actor,'SELECT atl_private.record_cash($1::uuid,$2::uuid,$3::integer,$4::text,$5::bigint) AS result',[requireId(p),requireId(b),version(v),receiptId.trim(),amount])
 }
 function checkIn(actor,p,b,room,v,endsAt){
  if(!Number.isSafeInteger(endsAt)||!Number.isFinite(new Date(endsAt).getTime()))throw Error('Invalid checkout');
  return scalar(actor,'SELECT atl_private.check_in_reserved_room($1::uuid,$2::uuid,$3::uuid,$4::integer,$5::timestamptz) AS result',[requireId(p),requireId(b),requireId(room),version(v),new Date(endsAt).toISOString()])
 }
 function checkOut(actor,p,b,v){return scalar(actor,'SELECT atl_private.check_out_reserved_room($1::uuid,$2::uuid,$3::integer) AS result',[requireId(p),requireId(b),version(v)])}
 return Object.freeze({confirm,cancel,cash,checkIn,checkOut})
}
