import {commercialTransaction} from './commercial-transaction.mjs';
// An independent source check must pass before consuming shared capacity.
// Never derive an identity from an untrusted proxy header or store the request.
export function presentationGuard(pool,attemptsPerMinute,allowSource){
 if(typeof pool?.connect!=='function'||typeof allowSource!=='function'||
  !Number.isInteger(attemptsPerMinute)||attemptsPerMinute<1||attemptsPerMinute>2147483647)
  throw Error('Presentation budget configuration required');
 return async req=>{
  if(await allowSource(req)!==true)return false;
  return commercialTransaction(pool,'budget',async client=>{
   const {rows}=await client.query('SELECT atl_private.presentation_attempt($1::integer) AS result',[attemptsPerMinute]);
   if(rows.length!==1||typeof rows[0].result!=='boolean')throw Error('Budget unavailable');
   return rows[0].result;
  });
 };
}
