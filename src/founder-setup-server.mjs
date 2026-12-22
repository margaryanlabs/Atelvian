// A real Supabase identity preflight. This host can verify an email only;
// it has no database pool, application session issuer, or Founder grants.
import {createServer} from 'node:http';
import {createAccountHandler} from './account-access.mjs';
import {createSessionCookies} from './session-cookies.mjs';
import {createSupabaseIdentity} from './supabase-identity.mjs';
export const founderEmail='atelvian@gmail.com';
export function createFounderSetupServer({createClient,supabaseUrl,publishableKey,origin,sessionKey,css,now=Date.now}={}){
 const u=new URL(origin);
 if(u.protocol!=='https:'||u.origin!==origin||typeof css!=='string')throw Error('Explicit HTTPS setup origin required');
 const provider=createSupabaseIdentity({createClient,url:supabaseUrl,publishableKey,origin,restrictedEmail:founderEmail});
 const cookies=createSessionCookies({key:sessionKey,now});
 // Supplemental per-instance limit only: the provider enforces its own durable
 // Auth/email limits. No IP spoofing, unbounded map or account enumeration.
 let window=-1,attempts=0;
 const allowAttempt=(_req,action)=>{
  if(!['login','register','callback'].includes(action))return false;
  const current=Math.floor(now()/60000);if(current!==window){window=current;attempts=0}
  return ++attempts<=12;
 };
 const handler=createAccountHandler({application:null,provider,cookies,origin,allowAttempt,now,setupOnly:true});
 return createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Strict-Transport-Security','max-age=31536000');
  res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; img-src 'self' https://images.unsplash.com; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  const send=(status,type,body)=>{res.writeHead(status,{'Content-Type':type});res.end(body)};
  try{
   if(req.method==='GET'&&req.url==='/health')return send(200,'application/json',JSON.stringify({status:'ok',mode:'founder-identity-setup',productionReady:false,applicationAccess:false}));
   if(req.headers.host!==u.host)return send(403,'text/plain','Unavailable');
   if(req.method==='GET'&&req.url==='/styles.css')return send(200,'text/css; charset=utf-8',css);
   if(req.method==='GET'&&req.url==='/'){res.writeHead(303,{Location:'/account/register'});return res.end()}
   if(/^\/account\/(?:register|login|callback)(?:\?|$)/.test(req.url??''))return await handler(req,res);
   return send(404,'text/plain','Workspace unavailable until production activation.');
  }catch{if(res.headersSent)res.destroy();else send(503,'text/plain','Identity setup unavailable. Please try again later.');}
 });
}
