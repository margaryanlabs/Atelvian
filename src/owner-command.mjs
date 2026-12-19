import {professionalOffer,offerDisclaimer} from './public-offers.mjs';
import {royalePhoto} from './collections-royale.mjs';
import {workspaceNav,roomSignal,taskBoard,operationalFocus,renderOperationalPriorities,renderRoomCareReview} from './command-reborn.mjs';
// Read-only owner presentation. All metrics derive from the supplied scoped snapshot.
// No tokens, internal IDs, guest identities or mutation controls are rendered.
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const modules=[
 ['overview','Overview','Today at the hotel.'],
 ['reservations','Reservations','Reservations.'],
 ['rooms','Rooms','Room readiness.'],
 ['guests','Guests','Guest stays.'],
 ['operations','Operations','Service operations.'],
 ['finance','Finance','Booking finances.'],
 ['website','Website & brand','A presence of your own.'],
 ['growth','Growth','Be discovered. Be chosen.'],
 ['membership','Membership','Your next chapter.']
];
const statusLabels={confirmed:'Confirmed',requested:'Requested',cancelled:'Cancelled',unpaid:'Unpaid',partial:'Partially paid',paid:'Paid',not_required:'Not required',inspection_required:'Inspection required',ready:'Ready',dirty:'Needs cleaning',clean:'Clean',occupied:'Occupied',assigned:'Assigned',accepted:'Accepted',in_progress:'In progress',completed:'Completed',preview:'Private preview'};
const word=x=>Object.hasOwn(statusLabels,x)?statusLabels[x]:'Not available';
export const ownerMoney=(n,c)=>Number.isSafeInteger(n)&&/^[A-Z]{3}$/.test(c)?c+' '+(n<0?'-':'')+(BigInt(Math.abs(n))/100n)+'.'+String(Math.abs(n)%100).padStart(2,'0'):'Not measured';
const money=ownerMoney;
const metric=(label,value,note='')=>'<article class="owner-metric"><p>'+e(label)+'</p><strong>'+e(value)+'</strong><small>'+e(note)+'</small></article>';
const button=(href,label,cls='ga-button')=>'<a class="'+cls+'" href="'+e(href)+'">'+e(label)+' <span aria-hidden="true">→</span></a>';
const empty=(title,copy)=>'<div class="owner-empty"><h3>'+e(title)+'</h3><p>'+e(copy)+'</p></div>';
const panel=(title,body,sub='')=>'<section class="owner-panel"><div class="owner-panel-head"><div><h2>'+e(title)+'</h2>'+(sub?'<p>'+e(sub)+'</p>':'')+'</div></div>'+body+'</section>';
// The same cells back the wide ledger and its stacked, narrow presentation.
export function ownerTable(headers,rows){
 const heading=headers.map(x=>'<th scope="col" role="columnheader">'+e(x)+'</th>').join('');
 const format=value=>e(value).replace(/\b\d{4}-\d{2}-\d{2}\b/g,date=>'<time datetime="'+date+'">'+date+'</time>');
 const body=rows.map(row=>'<tr role="row">'+row.map((value,i)=>
  '<td role="cell"><span aria-hidden="true">'+e(headers[i])+'</span><span>'+format(value)+'</span></td>'
 ).join('')+'</tr>').join('');
 return '<div class="owner-table-scroll" tabindex="0" role="region" aria-label="'+e(headers.join(', '))+'"><table role="table"><thead role="rowgroup"><tr role="row">'+heading+'</tr></thead><tbody role="rowgroup">'+body+'</tbody></table></div>';
}
const table=ownerTable;
const queues=['all','requested','assigned','accepted','in_progress','completed'];
function serviceQueue(tasks,rooms,query){
 const selected=new URLSearchParams(query).get('queue');
 const queue=queues.includes(selected)?selected:'all';
 const byId=new Map(rooms.filter(r=>r.id!=null).map(r=>[r.id,r]));
 const nav=queues.map(id=>{
  const count=id==='all'?tasks.length:tasks.filter(t=>t.status===id).length;
  return '<a href="/workspace-demo?view=operations&amp;queue='+id+'#workboard"'+(queue===id?' aria-current="true"':'')+'>'+e(id==='all'?'All':word(id))+' <strong>'+count+'</strong></a>';
 }).join('');
 const filtered=tasks.filter(t=>queue==='all'||t.status===queue);
 const cards=filtered.map(t=>{
  const room=byId.get(t.roomId);
  const r=room&&t.dnd===true?{...room,dnd:true}:room;
  const title=({cleaning:'Housekeeping',towels:'Fresh towels',maintenance:'Maintenance'})[t.kind]??'Service';
  const context=r?roomSignal(r)+renderRoomCareReview(r,t.status):'<p>Room details unavailable. Verify privacy before arranging service.</p>';
  const flag=r?.dnd===true||t.dnd===true?'Do not disturb':typeof r?.dnd!=='boolean'?'Verify privacy':'';
  return '<details class="ux-ticket"><summary><span><strong>'+e(title)+'</strong> · Room '+e(r?.label??'—')+'</span><span>'+e(word(t.status))+'</span>'+(flag?'<strong class="ux-privacy">'+flag+'</strong>':'')+'</summary><div>'+context+'</div></details>';
 }).join('');
 return '<div id="workboard"><nav class="owner-filters" aria-label="Filter service requests">'+nav+'</nav>'+
  (cards||empty('No matching requests','Choose another stage or return to All.'))+
  '<details class="ux-board"><summary>All stages and tasks</summary>'+taskBoard(tasks.map(t=>({...t,dnd:t.dnd===true||byId.get(t.roomId)?.dnd===true})),{roomLabel:t=>byId.get(t.roomId)?.label})+'</details></div>';
}
const bookings=(rows,c,filter='all')=>rows.length?table(['Stay','Guests','Reservation','Payment','Total'],rows.map(b=>[b.arrival+' — '+b.departure,b.guests,word(b.status),word(b.paymentStatus),money(b.total,c)])):empty('No reservations yet'+(filter==='all'?'':' · '+word(filter)),filter==='all'?'New reservations will appear here.':'No matches for this filter. Choose All to see the full ledger.');
const roomsList=rows=>rows.length?'<div class="owner-room-grid sv-room-grid">'+rows.map(r=>roomSignal(r)).join('')+'</div>':empty('No rooms configured','Connect room inventory to begin.');
const tasks=(rows,rooms)=>rows.length?table(['Service','Room','Progress'],rows.map(t=>[({cleaning:'Housekeeping',towels:'Fresh towels',maintenance:'Maintenance'})[t.kind]??'Service',rooms.find(r=>r.id===t.roomId)?.label??'—',word(t.status)])):empty('All clear','No service requests are recorded in this sample.');
export function ownerView(query=''){
 const q=new URLSearchParams(query),view=modules.find(m=>m[0]===q.get('view'))?.[0]??'overview';
 const filter=['all','confirmed','requested','cancelled'].includes(q.get('status'))?q.get('status'):'all';
 return {view,filter};
}
export function renderOwnerCommand(data,query=''){
 const {view,filter}=ownerView(query),heading=modules.find(m=>m[0]===view)[2];
 const hotel=data.hotel.dna,r=data.revenue,p=data.pulse.summary,roomRows=data.rooms.rooms,taskRows=data.rooms.tasks,all=data.bookings,confirmed=all.filter(b=>b.status==='confirmed'),c=r.currency;
 const active=roomRows.filter(x=>typeof x.occupied==='boolean'?x.occupied:!!x.stayId).length;
 const moneyCards='<div class="owner-metrics">'+metric('Confirmed booking value',money(r.confirmedBookingValue,c),'Reservation ledger')+metric('Cash recorded',money(r.cashRecorded,c),'Recorded receipts')+metric('Outstanding balance',money(r.outstanding,c),'Confirmed bookings')+'</div>';
 const serviceCards='<div class="owner-metrics">'+metric('Open requests',p.open,'Visible service requests')+metric('Overdue',p.overdue,'Based on service targets')+metric('Completed',p.completed,'Recorded completions')+'</div>';
 const website=panel('Your website','<div class="owner-site">'+royalePhoto('lounge',{width:1000})+'<div><p class="ga-index">PRIVATE DRAFT</p><h3>'+e(data.draft?.pages.find(x=>x.slug==='home')?.title??hotel.name)+'</h3><p>'+(data.draft?'Draft version '+e(data.draft.version):'No draft yet')+'</p>'+button('/composer-demo','Open Website Studio')+' '+button('/demo/ivory-house','View concept','ga-link')+'</div></div>');
 let body='';
 if(view==='overview'){
  const focus=operationalFocus(roomRows,taskRows,{roomLabel:t=>roomRows.find(r=>r.id===t.roomId)?.label});
  const review=renderOperationalPriorities(roomRows,taskRows,{linkQueue:true});
  const activity=panel('Hotel activity',serviceCards+tasks(taskRows,roomRows)+button('/workspace-demo?view=operations#workboard','Inspect service requests','ga-link'));
  const inventory=panel('Your rooms','<div class="owner-brief">'+metric('Configured rooms',roomRows.length,'Sample inventory')+metric('Active stays',active,'Registered rooms only')+'</div>'+roomsList(roomRows)+button('/workspace-demo?view=rooms','Inspect rooms','ga-link'));
  body='<div class="ux-shift">'+review+focus+'</div>'+moneyCards+
   panel('Reservations',bookings(all,c)+button('/workspace-demo?view=reservations','View reservation ledger','ga-link'),'Sample reservation ledger')+
   '<div class="owner-columns">'+activity+inventory+'</div>'+website;
 }
 if(view==='reservations'){const shown=filter==='all'?all:all.filter(b=>b.status===filter);body='<div class="owner-metrics">'+metric('Confirmed',confirmed.length)+metric('Requests',all.filter(b=>b.status==='requested').length)+metric('Cancelled',all.filter(b=>b.status==='cancelled').length)+'</div>'+panel('Reservation ledger','<nav class="owner-filters" id="reservations" aria-label="Filter reservations">'+['all','confirmed','requested','cancelled'].map(x=>'<a href="/workspace-demo?view=reservations&amp;status='+x+'#reservations"'+(filter===x?' aria-current="true"':'')+'>'+e(x==='all'?'All':word(x))+'</a>').join('')+'</nav>'+bookings(shown,c,filter)+'<p>Booking and payment are separate states.</p>'+button('/booking-demo','Explore Premium Reserve','ga-button ga-secondary'))}
 if(view==='rooms')body='<div class="owner-metrics">'+metric('Property room count',hotel.roomCount,'Hotel profile')+metric('Registered rooms',roomRows.length,'Sample inventory')+metric('Active stays',active,'Registered rooms only')+'</div>'+panel('Room readiness',roomsList(roomRows),'Readiness and guest privacy are separate.')+panel('Room service',tasks(taskRows,roomRows));
 if(view==='guests')body='<div class="owner-metrics">'+metric('Active stays',active,'Registered rooms')+metric('Confirmed reservations',confirmed.length)+metric('Guest identities','Not displayed','Privacy by design')+'</div>'+panel('Current stay overview',roomsList(roomRows),'No names or personal details are used in the demonstration.')+panel('Guest experience','<p>Explore hotel information, housekeeping and service progress from the guest perspective.</p>'+button('/guest-demo','Open guest experience'));
 if(view==='operations')body=serviceCards+panel('Service workboard',serviceQueue(taskRows,roomRows,query),'Select a request to inspect its room and privacy status.')+renderOperationalPriorities(roomRows,taskRows,{linkQueue:true})+panel('Service requests',tasks(taskRows,roomRows),'Accessible ledger view.')+panel('Service performance','<div class="owner-brief">'+metric('Mean completion',p.meanCompletionMinutes===null?'Not measured':p.meanCompletionMinutes+' min')+metric('Rated services',p.ratingCount)+'</div><p>Completion times require completed tasks; no invented service score.</p>'+button('/guest-demo?service=cleaning','Explore a service journey')+' '+button('/staff-demo','Explore staff workspace','ga-link'));
 if(view==='finance')body=moneyCards+panel('Booking ledger',bookings(all,c))+panel('Financial reporting','<div class="owner-brief">'+metric('Recognized revenue','Not measured')+metric('Profit','Not measured')+'</div><p>Booked value and recorded cash are operational totals, not recognized revenue, occupancy or profit. No real funds are collected.</p>');
 if(view==='website')body=website+panel('Your brand','<p>Explore print specimens and a consistent hotel identity.</p>'+button('/brand-demo','Open Brand Studio'))+panel('Publication readiness','<ul class="owner-checklist"><li>Verify hotel information and ownership</li><li>Approve hotel images and policies</li><li>Configure reservations and domain</li></ul><p>The sample website remains unpublished.</p>');
 if(view==='growth')body='<div class="owner-metrics">'+metric('Discovery observations',data.growth?.rows.length??0,'Recorded sample observations')+metric('Search ranking','Not connected')+metric('AI citations','Not measured')+'</div>'+panel('Growth intelligence','<p>Prepare verified hotel facts, structured content and search-ready pages. External discovery integrations require separate authorization and verification.</p><p>No guaranteed search results or invented discovery score.</p>'+button('/growth-demo','Explore Growth Intelligence'))+panel('Direct business','<p>Estimate how moving bookings from intermediaries to direct channels could affect commission costs.</p>'+button('/#l16','Explore the economics','ga-button ga-secondary'));
 if(view==='membership')body=panel('Private concept','<p>Your sample project is not an activated subscription. Explore the target Professional plan for independent hotels.</p><div class="owner-plan"><strong>$'+professionalOffer.monthly+'</strong><span>per month · proposed</span><span>$'+professionalOffer.setup+' one-time implementation</span></div><p>'+e(offerDisclaimer)+'</p>'+button('/pricing','Compare membership')+' '+button('/request-demo','Request a presentation','ga-link'));
 const nav=workspaceNav(modules,view);
 const quick='<nav class="im-owner-quick" aria-label="Quick workspace navigation">'+[['overview','Today'],['rooms','Rooms'],['operations','Operations']].map(([id,name])=>'<a href="/workspace-demo?view='+id+'"'+(view===id?' aria-current="true"':'')+'>'+name+'</a>').join('')+'<details><summary>More</summary><div>'+modules.filter(([id])=>!['overview','rooms','operations'].includes(id)).map(([id,name])=>'<a href="/workspace-demo?view='+id+'"'+(view===id?' aria-current="true"':'')+'>'+e(name)+'</a>').join('')+'</div></details></nav>';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>ATELVIAN · '+e(modules.find(m=>m[0]===view)[1])+'</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival owner-command sovereign-owner im-owner-command ux-command"><a class="ga-skip" href="#main">Skip to content</a><aside class="owner-sidebar"><a class="ga-wordmark" href="/">ATELVIAN<span>HOTEL COMMAND</span></a><div class="owner-property"><strong>'+e(hotel.name)+'</strong><small>Fictional hotel · Read-only</small></div>'+nav+'<a class="owner-exit" href="/experience" aria-label="Exit to ATELVIAN experience">Exit →</a></aside><main id="main" class="owner-main">'+quick+'<header class="owner-top"><p>'+e(hotel.name)+' · '+e(hotel.city)+'</p><span>Read-only sample</span></header><div class="owner-heading"><p class="sv-workspace-label">HOTEL COMMAND / '+e(modules.find(m=>m[0]===view)[1].toUpperCase())+'</p><h1>'+e(heading)+'</h1></div>'+body+'<footer>ATELVIAN · Markarian Technologies · Read-only product experience</footer></main></body></html>';
}
export function renderOwnerUnavailable(){
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>ATELVIAN · Owner experience</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival welcome-page"><main><section class="welcome-shell"><p class="ga-kicker">OWNER EXPERIENCE</p><h1>We couldn’t open this experience.</h1><p>Please return to the product experience and try again.</p>'+button('/experience','Explore ATELVIAN')+'</section></main></body></html>';
}
