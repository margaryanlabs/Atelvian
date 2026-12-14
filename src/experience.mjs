import {collections} from './collections.mjs';
import {renderCommercialFlagship} from './commercial-experience.mjs';
const e=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=(url,label)=>'<a class="text-link" href="'+e(url)+'">'+e(label)+' <span aria-hidden="true">↗</span></a>';
const scene=(id,kicker,heading,body,cls='')=>'<section id="'+id+'" class="scene '+cls+'"><p class="eyebrow">'+id.toUpperCase()+' / '+kicker+'</p><h2>'+heading+'</h2>'+body+'</section>';
const art=(cls='')=>'<div class="architectural-study '+cls+'" aria-hidden="true"><span></span><span></span><span></span></div>';
const steps=items=>'<ol class="sequence">'+items.map((x,i)=>'<li><small>0'+(i+1)+'</small><strong>'+e(x)+'</strong></li>').join('')+'</ol>';
const panel=(title,body)=>'<article class="feature-panel"><h3>'+title+'</h3><p>'+body+'</p></article>';
export function estimateROI(input={}){
 const number=(key,defaultValue,min,max)=>{const raw=input[key];const n=raw===undefined||raw===null||raw===''?defaultValue:Number(raw);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):defaultValue};
 const rooms=number('rooms',25,1,10000),occupancy=number('occupancy',70,0,100),adr=number('adr',80,0,100000),otaShare=number('otaShare',60,0,100),shift=number('shift',20,0,100),commission=number('commission',15,0,100);
 const revenue=rooms*30*occupancy/100*adr,shifted=revenue*otaShare/100*shift/100,saving=shifted*commission/100;
 return {rooms,occupancy,adr,otaShare,shift,commission,revenue,shifted,saving,net:saving-49};
}
const currency=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const field=(name,label,value,min,max)=>'<label>'+label+'<input type="number" required name="'+name+'" value="'+e(value)+'" min="'+min+'" max="'+max+'" step="any"></label>';
export function renderROI(query=''){
 const r=estimateROI(Object.fromEntries(new URLSearchParams(query)));
 return '<div class="roi-grid"><form action="/" method="get" class="roi-form">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Shift to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'<button class="cta" name="view" value="roi">Calculate estimate</button></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After $49 subscription: '+currency(r.net)+'</p><p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome.</p></div></div>';
}
export function renderFlagship(query=''){ return renderCommercialFlagship(query,collections,renderROI); }
export function renderGuestDemo(query=''){
 const q=new URLSearchParams(query),index=Math.max(0,Math.min(4,Number(q.get('step'))||0));const current=Math.floor(index);
 const service=['cleaning','towels','maintenance'].includes(q.get('service'))?q.get('service'):'cleaning';
 const stages=['Request received','Assigned','In progress','Completed','Guest informed'];
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Guest service demo</title><link rel="stylesheet" href="/styles.css"></head><body><header><a href="/" class="wordmark">ATELVIAN</a><span>SIMULATION</span></header><main><section class="guest-demo"><p class="eyebrow">FICTIONAL HOTEL / NO REQUEST SENT</p><h1>My stay.</h1><p>Choose a service and simulate its progress. This does not contact a real hotel.</p><form method="get" action="/guest-demo"><label>Service<select name="service">'+['cleaning','towels','maintenance'].map(s=>'<option'+(s===service?' selected':'')+'>'+s+'</option>').join('')+'</select></label><input type="hidden" name="step" value="0"><button class="cta">Start scenario</button></form><h2>'+e(service)+'</h2><ol class="service-track">'+stages.map((s,i)=>'<li class="'+(i<=current?'done':'pending')+'">'+e(s)+'</li>').join('')+'</ol>'+(current<4?'<a class="cta" href="/guest-demo?service='+service+'&amp;step='+(current+1)+'">Simulate next status</a>':'<a href="/guest-demo">Restart simulation</a>')+'</section></main></body></html>';
}
export function bookingScenario(query=''){
 const q=new URLSearchParams(query),arrival=q.get('arrival')??'',departure=q.get('departure')??'';
 const validDate=x=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
 const guests=Number(q.get('guests')??2);const valid=validDate(arrival)&&validDate(departure)&&departure>arrival&&Number.isInteger(guests)&&guests>=1&&guests<=6;
 return {arrival,departure,guests,valid,submitted:q.has('arrival')};
}
export function renderBookingDemo(query=''){
 const r=bookingScenario(query);
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Direct Reserve demo</title><link rel="stylesheet" href="/styles.css"></head><body><header><a href="/" class="wordmark">ATELVIAN</a><span>SIMULATION</span></header><main><section class="guest-demo"><p class="eyebrow">DIRECT RESERVE / FICTIONAL PROPERTY</p><h1>Plan a stay.</h1><p>No availability or payment provider is connected. Do not enter personal details.</p><form method="get" action="/booking-demo"><label>Arrival<input name="arrival" type="date" required value="'+e(r.arrival)+'"></label><label>Departure<input name="departure" type="date" required value="'+e(r.departure)+'"></label><label>Guests<input name="guests" type="number" min="1" max="6" required value="'+e(Number.isFinite(r.guests)?r.guests:2)+'"></label><button class="cta">Review inquiry scenario</button></form>'+(r.submitted?'<p role="status">'+(r.valid?'Dates accepted for demonstration. No inquiry was sent, no room is reserved and no price is confirmed.':'Choose valid dates in order and 1–6 guests.')+'</p>':'')+'</section></main></body></html>';
}
