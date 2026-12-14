import {randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
const token=/^[A-Za-z0-9_-]{43}$/;
const names={staff:'__Host-atl-staff',guest:'__Host-atl-guest',flow:'__Host-atl-auth',form:'__Host-atl-form'};
export function createSessionCookies({key,now=Date.now}={}){
 if(typeof key!=='string'||!token.test(key)||Buffer.from(key,'base64url').length!==32)throw Error('32-byte session encryption key required');
 const secret=Buffer.from(key,'base64url');
 function seal(kind,value,expiresAt){
  if(!Object.hasOwn(names,kind)||!Number.isSafeInteger(expiresAt)||expiresAt<=now())throw Error('Invalid cookie');
  const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',secret,iv);cipher.setAAD(Buffer.from(names[kind]));
  const body=Buffer.concat([cipher.update(JSON.stringify({value,expiresAt}),'utf8'),cipher.final()]);
  return Buffer.concat([iv,cipher.getAuthTag(),body]).toString('base64url');
 }
 function read(req,kind){
  if(!Object.hasOwn(names,kind))return null;
  const matches=(req.headers.cookie??'').split(';').map(s=>s.trim()).filter(s=>s.startsWith(names[kind]+'='));
  if(matches.length!==1)return null;const raw=matches[0].slice(names[kind].length+1);
  if(raw.length>3800||!/^[A-Za-z0-9_-]+$/.test(raw))return null;
  try{const b=Buffer.from(raw,'base64url');if(b.length<29)return null;const d=createDecipheriv('aes-256-gcm',secret,b.subarray(0,12));d.setAAD(Buffer.from(names[kind]));d.setAuthTag(b.subarray(12,28));const data=JSON.parse(Buffer.concat([d.update(b.subarray(28)),d.final()]).toString('utf8'));return Number.isSafeInteger(data.expiresAt)&&data.expiresAt>now()?data.value:null}catch{return null}
 }
 function set(kind,value,expiry){
  const raw=seal(kind,value,expiry);if(raw.length>3800)throw Error('Cookie too large');
  return names[kind]+'='+raw+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+Math.max(0,Math.floor((expiry-now())/1000));
 }
 function clear(kind){if(!Object.hasOwn(names,kind))throw Error('Unknown cookie');return names[kind]+'=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0'}
 function session(req,kind){const s=read(req,kind);return s&&token.test(s.raw??'')&&token.test(s.csrf??'')?s:null}
 return Object.freeze({read,set,clear,resolveStaffSession:req=>session(req,'staff'),resolveGuestSession:req=>session(req,'guest')});
}
