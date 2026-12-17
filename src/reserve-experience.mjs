// Fictional reservation experience; never writes bookings or collects personal information.
import {royalePhoto,reserveRoomPhoto} from './collections-royale.mjs';
const e=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rooms=Object.freeze([
 Object.freeze({id:'courtyard',name:'Courtyard Room',rate:8900,capacity:2,area:'28 m²',description:'A quiet retreat with a courtyard outlook.'}),
 Object.freeze({id:'terrace',name:'Terrace Suite',rate:13900,capacity:3,area:'44 m²',description:'Generous living space and an open-air terrace.'}),
 Object.freeze({id:'residence',name:'Ivory Residence',rate:21900,capacity:6,area:'72 m²',description:'Space for families and longer stays.'})
]);
const validDate=x=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const usd=n=>'$'+(n/100).toFixed(2);
export function reservePreview(query=''){
 const q=new URLSearchParams(query),arrival=q.get('arrival')??'',departure=q.get('departure')??'',guests=Number(q.get('guests')??2);
 const nights=validDate(arrival)&&validDate(departure)?(Date.parse(departure)-Date.parse(arrival))/86400000:0;
 const submitted=['arrival','departure','room'].some(k=>q.has(k));
 const valid=nights>=1&&nights<=30&&Number.isInteger(guests)&&guests>=1&&guests<=6;
 const eligible=valid?rooms.filter(r=>r.capacity>=guests):[];
 const preferred=rooms.find(r=>r.id===q.get('room'))??null;
 const selected=eligible.find(r=>r.id===preferred?.id)??null;
 return {arrival,departure,guests,nights,submitted,valid,eligible,selected,preferred,stage:!valid||q.get('step')==='dates'?'dates':selected&&q.get('step')!=='rooms'?'review':'rooms',total:selected?selected.rate*nights:null,invalidSelection:valid&&q.has('room')&&!selected};
}
const url=(s,r,step)=>'/booking-demo?'+new URLSearchParams({arrival:s.arrival,departure:s.departure,guests:String(s.guests),...(r?{room:r}:{}),...(step?{step}:{})}).toString();
const art=r=>royalePhoto(reserveRoomPhoto(r.id),{width:1000});
const dayMs=86400000;
const iso=d=>d.toISOString().slice(0,10);
const addDays=(v,n)=>iso(new Date(Date.parse(v)+n*dayMs));
const monthLabel=new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric',timeZone:'UTC'});
const dateLabel=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const displayDate=v=>validDate(v)?dateLabel.format(new Date(v)):'Choose date';
export function reserveCatalog(){return rooms;}
// Sample scenarios select dates and party size, never live inventory.
export function reserveScenarios(now=new Date()){
 const arrival=addDays(iso(now),7);
 return [{label:'A short escape',nights:2,guests:2},{label:'A longer stay',nights:4,guests:3},{label:'A family stay',nights:5,guests:4}].map(s=>({...s,arrival,departure:addDays(arrival,s.nights)}));
}
function renderReserveScenarios(){return '<section class="mj-reserve-scenarios"><p class="ga-index">EXPLORE A SAMPLE STAY</p><h3>Choose a starting point.</h3><div>'+reserveScenarios().map(s=>'<a href="'+e(url(s,null,'rooms')+'#reserve-content')+'"><strong>'+e(s.label)+'</strong><span>'+s.nights+' nights · '+s.guests+' guests</span><span>'+e(displayDate(s.arrival))+' – '+e(displayDate(s.departure))+'</span></a>').join('')+'</div><p class="ga-note">Examples only, beginning seven days from the current UTC date. No availability has been checked.</p></section>';}
export function renderReserveForm(s=reservePreview(),{landing=false}={}){
 const options=[1,2,3,4,5,6].map(n=>'<option value="'+n+'"'+(s.guests===n?' selected':'')+'>'+n+' guest'+(n===1?'':'s')+'</option>').join('');
 return '<form class="'+(landing?'r2-reserve-form':'reserve-search')+' sovereign-reserve-form" method="get" action="/booking-demo"><label><span>01 / Check-in</span><input type="date" name="arrival" aria-label="Check-in" required value="'+e(validDate(s.arrival)?s.arrival:'')+'"></label><label><span>02 / Check-out</span><input type="date" name="departure" aria-label="Check-out" required value="'+e(validDate(s.departure)?s.departure:'')+'"></label><label><span>03 / Guests</span><select name="guests" aria-label="Guests">'+options+'</select></label>'+(!landing&&s.preferred?'<input type="hidden" name="room" value="'+e(s.preferred.id)+'">':'')+'<button class="ga-button">'+(landing?'Explore sample rooms':s.preferred?'Update stay':'Explore rooms')+' ↗</button></form>';
}
function calendarLink(s,month,pick,arrival=s.arrival,departure=s.departure){
 return '/booking-demo?'+new URLSearchParams({arrival,departure,guests:String(s.guests),...(s.preferred?{room:s.preferred.id}:{}),step:'dates',calendar:month,pick}).toString()+'#reserve-calendar';
}
export function renderReserveCalendar(s,query='',now=new Date()){
 const q=new URLSearchParams(query),current=iso(now).slice(0,7);
 const safeMonth=v=>/^(19\d{2}|20\d{2})-(0[1-9]|1[0-2])$/.test(v??'');
 const selectedMonth=validDate(s.arrival)?s.arrival.slice(0,7):current;
 const month=safeMonth(q.get('calendar'))?q.get('calendar'):safeMonth(selectedMonth)?selectedMonth:current;
 const pick=q.get('pick')==='departure'&&validDate(s.arrival)?'departure':'arrival';
 const first=new Date(month+'-01T00:00:00Z'),year=first.getUTCFullYear(),m=first.getUTCMonth();
 const previous=iso(new Date(Date.UTC(year,m-1,1))).slice(0,7),next=iso(new Date(Date.UTC(year,m+1,1))).slice(0,7);
 const offset=(first.getUTCDay()+6)%7,count=new Date(Date.UTC(year,m+1,0)).getUTCDate();
 const dayCells=Array.from({length:offset},()=>'<span class="sv-calendar-empty" aria-hidden="true"></span>');
 for(let d=1;d<=count;d++){
  const date=month+'-'+String(d).padStart(2,'0');
  const endpoint=date===s.arrival||date===s.departure;
  const between=validDate(s.arrival)&&validDate(s.departure)&&date>s.arrival&&date<s.departure;
  const cls='sv-calendar-day'+(endpoint?' sv-calendar-selected':'')+(between?' sv-calendar-between':'');
  const valid=pick==='arrival'||(date>s.arrival&&date<=addDays(s.arrival,30));
  const href=pick==='arrival'?calendarLink(s,month,'departure',date,''):url({...s,departure:date},s.preferred?.id);
  dayCells.push(valid?'<a class="'+cls+'" href="'+e(href)+'" aria-label="'+e((pick==='arrival'?'Choose check-in ':'Choose check-out ')+displayDate(date))+'"'+(endpoint?' aria-current="date"':'')+'>'+d+'</a>':'<span class="'+cls+' sv-calendar-disabled" aria-disabled="true">'+d+'</span>');
 }
 const arrow=(v,label,symbol)=>safeMonth(v)?'<a href="'+e(calendarLink(s,v,pick))+'" aria-label="'+label+'">'+symbol+'</a>':'<span aria-hidden="true">'+symbol+'</span>';
 return '<details id="reserve-calendar" class="sv-reserve-calendar"'+(q.has('calendar')||q.has('pick')?' open':'')+'><summary>Choose dates on a calendar</summary><div class="sv-calendar-toolbar">'+arrow(previous,'Previous month','‹')+'<strong>'+e(monthLabel.format(first))+'</strong>'+arrow(next,'Next month','›')+'</div><div class="mj-calendar-selection"><div><small>CHECK-IN</small><strong>'+e(displayDate(s.arrival))+'</strong></div><div><small>CHECK-OUT</small><strong>'+e(displayDate(s.departure))+'</strong></div><a href="'+e(calendarLink(s,month,'arrival'))+'">Choose check-in</a>'+(validDate(s.arrival)?'<a href="'+e(calendarLink(s,s.arrival.slice(0,7),'departure'))+'">Choose check-out</a>':'')+'</div><p class="sv-calendar-mode">'+(pick==='departure'?'Choose check-out · 1–30 nights after check-in':'Choose check-in · sample dates only')+'</p><div class="sv-calendar-grid">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>'<span class="sv-calendar-weekday">'+x+'</span>').join('')+dayCells.join('')+'</div><p class="ga-note">Calendar selects dates only. It does not show live room availability.</p></details>';
}
function staySummary(s){
 return '<div class="sv-stay-summary"><div><small>CHECK-IN</small><strong>'+e(displayDate(s.arrival))+'</strong></div><div><small>CHECK-OUT</small><strong>'+e(displayDate(s.departure))+'</strong></div><div><small>YOUR STAY</small><strong>'+s.nights+' night'+(s.nights===1?'':'s')+' · '+s.guests+' guest'+(s.guests===1?'':'s')+'</strong></div><a class="ga-link" href="'+e(url(s,s.preferred?.id,'dates'))+'#reserve-dates">Edit dates ↗</a></div>';
}
function compareRooms(s){
 return '<details class="sv-room-comparison"><summary>Compare all three room categories</summary><div class="sv-room-comparison-grid">'+rooms.map(r=>'<article><h3>'+e(r.name)+'</h3><dl><div><dt>Space</dt><dd>'+e(r.area)+'</dd></div><div><dt>Capacity</dt><dd>'+r.capacity+'</dd></div><div><dt>Nightly sample</dt><dd>'+usd(r.rate)+'</dd></div><div><dt>Stay sample</dt><dd>'+usd(r.rate*s.nights)+'</dd></div></dl>'+(s.guests<=r.capacity?'<a class="ga-button" href="'+e(url(s,r.id))+'">Select room ↗</a>':'<p class="ga-note">Not suitable for '+s.guests+' guests.</p>')+'</article>').join('')+'</div><p class="ga-note">Sample categories only; suitability is based on party size, not inventory.</p></details>';
}
export function renderReserveExperience(query=''){
 const s=reservePreview(query),step=['dates','rooms','review'].indexOf(s.stage),q=new URLSearchParams(query);
 const choosingDeparture=q.get('pick')==='departure'&&validDate(s.arrival)&&!s.departure;
 const form=s.stage==='dates'?'<section id="reserve-dates" class="sv-reserve-dates"><div class="sv-reserve-form-heading"><p class="ga-index">THE RESERVATION EXPERIENCE</p><h2>Begin your stay.</h2></div>'+renderReserveForm(s)+renderReserveCalendar(s,query)+(!s.submitted?renderReserveScenarios():'')+'</section>':'';
 let result=s.submitted&&!s.valid&&!choosingDeparture?'<p class="reserve-alert" role="alert">Choose valid dates in order, a stay of 1–30 nights and 1–6 guests.</p>':'';
 if(s.invalidSelection)result+='<p class="reserve-alert" role="alert">Please choose a room suitable for your party.</p>';
 if(s.stage==='dates'&&s.preferred)result+='<p class="im-reserve-retained">Preferred category: <strong>'+e(s.preferred.name)+'</strong>. Suitability and sample total will be checked again after updating your dates.</p>';
 if(s.stage==='dates')result+='<div class="magnum-reserve-welcome"><div>'+royalePhoto('suite',{width:1000})+'</div><div><p class="ga-index">A CONSIDERED STAY</p><h2>Choose the space that feels like yours.</h2><p>Start with your dates to compare three fictional room categories, their capacity and illustrative prices.</p><ul>'+rooms.map(r=>'<li><span>'+e(r.name)+'</span><strong>'+usd(r.rate)+' / night</strong></li>').join('')+'</ul></div></div>';
 if(s.stage==='rooms')result+=staySummary(s)+'<div class="sv-reserve-section-title"><p class="ga-index">STEP 02 / ACCOMMODATION</p><h2 class="reserve-heading">Make yourself at home.</h2><p>'+s.eligible.length+' sample '+(s.eligible.length===1?'category fits':'categories fit')+' your party. No live availability is checked.</p></div>'+compareRooms(s)+'<div class="reserve-rooms">'+s.eligible.map(r=>'<article class="reserve-room">'+art(r)+'<div class="reserve-copy"><p class="ga-index">IVORY HOUSE / SAMPLE CATEGORY</p><h3>'+e(r.name)+'</h3><p>'+e(r.description)+'</p>'+(s.selected?.id===r.id?'<p class="im-reserve-retained">Previously selected category</p>':'')+'<div class="sv-room-facts"><span>'+e(r.area)+' · floor area</span><span>Up to '+r.capacity+' guests</span></div><div class="sv-room-price"><div><small>PER NIGHT / SAMPLE</small><strong>'+usd(r.rate)+'</strong></div><div><small>'+s.nights+' NIGHT'+(s.nights===1?'':'S')+' / SAMPLE TOTAL</small><strong>'+usd(r.rate*s.nights)+'</strong></div></div><a class="ga-button" href="'+e(url(s,r.id))+'">Select room ↗</a></div></article>').join('')+'</div><p class="ga-note">No inquiry was sent, no room is reserved and no price is confirmed.</p>';
 if(s.stage==='review')result+=staySummary(s)+'<div class="reserve-review"><article>'+art(s.selected)+'<div class="sv-reserve-selected"><p class="ga-index">YOUR SELECTION</p><h2>'+e(s.selected.name)+'</h2><p>'+e(s.selected.description)+'</p><div class="sv-room-facts"><span>'+e(s.selected.area)+'</span><span>Up to '+s.selected.capacity+' guests</span></div><p>'+e(s.arrival)+' — '+e(s.departure)+' · '+s.guests+' guests</p><a class="ga-link" href="'+e(url(s,s.selected.id,'rooms'))+'">Change room ↗</a></div></article><aside><p class="ga-index">YOUR STAY SUMMARY</p><h2>Review your stay.</h2><dl><div><dt>Nightly sample rate</dt><dd>'+usd(s.selected.rate)+'</dd></div><div><dt>Nights</dt><dd>'+s.nights+'</dd></div><div><dt>Accommodation calculation</dt><dd>'+usd(s.selected.rate)+' × '+s.nights+'</dd></div><div class="sv-reserve-total"><dt>Illustrative total · USD</dt><dd>'+usd(s.total)+'</dd></div></dl><div class="magnum-payment-note"><p class="ga-index">PAYMENT EXAMPLE</p><h3>Pay at the hotel</h3><p>Illustrative cash-on-arrival option. No payment is collected. Taxes, extras and cancellation terms are not modeled.</p></div><div class="reserve-disclosure" role="status"><strong>Preview complete.</strong><p>No inquiry was sent, no room is reserved and no price is confirmed.</p><p class="mj-review-boundary">A real hotel would need to confirm availability, taxes and terms before accepting a reservation.</p></div><a class="ga-button" href="/experience">Explore ATELVIAN ↗</a><a class="ga-link mj-reserve-restart" href="/booking-demo#reserve-dates">Start a new sample stay ↗</a></aside></div>';
 const lowest=s.valid&&s.eligible.length?Math.min(...s.eligible.map(r=>r.rate*s.nights)):null;
 const quote=s.stage==='review'?s.total:lowest;
 const summary=s.stage==='dates'?'':'<div class="im-reserve-quote"><div><small>'+(s.stage==='review'?'ILLUSTRATIVE TOTAL · USD':'SAMPLE STAY FROM · USD')+'</small><strong>'+usd(quote)+'</strong><span>'+s.nights+' night'+(s.nights===1?'':'s')+' · '+s.guests+' guest'+(s.guests===1?'':'s')+'</span></div><a class="ga-button" href="'+e(s.stage==='review'?url(s,s.selected.id,'rooms')+'#reserve-content':url(s,s.preferred?.id,'dates')+'#reserve-dates')+'">'+(s.stage==='review'?'Change room':'Edit stay')+' ↗</a></div>';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Ivory House · Premium Reserve</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival reserve-page magnum-reserve-page sovereign-reserve-page im-reserve-page" data-reserve-stage="'+e(s.stage)+'"><header class="reserve-header"><a href="/demo/ivory-house" class="ga-wordmark">IVORY HOUSE</a><a href="/experience" class="ga-link">ATELVIAN Experience</a></header><main><section class="reserve-shell"><div class="sv-reserve-hero">'+royalePhoto('lounge',{width:1600,eager:true})+'<div><p class="ga-kicker">ATELVIAN PREMIUM RESERVE · FICTIONAL HOTEL</p><h1>Find your perfect stay.</h1><p>Experience the hotel-branded reservation journey. Sample rooms and prices only; no live inventory.</p></div></div><ol class="reserve-progress" aria-label="Reservation steps">'+['Your stay','Choose a room','Review your stay'].map((x,i)=>'<li'+(i===step?' aria-current="step"':'')+'><span>0'+(i+1)+'</span> '+(i<step?'<a href="'+e(url(s,s.preferred?.id,i===0?'dates':'rooms'))+'">'+x+'</a>':x)+'</li>').join('')+'</ol><div id="reserve-content" class="im-reserve-content">'+form+result+'</div>'+summary+'</section></main><footer>ATELVIAN · Product experience · No personal details or payment required.</footer></body></html>';
}
