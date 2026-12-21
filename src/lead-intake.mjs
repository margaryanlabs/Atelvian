import {randomUUID} from 'node:crypto';
import {renderRequestPage} from './welcome-experience.mjs';
const fields=['name','hotel','email','size','goal','consent','requestId'];
const sizes=['small','medium','large','custom'],goals=['bookings','design','guest','growth'];
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function validateLead(form){
 if(!form||Object.keys(form).some(k=>!fields.includes(k)))throw Error('Invalid request');
 const clean=(k,max)=>{const v=form[k];if(typeof v!=='string'||!v.trim()||v.trim().length>max||/[\u0000-\u001f\u007f]/.test(v))throw Error('Invalid request');return v.trim()};
 const name=clean('name',100),hotel=clean('hotel',160),email=clean('email',254).toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!sizes.includes(form.size)||!goals.includes(form.goal)||form.consent!=='yes'||!uuid.test(form.requestId??''))throw Error('Invalid request');
 return {requestId:form.requestId,name,hotel,email,size:form.size,goal:form.goal,consentScope:'presentation_contact',privacyVersion:'request-v1'};
}
// Explicit opt-in. Adapter must provide durable idempotency, approved privacy copy,
// abuse prevention, and confirmed persistence. No in-memory fallback.
export function createLeadIntake({origin,store,allowRequest,privacyPage,privacyApproved=false}={}){
 if(privacyApproved!==true||typeof store?.save!=='function'||typeof allowRequest!=='function'||typeof privacyPage!=='function')throw Error('Verified intake dependencies required');
 const u=new URL(origin);if(u.protocol!=='https:'||u.origin!==origin||u.username||u.password)throw Error('HTTPS origin required');
 return Object.freeze({origin,host:u.host,privacyPage,save:async lead=>{const result=await store.save(lead);if(result?.persisted!==true||result.requestId!==lead.requestId)throw Error('Persistence not confirmed');return true},allowRequest});
}
export async function handleLeadRequest(req,res,intake){
 const send=(status,body)=>{res.writeHead(status,{'Content-Type':'text/html; charset=utf-8'});res.end(body)};
 const page=(status='',code=200,token=randomUUID())=>send(code,renderRequestPage({enabled:!!intake,status,token}));
 if(!intake)return send(503,renderRequestPage());
 if(req.method!=='POST'||req.headers.origin!==intake.origin||req.headers.host!==intake.host||req.headers['sec-fetch-site']==='cross-site')return page('Request could not be accepted.',403);
 if(!/^application\/x-www-form-urlencoded(?:\s*;.*)?$/i.test(req.headers['content-type']??''))return page('Please use the presentation form.',415);
 try{
  if(await intake.allowRequest(req)!==true)return page('Please try again later.',429);
  let length=0;const chunks=[];
  for await(const chunk of req){length+=chunk.length;if(length>4096){res.writeHead(413);res.end();return}chunks.push(chunk)}
  const p=new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
  if([...p.keys()].length!==new Set(p.keys()).size)return page('Please check your request.',400);
  let lead;try{lead=validateLead(Object.fromEntries(p))}catch{return page('Please check the required fields and consent.',400)}
  // A lost acknowledgement may follow COMMIT. Retry that exact receipt,
  // without echoing any submitted contact data into the response.
  try{await intake.save(lead)}catch{
   return page('We could not confirm your request. Retry with the same details.',503,lead.requestId);
  }
  return send(201,renderRequestPage({enabled:true,status:'received'}));
 }catch{return page('We could not save your request. Please try again.',503)}
}
