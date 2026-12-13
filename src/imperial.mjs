import {randomBytes} from 'node:crypto';
import {createApplication} from './application.mjs';
import {translate} from './locale.mjs';
const random=()=>randomBytes(32).toString('base64url');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const demoTime=Date.parse('2027-01-01T08:00:00Z');
const tabs=['owner','staff','guest','founder','growth'];
const locales=['en','ru','ka','hy'];
export async function createImperialScenario(){
 let clock=demoTime;const app=createApplication({now:()=>clock,founderIds:['demo-founder']});
 const owner=app.issueVerifiedActor({userId:'demo-owner'}).token,worker=app.issueVerifiedActor({userId:'demo-worker'}).token,founder=app.issueVerifiedActor({userId:'demo-founder'}).token;
 const call=(token,action,propertyId,input={})=>app.execute(token,{action,propertyId,input});
 const dna={name:'Ivory House',city:'Tbilisi',country:'GE',currency:'GEL',timezone:'Asia/Tbilisi',locale:'en',roomCount:12};
 const p=(await call(owner,'hotel.onboard',null,{dna,collection:'signature',confirmDraft:true})).property.id;
 const o=(a,i)=>call(owner,a,p,i),w=(a,i)=>call(worker,a,p,i),f=(a,i)=>call(founder,a,null,i);
 await o('staff.grant',{userId:'demo-worker',role:'housekeeping'});
 await o('booking.configure',{mode:'native'});
 const type=await o('booking.type',{name:'Signature Double',capacity:2,inventory:2,baseRate:18000});
 const room=await o('room.register',{label:'204',typeId:type.id,date:'2027-01-01',nextDate:'2027-01-02'});
 await o('room.inspect',{roomId:room.id,version:1});
 const b=await o('booking.request',{typeId:type.id,arrival:'2027-01-01',departure:'2027-01-02',guests:2});
 await o('booking.confirm',{bookingId:b.id,version:1});
 const stay=await o('stay.checkin',{bookingId:b.id,roomId:room.id,version:2,endsAt:Date.parse('2027-01-02T08:00:00Z')});
 const guest=(await o('stay.access',{stayId:stay.id})).token,g=(a,i)=>call(guest,a,null,i);
 const fact=await o('knowledge.draft',{topic:'breakfast',locale:'en',text:'Breakfast is served from 07:00 to 10:00 in this fictional hotel.',sourceRef:'synthetic demo'});
 await o('knowledge.decide',{factId:fact.id,version:1,decision:'approved'});
 await f('founder.lead',{dna:{...dna,name:'Heritage Court'},collection:'heritage',sourceNote:'Fictional reference property'});
 const csrf=random();let proposal=null,lastAnswer='';
 async function snapshot(tab){
  if(tab==='owner')return {hotel:await o('hotel.get'),draft:await o('site.get'),rooms:await o('task.list'),bookings:await o('booking.list'),revenue:await o('revenue.summary'),pulse:await o('pulse.snapshot')};
  if(tab==='staff')return {...await w('task.list'),pulse:await w('pulse.snapshot')};
  if(tab==='guest')return {view:await g('guest.view'),proposal,lastAnswer};
  if(tab==='founder')return {leads:await f('founder.list')};
  if(tab==='growth')return {report:await o('growth.report'),revenue:await o('revenue.summary')};
  throw Error('Unknown tab')
 }
 async function act(tab,action,input){
  // No raw tokens, arbitrary actions or property IDs accepted from browser.
  if(tab==='guest'&&['ask_cleaning','ask_towels','ask_maintenance'].includes(action)){const r=await g('guest.ask',{message:({ask_cleaning:'cleaning',ask_towels:'towels',ask_maintenance:'maintenance'})[action]});proposal=r.proposalId;lastAnswer='Please confirm your request.';return}
  if(tab==='guest'&&action==='confirm_cleaning'&&proposal){await g('guest.confirm',{proposalId:proposal,approve:true});proposal=null;lastAnswer='Request recorded in the demo.';return}
  if(tab==='guest'&&action==='dnd'){await g('guest.dnd',{enabled:input.enabled==='true',version:Number(input.version)});return}
  if(tab==='guest'&&action==='rate'){await g('guest.rate',{taskId:input.id,rating:Number(input.rating),version:Number(input.version)});return}
  if(tab==='guest'&&action==='breakfast'){const r=await g('guest.ask',{message:'breakfast'});lastAnswer=r.answer??'Information unavailable';return}
  if(tab==='owner'&&action==='advance_demo_clock'){clock+=15*60000;return}
  if(['owner','staff'].includes(tab)&&action==='read_notice'){await (tab==='owner'?o:w)('pulse.read',{noticeId:input.id});return}
  if(tab==='owner'&&action==='assign'){await o('task.assign',{taskId:input.id,workerId:'demo-worker',version:Number(input.version)});return}
  if(tab==='staff'&&action==='advance'){await w('task.advance',{taskId:input.id,status:input.status,version:Number(input.version)});return}
  if(tab==='owner'&&action==='edit_title'){
   const current=await o('site.get');if(current.version!==Number(input.version))throw Error('Version conflict');
   const pr=await o('site.propose',{version:current.version,command:{type:'edit_page',slug:'home',patch:{title:input.title}}});
   await o('site.decide',{proposalId:pr.id,approve:true});return
  }
  if(tab==='owner'&&action==='record_cash'){await o('booking.cash',{bookingId:b.id,version:Number(input.version),amount:5000,receiptId:'demo-cash-'+input.version});return}
  if(tab==='growth'&&action==='observe'){await o('growth.observe',{provider:'chatgpt',query:'Fictional example observation',mentioned:false,cited:false,evidenceRef:'synthetic demo; not a live search'});return}
  if(tab==='founder'&&action==='preview'){await f('founder.preview',{leadId:input.id});return}
  throw Error('Unsupported demo action')
 }
 return Object.freeze({csrf,snapshot,act})
}
const h=(name,value)=>'<input type="hidden" name="'+esc(name)+'" value="'+esc(value)+'">';
const form=(csrf,tab,locale,action,label,fields={},extra='')=>'<form method="post" action="/imperial/action">'+h('csrf',csrf)+h('tab',tab)+h('locale',locale)+h('action',action)+Object.entries(fields).map(([k,v])=>h(k,v)).join('')+extra+'<button type="submit">'+esc(label)+'</button></form>';
const money=n=>'GEL '+(Number(n)/100).toFixed(2);
const state=(l,x)=>translate(l,x);
export function renderImperial({tab='owner',locale='en',data,csrf,error=false}){
 if(!tabs.includes(tab)||!locales.includes(locale))throw Error('Unknown view');
 const button=(a,label,fields,extra)=>form(csrf,tab,locale,a,label,fields,extra);
 const tasks=rows=>rows.length?rows.map(t=>'<article class="imp-line"><div><strong>'+esc(t.kind)+'</strong><small>'+esc(state(locale,t.status))+'</small></div>'+ (tab==='owner'&&t.status==='requested'&&t.kind!=='maintenance'?button('assign','Assign housekeeping',{id:t.id,version:t.version}):tab==='staff'&&['assigned','accepted','in_progress'].includes(t.status)?button('advance',({assigned:'Accept',accepted:'Start',in_progress:'Complete'})[t.status],{id:t.id,version:t.version,status:({assigned:'accepted',accepted:'in_progress',in_progress:'completed'})[t.status]}):tab==='guest'&&t.status==='completed'&&t.rating===null?button('rate','Submit rating',{id:t.id,version:t.version},'<label>Service rating<select name="rating"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></label>'):'')+'</article>').join(''):'<p class="imp-muted">No requests yet.</p>';
 const inbox=p=>p?'<section class="imp-pulse"><p class="imp-kicker">PULSE · '+esc(p.scope)+'</p><h2>Service intelligence</h2><div class="imp-pulse-stats"><span>Open <strong>'+p.summary.open+'</strong></span><span>Overdue <strong>'+p.summary.overdue+'</strong></span><span>Unread <strong>'+p.unread+'</strong></span></div><p>Mean completion: '+esc(p.summary.meanCompletionMinutes??'Not measured')+(p.summary.meanCompletionMinutes===null?'':' min')+' · Ratings: '+p.summary.ratingCount+'</p>'+p.inbox.map(n=>'<article class="imp-line"><div><strong>'+esc(n.kind)+'</strong><small>'+esc(n.type.replaceAll('_',' '))+'</small></div>'+(n.read?'<small>Read</small>':button('read_notice','Mark read',{id:n.id}))+'</article>').join('')+(tab==='owner'?button('advance_demo_clock','Advance demo clock 15 min'):'')+'<p class="imp-muted">Derived inbox · refresh to update · synthetic clock</p></section>':'';
 const metric=(label,value)=>'<article class="imp-metric"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></article>';
 let body='';
 if(tab==='owner'){
  const b=data.bookings[0],r=data.revenue;
  body='<div class="imp-metrics">'+metric('Confirmed booking value',money(r.confirmedBookingValue))+metric('Cash recorded',money(r.cashRecorded))+metric('Outstanding',money(r.outstanding))+'</div><div class="imp-columns"><section><p class="imp-kicker">OPERATIONS</p><h2>Rooms & service</h2>'+data.rooms.rooms.map(r=>'<p>Room '+esc(r.label)+' · '+esc(state(locale,r.readiness))+'</p>').join('')+tasks(data.rooms.tasks)+'</section><section><p class="imp-kicker">CREATE</p><h2>Website studio</h2><p>Private draft · V'+esc(data.draft.version)+'</p>'+button('edit_title','Approve draft edit',{version:data.draft.version},'<label>Home title<input name="title" maxlength="160" required value="'+esc(data.draft.pages.find(p=>p.slug==='home').title)+'"></label>')+'<h2>Reservation ledger</h2><p>'+esc(b.status)+' · '+money(b.paid)+' / '+money(b.total)+'</p>'+(b.total-b.paid>=5000?button('record_cash','Record demo GEL 50',{version:b.version}):'<p>Remaining balance below demo increment.</p>')+'</section></div>'
 }
 if(tab==='staff')body='<section><p class="imp-kicker">HOUSEKEEPING</p><h2>Your assigned work</h2>'+tasks(data.tasks)+'</section>';
 if(tab==='guest')body='<section class="imp-guest"><p class="imp-kicker">YOUR STAY · '+esc(data.view.room.label)+'</p><h2>Make yourself at home.</h2><div class="imp-actions">'+button('ask_cleaning','Request cleaning')+button('ask_towels','Request towels')+button('ask_maintenance','Report maintenance')+button('breakfast','Breakfast information')+'</div><p role="status">'+esc(data.lastAnswer)+'</p>'+(data.proposal?button('confirm_cleaning','Confirm service request'):'')+button('dnd',data.view.room.dnd?'Turn off Do not disturb':'Turn on Do not disturb',{enabled:!data.view.room.dnd,version:data.view.room.version})+'<h2>Service tracker</h2>'+tasks(data.view.requests)+'</section>';
 if(tab==='founder')body='<section><p class="imp-kicker">ACQUISITION</p><h2>Private concept pipeline</h2>'+data.leads.map(l=>'<article class="imp-line"><div><strong>'+esc(l.dna.name)+'</strong><small>'+esc(l.status)+'</small></div>'+(l.status==='identified'?button('preview','Prepare private preview',{id:l.id}):'')+'</article>').join('')+'<p class="imp-muted">No outreach sent. Preview capability remains on the server.</p></section>';
 if(tab==='growth')body='<div class="imp-metrics">'+metric('Confirmed booking value',money(data.revenue.confirmedBookingValue))+metric('Manual sample size',data.report.rows.length)+metric('Live search ranking','Not connected')+'</div><section><p class="imp-kicker">EVIDENCE LAB</p><h2>Search & discovery</h2><p>Manual synthetic observations only. No live search measurement.</p>'+button('observe','Record synthetic observation')+'</section>';
 if(['owner','staff'].includes(tab))body+=inbox(data.pulse);
 const nav=tabs.map(t=>'<a '+(t===tab?'aria-current="page" ':'')+'href="/imperial?tab='+t+'&amp;locale='+locale+'">'+esc(translate(locale,t==='growth'?'owner':t))+(t==='growth'?' / Growth':'')+'</a>').join('');
 return '<!doctype html><html lang="'+locale+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>ATELVIAN · Imperial</title><link rel="stylesheet" href="/styles.css"></head><body class="imperial"><aside class="imp-sidebar"><a class="imp-brand" href="/">ATELVIAN <small>IMPERIAL / LAB</small></a><nav>'+nav+'</nav><div class="imp-langs">'+locales.map(l=>'<a href="/imperial?tab='+tab+'&amp;locale='+l+'">'+l.toUpperCase()+'</a>').join('')+'</div></aside><main class="imp-main"><div class="imp-top"><p class="imp-kicker">ISOLATED SYNTHETIC WORKSPACE</p><span>IVORY HOUSE · DEMO</span></div><h1>'+esc(tab==='growth'?'Growth Intelligence':translate(locale,tab))+'</h1><p class="imp-muted">Local reference scenario. Switching roles is part of the simulation; no real hotel, payment or message.</p>'+(error?'<p role="alert" class="imp-error">Action rejected. Refresh and check the current state.</p>':'')+body+'<footer>MARKARIAN TECHNOLOGIES · ATELVIAN LAB</footer></main></body></html>'
}
// Per-browser demo app; not authentication. Only mount in explicit local runner.
export function createImperialHandler({now=Date.now,maxSessions=12,ttlMs=1800000,secureCookie=false}={}){
 const sessions=new Map();
 return async function handle(req,res){
  const send=(code,body)=>{res.writeHead(code,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(body)};
  const url=new URL(req.url,'http://localhost');
  if(!['/imperial','/imperial/action'].includes(url.pathname))return send(404,'Not found');
  if(req.headers['sec-fetch-site']==='cross-site')return send(403,'Forbidden');
  for(const [k,s] of sessions)if(now()>=s.expires)sessions.delete(k);
  let key=/(?:^|;\s*)atl_lab=([A-Za-z0-9_-]{43})(?:;|$)/.exec(req.headers.cookie??'')?.[1];
  let session=key?sessions.get(key):null;
  if(req.method==='GET'&&url.pathname==='/imperial'){
   if(!session){if(sessions.size>=maxSessions)return send(503,'Demo capacity reached');key=random();session={scenario:await createImperialScenario(),expires:now()+ttlMs};sessions.set(key,session);res.setHeader('Set-Cookie','atl_lab='+key+'; HttpOnly; SameSite=Strict; Path=/imperial; Max-Age='+Math.floor(ttlMs/1000)+(secureCookie?'; Secure':''))}
   const tab=tabs.includes(url.searchParams.get('tab'))?url.searchParams.get('tab'):'owner',locale=locales.includes(url.searchParams.get('locale'))?url.searchParams.get('locale'):'en';
   return send(200,renderImperial({tab,locale,data:await session.scenario.snapshot(tab),csrf:session.scenario.csrf,error:url.searchParams.get('error')==='1'}))
  }
  if(req.method!=='POST'||url.pathname!=='/imperial/action')return send(405,'Method not allowed');
  if(!session)return send(403,'Session required');
  if((req.headers['content-type']??'').split(';')[0]!=='application/x-www-form-urlencoded')return send(415,'Unsupported media type');
  let size=0;const chunks=[];for await(const c of req){size+=c.length;if(size>8192)return send(413,'Too large');chunks.push(c)}
  const input=Object.fromEntries(new URLSearchParams(Buffer.concat(chunks).toString('utf8')));
  if(input.csrf!==session.scenario.csrf||!tabs.includes(input.tab)||!locales.includes(input.locale))return send(403,'Forbidden');
  let error=false;try{await session.scenario.act(input.tab,input.action,input)}catch{error=true}
  res.writeHead(303,{Location:'/imperial?tab='+input.tab+'&locale='+input.locale+(error?'&error=1':'')});res.end()
 }
}
