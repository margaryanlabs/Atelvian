import {createHash} from 'node:crypto';

// Hash only this static bootstrap. It never receives a session, room or form value.
export const bootstrap=`
const banner=document.getElementById('stay-connection');
function connection(){
 banner.hidden=false;
 banner.textContent=navigator.onLine?'Connection available. Refresh to check your latest service status.':'You are offline. Requests cannot be sent. For urgent help, contact reception directly.';
}
if(!navigator.onLine)connection();
addEventListener('offline',connection);
addEventListener('online',connection);
addEventListener('pageshow',event=>{if(event.persisted)location.replace('/stay')});
document.addEventListener('submit',event=>{
 if(!navigator.onLine){
  event.preventDefault();
  connection();
  banner.focus();
 }
});
if(isSecureContext&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('/stay-worker.js',{scope:'/stay',updateViaCache:'none'})
  .then(registration=>registration.update()).catch(()=>{});
}`;
const hash=text=>"'sha256-"+createHash('sha256').update(text).digest('base64')+"'";
export const stayPolicy=`default-src 'none'; script-src ${hash(bootstrap)}; worker-src 'self'; style-src 'self'; manifest-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`;

const style=`body{margin:0;min-height:100svh;display:grid;place-items:center;background:#f5f1e8;color:#142e29;font:1rem/1.6 system-ui}main{max-width:32rem;padding:2rem}small{letter-spacing:.25em}h1{font:400 clamp(2.8rem,8vw,5rem)/1 Georgia,serif;letter-spacing:-.04em;margin:2rem 0}a{display:inline-block;margin:1rem 0;background:#142e29;color:#fff;padding:.9rem 1.6rem;text-decoration:none}`;
const shell=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Reconnect · ATELVIAN</title><style>${style}</style></head>
<body><main><small>ATELVIAN · MY STAY</small><h1>Connection lost.</h1>
<p>Reconnect to see your stay. Check the current status before repeating a request. Nothing is queued on this device.</p>
<a href="/stay">Try again →</a><p>For urgent help, contact reception directly.</p></main></body></html>`;
const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer',
 'Content-Security-Policy':`default-src 'none'; style-src ${hash(style)}; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`};
// No Cache API, background sync, credentials in URLs or replay. HTTP denial
// and error responses pass through intact. Only a network failure gets a shell.
export const stayWorker=`
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||request.mode!=='navigate'||url.origin!==self.location.origin||url.pathname!=='/stay')return;
 event.respondWith(fetch(request,{cache:'no-store'}).catch(()=>
  new Response(${JSON.stringify(shell)},{status:503,headers:${JSON.stringify(headers)}})));
});`;
