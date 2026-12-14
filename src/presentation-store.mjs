import {validateLead} from './lead-intake.mjs';
// Separate trusted pool. No founder read access, no memory fallback.
export function createPresentationStore(pool){
 if(!pool||typeof pool.connect!=='function')throw Error('Intake pool required');
 async function save(input){
  if(input?.consentScope!=='presentation_contact'||input?.privacyVersion!=='request-v1')throw Error('Invalid consent');
  const lead=validateLead({requestId:input.requestId,name:input.name,hotel:input.hotel,email:input.email,size:input.size,goal:input.goal,consent:'yes'});
  const c=await pool.connect();let begun=false,committing=false,discard=false;
  try{
   await c.query('BEGIN');begun=true;
   await c.query('SET LOCAL ROLE atl_intake_executor');
   const q=await c.query('SELECT atl_private.sovereign_receive($1::uuid,$2::text,$3::text,$4::text,$5::text,$6::text,$7::text,$8::text) AS result',[lead.requestId,lead.name,lead.hotel,lead.email,lead.size,lead.goal,lead.consentScope,lead.privacyVersion]);
   const r=q.rows[0]?.result;if(r?.persisted!==true||r.requestId!==lead.requestId)throw Error('Persistence not confirmed');
   committing=true;await c.query('COMMIT');return r;
  }catch(e){if(committing||!begun)discard=true;if(begun)try{await c.query('ROLLBACK')}catch{discard=true}throw e}finally{c.release(discard)}
 }
 return Object.freeze({save});
}
