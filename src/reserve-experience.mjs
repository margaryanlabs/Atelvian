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
 const editing=q.get('step')==='dates'||['arrival','departure'].includes(q.get('pick'));
 const stage=!valid||editing?'dates':selected&&q.get('step')!=='rooms'?'review':'rooms';
 return {arrival,departure,guests,nights,submitted,valid,eligible,selected,preferred,stage,total:selected?selected.rate*nights:null,invalidSelection:valid&&q.has('room')&&!selected};
}
const url=(s,r,step)=>'/booking-demo?'+new URLSearchParams({arrival:s.arrival,departure:s.departure,guests:String(s.guests),...(r?{room:r}:{}),...(step?{step}:{})}).toString();
const art=(r,eager=false)=>royalePhoto(reserveRoomPhoto(r.id),{width:1000,eager});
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
function renderReserveScenarios(){return '<section class="mj-reserve-scenarios"><h2>Or try a sample stay</h2><div>'+reserveScenarios().map(s=>'<a href="'+e(url(s,null,'rooms')+'#reserve-content')+'"><strong>'+e(s.label)+'</strong><span>'+s.nights+' nights · '+s.guests+' guests</span><span>'+e(displayDate(s.arrival))+' – '+e(displayDate(s.departure))+'</span></a>').join('')+'</div><p class="ga-note">Examples only, beginning seven days from the current UTC date. No availability has been checked.</p></section>';}
function fieldError(s){
 if(!Number.isInteger(s.guests)||s.guests<1||s.guests>6)
  return ['guests','Choose between 1 and 6 guests.'];
 if(!validDate(s.arrival))return ['arrival','Enter a valid check-in date.'];
 if(!validDate(s.departure))return ['departure','Enter a valid check-out date.'];
 if(s.nights<=0)return ['departure','Check-out must be after check-in. Choose at least one night.'];
 if(s.nights>30)return ['departure','This sample stay is limited to 30 nights. Choose an earlier check-out.'];
}

export function renderReserveForm(s=reservePreview(),{landing=false,error}={}){
 const options=[1,2,3,4,5,6].map(n=>'<option value="'+n+'"'+(s.guests===n?' selected':'')+'>'+n+' guest'+(n===1?'':'s')+'</option>').join('');
 const invalid=key=>error?.[0]===key?' aria-invalid="true" aria-describedby="reserve-error"':'';
 const field=(key,label)=>`<label><span>${label}</span><input type="date" name="${key}" aria-label="${label}" required value="${validDate(s[key])?s[key]:''}"${invalid(key)}></label>`;
 return `<form class="${landing?'r2-reserve-form':'reserve-search'} sovereign-reserve-form" method="get" action="/booking-demo">
  ${field('arrival','Check-in')}${field('departure','Check-out')}
  <label><span>Guests</span><select name="guests" aria-label="Guests"${invalid('guests')}>${options}</select></label>
  ${!landing&&s.preferred?'<input type="hidden" name="room" value="'+e(s.preferred.id)+'">':''}
  <button class="ga-button">${landing?'Explore sample rooms':s.preferred?'Update stay':'Explore rooms'} <span aria-hidden="true">→</span></button>
  ${landing?'':'<button class="reserve-calendar-toggle" name="pick" value="arrival" formaction="/booking-demo#reserve-calendar" formnovalidate>Choose dates on a calendar</button>'}
 </form>`;
}
function calendarLink(s,month,pick,arrival=s.arrival,departure=s.departure){
 return '/booking-demo?'+new URLSearchParams({arrival:validDate(arrival)?arrival:'',departure:validDate(departure)?departure:'',guests:String(s.guests),...(s.preferred?{room:s.preferred.id}:{}),step:'dates',calendar:month,pick}).toString()+'#reserve-calendar';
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
  const endpoint=date===s.arrival?'Check-in':date===s.departure?'Check-out':'';
  const between=validDate(s.arrival)&&validDate(s.departure)&&date>s.arrival&&date<s.departure;
  const cls='sv-calendar-day'+(endpoint?' sv-calendar-selected':'')+(between?' sv-calendar-between':'');
  const valid=pick==='arrival'||(date>s.arrival&&date<=addDays(s.arrival,30));
  const href=pick==='arrival'?calendarLink(s,month,'departure',date,''):url({...s,departure:date},s.preferred?.id)+'#reserve-content';
  dayCells.push(valid?'<a class="'+cls+'" href="'+e(href)+'" aria-label="'+e((pick==='arrival'?'Choose check-in ':'Choose check-out ')+displayDate(date)+(endpoint?', '+endpoint+' selected':between?', within stay':''))+'">'+d+'</a>':'<span class="'+cls+' sv-calendar-disabled" aria-disabled="true"'+(endpoint?' aria-label="'+endpoint+' selected, '+e(displayDate(date))+'"':'')+'>'+d+'</span>');
 }
 const arrow=(v,label,symbol)=>safeMonth(v)?'<a href="'+e(calendarLink(s,v,pick))+'" aria-label="'+label+'">'+symbol+'</a>':'<span aria-hidden="true">'+symbol+'</span>';
 const party=[1,2,3,4,5,6].map(guests=>`<a href="${e(calendarLink({...s,guests},month,pick))}" aria-label="${guests} guest${guests===1?'':'s'}"${guests===s.guests?' aria-current="true"':''}>${guests}</a>`).join('');
 return `<details id="reserve-calendar" class="sv-reserve-calendar" open>
  <summary>Choose dates on a calendar</summary>
  <div class="reserve-calendar-layout">
   <div>
    <div class="mj-calendar-selection">
     ${['arrival','departure'].map((key,i)=>{
      const label=i?'check-out':'check-in';
      const value=displayDate(s[key]);
      if(i&&!validDate(s.arrival))return '<div><small>CHECK-OUT</small><strong>'+value+'</strong></div>';
      const target=validDate(s[key])?s[key].slice(0,7):month;
      return `<a href="${e(calendarLink(s,target,key))}" aria-label="Choose ${label}, ${value}"${pick===key?' aria-current="true"':''}><small>${label.toUpperCase()}</small><strong>${value}</strong></a>`;
     }).join('')}
    </div>
    <nav class="reserve-party" aria-label="Number of guests"><strong>Guests</strong>${party}</nav>
    <p class="sv-calendar-mode">${pick==='departure'?'Choose check-out · 1–30 nights after check-in':'Choose check-in · sample dates only'}</p>
    <a href="${e(url(s,s.preferred?.id,'dates'))}#reserve-dates">Enter dates manually</a>
   </div>
   <div>
    <div class="sv-calendar-toolbar">${arrow(previous,'Previous month','‹')}<strong>${e(monthLabel.format(first))}</strong>${arrow(next,'Next month','›')}</div>
    <div class="sv-calendar-grid">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>'<span class="sv-calendar-weekday">'+x+'</span>').join('')}${dayCells.join('')}</div>
    <p class="ga-note">Calendar selects dates only. It does not show live room availability.</p>
   </div>
  </div>
 </details>`;
}
const countLabel=(n,unit)=>n+' '+unit+(n===1?'':'s');
function staySummary(s){
 const review=s.stage==='review';
 const quote=review?s.total:Math.min(...s.eligible.map(r=>r.rate*s.nights));
 return `<section class="sv-stay-summary" aria-label="Stay details">
  <div><small>CHECK-IN</small><strong>${displayDate(s.arrival)}</strong></div>
  <div><small>CHECK-OUT</small><strong>${displayDate(s.departure)}</strong></div>
  <div><small>YOUR STAY</small><strong>${countLabel(s.nights,'night')} · ${countLabel(s.guests,'guest')}</strong></div>
  <div class="im-reserve-quote"><small>${review?'ILLUSTRATIVE TOTAL · USD':'SAMPLE STAY FROM · USD'}</small><strong>${usd(quote)}</strong></div>
  <a class="ga-link" href="${e(url(s,s.preferred?.id,'dates'))}#reserve-dates">Edit dates and guests</a>
 </section>`;
}
const choose=(s,r)=>`<a class="ga-button" href="${e(url(s,r.id))}#reserve-content" aria-label="Select room · ${e(r.name)}">Select room <span aria-hidden="true">→</span></a>`;
function compareRooms(s){
 return '<details class="sv-room-comparison"><summary>Compare all three room categories</summary><div class="sv-room-comparison-grid">'+rooms.map(r=>'<article><h3>'+e(r.name)+'</h3><dl><div><dt>Space</dt><dd>'+e(r.area)+'</dd></div><div><dt>Capacity</dt><dd>'+r.capacity+'</dd></div><div><dt>Nightly sample</dt><dd>'+usd(r.rate)+'</dd></div><div><dt>Stay sample</dt><dd>'+usd(r.rate*s.nights)+'</dd></div></dl>'+(s.guests<=r.capacity?choose(s,r):'<p class="ga-note">Not suitable for '+s.guests+' guests.</p>')+'</article>').join('')+'</div><p class="ga-note">Sample categories only; suitability is based on party size, not inventory.</p></details>';
}
function dates(s,query){
 const q=new URLSearchParams(query);
 const calendar=q.has('calendar')||q.has('pick');
 const error=!calendar&&s.submitted&&!s.valid&&(s.arrival||s.departure||q.get('step')!=='dates')?fieldError(s):null;
 const retained=s.preferred?`<p class="im-reserve-retained">Preferred category: <strong>${e(s.preferred.name)}</strong>. We’ll check capacity and recalculate your sample total when you update the stay.</p>`:'';
 const manual=`${error?`<p class="reserve-alert" id="reserve-error" role="alert">${error[1]}</p>`:''}
  ${renderReserveForm(s,{error})}`;
 return `<section id="reserve-dates" class="sv-reserve-dates">
  ${retained}
  ${calendar?renderReserveCalendar(s,query):manual}
 </section>
 ${!calendar&&!s.submitted?renderReserveScenarios():''}
 <div class="magnum-reserve-welcome">
  <div>${royalePhoto('suite',{width:1000})}</div>
  <div><p class="ga-index">IVORY HOUSE · ACCOMMODATION</p><h2>Rooms &amp; suites</h2>
   <p>Select a preferred category. Sample nightly rates in USD.</p>
   <ul>${rooms.map(r=>`<li><a href="${e(url(s,r.id,'dates'))}#reserve-dates"${s.preferred===r?' aria-current="true"':''}>${e(r.name)}</a><strong>${usd(r.rate)} / night</strong></li>`).join('')}</ul>
  </div>
 </div>`;
}
const roomDetails=r=>`<p>${e(r.description)}</p><div class="sv-room-facts"><span>${e(r.area)}</span><span>Up to ${r.capacity} guests</span></div>`;

function accommodation(s){
 const n=s.eligible.length;
 return `${s.invalidSelection?'<p class="reserve-alert" role="alert">Please choose a room suitable for your party.</p>':''}
  <div class="reserve-comparison-heading">
   <p>${n} sample ${n===1?'category fits':'categories fit'} your party. No live availability is checked.</p>
   ${compareRooms(s)}
  </div>
  <div class="reserve-rooms" data-count="${n}">
   ${s.eligible.map((r,i)=>`<article class="reserve-room"${s.selected===r?' data-selected="true"':''}>
    ${art(r,i===0)}
    <div class="reserve-copy">
     ${s.selected===r?'<p class="im-reserve-retained">Previously selected category</p>':''}
     <h2>${e(r.name)}</h2>${roomDetails(r)}
     <div class="sv-room-price">
      <div><small>Nightly rate</small><strong>${usd(r.rate)}</strong></div>
      <div><small>${countLabel(s.nights,'night')} · USD</small><strong>${usd(r.rate*s.nights)}</strong></div>
     </div>
     ${choose(s,r)}
    </div>
   </article>`).join('')}
  </div>
  <p class="ga-note">No inquiry was sent, no room is reserved and no price is confirmed.</p>`;
}

function review(s){
 const r=s.selected;
 return `<div class="reserve-review">
  <article>${art(r,true)}
   <div class="sv-reserve-selected">
    <p class="ga-index">YOUR SELECTION</p><h2>${e(r.name)}</h2>${roomDetails(r)}
    <a class="ga-link" href="${e(url(s,r.id,'rooms'))}#reserve-content">Change room</a>
   </div>
  </article>
  <aside>
   <h2>Stay summary</h2>
   <dl>
    <div><dt>Nightly sample rate</dt><dd>${usd(r.rate)}</dd></div>
    <div><dt>Nights</dt><dd>${s.nights}</dd></div>
    <div><dt>Accommodation calculation</dt><dd>${usd(r.rate)} × ${s.nights}</dd></div>
    <div class="sv-reserve-total"><dt>Illustrative total · USD</dt><dd>${usd(s.total)}</dd></div>
   </dl>
   <div class="magnum-payment-note"><h3>Pay at the hotel</h3><p>Illustrative cash-on-arrival option. No payment is collected. Taxes, extras and cancellation terms are not modeled.</p></div>
   <div class="reserve-disclosure" role="status"><strong>Preview complete.</strong><p>No inquiry was sent, no room is reserved and no price is confirmed.</p><p class="mj-review-boundary">A real hotel would need to confirm availability, taxes and terms before accepting a reservation.</p></div>
   <a class="ga-button" href="/experience">Explore ATELVIAN</a>
   <a class="ga-link mj-reserve-restart" href="/booking-demo#reserve-dates">Start a new sample stay</a>
  </aside>
 </div>`;
}

export function renderReserveExperience(query=''){
 const s=reservePreview(query);
 const steps=['dates','rooms','review'],step=steps.indexOf(s.stage);
 const title=['Find your perfect stay.','Choose your room.','Review your stay.'][step];
 const progress=steps.map((key,i)=>{
  const label=['Dates','Rooms','Review'][i];
  const href=url(s,s.preferred?.id,key)+(i===0?'#reserve-dates':'#reserve-content');
  return `<li${i===step?' aria-current="step"':''}><span>0${i+1}</span>${i<step?`<a href="${e(href)}">${label}</a>`:label}</li>`;
 }).join('');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title} · Ivory House · Premium Reserve</title><link rel="stylesheet" href="/styles.css"></head>
 <body class="grand-arrival reserve-page magnum-reserve-page sovereign-reserve-page im-reserve-page ux-reserve" data-reserve-stage="${s.stage}">
 <header class="reserve-header"><a href="/demo/ivory-house" class="ga-wordmark">IVORY HOUSE</a><a href="/experience" class="ga-link">ATELVIAN Experience</a></header>
 <main><section class="reserve-shell">
  <ol class="reserve-progress" aria-label="Reservation steps">${progress}</ol>
  <div id="reserve-content" class="im-reserve-content">
   <div class="reserve-intro">
    ${step===0?royalePhoto('lounge',{width:1600,eager:true}):''}
    <div><p class="ga-kicker">PREMIUM RESERVE · FICTIONAL HOTEL</p><h1>${title}</h1>
    ${step===0?'<p>Explore a sample stay of 1–30 nights. No live booking or payment.</p>':''}</div>
   </div>
   ${step===0?dates(s,query):staySummary(s)+(step===1?accommodation(s):review(s))}
  </div>
 </section></main><footer>ATELVIAN · Product experience · No personal details or payment required.</footer>
 </body></html>`;
}
