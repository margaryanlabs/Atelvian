import {serviceProgress} from './command-reborn.mjs';
// Role-focused, fictional staff experience; not a login or role-switch for real data.
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const roles=[['reception','Reception','A warm welcome.'],['housekeeping','Housekeeping','Every detail matters.'],['maintenance','Maintenance','Care for every space.'],['restaurant','Dining team','Service with intention.'],['manager','Manager','A hotel in harmony.']];
const states={requested:'New request',assigned:'Assigned',accepted:'Accepted',in_progress:'In progress',completed:'Completed',confirmed:'Confirmed',unpaid:'Unpaid',partial:'Partially paid',paid:'Paid',occupied:'Occupied',ready:'Ready',inspection_required:'Inspection required',dirty:'Needs cleaning',fulfilled:'Fulfilled'};
const label=x=>Object.hasOwn(states,x)?states[x]:'Not available';
const service={cleaning:'Refresh the room',maintenance:'Check the room',towels:'Deliver fresh towels'};
export function staffState(query=''){
 const q=new URLSearchParams(query),role=roles.some(x=>x[0]===q.get('role'))?q.get('role'):'reception';
 const raw=Number(q.get('step')??0),step=Number.isFinite(raw)?Math.max(0,Math.min(3,Math.floor(raw))):0;
 return {role,step,dnd:q.get('dnd')==='1'};
}
const href=(s,p={})=>'/staff-demo?'+new URLSearchParams({role:p.role??s.role,step:String(p.step??s.step),dnd:(p.dnd??s.dnd)?'1':'0'}).toString();
const link=(u,t,cls='ga-button')=>'<a class="'+cls+'" href="'+e(u)+'">'+e(t)+' <span aria-hidden="true">↗</span></a>';
const metric=(t,v)=>'<article class="team-metric"><small>'+e(t)+'</small><strong>'+e(v)+'</strong></article>';
const panel=(t,b)=>'<section class="team-panel"><h2>'+e(t)+'</h2>'+b+'</section>';
const status=x=>'<span class="team-status">'+e(label(x))+'</span>';
const taskCard=(t,s)=>'<article class="team-task"><div><p class="ga-index">ROOM '+e(t.room)+'</p><h3>'+e(service[t.kind]??'Service request')+'</h3>'+status(t.status)+'</div>'+serviceProgress(t.status)+'<p>'+(t.dnd?'Privacy mode is active. Do not enter.':'Follow your hotel’s service procedure.')+'</p>'+((s.role==='housekeeping'||s.role==='maintenance')&&t.status!=='completed'&&!(t.dnd&&t.status==='accepted')?link(href(s,{step:s.step+1}),({assigned:'Preview acceptance',accepted:'Preview start',in_progress:'Preview completion'})[t.status]??'Preview update'):'')+'</article>';
export function renderStaffExperience(s,d){
 const current=roles.find(x=>x[0]===s.role),nav='<nav class="team-nav" aria-label="Explore staff roles">'+roles.map(([id,name])=>'<a href="'+e(href(s,{role:id,step:0,dnd:false}))+'"'+(id===s.role?' aria-current="page"':'')+'>'+e(name)+'</a>').join('')+'</nav>';
 let body='';
 if(s.role==='reception'){
 body='<div class="team-metrics">'+metric('Sample reservations',d.bookings.length)+metric('Registered rooms',d.rooms.length)+metric('Active stays',d.rooms.filter(x=>x.occupied).length)+'</div>'+panel('Reservations',d.bookings.map(b=>'<article class="team-line"><div><strong>'+e(b.arrival)+' — '+e(b.departure)+'</strong><p>'+e(b.guests)+' guests · '+e(b.currency)+' '+(b.total/100).toFixed(2)+'</p></div><div>'+status(b.status)+' '+status(b.paymentStatus)+'</div></article>').join(''))+panel('Room readiness',d.rooms.map(r=>'<article class="team-line"><div><strong>Room '+e(r.label)+'</strong><p>'+(r.occupied?'Stay in progress':'No active stay')+'</p></div>'+status(r.readiness)+'</article>').join('')+link('/booking-demo','Explore reservation journey','ga-button ga-secondary'));
 }else if(s.role==='housekeeping'||s.role==='maintenance'){
 body='<div class="team-metrics">'+metric('Assigned to you',d.tasks.length)+metric('Open tasks',d.tasks.filter(t=>t.status!=='completed').length)+metric('Completed',d.tasks.filter(t=>t.status==='completed').length)+'</div>'+panel('Your work',d.tasks.length?d.tasks.map(t=>taskCard(t,s)).join(''):'<p>No assigned tasks.</p>')+panel('Guest privacy','<p>'+(s.dnd?'Privacy mode prevents the start of work.':'Try how guest privacy changes the service workflow.')+'</p>'+link(href(s,{dnd:!s.dnd,step:s.dnd?0:1}),s.dnd?'Preview privacy off':'Preview privacy on','ga-button ga-secondary')+' '+link(href(s,{step:0,dnd:false}),'Restart sample','ga-link'));
 }else if(s.role==='restaurant'){
 body=panel('Dining requests',d.orders.map(o=>'<article class="team-line"><div><strong>'+e(o.name)+'</strong><p>'+e(o.quantity)+' × '+e(o.currency)+' '+(o.unitPrice/100).toFixed(2)+'</p></div>'+status(o.status)+'</article>').join('')+'<p class="team-note">Read-only sample of a dining queue. The current reference engine delegates order updates to reception or management.</p>')+panel('Guest experience','<p>Discover how guests browse the hotel’s service catalogue.</p>'+link('/guest-demo?view=dining','Explore dining'));
 }else{
 body='<div class="team-metrics">'+metric('Open requests',d.summary.open)+metric('Completed',d.summary.completed)+metric('Overdue',d.summary.overdue)+'</div>'+panel('Service coordination',d.tasks.map(t=>taskCard(t,s)).join('')||'<p>No requests.</p>')+panel('Hotel overview','<p>See the reservation ledger, room readiness and operational totals.</p>'+link('/workspace-demo?view=operations','Open Owner Command'));
 }
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Ivory House · '+e(current[1])+'</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival team-experience"><header class="team-header"><a class="ga-wordmark" href="/">ATELVIAN<span>THE INTELLIGENT TEAM</span></a>'+link('/experience','Product experience','ga-link')+'</header><main><section class="team-shell"><p class="ga-kicker">IVORY HOUSE · FICTIONAL STAFF EXPERIENCE</p><h1>'+e(current[2])+'</h1><p class="team-intro">Explore your department’s work. Sample actions replay an isolated hotel; nothing is sent to a real team.</p>'+nav+body+'</section></main><footer>ATELVIAN · Read-only reference data and guided sample actions.</footer></body></html>';
}
export function staffUnavailable(){return '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>ATELVIAN · Team</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival team-experience"><main><section class="team-shell"><h1>This experience is temporarily unavailable.</h1>'+link('/experience','Explore ATELVIAN')+'</section></main></body></html>'}
