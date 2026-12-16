// Fictional reservation experience; never writes bookings or collects personal information.
import {royalePhoto} from './collections-royale.mjs';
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
 const selected=eligible.find(r=>r.id===q.get('room'))??null;
 return {arrival,departure,guests,nights,submitted,valid,eligible,selected,stage:!valid?'dates':selected?'review':'rooms',total:selected?selected.rate*nights:null,invalidSelection:valid&&q.has('room')&&!selected};
}
const url=(s,r)=>'/booking-demo?'+new URLSearchParams({arrival:s.arrival,departure:s.departure,guests:String(s.guests),...(r?{room:r}:{})}).toString();
const art=r=>royalePhoto(r.id==='terrace'?'sea':r.id==='residence'?'lounge':'suite',{width:1000});
export function reserveCatalog(){return rooms;}
export function renderReserveExperience(query=''){
 const s=reservePreview(query),step=['dates','rooms','review'].indexOf(s.stage);
 const form='<form class="reserve-search" action="/booking-demo" method="get"><label>Check-in<input type="date" name="arrival" required value="'+e(validDate(s.arrival)?s.arrival:'')+'"></label><label>Check-out<input type="date" name="departure" required value="'+e(validDate(s.departure)?s.departure:'')+'"></label><label>Guests<select name="guests">'+[1,2,3,4,5,6].map(n=>'<option value="'+n+'"'+(s.guests===n?' selected':'')+'>'+n+' guest'+(n===1?'':'s')+'</option>').join('')+'</select></label><button class="ga-button">Explore rooms ↗</button></form>';
 let result=s.submitted&&!s.valid?'<p class="reserve-alert" role="alert">Choose valid dates in order, a stay of 1–30 nights and 1–6 guests.</p>':'';
 if(s.invalidSelection)result+='<p class="reserve-alert" role="alert">Please choose a room suitable for your party.</p>';
 if(s.stage==='dates'&&!s.submitted)result+='<div class="magnum-reserve-welcome"><div>'+royalePhoto('suite',{width:1000})+'</div><div><p class="ga-index">A CONSIDERED STAY</p><h2>Choose the space that feels like yours.</h2><p>Start with your dates to compare three fictional room categories, their capacity and illustrative prices.</p><ul>'+rooms.map(r=>'<li><span>'+e(r.name)+'</span><strong>'+usd(r.rate)+' / night</strong></li>').join('')+'</ul></div></div>';
 if(s.stage==='rooms')result+='<h2 class="reserve-heading">Make yourself at home.</h2><p>'+s.nights+' night'+(s.nights===1?'':'s')+' · '+s.guests+' guest'+(s.guests===1?'':'s')+'</p><div class="reserve-rooms">'+s.eligible.map(r=>'<article class="reserve-room">'+art(r)+'<div class="reserve-copy"><p class="ga-index">'+e(r.area)+' · Up to '+r.capacity+' guests</p><h3>'+e(r.name)+'</h3><p>'+e(r.description)+'</p><strong>'+usd(r.rate)+' <small>per night · sample rate</small></strong><p>'+usd(r.rate*s.nights)+' for '+s.nights+' night'+(s.nights===1?'':'s')+'</p><a class="ga-button" href="'+e(url(s,r.id))+'">Select room ↗</a></div></article>').join('')+'</div><p class="ga-note">No inquiry was sent, no room is reserved and no price is confirmed.</p>';
 if(s.stage==='review')result+='<div class="reserve-review"><article>'+art(s.selected)+'<p class="ga-index">YOUR SELECTION</p><h2>'+e(s.selected.name)+'</h2><p>'+e(s.arrival)+' — '+e(s.departure)+' · '+s.guests+' guests</p><a class="ga-link" href="'+e(url(s))+'">Change room ↗</a></article><aside><p class="ga-index">YOUR STAY SUMMARY</p><h2>Review your stay.</h2><dl><div><dt>Nightly sample rate</dt><dd>'+usd(s.selected.rate)+'</dd></div><div><dt>Nights</dt><dd>'+s.nights+'</dd></div><div><dt>Illustrative total</dt><dd>'+usd(s.total)+'</dd></div></dl><div class="magnum-payment-note"><p class="ga-index">PAYMENT EXAMPLE</p><h3>Pay at the hotel</h3><p>Illustrative cash-on-arrival option. No payment is collected. Taxes, extras and cancellation terms are not modeled.</p></div><div class="reserve-disclosure" role="status"><strong>Preview complete.</strong><p>No inquiry was sent, no room is reserved and no price is confirmed.</p></div><a class="ga-button" href="/experience">Explore ATELVIAN ↗</a></aside></div>';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Ivory House · Premium Reserve</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival reserve-page magnum-reserve-page"><header class="reserve-header"><a href="/demo/ivory-house" class="ga-wordmark">IVORY HOUSE</a><a href="/experience" class="ga-link">ATELVIAN Experience</a></header><main><section class="reserve-shell"><p class="ga-kicker">ATELVIAN PREMIUM RESERVE · FICTIONAL HOTEL</p><h1>Find your perfect stay.</h1><p>Experience the hotel-branded reservation journey. Sample rooms and prices only; no live inventory.</p><ol class="reserve-progress" aria-label="Reservation steps">'+['Your stay','Choose a room','Review your stay'].map((x,i)=>'<li'+(i===step?' aria-current="step"':'')+'><span>0'+(i+1)+'</span> '+x+'</li>').join('')+'</ol>'+form+result+'</section></main><footer>ATELVIAN · Product experience · No personal details or payment required.</footer></body></html>';
}
