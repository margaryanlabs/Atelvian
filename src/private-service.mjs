// Locked service is intentionally unable to connect to databases or Auth.
import http from 'node:http';
import {protectRequest} from './request-boundary.mjs';
export function privateServiceMode(env){
 const mode=env.ATELVIAN_PRIVATE_SERVICE_MODE??'locked';
 if(!['locked','isolated-staging'].includes(mode))throw Error('Unknown private service mode');
 if(mode==='isolated-staging'&&(env.ATELVIAN_STAGE_APPROVAL!=='ISOLATED_SYNTHETIC_STAGING'||env.ATELVIAN_BIND!=='0.0.0.0'||env.ATELVIAN_PRIVATE_EDGE!=='YES'||!/^[a-f0-9]{64}$/.test(env.ATELVIAN_STAGE_ACCESS_SHA256??'')))throw Error('Explicit gated staging configuration required');
 return mode;
}
export function createLockedService(){
 return http.createServer(protectRequest(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'; base-uri 'none'");
  if(req.method==='GET'&&req.url==='/health'){
   res.writeHead(200,{'Content-Type':'application/json; charset=utf-8'});
   return res.end(JSON.stringify({status:'ok',mode:'locked',databaseConnected:false,productionReady:false}));
  }
  res.writeHead(503,{'Content-Type':'text/plain; charset=utf-8'});
  res.end('ATELVIAN private environment is locked.');
 }));
}
