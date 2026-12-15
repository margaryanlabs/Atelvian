// Independent synthetic staging access barrier. Not a hotel identity or production security boundary.
import {createHash,timingSafeEqual} from 'node:crypto';
import {protectRequest} from './request-boundary.mjs';
export function protectStagingServer(server,{origin,digest}={}){
 if(!/^[a-f0-9]{64}$/.test(digest??''))throw Error('Staging access digest required');
 const expected=Buffer.from(digest,'hex'),host=new URL(origin).host;
 if(typeof server?.listeners!=='function'||typeof server?.removeListener!=='function'||typeof server?.on!=='function'||server.listening)throw Error('Unbound staging server required');
 const handlers=server.listeners('request');
 if(handlers.length!==1)throw Error('Single staging request handler required');
 const original=handlers[0];
 function authorized(req){
  // Do not trust forwarded identity, proxy headers, query strings or cookies.
  if(req.headers.host!==host)return false;
  if((req.rawHeaders??[]).filter((v,i)=>i%2===0&&v.toLowerCase()==='authorization').length!==1)return false;
  const header=req.headers.authorization;
  if(typeof header!=='string'||header.length>160)return false;
  const match=/^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(header);
  if(!match)return false;
  const bytes=Buffer.from(match[1],'base64');
  if(bytes.toString('base64')!==match[1])return false;
  const decoded=bytes.toString('utf8'),credential=/^atelvian-stage:([A-Za-z0-9_-]{43})$/.exec(decoded);
  if(!credential)return false;
  const secret=Buffer.from(credential[1],'base64url');
  if(secret.length!==32||secret.toString('base64url')!==credential[1])return false;
  return timingSafeEqual(createHash('sha256').update(secret).digest(),expected);
 }
 server.removeListener('request',original);
 server.on('request',protectRequest(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Strict-Transport-Security','max-age=31536000');
  // Only exact GET /health may be public. Do not call the application or database.
  if(req.method==='GET'&&req.url==='/health'){
   res.writeHead(200,{'Content-Type':'application/json'});
   return res.end('{"status":"ok","mode":"isolated-staging","productionReady":false}');
  }
  if(!authorized(req)){
   res.writeHead(401,{'Content-Type':'text/plain; charset=utf-8','WWW-Authenticate':'Basic realm="ATELVIAN Private Staging", charset="UTF-8"'});
   return res.end('Private staging access required.');
  }
  // The barrier credential must not be forwarded to other application handlers.
  delete req.headers.authorization;
  return await original.call(server,req,res);
 }));
 return server;
}
