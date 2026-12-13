import http from 'node:http';
import {handleInternalAPI} from './internal-api.mjs';
// Local acceptance boundary, not a public production server or an auth provider.
export function createPersistentGateway({application}={}){
 if(application?.mode!=='persistent_candidate'||typeof application.execute!=='function')throw Error('Persistent application required');
 const server=http.createServer({requestTimeout:10000,headersTimeout:5000,maxHeaderSize:8192},(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('Referrer-Policy','no-referrer');
  const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data))};
  if(req.socket.remoteAddress!=='127.0.0.1'||req.headers.host!==`127.0.0.1:${server.address()?.port}`||req.headers.origin||req.headers['sec-fetch-site']==='cross-site'||req.headers.forwarded||req.headers['x-forwarded-for']||req.headers['x-forwarded-host'])return send(403,{error:'forbidden'});
  if(req.url==='/health'&&req.method==='GET')return send(200,{status:'alive',mode:'persistent_candidate',databaseVerified:false,productionReady:false});
  if(req.url!=='/internal/action')return send(404,{error:'not_found'});
  const auth=req.headers.authorization??'';
  if(req.method==='POST'&&!/^Bearer [A-Za-z0-9_-]{43}$/.test(auth))return send(401,{error:'unauthorized'});
  void handleInternalAPI(req,res,application).catch(()=>{if(!res.headersSent)send(500,{error:'request_failed'});else res.destroy()});
 });
 server.maxRequestsPerSocket=100;
 return Object.freeze({listen(port=0){if(!Number.isInteger(port)||port<0||port>65535)throw Error('Invalid port');return new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',()=>{server.removeListener('error',reject);resolve(server.address().port)})})},close(){return new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()))}});
}
