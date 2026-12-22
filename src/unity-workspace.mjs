import {cardEngraving,guestIcon} from './guest-presentation.mjs';
import {historyURL,historySelection,orderReceiptReturn,orderSelection,orderURL,orderNotices,guestServices,serviceDesk,serviceAction} from './stay-services.mjs';
import {bootstrap,stayPolicy} from './stay-pwa.mjs';
import {e,isId,hidden,form,link,page,version,ref} from './unity-html.mjs';
import {roomView,roomAction,deskPageSize as pageSize} from './reception.mjs';
import {stayNights} from './reservations.mjs';
import {ownerMoney} from './owner-command.mjs';
import {sources} from './factory-revenue-view.mjs';
import {qrSvg} from './qr.mjs';
import {visitWindow,kinds,stages,next,staffQueue,staffSelection,staffURL} from './factory-staff.mjs';
import {renderStaff,staffCSS} from './factory-staff-view.mjs';
import {serviceProgress} from './command-reborn.mjs';
// Real-data browser candidate. No public issuance, role switch, or memory fallback.
const known=(o,k)=>Object.hasOwn(o,k)?o[k]:'Service';
export function unityClosed(){return page('Private workspace','<h1>Your private experience.</h1><p>Verified access is required. Please contact your hotel or return to your account.</p>')}
function teamList(rows){return page('Your team','<p class="ga-kicker">YOUR PROPERTIES</p><h1>Choose your hotel.</h1><div class="unity-grid">'+(rows.map(x=>'<article class="unity-panel"><h2>'+e(x.name)+'</h2><p>'+e(x.city)+'</p>'+link('/team/'+x.id,'Open workspace')+'</article>').join('')||'<p>No authorized hotel workspaces.</p>')+'</div>')}
export function renderTeam(data,csrf){
 return renderStaff(staffQueue(data.propertyId,data),{csrf,form});
}
const topics={checkin:'Check-in',checkout:'Check-out',breakfast:'Breakfast',wifi_help:'Wi-Fi support',parking:'Parking',reception:'Reception',amenities:'Amenities',policies:'Hotel policies'};
const languages={en:'English',ru:'Русский',ka:'ქართული',hy:'Հայերեն'};
const options=(labels,value)=>Object.entries(labels).map(([k,v])=>`<option value="${k}"${k===value?' selected':''}>${e(v)}</option>`).join('');
const questions=(topic,locale)=>`<div class="stay-choice"><label>Topic<select name="topic">${options(topics,topic)}</select></label><label>Answer language<select name="locale">${options(languages,locale)}</select></label></div>`;
const validQuestion=f=>Object.hasOwn(topics,f.topic)&&Object.hasOwn(languages,f.locale);
function guestAnswers(path,p,hotel,rows,owner,csrf,origin){
 if(hotel.id!==p||!Array.isArray(rows)||rows.some(r=>r.property_id!==p||!validQuestion(r)||!isId(r.id)))throw Error('Invalid property');
 const records=rows.filter(r=>['draft','approved'].includes(r.state)).map(r=>{
  const draft=r.state==='draft';
  const act=owner?form(path,csrf,draft?'approve':'revoke',{factId:r.id,version:r.version},draft?'Approve answer':'Withdraw answer',
   '<label class="stay-confirm"><input type="checkbox" name="confirm" value="yes" required>'+ (draft?'I verified this answer. Replace any current answer for this topic and language.':'Remove this answer from future requests.')+'</label>'):'';
  return `<article class="unity-line"><p class="ga-kicker">${draft?'Draft':'Approved'} · ${languages[r.locale]}</p><h3>${topics[r.topic]}</h3><p class="stay-copy" lang="${r.locale}">${e(r.body)}</p><p>Internal source · ${e(r.source_ref)}</p>${act}</article>`;
 }).join('');
 const edit=form(path,csrf,'draft',{},'Save draft',questions('breakfast','en')+
  '<label>Answer for guests<textarea name="text" required maxlength="2000" rows="4"></textarea></label><label>Internal source<input name="sourceRef" required maxlength="500"></label>');
 const entry=origin+'/stay';
 return page('Guest answers',`<div class="stay-layout"><p class="ga-kicker">${e(hotel.dna.name)} · HOTEL COMMAND</p>
 <h1>Guest answers</h1>${link('/team/'+p,'Service queue')}
 <section class="unity-panel"><h2>Write an answer</h2><p>Use verified hotel information. Leave out personal details and credentials. Only the owner can approve an answer.</p>${edit}</section>
 <section class="unity-panel"><h2>Review answers</h2><p>Drafts and approved answers among the latest 500 changes. Guests see the approved text in their chosen language.</p>${records||'<p>No current answers in this window.</p>'}</section>
 <section class="unity-panel stay-entry"><h2>Return to a stay</h2><p>For devices with verified access. Scanning this code cannot sign in a new device.</p>${entry.length<=53?qrSvg(entry):''}<p>${e(entry)}</p></section></div>`);
}
function answerAction(f){
 const exact=keys=>Object.keys(f).every(k=>['csrf','action',...keys].includes(k));
 if(f.action==='draft'&&exact(['topic','locale','text','sourceRef'])&&validQuestion(f)&&f.text?.trim()&&f.sourceRef?.trim()){
  return {action:'knowledge.draft',input:{topic:f.topic,locale:f.locale,text:f.text,sourceRef:f.sourceRef}};
 }
 if(['approve','revoke'].includes(f.action)&&exact(['factId','version','confirm'])&&isId(f.factId)&&f.confirm==='yes'){
  return {action:'knowledge.decide',input:{factId:f.factId,version:version(f.version),decision:f.action==='approve'?'approved':'revoked'}};
 }
 throw Error('Invalid answer form');
}
const times={no_preference:'Any time',morning:'Morning · 06:00–12:00',afternoon:'Afternoon · 12:00–18:00'};
function personalControls(memory,csrf){
 const intro='<h2>Stay preferences</h2><p>Optional. Anyone with access to this stay can see and change these choices. Delete them here at any time. The hotel removes them at checkout.</p>';
 const confirm=label=>'<label class="stay-confirm"><input type="checkbox" required name="confirm" value="yes">'+label+'</label>';
 const forget=form('/stay',csrf,'forget',{},'Delete preferences',confirm('Withdraw consent and erase all preferences for this stay.'));
 if(memory?.consented===false)return intro+form('/stay',csrf,'remember',{},'Enable preferences',
  confirm('I agree to save my answer language and housekeeping time preference for this stay.'));
 if(memory?.consented!==true)return intro+'<p>Preferences unavailable. Refresh to check your settings.</p>'+forget;
 const {language,housekeepingWindow}=memory.values;
 return intro+'<p>Choose the default language for Concierge answers and highlight times in Care. No service is booked.</p>'+
  '<div class="stay-choice">'+
  form('/stay',csrf,'preference',{key:'language'},'Save language',
   '<label>Concierge language<select name="value">'+options(languages,language??'en')+'</select></label>')+
  form('/stay',csrf,'preference',{key:'housekeepingWindow'},'Save time preference',
   '<label>Housekeeping · hotel time<select name="value">'+options(times,housekeepingWindow??'no_preference')+'</select></label>')+
  '</div>'+forget;
}

function visitChoices(data,label,window){
 const start=window==='morning'?6:window==='afternoon'?12:null;
 const clock=start===null?null:new Intl.DateTimeFormat('en-GB',{timeZone:data.timezone,hour:'2-digit',hourCycle:'h23'});
 return data.slots.map(n=>{
  const hour=clock?Number(clock.format(n*1000)):null;
  const preferred=clock&&hour>=start&&hour<start+6;
  return `<option value="${n}">${preferred?'Preferred · ':''}${e(label(n))}</option>`;
 }).join('');
}

export function preferenceAction(f){
 if(['remember','forget'].includes(f.action)&&Object.keys(f).length===3&&f.confirm==='yes')
  return f.action==='remember'?{action:'guest.memory_grant',input:{confirm:true}}:{action:'guest.memory_revoke',input:{}};
 if(f.action==='preference'&&Object.keys(f).length===4&&(
  f.key==='language'&&Object.hasOwn(languages,f.value)||f.key==='housekeepingWindow'&&Object.hasOwn(times,f.value)
 ))return {action:'guest.memory_write',input:{key:f.key,value:f.value}};
 throw Error('Invalid preferences');
}

export function renderStay(data,csrf,question=null,result=null,{services=false,updates={rows:[],total:0},memory=null}={}){
 const prefs=services&&memory?.consented===true?memory.values:{};
 const {room,requests}=data;
 const live=requests.filter(t=>['requested','assigned','accepted','in_progress'].includes(t.status));
 const care=Object.entries(kinds).map(([kind,name])=>{
  const pending=live.find(t=>t.kind===kind);
  const action=pending?link('#live',known(stages,pending.status)):room.dnd&&kind==='cleaning'?link('#personal','Review privacy mode'):form('/stay',csrf,'request',{kind},'Request service');
  return `<article>${guestIcon(['cleaning','towels','maintenance'].includes(kind)?kind:'concierge')}<h3>${e(name)}</h3>${action}</article>`;
 }).join('');
 const windowLabel=data.timezone?visitWindow(data.timezone):null;
 const schedule=!room.dnd&&!live.some(t=>t.kind==='cleaning')&&data.slots?.length?
  `<details class="visit"><summary>Choose a housekeeping time</summary>
   <p>Hotel time · ${e(data.timezone)}. Request a 30-minute arrival window. Check Live for confirmation before making plans.</p>
   ${form('/stay',csrf,'schedule',{},'Request this time',
    '<label>Preferred visit<select name="slot" required><option value="">Select a time</option>'+
    visitChoices(data,windowLabel,prefs.housekeepingWindow)+'</select></label>')}</details>`:'';
 const stage=t=>{
  if(t.visit==null)return e(known(stages,t.status));
  const status=t.status==='requested'?'Awaiting hotel confirmation':
   ['assigned','accepted'].includes(t.status)?'Visit confirmed':
   t.status==='cancelled'?(t.guestCancelled?'You cancelled this visit':'Visit cancelled by hotel'):known(stages,t.status);
  return e(status)+' · '+e(windowLabel(t.visit))+(room.dnd&&live.includes(t)?' · Privacy mode blocks entry.':'');
 };
 const subject=t=>(t.recovery===true?'Follow-up · ':'')+e(known(kinds,t.kind));
 const unread=requests.filter(t=>t.read===false);
 const notices=services?orderNotices(updates,csrf):'';
 const count=unread.length+(services?updates?.total??0:0);
 const inbox=unread.map(t=>`<article class="unity-line"><h3>${subject(t)}</h3>
 <p>${stage(t)}</p>${form('/stay',csrf,'read',{taskId:t.id,version:t.version},'Mark as read')}</article>`).join('');
 const history=requests.map(t=>{
  const cancel=t.visit!=null&&live.includes(t)&&t.status!=='in_progress'?
   form('/stay',csrf,'unschedule',{taskId:t.id,version:t.version},'Cancel visit',
    '<label class="stay-confirm"><input type="checkbox" name="confirm" value="yes" required> Cancel this housekeeping request.</label>'):'';
  let followup='';
  if(t.status==='completed'&&t.followedUp===true)followup='<p>Follow-up requested. Check its status in Live.</p>';
  if(t.status==='completed'&&t.followedUp===false&&!live.some(other=>other.kind===t.kind)){
   followup=room.dnd&&t.kind==='cleaning'?link('#personal','Review privacy before asking for another visit'):
    `<details><summary>Still need help?</summary><p>Ask the same department to follow up. Your earlier rating stays on record.</p>
    ${form('/stay',csrf,'recover',{taskId:t.id,version:t.version},'Request a follow-up',
     '<label class="stay-confirm"><input type="checkbox" name="confirm" value="yes" required> I still need this service.</label>')}</details>`;
  }
  const rating=t.status==='completed'&&t.rating===null?form('/stay',csrf,'rate',{taskId:t.id,version:t.version},'Send rating','<label>Service rating<select name="rating">'+[1,2,3,4,5].map(x=>'<option value="'+x+'">'+x+' / 5</option>').join('')+'</select></label>'):t.rating?'<p>Rating: '+e(t.rating)+' / 5</p>':'';
  return `<article class="unity-line"><h3>${subject(t)}</h3><p>${stage(t)}</p>${serviceProgress(t.status)}${cancel}${rating}${followup}</article>`;
 }).join('');
 const answered=question&&validQuestion(question)&&result?.status==='answered'&&result.topic===question.topic&&result.locale===question.locale&&typeof result.text==='string'&&result.text.trim();
 const answer=question?`<div role="status" class="stay-answer"><h3>${e(topics[question.topic])} · ${e(languages[question.locale])}</h3>${answered?`<p class="stay-copy" lang="${question.locale}">${e(result.text)}</p>`:'<p>No verified answer is available in this language. Please ask reception.</p>'}</div>`:'';
 return page('Your stay',`<div class="stay-layout"><header class="stay-card" id="card">${cardEngraving()}<p class="ga-kicker">Digital guest card</p><h1>Room ${e(room.label)}</h1>
 <p role="status" tabindex="-1" hidden id="stay-connection"></p><script type="module">${bootstrap}</script>
 <p>${room.dnd?'Do not disturb':'Privacy mode is off'} · ${live.length} active request${live.length===1?'':'s'}</p>
 <nav aria-label="Your stay"><a aria-current="page" href="#card">Card</a><a href="#inbox">Inbox (${count}${services&&updates===null?'+':''})</a><a href="#live">Live</a><a href="#care">Care</a><a href="#personal">Personal</a><a href="#concierge">Concierge</a>${services?'<a href="/stay?view=services">Hotel services</a>':''}</nav></header>
 <section id="inbox" class="unity-panel"><p class="ga-kicker">PULSE</p><h2>Service updates</h2>
 ${(inbox+notices)||'<p>No unread updates.</p>'}<p>Latest status per request for this stay. <a href="#live">View all requests</a></p></section>
 <section id="concierge" class="unity-panel"><p class="ga-kicker">Concierge</p><h2>Ask your hotel</h2>
 <form method="get" action="/stay">${questions(question?.topic??'breakfast',question?.locale??prefs.language??'en')}<button class="ga-button">Find answer →</button></form>${answer}</section>
 <section id="care" class="unity-panel"><p class="ga-kicker">Care</p><h2>Your comfort.</h2><div class="unity-grid">${care}</div>${schedule}</section>
 <section id="personal" class="unity-panel"><p class="ga-kicker">Personal</p><h2>Do not disturb</h2><p>${room.dnd?'Privacy mode is on.':'Privacy mode is off.'}</p>${form('/stay',csrf,'dnd',{version:room.version,enabled:room.dnd?'no':'yes'},room.dnd?'Turn off':'Turn on')}${services?personalControls(memory,csrf):''}</section>
 <section id="live" class="unity-panel"><p class="ga-kicker">Live</p><h2>Your requests</h2>${link('/stay','Refresh status')}${history||'<p>No service requests yet.</p>'}</section></div>`,true);
}
export function teamAction(f){
 if(!isId(f.taskId))throw Error('Invalid task');
 const v=version(f.version);
 if(f.action==='cancelVisit'&&f.confirm==='yes')return {action:'task.cancel_visit',input:{taskId:f.taskId,version:v}};
 if(f.action==='handoff'&&f.confirm==='yes'&&isId(f.workerId))return {action:'task.handoff',input:{taskId:f.taskId,version:v,workerId:f.workerId}};
 if(f.action==='assign'&&isId(f.workerId))return {action:'task.assign',input:{taskId:f.taskId,version:v,workerId:f.workerId}};
 if(f.action==='advance'&&Object.values(next).includes(f.status))return {action:'task.advance',input:{taskId:f.taskId,version:v,status:f.status}};
 throw Error('Invalid action');
}
export function stayAction(f){
 if(f.action==='schedule'&&/^[1-9][0-9]{9}$/.test(f.slot)&&Number(f.slot)%1800===0)return {action:'guest.schedule',input:{slot:Number(f.slot)}};
 if(f.action==='unschedule'&&f.confirm==='yes'&&isId(f.taskId))return {action:'guest.unschedule',input:{taskId:f.taskId,version:version(f.version)}};
 if(f.action==='request'&&Object.hasOwn(kinds,f.kind))return {action:'guest.request',input:{kind:f.kind}};
 if(f.action==='dnd'&&['yes','no'].includes(f.enabled))return {action:'guest.dnd',input:{version:version(f.version),enabled:f.enabled==='yes'}};
 if(f.action==='recover'&&f.confirm==='yes'&&isId(f.taskId))return {action:'guest.recover',input:{taskId:f.taskId,version:version(f.version)}};
 if(f.action==='read'&&isId(f.taskId))return {action:'guest.read',input:{taskId:f.taskId,version:version(f.version)}};
 if(f.action==='rate'&&isId(f.taskId)&&/^[1-5]$/.test(f.rating))return {action:'guest.rate',input:{taskId:f.taskId,version:version(f.version),rating:Number(f.rating)}};
 throw Error('Invalid action');
}
const deskStates={requested:'Awaiting decision',confirmed:'Confirmed',cancelled:'Cancelled'};
const deskURL=(path,status,n=1)=>path+'?status='+status+(n>1?'&page='+n:'');
function deskRead(params){
 const status=params.get('status')??'requested',n=params.get('page')??'1';
 if(!Object.hasOwn(deskStates,status)||!/^([1-9]|[1-3][0-9]|4[0-2])$/.test(n)||
  [...params.keys()].some(k=>!['status','page'].includes(k)||params.getAll(k).length!==1))return null;
 return {status,n:Number(n)};
}
async function deskRows(p,call){
 const workspace=await call('task.workspace');
 if(workspace?.scope!=='property'||workspace.propertyId!==p)throw Error('Access denied');
 const rows=await call('booking.list');
 if(!Array.isArray(rows)||rows.length>500||rows.some(r=>!isId(r.id)||!isId(r.typeId)||!Number.isSafeInteger(r.version)||r.version<1||
  !Number.isSafeInteger(r.total)||r.total<0||!Number.isSafeInteger(r.paid)||r.paid<0||r.paid>r.total||
  !/^[A-Z]{3}$/.test(r.currency)||!Number.isSafeInteger(r.guests)||r.guests<1||!Object.hasOwn(sources,r.channel)))throw Error('Invalid ledger');
 return {name:workspace.name,rows};
}
function deskView(path,p,{name,rows},{status,n},csrf){
 const filtered=rows.filter(r=>r.status===status);
 const pages=Math.max(1,Math.ceil(filtered.length/pageSize));
 if(n>pages)return null;
 const tabs=Object.entries(deskStates).map(([k,v])=>`<a href="${e(deskURL(path,k))}"${k===status?' aria-current="page"':''}>${v} · ${rows.filter(x=>x.status===k).length}</a>`).join('');
 const cards=filtered.slice((n-1)*pageSize,n*pageSize).map(r=>{
  const nights=stayNights(r.arrival,r.departure).length;
  const fields=hidden('csrf',csrf)+hidden('bookingId',r.id)+hidden('version',r.version);
  const decision=status==='requested'&&r.paid===0?`<form method="post" action="${e(path)}">${fields}
  <label>Decision<select name="decision" required><option value="">Choose a decision</option><option value="confirm">Confirm and allocate a room</option><option value="decline">Decline and cancel this request</option></select></label>
  <label class="stay-confirm"><input type="checkbox" name="confirm" value="yes" required>I checked the dates, price and request reference with the hotel.</label>
  <button class="ga-button">Apply decision</button></form>`:'';
  return `<article class="unity-panel" id="request-${r.id}"><p class="ga-kicker">${sources[r.channel]} · ${deskStates[status]}</p>
  <h2>${e(r.arrival)} → ${e(r.departure)}</h2><p>${nights} night${nights===1?'':'s'} · ${r.guests} guest${r.guests===1?'':'s'} · ${ownerMoney(r.total,r.currency)}</p>
  <p>Request ${ref(r.id)} · Room type ${ref(r.typeId)}</p>
  <details><summary>Full references</summary><p>Request · ${r.id}</p><p>Room type · ${r.typeId}</p></details>${decision}</article>`;
 }).join('');
 const pager=pages===1?'':`<nav>${n>1?link(deskURL(path,status,n-1),'Previous'):''} Page ${n} of ${pages} ${n<pages?link(deskURL(path,status,n+1),'Next'):''}</nav>`;
 return page('Reservation desk',`<div class="stay-layout desk"><p class="ga-kicker">${e(name)} · Hotel Command</p><h1>Reservation desk</h1>
 ${link('/team/'+p+'/rooms','Rooms and arrivals')} ${link('/team/'+p,'Service queue')}<p>Review requests in the latest 500 reservations. Confirming allocates available inventory. Contact the guest separately. No payment is collected.</p>
 <nav aria-label="Reservation status">${tabs}</nav>${cards||'<p>No reservations in this view.</p>'}${pager}</div>`);
}
async function deskDecision(p,path,call,f){
 if(Object.keys(f).some(k=>!['csrf','bookingId','version','decision','confirm'].includes(k))||
  !isId(f.bookingId)||f.confirm!=='yes'||!['confirm','decline'].includes(f.decision))throw Error('Invalid decision');
 const input={bookingId:f.bookingId,version:version(f.version)};
 const before=(await deskRows(p,call)).rows.find(r=>r.id===input.bookingId);
 if(!before||before.version!==input.version||before.status!=='requested'||before.paid!==0)throw Error('Stale request');
 const accept=f.decision==='confirm';
 // Existing SQL locks the reservation, checks exact version and role and
 // arbitrates room nights. The void cancellation needs a fresh read too.
 await call(accept?'booking.confirm':'booking.cancel',input);
 const status=accept?'confirmed':'cancelled';
 const rows=(await deskRows(p,call)).rows.filter(r=>r.status===status);
 const index=rows.findIndex(r=>r.id===input.bookingId&&r.version===input.version+1);
 if(index<0)throw Error('Check the ledger');
 return deskURL(path,status,1+Math.floor(index/pageSize))+'#request-'+input.bookingId;
}

export function createUnity({application,factoryPublishing=null,resolveStaffSession,resolveGuestSession,origin}={}){
 if(application?.mode!=='persistent_candidate'||typeof application.execute!=='function'||typeof resolveStaffSession!=='function'||typeof resolveGuestSession!=='function')throw Error('Persistent session dependencies required');
 const u=new URL(origin);if(u.protocol!=='https:'||u.origin!==origin)throw Error('HTTPS origin required');
 return async function handle(req,res){
  // Native same-origin POSTs must carry Origin. Do not send referrers off-site.
  res.setHeader('Referrer-Policy','same-origin');
  const send=(status,body)=>{res.writeHead(status,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(body)};
  const fail=(status,copy)=>send(status,page('Private experience','<h1>'+e(copy)+'</h1><p>Return to your previous page and refresh to see the current state.</p>'));
  const path=(req.url??'').split('?')[0],guest=path==='/stay',m=/^\/team\/([0-9a-f-]{36})(?:\/(concierge|reservations|rooms|services))?$/i.exec(path),p=m?.[1]?.toLowerCase()??null;
  const rooms=m?.[2]?.toLowerCase()==='rooms',answers=m?.[2]?.toLowerCase()==='concierge',desk=m?.[2]?.toLowerCase()==='reservations';
  if(!guest&&path!=='/team'&&path!=='/team/staff.css'&&!isId(p))return fail(404,'Page not found.');
  if(req.headers.host!==u.host||req.headers['sec-fetch-site']==='cross-site')return fail(403,'Access unavailable.');
  let s;try{s=await (guest?resolveGuestSession:resolveStaffSession)(req)}catch{return fail(503,'Account connection unavailable.')}
  if(!s||typeof s.raw!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(s.raw)||typeof s.csrf!=='string'||!/^[A-Za-z0-9_-]{32,128}$/.test(s.csrf))return send(401,unityClosed());
  const call=(action,input={})=>application.execute(s.raw,{action,propertyId:guest?null:p,input});
  const params=new URL(req.url,origin).searchParams;
  if(guest)res.setHeader('Content-Security-Policy',stayPolicy);
  const services=guest?params.get('view')==='services':m?.[2]?.toLowerCase()==='services';
  // Same private pilot and property allowlist as reception. Resolve the property
  // from the active guest capability, never from a browser parameter.
  let servicesEnabled=false;
  if(application.accessEnabled===true&&factoryPublishing?.reservationDesk&&(guest||p)){
   try{
    const id=guest?(await application.resolveGuest(s.raw)).propertyId:p;
    servicesEnabled=isId(id)&&factoryPublishing.reservationDesk(id)===true;
   }catch{/* keep the optional menu closed */}
  }
  if(services&&!servicesEnabled)return fail(403,'Hotel services unavailable.');
  const orders=services?(guest?historySelection(params):orderSelection(params)):null;
  if(services&&(!orders||req.method==='POST'&&(guest?params.size!==1:params.has('page'))))return fail(400,'Invalid service view.');
  const question=guest&&!services&&params.size?Object.fromEntries(params):null;
  if(question&&(req.method!=='GET'||params.size!==2||!validQuestion(question)))return fail(400,'Choose a topic and language.');
  if(answers&&params.size)return fail(400,'Invalid request.');
  const deskEnabled=!!p&&factoryPublishing?.reservationDesk?.(p)===true;
  const filter=desk?deskRead(params):null;
  if(rooms&&req.method==='POST'&&params.size)return fail(400,'Invalid request.');
  if((rooms||desk)&&!deskEnabled)return fail(403,'Reservation desk unavailable.');
  if(desk&&(!filter||req.method==='POST'&&params.size))return fail(400,'Invalid reservation view.');
  const selection=p&&!desk&&!rooms&&!services?staffSelection(params):null;
  if(selection&&selection.status!==200)return fail(selection.status,selection.message);
  if(req.method==='GET'){
   if(path==='/team/staff.css'){
    res.writeHead(200,{'Content-Type':'text/css; charset=utf-8','Cache-Control':'no-store'});
    return res.end(staffCSS);
   }
   try{
    if(services){
     if(guest){
      const {catalog,history,repeatable,withdrawn}=await call('guest.service_menu',orders);
      return send(200,guestServices(catalog,history,s.csrf,orders,repeatable,withdrawn));
     }
     return send(200,serviceDesk(p,await call('commerce.desk',orders),s.csrf));
    }
    if(guest){
     const data=await call('guest.view');
     const result=question?await call('guest.fact',question):null;
     let updates=[],memory=null;
     if(servicesEnabled){
      try{
       updates=await call('guest.order_summary');
       if(!Array.isArray(updates?.rows)||!Number.isSafeInteger(updates.total)||updates.rows.length!==Math.min(updates.total,5))updates=null;
      }catch{updates=null}
      try{memory=await call('guest.memory_read')}catch{/* allow deletion even when read fails */}
     }
     return send(200,renderStay(data,s.csrf,question,result,{services:servicesEnabled,updates,memory}));
    }
    if(rooms){
     const html=roomView(path,p,await call('room.board'),params,s.csrf);
     return html?send(200,html):fail(400,'Invalid room view.');
    }
    if(desk){
     const html=deskView(path,p,await deskRows(p,call),filter,s.csrf);
     return html?send(200,html):fail(400,'Invalid reservation page.');
    }
    if(answers){
     const hotel=await call('hotel.get'),rows=await call('knowledge.list');
     return send(200,guestAnswers(path,p,hotel,rows,await call('owner.access')===true,s.csrf,origin));
    }
    if(path==='/team'){const rows=await call('hotel.team_properties');if(!Array.isArray(rows)||rows.some(x=>!isId(x.id)))throw Error('Access denied');return send(200,teamList(rows))}
    const v=staffQueue(p,await call('task.workspace'),params);
    let studioAccess=false;
    if(v.management){
     try{studioAccess=(await call('hotel.projects')).some(x=>x.id===p)}catch{/* optional project link */}
    }
    res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    return send(200,renderStaff(v,{csrf:s.csrf,form,studioAccess,deskEnabled,servicesEnabled}));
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
   if(services){
    const a=serviceAction(f,guest);
    if(orders.reservation){
     if(a.action!=='commerce.transition')throw Error('Review the reservation');
     a.input.reservation=orders.reservation;
    }
    const result=await call(a.action,a.input);
    if(!result)throw Error('Order not confirmed');
    let location=guest?historyURL('all'):f.action==='decide'?orderURL(path,orders.queue,1,orders.day,orders.reservation):path+'#catalog';
    if(a.action==='guest.withdraw_order'){
     if(!Number.isSafeInteger(result.page)||result.page<1||result.page>99999999)throw Error('Refresh orders');
     location=historyURL('resolved',result.page);
    }
    res.writeHead(303,{Location:location});
    return res.end();
   }
   if(rooms){
    const result=await roomAction(path,p,call,f,origin);
    if(result.html)return send(200,result.html);
    res.writeHead(303,{Location:result.location,'Cache-Control':'no-store'});return res.end();
   }
   if(desk){
    const location=await deskDecision(p,path,call,f);
    res.writeHead(303,{Location:location});return res.end();
   }
   if(answers){
    const a=answerAction(f);
    if(a.action==='knowledge.decide'&&await call('owner.access')!==true)return fail(403,'Owner access required.');
    if(!await call(a.action,a.input))throw Error('Update not confirmed');
    res.writeHead(303,{Location:path});return res.end();
   }
   if(guest){
    if(['remember','forget','preference'].includes(f.action)){
     if(!servicesEnabled)return fail(403,'Stay preferences unavailable.');
     const a=preferenceAction(f);
     const saved=await call(a.action,a.input);
     if(saved?.consented!==(f.action!=='forget'))throw Error('Preference change not confirmed');
     res.writeHead(303,{Location:'/stay#personal'});return res.end();
    }
    if(f.action==='readOrder'){
     if(!servicesEnabled)return fail(403,'Hotel services unavailable.');
     const location=orderReceiptReturn(f);
     if(!location)return fail(400,'Invalid order notice.');
     const read=await call('guest.order_read',{orderId:f.orderId,version:version(f.version)});
     if(read?.read!==true)throw Error('Refresh orders');
     res.writeHead(303,{Location:location});return res.end();
    }
    const fields={schedule:['slot'],unschedule:['taskId','version','confirm'],recover:['taskId','version','confirm'],read:['taskId','version'],request:['kind'],dnd:['version','enabled'],rate:['taskId','version','rating']};
    if(Object.hasOwn(fields,f.action)&&keys.some(k=>!['csrf','action',...fields[f.action]].includes(k)))return fail(400,'Invalid form.');
   }else{
    const allowed=['csrf','action','taskId','version',...(f.action==='cancelVisit'?['confirm']:f.action==='handoff'?['workerId','confirm']:[f.action==='assign'?'workerId':'status'])];
    if(keys.some(k=>!allowed.includes(k)))return fail(400,'Invalid form.');
   }
   const a=guest?stayAction(f):teamAction(f);
   // Database remains the authority, including actor, department, version, DND and active stay.
   const result=await call(a.action,a.input);
   if(!result||typeof result!=='object')throw Error('Action not confirmed');
   res.writeHead(303,{Location:guest?(f.action==='read'?'/stay#inbox':['schedule','unschedule','recover'].includes(f.action)?'/stay#live':path):staffURL(p,selection)});res.end();
  }catch{
   if(services)return send(409,page('Review orders','<h1>Check your orders</h1><p>Refresh before submitting another request. Check availability, quantity and current status.</p>'+link(guest?'/stay?view=services#orders':path,'Review orders'),guest));
   if(rooms)return send(409,page('Check room','<h1>Check the room</h1><p>Review the latest room, reservation and access status. Check the hotel limit, permissions and any open service before retrying.</p>'+link(path,'Return to rooms')));
   if(desk)return send(409,page('Check reservation','<h1>Check the reservation</h1><p>The request may have changed or the room may be unavailable. Review its current status before another decision.</p>'+link(path,'Return to reservation desk')));
   if(answers)return fail(409,'Refresh guest answers before trying again.');
   if(guest)return fail(409,'Your request could not be completed.');
   return send(409,page('Check service status','<h1>Update not confirmed.</h1><p>Refresh the queue to check the current assignment, status and room access before trying again.</p>'+'<a class="ga-link" href="'+e(staffURL(p,selection))+'">Return to queue</a>'));
  }
 };
}
