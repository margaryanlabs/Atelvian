import {commercialTransaction} from './commercial-transaction.mjs';
import {validateLead} from './lead-intake.mjs';
// Separate trusted pool. No founder read access, no memory fallback.
export function createPresentationStore(pool){
 if(!pool||typeof pool.connect!=='function')throw Error('Intake pool required');
 async function save(input){
  if(input?.consentScope!=='presentation_contact'||input?.privacyVersion!=='request-v1')throw Error('Invalid consent');
  const lead=validateLead({requestId:input.requestId,name:input.name,hotel:input.hotel,email:input.email,size:input.size,goal:input.goal,consent:'yes'});
  return commercialTransaction(pool,'intake',async c=>{
   const q=await c.query('SELECT atl_private.sovereign_receive($1::uuid,$2::text,$3::text,$4::text,$5::text,$6::text,$7::text,$8::text) AS result',[lead.requestId,lead.name,lead.hotel,lead.email,lead.size,lead.goal,lead.consentScope,lead.privacyVersion]);
   const r=q.rows[0]?.result;
   if(r?.persisted!==true||r.requestId!==lead.requestId)throw Error('Persistence not confirmed');
   return r;
  });
 }
 return Object.freeze({save});
}
