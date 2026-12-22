import {randomUUID} from 'node:crypto';
import {stayNights} from './reservations.mjs';
import {e,isId,form,link,page,version,ref} from './unity-html.mjs';
import {ownerMoney} from './owner-command.mjs';
import {orderURL} from './stay-services.mjs';
import {qrSvg} from './qr.mjs';

const labels={inspection_required:'Inspection due',ready:'Ready',occupied:'Occupied',dirty:'Cleaning due'};
const groups={all:'All rooms',arrivals:'Arrivals today',occupied:'In house',turnover:'Turnover',ready:'Ready'};
export const deskPageSize=12;
const check=ok=>{if(!ok)throw Error('Review the room')};
const confirm=copy=>`<label class="stay-confirm"><input required type="checkbox" name="confirm" value="yes">${copy}</label>`;
const url=(path,group,n)=>path+'?view='+group+(n>1?'&page='+n:'');
function matches(r,group){
 if(group==='all')return true;
 if(group==='arrivals')return !!r.arrival;
 if(group==='turnover')return ['inspection_required','dirty'].includes(r.status);
 return r.status===group;
}
function requestForm(board,submit,values={}){
 const registered=new Set(board.rooms.map(r=>r.typeId));
 const available=board.types.filter(t=>registered.has(t.id));
 if(!available.length)return '';
 return `<details class="unity-panel" id="new-request"><summary>${values.typeId?'Change dates or party':'New reservation request'}</summary>
 <p>Record a phone call or walk-in. Review the quote and confirm availability separately at the reservation desk.</p>
 ${submit('estimate',{requestKey:values.requestKey??randomUUID()},'Check rates and availability',
  `<label>Room category<select name="typeId" required><option value="">Choose category</option>
   ${available.map(t=>`<option value="${t.id}"${values.typeId===t.id?' selected':''}>${e(t.name)} · Sleeps ${e(t.capacity)}</option>`).join('')}</select></label>
   <div class="stay-choice"><label>Arrival<input name="arrival" type="date" min="${e(board.today)}" value="${e(values.arrival??board.today)}" required></label>
   <label>Departure<input name="departure" value="${e(values.departure)}" type="date" min="${e(board.today)}" required></label></div>
   <div class="stay-choice"><label>Guests<input name="guests" value="${e(values.guests)}" type="number" min="1" max="20" required></label>
   <label>Channel<select name="channel" required><option value="">Choose channel</option><option value="walk_in"${values.channel==='walk_in'?' selected':''}>Walk-in</option><option value="direct_phone"${values.channel==='direct_phone'?' selected':''}>Phone</option></select></label></div>
   ${confirm('I checked the dates and party size with the guest.')}`)}
 </details>`;
}
function quotePage(path,board,type,f,quote,changed){
 const {arrival,departure,channel,guests,typeId,requestKey}=f;
 const {currency,total,nightly,available,review}=quote;
 const submit=(...args)=>form(path,f.csrf,...args);
 const lines=nightly.map(n=>`<div><dt>${e(n.date)}</dt><dd>${ownerMoney(n.amount,currency)}</dd></div>`).join('');
 return page('Review stay',`<div class="stay-layout desk reception desk-quote">
 <p class="ga-kicker">${e(board.name)} · ${channel==='walk_in'?'Walk-in':'Phone'}</p>
 <h1>Review stay</h1>
 ${changed?'<p role="alert">The quote changed. No new request was saved. Review the updated rates with the guest.</p>':''}
 <section class="unity-panel"><h2>${e(type.name)}</h2>
 <p>${e(arrival)} → ${e(departure)} · ${nightly.length} ${nightly.length===1?'night':'nights'} · ${guests} ${guests==='1'?'guest':'guests'}</p>
 <dl>${lines}<div><dt>Stay total</dt><dd>${ownerMoney(total,currency)}</dd></div></dl>
 <p><strong>${available===0?'No room available for the entire stay':available+' '+(available===1?'room available':'rooms available')+' for the entire stay'}</strong></p>
 <p>This request holds no room. Confirm availability separately at the reservation desk.</p>
 ${submit('request',{arrival,departure,channel,guests,typeId,requestKey,review},'Record request',
 confirm('I reviewed the nightly rates and total with the guest.'))}
 </section>${requestForm(board,submit,f)}${link(path,'Back to rooms')}</div>`);
}
function minorUnits(rate){
 check(/^(?:0|[1-9]\d{0,6})(?:[.,]\d{1,2})?$/.test(rate));
 const [amount,cents='']=rate.split(/[.,]/);
 const value=Number(amount)*100+Number(cents.padEnd(2,'0'));
 check(value<=100000000);
 return value;
}
function rateForm(board,submit,values={}){
 if(!board.manage||!board.types.length)return '';
 return `<details class="unity-panel" id="nightly-rates"><summary>${values.typeId?'Revise proposed rates':'Nightly rates'}</summary>
 <p>Choose up to 90 nights. Existing reservation quotes stay unchanged.</p>
 ${submit('rates',{},'Compare rates',
 `<label>Room category<select name="typeId" required><option value="">Choose category</option>
 ${board.types.map(t=>`<option value="${t.id}"${values.typeId===t.id?' selected':''}>${e(t.name)} · ${ownerMoney(t.rate,board.currency)} base</option>`).join('')}</select></label>
 <div class="stay-choice"><label>First night<input name="arrival" type="date" min="${e(board.today)}" value="${e(values.arrival??board.today)}" required></label>
 <label>Until (excluded)<input name="departure" type="date" min="${e(board.today)}" value="${e(values.departure)}" required></label></div>
 <label>Proposed rate per night · ${e(board.currency)}<input name="rate" inputmode="decimal" maxlength="10" value="${e(values.rate)}" required></label>
 ${confirm('I checked the category and dates.')}`)}
 </details>`;
}
async function rateAction(path,board,call,f){
 const {typeId,arrival,departure,rate}=f;
 const type=board.types.find(t=>t.id===typeId);
 check(board.manage===true&&type&&arrival>=board.today);
 const nights=stayNights(arrival,departure);
 const amount=minorUnits(rate),input={typeId,arrival,departure,amount};
 const heading=`<p class="ga-kicker">${e(board.name)} · Nightly rates</p>`;
 const submit=(...args)=>form(path,f.csrf,...args);
 const back=link(path+'#nightly-rates','Back to rooms');
 const title=`<h2>${e(type.name)}</h2><p>${e(arrival)} → ${e(departure)} · ${nights.length} ${nights.length===1?'night':'nights'}</p>`;
 const show=(label,body)=>({html:page(label,`<div class="stay-layout desk reception desk-quote">${heading}<h1>${label}</h1>${body}${back}</div>`)});
 let q;
 if(f.action==='apply_rates'){
  check(/^[a-f0-9]{64}$/.test(f.review));
  const result=await call('booking.rate_apply',{...input,review:f.review});
  if(result.changed===true)return show('Rates saved',`<section class="unity-panel">${title}<strong>${ownerMoney(amount,board.currency)} per night</strong><p>Existing reservation quotes are unchanged.</p></section>`);
  q=result.current;
 }else q=await call('booking.rate_preview',input);
 check(q.currency===board.currency&&q.nightly.length===nights.length);
 const money=value=>ownerMoney(value,q.currency);
 const lines=q.nightly.map(n=>`<div><dt>${e(n.date)}</dt><dd>${money(n.amount)} ${n.amount===amount?'· unchanged':'→ '+money(amount)}</dd></div>`).join('');
 const changes=q.nightly.filter(n=>n.amount!==amount).length;
 return show('Review rates',`
 ${f.action==='apply_rates'?'<p role="alert">Rates changed. No update was made. Review the current amounts before saving.</p>':''}
 <section class="unity-panel">${title}
 <p>Current → proposed · ${changes} ${changes===1?'night changes':'nights change'}</p>
 <dl>${lines}<div><dt>Stay total</dt><dd>${money(q.total)} → ${money(amount*nights.length)}</dd></div></dl>
 ${changes?submit('apply_rates',{typeId,arrival,departure,rate,review:q.review},'Save nightly rates',
 confirm('I approve these rates for new requests. Existing quotes stay unchanged.')):'<p>All nights already have this rate.</p>'}
 </section>${rateForm(board,submit,f)}`);
}
function inventory(board,submit){
 const types=board.types.map(t=>`<p>${e(t.name)} · Sleeps ${e(t.capacity)} · ${ownerMoney(t.rate,board.currency)}</p>`).join('');
 const create=submit('category',{},'Save category',`<label>Category name<input required name="name" maxlength="100"></label>
 <div class="stay-choice"><label>Maximum guests<input type="number" min="1" max="20" required name="capacity"></label>
 <label>Base rate per night · ${e(board.currency)}<input name="rate" inputmode="decimal" placeholder="120.00" maxlength="10" required></label></div>
 ${confirm('I checked the approved category, capacity and rate.')}`);
 const add=board.rooms.length>=board.limit?'<p>Hotel room limit reached.</p>':!types?'<p>Save a category to register rooms.</p>':
 submit('register',{},'Register room',`<div class="stay-choice"><label>Room label<input name="label" maxlength="80" required></label>
 <label>Category<select name="typeId" required><option value="">Choose category</option>${board.types.map(t=>`<option value="${t.id}">${e(t.name)}</option>`).join('')}</select></label></div>
 ${confirm('I verified this physical room and category against hotel records.')}`);
 return `<details class="unity-panel" id="inventory"${board.rooms.length?'':' open'}><summary>Manage inventory</summary>
 <h2>Categories</h2>${types||'<p>No categories registered.</p>'}${create}
 <h2>Physical rooms</h2>${add}</details>`;
}
function roomCard(r,type,board,submit){
 const {stay,arrival}=r;
 const room={roomId:r.id,version:r.version};
 let actions='';
 if(stay){
  actions+=`<p>Reservation ${ref(stay.bookingId)} · Stay until ${e(stay.until)}</p>`;
  if(stay.valid){
   const {active,pending,previous}=stay.access;
   actions+=`<p>${active?'Guest access active':'No active guest access'}${pending?' · Code awaiting entry':''}</p>`;
   actions+=submit('pair',{...room,stayId:stay.id,previous},pending?'Replace pending code':'Issue guest code',
    confirm('I verified the guest in person for this stay. Pairing a device replaces previous access.'));
   if(active||pending)actions+=submit('revoke',{...room,stayId:stay.id},'Revoke access',confirm('End guest access and cancel any unused code.'));
  }else actions+='<p>Guest access expired. Review departure.</p>';
  if(stay.orders){
   const {requested,accepted,resolved}=stay.orders;
   check([requested,accepted,resolved].every(v=>Number.isSafeInteger(v)&&v>=0));
   if(requested+accepted+resolved>0){
    const review=orderURL('/team/'+board.propertyId+'/services',requested+accepted?'open':'resolved',1,null,stay.bookingId);
    actions+=`<div class="unity-line departure-review"><h3>Guest orders</h3>
     <p>New · ${requested} &nbsp; Accepted · ${accepted} &nbsp; Resolved · ${resolved}</p>
     ${requested+accepted&&stay.departure<=board.today?'<p>Review outstanding orders. Checkout ends guest access and leaves orders open for reconciliation.</p>':''}
     ${link(review,'Review orders for this stay')}</div>`;
   }
  }
  if(stay.departure<=board.today)actions+=submit('checkout',{...room,bookingId:stay.bookingId},'Check out',
   confirm('I verified departure. Close the stay, end access and request cleaning. No payment is taken.'));
 }
 if(r.busy)actions+='<p>Open service · Check the service queue before inspection or arrival.</p>';
 if(r.status==='inspection_required'&&!r.busy&&!stay)actions+=submit('inspect',room,'Mark ready',confirm('I inspected this room and confirmed it is ready.'));
 if(arrival){
  actions+=`<div class="unity-line"><h3>Arrival today · ${ref(arrival.id)}</h3>
  <p>Guests · ${e(arrival.guests)} · Departure ${e(arrival.departure)}</p><details><summary>Full reservation reference</summary>${arrival.id}</details></div>`;
  actions+=r.status==='ready'&&!r.busy&&!stay?submit('checkin',{...room,bookingId:arrival.id,bookingVersion:arrival.version},'Check in',
   `<label>Departure time · ${e(board.timezone)}<input type="time" name="time" required></label>`+
   confirm('I matched the guest to this reservation, room and departure time.')):'<p>Finish turnover and inspection before check-in.</p>';
 }
 return `<article class="unity-panel" id="room-${r.id}"><p class="ga-kicker">${labels[r.status]} · ${e(type.name)}</p>
 <h2>Room ${e(r.label)}</h2>${actions}</article>`;
}
export function roomView(path,p,board,params,csrf){
 const group=params.get('view')??'all',num=params.get('page')??'1';
 if(!Object.hasOwn(groups,group)||!(/^[1-9]\d{0,3}$/).test(num)||params.size!==Number(params.has('view'))+Number(params.has('page')))return null;
 check(board.propertyId===p&&typeof board.manage==='boolean'&&Array.isArray(board.rooms)&&Array.isArray(board.types));
 const types=new Map(board.types.map(t=>{check(isId(t.id));return [t.id,t]}));
 for(const r of board.rooms){
  check(isId(r.id)&&types.has(r.typeId)&&Object.hasOwn(labels,r.status)&&Number.isSafeInteger(r.version));
  if(r.arrival)check(isId(r.arrival.id));
  if(r.stay)check(isId(r.stay.id)&&isId(r.stay.bookingId)&&r.status==='occupied');
 }
 const n=Number(num),rooms=board.rooms.filter(r=>matches(r,group)),pages=Math.max(1,Math.ceil(rooms.length/deskPageSize));
 if(n>pages)return null;
 const submit=(...args)=>form(path,csrf,...args);
 const tabs=Object.entries(groups).map(([k,v])=>`<a href="${url(path,k,1)}"${group===k?' aria-current="page"':''}>${v} · ${board.rooms.filter(r=>matches(r,k)).length}</a>`).join('');
 const cards=rooms.slice((n-1)*deskPageSize,n*deskPageSize).map(r=>roomCard(r,types.get(r.typeId),board,submit)).join('');
 const pager=pages===1?'':`<nav>${n>1?link(url(path,group,n-1),'Previous'):''} Page ${n} of ${pages} ${n<pages?link(url(path,group,n+1),'Next'):''}</nav>`;
 return page('Rooms and arrivals',`<div class="stay-layout desk reception"><p class="ga-kicker">${e(board.name)} · Hotel Command</p>
 <h1>Rooms and arrivals</h1><p>${e(board.today)} · ${e(board.timezone)} · ${board.rooms.length} of ${e(board.limit)} rooms registered</p>
 <div class="room-tools">${link('/team/'+p+'/reservations','Reservation desk')}${link('/team/'+p,'Service queue')}${board.manage?link('#inventory','Manage inventory'):''}</div>
 ${requestForm(board,submit)}<nav aria-label="Room status">${tabs}</nav>${cards||'<p>No rooms in this view.</p>'}${pager}
 ${board.manage?inventory(board,submit)+rateForm(board,submit):''}</div>`);
}
function pairingPage(path,origin,r,result,timezone){
 const entry=origin+'/account/guest';
 check(/^[a-zA-Z0-9_-]{22}$/.test(result?.code)&&Number.isSafeInteger(result.expiresAt));
 const until=new Intl.DateTimeFormat('en-GB',{timeZone:timezone,timeStyle:'medium'}).format(result.expiresAt);
 return page('Pair a guest device',`<div class="stay-layout"><section class="unity-panel stay-entry">
 <p class="ga-kicker">Room ${e(r.label)} · Reception</p><h1>Pair a guest device</h1>
 <p>Ask the verified guest to open this address on their device. The QR opens the sign-in form.</p>
 ${entry.length<=53?qrSvg(entry):''}<p>${e(entry)}</p>
 <p>Share this private code in person only. It works once, until ${e(until)} · ${e(timezone)}.</p>
 <code class="guest-code">${result.code}</code>
 <p>Close this screen after entry. Check the room to confirm access or revoke it.</p>
 ${link(path+'?view=occupied','Return to occupied rooms')}</section></div>`);
}
const intake=['typeId','arrival','departure','guests','requestKey','channel'];
const rateFields=['typeId','arrival','departure','rate'];
const fields={
 rates:rateFields,apply_rates:[...rateFields,'review'],
 estimate:intake,request:[...intake,'review'],
 category:['name','capacity','rate'],register:['typeId','label'],inspect:[],
 checkin:['bookingId','bookingVersion','time'],checkout:['bookingId'],pair:['stayId','previous'],revoke:['stayId']
};
export async function roomAction(path,p,call,f,origin){
 check(Object.hasOwn(fields,f.action)&&f.confirm==='yes');
 const setup=['rates','apply_rates','category','register','estimate','request'].includes(f.action);
 const keys=['action','confirm','csrf',...fields[f.action],...(setup?[]:['roomId','version'])];
 check(keys.length===Object.keys(f).length&&keys.every(k=>Object.hasOwn(f,k)));
 const board=await call('room.board');
 check(board.propertyId===p);
 if(f.action==='rates'||f.action==='apply_rates')return rateAction(path,board,call,f);
 let id=f.roomId,result;
 if(f.action==='estimate'||f.action==='request'){
  const type=board.types.find(t=>t.id===f.typeId);
  check(type&&isId(f.requestKey)&&['walk_in','direct_phone'].includes(f.channel)&&/^[1-9]\d?$/.test(f.guests)
   &&Number(f.guests)<=type.capacity&&board.rooms.some(r=>r.typeId===type.id));
  stayNights(f.arrival,f.departure);
  check(f.arrival>=board.today);
  const input={typeId:type.id,arrival:f.arrival,departure:f.departure,
   guests:Number(f.guests),channel:f.channel,requestKey:'desk:'+f.requestKey};
  const preview=async changed=>({html:quotePage(path,board,type,f,await call('booking.estimate',input),changed)});
  if(f.action==='estimate')return preview(false);
  check(/^[a-f0-9]{64}$/.test(f.review));
  let booking;
  try{booking=await call('booking.reviewed_request',{...input,review:f.review})}
  catch(err){if(err.code==='STALE_QUOTE')return preview(true);throw err}
  check(isId(booking?.id));
  const ledger=await call('booking.list');
  const index=ledger.filter(b=>b.status==='requested').findIndex(b=>b.id===booking.id);
  check(index>=0);
  const n=1+Math.floor(index/deskPageSize);
  return {location:'/team/'+p+'/reservations?status=requested'+(n>1?'&page='+n:'')+'#request-'+booking.id};
 }
 if(setup){
  check(board.manage===true);
  if(f.action==='category'){
   check(/^(?:[1-9]|1\d|20)$/.test(f.capacity));
   result=await call('booking.type',{name:f.name,capacity:Number(f.capacity),baseRate:minorUnits(f.rate)});
   check(isId(result?.id));
   return {location:path+'#inventory'};
  }
  check(isId(f.typeId)&&board.types.some(t=>t.id===f.typeId));
  result=await call('room.register',{label:f.label,typeId:f.typeId});
  id=result?.id;
  check(isId(id));
 }else{
  const r=board.rooms.find(x=>x.id===id);
  check(isId(id)&&r?.version===version(f.version));
  const input={roomId:id,version:r.version};
  if(f.action==='inspect'){
   check(r.status==='inspection_required'&&!r.stay&&!r.busy);
   result=await call('room.inspect',input);
   check(result?.id===id&&result.readiness==='ready');
  }else if(f.action==='checkin'){
   check(r.status==='ready'&&!r.stay&&!r.busy&&isId(f.bookingId)&&r.arrival?.id===f.bookingId&&r.arrival.version===version(f.bookingVersion));
   result=await call('stay.arrive',{...input,bookingId:f.bookingId,bookingVersion:r.arrival.version,time:f.time});
   check(isId(result));
  }else if(f.action==='checkout'){
   check(isId(f.bookingId)&&r.stay?.bookingId===f.bookingId&&r.stay.departure<=board.today);
   result=await call('stay.checkout',{bookingId:f.bookingId,version:r.version});
   check(result?.stayId===r.stay.id);
   if(r.stay.orders){
    // Checkout has committed. A last request may have won the stay lock
    // after the room read. A failed follow-up read must never invite a retry.
    const location=orderURL('/team/'+p+'/services','open',1,null,f.bookingId);
    try{
     const review=await call('commerce.desk',{reservation:f.bookingId,queue:'open',page:1});
     if(!review.closed||review.counts.requested+review.counts.accepted!==0)return {location};
    }catch{return {location}}
   }
  }else{
   check(isId(f.stayId)&&r.stay?.id===f.stayId&&r.stay.valid);
   if(f.action==='pair'){
    const previous=r.stay.access.previous;
    check((previous??'')===f.previous);
    result=await call('stay.pairing_issue',{stayId:f.stayId,previous});
    return {html:pairingPage(path,origin,r,result,board.timezone)};
   }
   check(await call('stay.access_revoke',{stayId:f.stayId})===true);
  }
 }
 const after=await call('room.board');
 const index=after.rooms.findIndex(r=>r.id===id);
 check(after.propertyId===p&&index>=0);
 return {location:url(path,'all',1+Math.floor(index/deskPageSize))+'#room-'+id};
}
