import {professionalOffer} from './public-offers.mjs';
import {collections} from './collections.mjs';
import {renderCommercialFlagship} from './commercial-experience.mjs';
import {renderReserveExperience} from './reserve-experience.mjs';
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
 return {rooms,occupancy,adr,otaShare,shift,commission,revenue,shifted,saving,net:saving-professionalOffer.monthly};
}
const currency=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const field=(name,label,value,min,max)=>'<label>'+label+'<input type="number" required name="'+name+'" value="'+e(value)+'" min="'+min+'" max="'+max+'" step="any"></label>';
export function directEconomics(input={}){
 const r=estimateROI(input),otaBefore=r.revenue*r.otaShare/100,otaAfter=otaBefore-r.shifted;
 const directBefore=100-r.otaShare,directAfter=directBefore+r.otaShare*r.shift/100;
 const maximumSaving=otaBefore*r.commission/100;
 const monthlyBreakEvenShift=maximumSaving>0&&professionalOffer.monthly<=maximumSaving?professionalOffer.monthly/maximumSaving*100:null;
 const firstYearBreakEvenShift=maximumSaving>0&&professionalOffer.monthly+professionalOffer.setup/12<=maximumSaving?(49+499/12)/maximumSaving*100:null;
 return {...r,otaBefore,otaAfter,directBefore,directAfter,commissionBefore:otaBefore*r.commission/100,commissionAfter:otaAfter*r.commission/100,monthlyBreakEvenShift,firstYearBreakEvenShift,annualNet:r.net*12,firstYearNet:r.net*12-professionalOffer.setup,paybackMonths:r.net>0?professionalOffer.setup/r.net:null};
}
const percent=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:1}).format(n)+'%';
const shareMeter=(label,n)=>'<div class="magnum-share"><div><span>'+e(label)+'</span><strong>'+percent(n)+'</strong></div><meter min="0" max="100" value="'+e(n)+'" aria-label="'+e(label)+'"></meter></div>';
export function renderROI(query='',anchor='l16'){
 const r=directEconomics(Object.fromEntries(new URLSearchParams(query)));
 const summary=anchor==='l16'?'<div class="r2-economics-summary"><article><small>Estimated monthly room revenue</small><strong>'+currency(r.revenue)+'</strong></article><article><small>RevPAR · scenario</small><strong>'+currency(r.adr*r.occupancy/100)+'</strong></article><article><small>Shifted booking value</small><strong>'+currency(r.shifted)+'</strong></article></div>':'';
 const comparison='<div class="magnum-share-comparison">'+shareMeter('Direct share · current scenario',r.directBefore)+shareMeter('Direct share · modeled scenario',r.directAfter)+'</div><dl class="magnum-roi-breakdown"><div><dt>Current modeled OTA commission / month</dt><dd>'+currency(r.commissionBefore)+'</dd></div><div><dt>Modeled OTA commission after shift / month</dt><dd>'+currency(r.commissionAfter)+'</dd></div><div><dt>Net monthly saving after </dt><dd>'+currency(r.net)+'</dd></div><div><dt>First-year net after  and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: .</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After : '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription</dt><dd>'+currency(r.net)+'</dd></div><div><dt>First-year net after $499 setup and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $499 setup + $49/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After $49 subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription</dt><dd>'+currency(r.net)+'</dd></div><div><dt>First-year net after $499 setup and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $499 setup + $49/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After : '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.setup+' setup and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $499 setup + $49/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After : '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription</dt><dd>'+currency(r.net)+'</dd></div><div><dt>First-year net after $499 setup and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $499 setup + $49/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After $49 subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription</dt><dd>'+currency(r.net)+'</dd></div><div><dt>First-year net after $499 setup and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $499 setup + $49/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After : '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.setup+' setup + .</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After : '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription</dt><dd>'+currency(r.net)+'</dd></div><div><dt>First-year net after $499 setup and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $499 setup + $49/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After $49 subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription</dt><dd>'+currency(r.net)+'</dd></div><div><dt>First-year net after $499 setup and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $499 setup + $49/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After : '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.setup+' setup and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $499 setup + $49/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After : '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription</dt><dd>'+currency(r.net)+'</dd></div><div><dt>First-year net after $499 setup and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $499 setup + $49/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After $49 subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription</dt><dd>'+currency(r.net)+'</dd></div><div><dt>First-year net after $499 setup and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $499 setup + $49/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After : '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+'/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After : '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription</dt><dd>'+currency(r.net)+'</dd></div><div><dt>First-year net after $499 setup and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $499 setup + $49/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After $49 subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription</dt><dd>'+currency(r.net)+'</dd></div><div><dt>First-year net after $499 setup and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $499 setup + $49/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After : '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.setup+' setup and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $499 setup + $49/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After : '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription</dt><dd>'+currency(r.net)+'</dd></div><div><dt>First-year net after $499 setup and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $499 setup + $49/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After $49 subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription</dt><dd>'+currency(r.net)+'</dd></div><div><dt>First-year net after $499 setup and subscription</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup and subscription over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission; excludes other costs.</p></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $499 setup + $49/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After : '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
+professionalOffer.monthly+' subscription: '+currency(r.net)+'</p>'+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Excludes marketing, taxes, refunds and payment fees. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>';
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
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
