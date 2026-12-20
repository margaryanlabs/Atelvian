import {kinds,stages,next,staffQueue,staffSelection,staffURL} from './factory-staff.mjs';
import {renderStaff,staffCSS} from './factory-staff-view.mjs';
import {serviceProgress} from './command-reborn.mjs';
// Real-data browser candidate. No public issuance, role switch, or memory fallback.
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isId=x=>typeof x==='string'&&uuid.test(x);
const known=(o,k)=>Object.hasOwn(o,k)?o[k]:'Service';
const hidden=(k,v)=>'<input type="hidden" name="'+e(k)+'" value="'+e(v)+'">';
const form=(path,csrf,action,fields,label,extra='')=>'<form method="post" action="'+e(path)+'">'+hidden('csrf',csrf)+hidden('action',action)+Object.entries(fields).map(([k,v])=>hidden(k,v)).join('')+extra+'<button type="submit" class="ga-button">'+e(label)+(path==='/stay'?' ↗':'')+'</button></form>';
const link=(u,t)=>'<a class="ga-link" href="'+e(u)+'">'+e(t)+' ↗</a>';
const page=(title,body,guest=false)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+e(title)+'</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival unity-workspace"><header class="unity-header"><strong>'+ (guest?'YOUR GUEST EXPERIENCE':'ATELVIAN · HOTEL COMMAND')+'</strong>'+(guest?'':link('/team','Your team'))+'</header><main><section class="unity-shell">'+body+'</section></main><footer>Powered by ATELVIAN · Private workspace</footer></body></html>';
export function unityClosed(){return page('Private workspace','<h1>Your private experience.</h1><p>Verified access is required. Please contact your hotel or return to your account.</p>')}
function teamList(rows){return page('Your team','<p class="ga-kicker">YOUR PROPERTIES</p><h1>Choose your hotel.</h1><div class="unity-grid">'+(rows.map(x=>'<article class="unity-panel"><h2>'+e(x.name)+'</h2><p>'+e(x.city)+'</p>'+link('/team/'+x.id,'Open workspace')+'</article>').join('')||'<p>No authorized hotel workspaces.</p>')+'</div>')}
export function renderTeam(data,csrf){
 return renderStaff(staffQueue(data.propertyId,data),{csrf,form});
}
export function renderStay(data,csrf){
 const room=data.room,requests=data.requests;
 return page('Your stay','<p class="ga-kicker">ROOM '+e(room.label)+'</p><h1>Make yourself at home.</h1><div class="unity-panel"><h2>Your comfort.</h2><div class="unity-grid">'+Object.entries(kinds).map(([kind,name])=>'<article><h3>'+e(name)+'</h3>'+((room.dnd&&kind==='cleaning')||requests.some(t=>t.kind===kind&&['requested','assigned','accepted','in_progress'].includes(t.status))?'<p>Request unavailable or already active.</p>':form('/stay',csrf,'request',{kind},'Request service'))+'</article>').join('')+'</div></div><section class="unity-panel"><h2>Do not disturb</h2><p>'+(room.dnd?'Privacy mode is on.':'Privacy mode is off.')+'</p>'+form('/stay',csrf,'dnd',{version:room.version,enabled:room.dnd?'no':'yes'},room.dnd?'Turn off':'Turn on')+'</section><section class="unity-panel"><h2>Your requests</h2>'+link('/stay','Refresh status')+(requests.map(t=>'<article class="unity-line"><h3>'+e(known(kinds,t.kind))+'</h3><p>'+e(known(stages,t.status))+'</p>'+serviceProgress(t.status)+(t.status==='completed'&&t.rating===null?form('/stay',csrf,'rate',{taskId:t.id,version:t.version},'Send rating','<label>Service rating<select name="rating">'+[1,2,3,4,5].map(x=>'<option value="'+x+'">'+x+' / 5</option>').join('')+'</select></label>'):t.rating?'<p>Rating: '+e(t.rating)+' / 5</p>':'')+'</article>').join('')||'<p>No service requests yet.</p>')+'</section>',true);
}
const version=v=>{if(typeof v!=='string'||! /^[1-9]\d{0,9}$/.test(v)||Number(v)>2147483647)throw Error('Invalid version');return Number(v)};
export function teamAction(f){
 if(!isId(f.taskId))throw Error('Invalid task');
 const v=version(f.version);
 if(f.action==='assign'&&isId(f.workerId))return {action:'task.assign',input:{taskId:f.taskId,version:v,workerId:f.workerId}};
 if(f.action==='advance'&&Object.values(next).includes(f.status))return {action:'task.advance',input:{taskId:f.taskId,version:v,status:f.status}};
 throw Error('Invalid action');
}
export function stayAction(f){
 if(f.action==='request'&&Object.hasOwn(kinds,f.kind))return {action:'guest.request',input:{kind:f.kind}};
 if(f.action==='dnd'&&['yes','no'].includes(f.enabled))return {action:'guest.dnd',input:{version:version(f.version),enabled:f.enabled==='yes'}};
 if(f.action==='rate'&&isId(f.taskId)&&/^[1-5]$/.test(f.rating))return {action:'guest.rate',input:{taskId:f.taskId,version:version(f.version),rating:Number(f.rating)}};
 throw Error('Invalid action');
}
export function createUnity({application,resolveStaffSession,resolveGuestSession,origin}={}){
 if(application?.mode!=='persistent_candidate'||typeof application.execute!=='function'||typeof resolveStaffSession!=='function'||typeof resolveGuestSession!=='function')throw Error('Persistent session dependencies required');
 const u=new URL(origin);if(u.protocol!=='https:'||u.origin!==origin)throw Error('HTTPS origin required');
 return async function handle(req,res){
  // Native same-origin POSTs must carry Origin. Do not send referrers off-site.
  res.setHeader('Referrer-Policy','same-origin');
  const send=(status,body)=>{res.writeHead(status,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(body)};
  const fail=(status,copy)=>send(status,page('Private experience','<h1>'+e(copy)+'</h1><p>Return to your previous page and refresh to see the current state.</p>'));
  const path=(req.url??'').split('?')[0],guest=path==='/stay',m=/^\/team\/([0-9a-f-]{36})$/i.exec(path),p=m?.[1]??null;
  if(!guest&&path!=='/team'&&path!=='/team/staff.css'&&!isId(p))return fail(404,'Page not found.');
  if(req.headers.host!==u.host||req.headers['sec-fetch-site']==='cross-site')return fail(403,'Access unavailable.');
  let s;try{s=await (guest?resolveGuestSession:resolveStaffSession)(req)}catch{return fail(503,'Account connection unavailable.')}
  if(!s||typeof s.raw!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(s.raw)||typeof s.csrf!=='string'||!/^[A-Za-z0-9_-]{32,128}$/.test(s.csrf))return send(401,unityClosed());
  const call=(action,input={})=>application.execute(s.raw,{action,propertyId:guest?null:p,input});
  const params=new URL(req.url,origin).searchParams;
  const selection=p?staffSelection(params):null;
  if(selection&&selection.status!==200)return fail(selection.status,selection.message);
  if(req.method==='GET'){
   if(path==='/team/staff.css'){
    res.writeHead(200,{'Content-Type':'text/css; charset=utf-8','Cache-Control':'no-store'});
    return res.end(staffCSS);
   }
   try{
    if(guest)return send(200,renderStay(await call('guest.view'),s.csrf));
    if(path==='/team'){const rows=await call('hotel.team_properties');if(!Array.isArray(rows)||rows.some(x=>!isId(x.id)))throw Error('Access denied');return send(200,teamList(rows))}
    const v=staffQueue(p,await call('task.workspace'),params);
    let studioAccess=false;
    if(v.management){
     try{studioAccess=(await call('hotel.projects')).some(x=>x.id===p)}catch{/* optional project link */}
    }
    res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    return send(200,renderStaff(v,{csrf:s.csrf,form,studioAccess}));
   }catch{return fail(403,'Workspace unavailable.')}
  }
  if(req.method!=='POST'||(!guest&&!p))return fail(405,'Action unavailable.');
  if(req.headers.origin!==origin)return fail(403,'Request not authorized.');
  if((req.headers['content-type']??'').split(';')[0]!=='application/x-www-form-urlencoded')return fail(415,'Use the workspace form.');
  try{
   let n=0;const chunks=[];for await(const chunk of req){n+=chunk.length;if(n>8192)return fail(413,'Request too large.');chunks.push(chunk)}
   const q=new URLSearchParams(Buffer.concat(chunks).toString('utf8')),keys=[...q.keys()];
   if(keys.length!==new Set(keys).size)return fail(400,'Invalid form.');
   const f=Object.fromEntries(q);if(f.csrf!==s.csrf)return fail(403,'Request not authorized.');
   if(!guest){
    const allowed=['csrf','action','taskId','version',f.action==='assign'?'workerId':'status'];
    if(keys.some(k=>!allowed.includes(k)))return fail(400,'Invalid form.');
   }
   const a=guest?stayAction(f):teamAction(f);
   // Database remains the authority, including actor, department, version, DND and active stay.
   const result=await call(a.action,a.input);
   if(!result||typeof result!=='object')throw Error('Action not confirmed');
   res.writeHead(303,{Location:guest?path:staffURL(p,selection)});res.end();
  }catch{
   if(guest)return fail(409,'Your request could not be completed.');
   return send(409,page('Check service status','<h1>Update not confirmed.</h1><p>Refresh the queue to check the current assignment, status and room access before trying again.</p>'+'<a class="ga-link" href="'+e(staffURL(p,selection))+'">Return to queue</a>'));
  }
 };
}
