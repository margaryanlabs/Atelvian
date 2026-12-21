import {randomBytes,createHash} from 'node:crypto';

export const hotelRoles=Object.freeze({
 manager:'Manager',reception:'Reception',housekeeping:'Housekeeping',maintenance:'Maintenance'
});
const fields=Object.freeze({
 list:[],issue:['recipient','role','confirm'],inspect:['code'],
 accept:['code','role','confirm'],cancel:['id','confirm'],revoke:['id','confirm']
});
const denied=()=>{throw Error('Access denied')};

// Only the verified application can set the actor. The database receives a
// digest, never the code. Caller-supplied TTLs and role substitutions fail.
export function hotelAccessBridge(call,id){
 return async function access(actor,propertyId,input){
  const {operation:op}=input;
  if(typeof op!=='string'||!Object.hasOwn(fields,op))denied();
  const keys=fields[op];
  if(Object.keys(input).length!==keys.length+1||keys.some(k=>!Object.hasOwn(input,k)))denied();
  if(keys.includes('confirm')&&input.confirm!==true)denied();
  if(keys.includes('role')&&(typeof input.role!=='string'||!Object.hasOwn(hotelRoles,input.role)))denied();
  if(op==='inspect'&&propertyId!=null)denied();
  const property=op==='inspect'?null:id(propertyId);
  const target=op==='issue'?id(input.recipient):keys.includes('id')?id(input.id):null;
  let code=null;
  if(op==='issue')code=randomBytes(32).toString('base64url');
  if(keys.includes('code')){
   if(typeof input.code!=='string'||!/^[-_a-zA-Z0-9]{43}$/.test(input.code))denied();
   code=input.code;
  }
  const digest=code?createHash('sha256').update(code).digest('hex'):null;
  const result=await call(actor,
   'SELECT atl_private.hotel_access_v1($1::text,$2::uuid,$3::uuid,$4::text,$5::text) AS result',
   [op,property,target,input.role??null,digest]);
  if(result?.version!==1)denied();
  return op==='issue'?{...result,code}:result;
 };
}
