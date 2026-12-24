import {workspaceToggle} from './signature-workspace.mjs';
import {activationURL,decisionURL} from './factory-activation.mjs';
import {qualityURL} from './factory-quality.mjs';
import {proposalURL} from './factory-proposal.mjs';
import {revenueURL} from './factory-revenue.mjs';
import {readFile} from 'node:fs/promises';
import {ownerURL,ownerViews,ledgerFilters,dailyFilters} from './factory-owner.mjs';
import {ownerMoney,ownerTable} from './owner-command.mjs';
import {slotPhoto,profilePicture} from './factory-profile-view.mjs';
import {websiteURL} from './factory-website.mjs';
import {guestURL} from './factory-guest.mjs';

export const ownerCSS=await readFile(new URL('../public/factory-owner.css',import.meta.url),'utf8');
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label={arrivals:'Arrivals today',departures:'Departures today',checkout:'Departures with a balance today',balance:'Unpaid balance',overview:'Overview',reservations:'Reservations',property:'Digital property',all:'All',requested:'Requested',confirmed:'Confirmed',completed:'Completed',cancelled:'Cancelled'};
const link=(url,text)=>`<a class="destination" href="${e(url)}">${e(text)}<span class="arrow" aria-hidden="true"></span></a>`;
const tab=(url,text,selected)=>`<a href="${e(url)}"${selected?' aria-current="page"':''}>${e(text)}</a>`;
const list=rows=>`<dl class="register">${rows.map(([k,v])=>`<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>`;
const fact=(title,value)=>`<div><dt>${title}</dt><dd>${e(value)}</dd></div>`;
function moneyBand(v){
 const a=v.amounts,amount=n=>ownerMoney(n,v.currency);
 const scope=v.rowCount===500?'Limited to the 500 latest reservations.':'Based on '+v.rowCount+' reservation'+(v.rowCount===1?'':'s')+' across all statuses.';
 if(!a.confirmedCount)return `<section class="balances welcome-owner"><div><p class="eyebrow">Reservation overview</p>
 <h2>No confirmed bookings${v.rowCount?' in this window':''}</h2>
 <p class="note">${v.rowCount?e(scope)+' ':''}Booking value and payment balances appear when a reservation is confirmed.</p></div>
 ${v.view==='overview'?link(ownerURL(v.base,v.version,'property'),'Check hotel setup'):''}</section>`;
 return `<section class="balances" aria-label="Confirmed reservations"><p class="eyebrow">Confirmed reservations · ${a.confirmedCount}</p>
 <dl>${fact('Booking value',amount(a.confirmedBookingValue))}${fact('Cash recorded',amount(a.cashRecorded))}${fact('Balance due',amount(a.outstanding))}</dl>
 <p class="note">Balance due is booking value less recorded cash. ${e(scope)} Revenue and profit are not measured here.</p></section>`;
}
function overview(v,url,publishing,team,deskEnabled){
 const r=v.rooms,s=v.service,n=v.counts.requested;
 return ` <div class="columns"><section><h2>Room readiness</h2>
 <p>${r.total} registered · ${e(v.declared)} declared in the hotel profile</p>
 ${r.total?list([['Ready',r.ready],['Occupied',r.occupied],['Awaiting inspection',r.inspection],['Needs cleaning',r.dirty]]):'<p>No registered rooms. Readiness is unavailable.</p>'}</section>
 <section><h2>Service pulse</h2><p>Property-wide tasks · Overdue tasks are included in open tasks.</p>
 ${list([['Open',s.open],['Overdue',s.overdue],['Completed',s.completed],['Cancelled',s.cancelled]])}</section></div>
 <section class="shift"><p class="eyebrow">Today · ${e(v.today)} · ${e(v.zone)}</p>
 <h2>At the front desk</h2>
 <nav aria-label="Daily reservation shortcuts">${[...dailyFilters,'balance'].map(k=>link(url('reservations',k),label[k]+' · '+v.counts[k])).join('')}</nav>
 <p>Confirmed reservations${v.rowCount===500?' among the latest 500 entries':''}. Unpaid balances cover all dates. Scheduled dates do not confirm physical check-in or departure.</p>
 ${team?'<nav aria-label="Hotel operations">'+(deskEnabled?link(team+'/reservations','Reservation desk')+link(team+'/rooms','Rooms and arrivals'):'')+link(team+'?queue=waiting','Assign waiting requests')+link(team+'?queue=active','Follow active service')+link(team+'?queue=visits','Housekeeping visits')+link(team+'?queue=recovery','Guest follow-ups')+link(team+'/concierge','Guest answers')+'</nav>':''}</section>
 ${team&&deskEnabled&&v.orders?`<section class="shift"><p class="eyebrow">Guest orders · All dates</p><h2>Service desk</h2>
 <nav aria-label="Open guest orders">${link(team+'/services?queue=requested','Awaiting decision · '+v.orders.requested)}
 ${link(team+'/services?queue=accepted','Awaiting fulfillment · '+v.orders.accepted)}
 ${link(team+'/services?day=today','Review today’s orders')}</nav></section>`:''}
 ${moneyBand(v)}
 ${v.rowCount?`<section class="attention"><div><h2>${n?n+' booking request'+(n===1?'':'s'):'Reservation review'}</h2>
 <p>${n?'Awaiting a decision in the reservation system.':'No pending requests in the current ledger window.'}</p></div>
 ${link(url('reservations',n?'requested':'all'),n?'Review requests':'Open ledger')}</section>`:''}
 ${v.catalogue!==undefined?`<section class="attention"><div><h2>Service catalogue</h2><p>${serviceSummary(v.catalogue)}</p></div>
 ${link(url('property')+'#services','Compare services and prices')}</section>`:''}
 ${onboarding(v,url)}
 <div class="closing">${link(revenueURL(v.base,v.version),'Revenue Intelligence')}${link(url('property'),'Review website and guest guide')}${publishing?link(publishing,'Publishing'):''}${v.profileActive?link(activationURL(v.base,v.version),'Activation'):''}${link(v.base+'/report','Open owner report')}${link(proposalURL(v.base,v.version,{lang:v.locale==='ru'?'ru':'en'}),'Hotel proposal')}</div>`;
}
function dailyReview(v){
 const s=v.schedule;
 if(!s)return '';
 const go=(day,text)=>day?link(ownerURL(v.base,v.version,'reservations',v.filter,1,day)+'#schedule',text):'';
 const title={arrivals:'Scheduled arrivals',departures:'Scheduled departures',checkout:'Departures with a balance'}[v.filter];
 return `<section class="shift schedule" id="schedule" tabindex="-1">
 <p class="eyebrow">${e(s.day)} · ${e(v.zone)}</p><h2>${title}</h2>
 ${s.confirmedCount?`<p>${s.confirmedCount} confirmed · Outstanding for these stays <strong>${e(ownerMoney(s.outstanding,v.currency))}</strong></p>`:
 '<p>No matching confirmed reservations on this date.</p>'}
 <p>Dates follow the hotel calendar. Links skip days without matching reservations${v.rowCount===500?' within the latest 500 entries':''}.</p>
 <nav aria-label="Schedule dates">${go(s.previous,'Earlier · '+s.previous)}${s.day!==v.today?go(v.today,'Today'):''}${go(s.next,'Later · '+s.next)}</nav>
 </section>`;
}
function reservations(v){
 const day=v.schedule?.day;
 const ledger=(status,page)=>ownerURL(v.base,v.version,'reservations',status,page,dailyFilters.includes(status)?day:null);
 const filters=ledgerFilters.map(k=>{
  const name=day&&day!==v.today&&dailyFilters.includes(k)?label[k].replace(' today',''):label[k];
  return tab(ledger(k),name+' · '+(k==='all'?v.rowCount:v.counts[k]),v.filter===k);
 }).join('');
 const table=v.ledger.length?ownerTable(['Arrival','Departure','Status','Total','Paid','Due'],v.ledger.map(b=>[b.arrival,b.departure,label[b.status],ownerMoney(b.total,v.currency),ownerMoney(b.paid,v.currency),b.status==='confirmed'?ownerMoney(b.total-b.paid,v.currency):'—'])):'<p class="no-rows">No reservations match this view.</p>';
 const page=n=>ledger(v.filter,n);
 return `${moneyBand(v)}${dailyReview(v)}<section class="ledger"><h2>Reservation ledger</h2><p>Latest entries first. The summary at the top covers all dates in this window. Amounts are in ${e(v.currency)}.</p>
 <nav class="filters" aria-label="Filter by status">${filters}</nav>${table}
 ${v.pages>1?`<nav class="pager" aria-label="Ledger pages">${v.page>1?link(page(v.page-1),'Previous'):''}<span>Page ${v.page} of ${v.pages}</span>${v.page<v.pages?link(page(v.page+1),'Next'):''}</nav>`:''}</section>`;
}
function property(v,publishing,team){
 const pageURL=slug=>websiteURL(v.base,slug,v.version);
 return `<div class="columns digital"><section><h2>Website review</h2>
 <p>${v.reviewed} of ${v.content.length} pages reviewed for private use.</p>
 <ul>${v.content.map(p=>`<li><a href="${e(pageURL(p.slug))}"><span>${e(p.slug.replaceAll('-',' '))}</span><span>${p.reviewed?'Reviewed':'Pending'}</span></a></li>`).join('')}</ul>
 ${link(pageURL(v.content[0].slug),'Open hotel website')}${link(v.base+'/history?version='+v.version,'Website history')}</section>
 <section><h2>Hotel profile</h2><p>${v.profileActive?'Current approvals for this private project.':'No active private profile. Approved details are unavailable.'}</p>
 ${list([['Design collection',v.design],['Room categories',v.categories||'Not supplied'],['Contact methods',v.contacts||'Not supplied']])}
 ${v.profileActive?link(v.base+'/profile','Review hotel profile'):''}${link(guestURL(v.base,v.version,v.locale??'en'),'Open guest guide')}</section></div>
 ${inventoryReview(v)}
 ${serviceReview(v,team)}
 <div class="closing">${link(qualityURL(v.base,v.version),'Quality review')}${publishing?link(publishing,'Publishing'):''}${v.profileActive?link(activationURL(v.base,v.version),'Activation'):''}${link(v.base+'/report','Open owner report')}${link(v.base,'Return to editor')}</div>`;
}

export function renderOwnerBrief(v,profile,publishing=null,team=null,deskEnabled=false){
 const url=(view,status,page)=>ownerURL(v.base,v.version,view,status,page);
 const nav=ownerViews.map(k=>tab(url(k),label[k],k===v.view)).join('');
 const image=v.view==='overview'&&v.profileActive&&slotPhoto(profile,'hero')?profilePicture(profile,'hero'):'';
 const heading=v.view==='overview'?v.name:label[v.view];
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><title>${e(v.name)} · Owner ${label[v.view]}</title>
 <link rel="stylesheet" href="/studio/website.css"><link rel="stylesheet" href="/studio/owner.css"></head>
 <body class="owner ${v.collection}"><a class="skip" href="#brief">Skip to content</a>
 <div class="review"><a href="${e(v.base)}">← Studio</a><span>Private · Owner access · V${v.version}</span></div>
 <header class="mast"><a class="identity" href="${e(url('overview'))}">ATELVIAN</a>
 ${workspaceToggle}<nav id="av-sections" aria-label="Owner workspace">${nav}</nav></header>
 <main id="brief"><div class="headline${image?' illustrated':''}"><div>
 <p class="eyebrow">${v.view==='overview'?'Owner overview':e(v.name)} · ${e(v.city)}</p>
 <h1>${e(heading)}</h1><p class="clock">As of ${e(v.asOf)} · ${e(v.zone)}</p></div>${image}</div>
 ${v.view==='reservations'?reservations(v):v.view==='property'?property(v,publishing,team):overview(v,url,publishing,team,deskEnabled)}</main>
 <footer><span>${e(v.name)}</span><small>Private workspace · Read only</small></footer></body></html>`;
}

function inventoryReview(v){
 const rows=v.reconciliation;
 if(!rows?.length)return '<section id="inventory" tabindex="-1"><h2>Inventory review</h2><p>Inventory comparison requires approved categories and a current room register.</p></section>';
 const differences=rows.filter(row=>row.issues.length);
 const describe=(r,approved)=>r.name+' · '+r.count+' rooms · sleeps '+(approved?r.guests:r.capacity)+' · '+ownerMoney(approved?r.night*100:r.rate,r.currency??v.currency);
 return `<section id="inventory" tabindex="-1"><p class="eyebrow">GENESIS · Hotel Command</p><h2>Inventory review</h2>
 <p>${differences.length} of ${rows.length} groups need review. Compare reference and base rates per night. Confirm changes with the hotel in Rooms and arrivals. This review changes no bookings or rates.</p>
 ${[...differences,...rows.filter(row=>!row.issues.length)].map(row=>`<details${row.issues.length?' open':''}><summary>${e((row.approved[0]??row.registered[0]).name)} · ${e(row.issues.join(', ')||'Matched')}</summary>
 ${list([['Approved',row.approved.map(r=>describe(r,true)).join(' / ')||'None'],['Registered',row.registered.map(r=>describe(r,false)).join(' / ')||'None']])}</details>`).join('')}</section>`;
}

function onboarding(v,url){
 if(!v.profileActive)return '';
 const o=v.onboarding;
 if(!o)return '<section id="onboarding" tabindex="-1" class="attention"><h2>Onboarding review unavailable</h2>'+
  link(activationURL(v.base,v.version),'Check current activation record')+'</section>';
 const q=o.quote;
 const proposal=proposalURL(v.base,v.version,{lang:o.lang});
 const quality=qualityURL(v.base,v.version,'evidence');
 const targets={
  decision:decisionURL(v.base,v.version,o.decision),
  profile:v.base+'/profile',proposal,plan:activationURL(v.base,v.version),
  inventory:url('property')+'#inventory',services:url('property')+'#services',
  facts:quality+'#check-facts',rights:quality+'#check-rights'
 };
 const task=({label,target,key})=>{
  const href=target==='operator'?activationURL(v.base,v.version,true)+'#operator-'+key:targets[target];
  const message=target==='plan'?o.coverage.map(reason=>`<small>${e(reason)}</small>`).join(''):'';
  const action=target==='inventory'?'<small>Compare registered rooms</small>':'';
  return `<li><a href="${e(href)}"><span>${e(label)}${message}${action}</span><span class="arrow" aria-hidden="true"></span></a></li>`;
 };
 const money=n=>q.currency+' '+n.toLocaleString('en-US');
 return `<div class="columns onboarding" id="onboarding" tabindex="-1"><section><p class="eyebrow">GENESIS · Owner proposal</p>
 <h2>Commercial terms</h2>
 ${q?list([['Setup',money(q.setup)],['Monthly',money(q.monthly)],['First 12 months',money(q.total)]])+
 '<p>Expires '+e(new Date(q.expiresAt).toISOString().slice(0,16).replace('T',' '))+' UTC</p>':
 '<p>No current approved proposal. Review terms with your operator.</p>'}
 ${o.decision==='approved'?link(targets.decision,'Open approved proposal'):link(proposal,'Review hotel proposal')}</section>
 <section><p class="eyebrow">Onboarding · Plan ${e(o.plan)}</p>
 <h2>${o.complete?'Private checks complete':'Before activation'}</h2>
 ${o.pending.length?`<p>${o.pending.length} pending · Open each item to review the current record.</p>
 <ul aria-label="Pending onboarding checks">${o.pending.map(task).join('')}</ul>`:''}
 <p>Private review only. No publication, billing or access changes.</p>
 ${link(quality,'Check quality evidence')}
 ${link(activationURL(v.base,v.version),'Review activation')}</section></div>`;
}

function serviceSummary(review){
 if(!review)return 'Review unavailable. Check the current profile and service catalogue.';
 if(review.limited)return 'More than 500 catalogue entries. A complete comparison is unavailable.';
 const missing=review.untranslated?' '+review.untranslated+' services lack approval in the primary language.':'';
 if(!review.rows.length&&missing)return missing.trim();
 if(!review.rows.length)return 'No approved services in this language or active offers to compare.';
 return review.differences+' of '+review.rows.length+' service groups need review.'+missing;
}

function serviceReview(v,team){
 const review=v.catalogue;
 if(review===undefined)return '';
 const prices=rows=>rows.map(r=>r.name+' · '+ownerMoney(r.price,r.currency)).join(' / ')||'None';
 return `<section id="services" tabindex="-1" class="shift"><p class="eyebrow">GENESIS · Hotel Command</p>
 <h2>Service catalogue</h2><p>${serviceSummary(review)}</p>
 <p>Compare approved ${e(v.locale.toUpperCase())} names and reference prices with desk offers. Check translations, portions and terms with the hotel. This review changes no prices or orders.</p>
 <nav aria-label="Service catalogue">${v.profileActive?link(v.base+'/profile','Review approved services'):''}
 ${team?link(team+'/services#catalog','Open desk catalogue'):''}</nav>
 ${(review?.rows??[]).map(r=>`<details${r.issue?' open':''}><summary>${e(r.name)} · ${e(r.issue??'Name and price match')}</summary>
 ${list([['Approved',prices(r.approved)],['Offered',prices(r.offers)],...(r.hidden.length?[['Hidden',prices(r.hidden)]]:[])])}</details>`).join('')}</section>`;
}
