// Private owner rehearsal. No transport, storage, quote or reservation.
import {stayNights} from './reservations.mjs';
import {planStatus} from './factory-activation.mjs';
import {digest} from './factory-projection.mjs';
import {publishingURL} from './factory-release.mjs';
import {e,hidden} from './factory-revenue-format.mjs';
import {profilePicture,slotPhoto} from './factory-profile-view.mjs';

export function inquiryContext(v,billing,now){
 const {hotel,draft,profile,actor}=v.ctx;
 if(!v.release||v.status!=='active'||v.selected.expiresAt<=now||profile?.state!=='active'||
  profile.propertyId!==hotel.id||draft.propertyId!==hotel.id||profile.expires<=now||!profile.inventory||
  !profile.contacts.some(c=>c.key==='email'&&c.value)||!profile.rooms.length)return null;
 const plan=planStatus(billing,hotel.dna.roomCount,now);
 if(!plan.eligible||!['website','reservations'].every(key=>plan.features.includes(key)))return null;
 for(const slug of ['rooms','contact']){
  const page=draft.pages.find(p=>p.slug===slug);
  if(!page||page.sections?.some(r=>r.kind===slug&&r.hidden))return null;
 }
 const rooms=profile.rooms.filter(r=>Number.isInteger(r.guests)&&r.guests>0&&r.count>0);
 if(!rooms.length)return null;
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:hotel.dna.timezone}).format(now);
 const scope=digest(JSON.stringify(['private-inquiry-v1',hotel.id,actor,v.release,profile.revision,rooms,plan]));
 return {rooms,today,scope};
}

export function checkInquiry(context,form){
 const {arrival,departure,guests,room,contact,notes,confirm}=form;
 if(Object.keys(form).some(k=>!['csrf','scope','arrival','departure','guests','room','contact','notes','confirm'].includes(k))||
  confirm!=='yes'||typeof contact!=='string'||!/^guest(?:[0-9]{1,4})?@example\.invalid$/.test(contact)||
  typeof notes!=='string'||notes.length>500||/[\p{Cc}\p{Cf}]/u.test(notes.replace(/\r?\n/g,'')))return {error:'form'};
 let nights;
 try{
  nights=stayNights(arrival,departure).length;
  if(arrival<context.today)return {error:'dates'};
 }catch{return {error:'dates'}}
 const preferred=room==='any'?null:context.rooms.find((_,i)=>String(i)===room);
 const capacity=preferred?.guests??Math.max(...context.rooms.map(r=>r.guests));
 if(preferred===undefined||!/^[1-9]\d*$/.test(guests))return {error:'room'};
 if(Number(guests)>capacity){
  if(!preferred||!context.rooms.some(r=>r.guests>=Number(guests)))return {error:'room'};
  return {error:'room',retry:{arrival,departure,guests,contact,notes}};
 }
 return {arrival,departure,nights,guests:Number(guests),room:preferred?.name,choice:room,contact,notes:notes.trim()};
}

const words={
 en:{back:'Publishing',test:'Private rehearsal',title:'Plan your stay',arrival:'Arrival',departure:'Departure',guests:'Guests',
  room:'Preferred room',any:'Any suitable room',contact:'Test email',notes:'Notes · optional',nights:'Nights',
  notice:'Use fictional details only. This test checks one room request. It does not check availability, send email, take payment or reserve a room.',
  confirm:'These details are fictional.',submit:'Review request',result:'Request preview',again:'Start again',
  fit:'These categories fit your group. Please choose again.',capacity:'Fits up to',shortlist:'Room options',rate:'Published nightly rate',
  pending:'Capacity only. Verify dates, terms and current prices with the hotel before replying.',
  sample:'Sample reply · not sent',thanks:'Thank you for your inquiry. We have noted your preferred dates and party size.',
  next:'The hotel still needs to check availability and prices. No reservation has been made.',
  dates:'Check the hotel’s local arrival date and a stay of 1 to 90 nights.',roomError:'Choose a room that fits your group.',
  form:'Use guest@example.invalid, enter up to 500 characters of notes and confirm the test.'},
 ru:{back:'Публикация',test:'Приватная проверка',title:'План поездки',arrival:'Заезд',departure:'Выезд',guests:'Гостей',
  room:'Предпочтительный номер',any:'Любой подходящий номер',contact:'Тестовая почта',notes:'Пожелания · необязательно',nights:'Ночей',
  notice:'Используйте только вымышленные данные. Это проверка запроса на один номер. Система не проверяет наличие мест, не отправляет письмо, не принимает оплату и не бронирует номер.',
  confirm:'Я использую вымышленные данные.',submit:'Проверить запрос',result:'Предпросмотр запроса',again:'Начать заново',
  fit:'В этих категориях хватит места для всех гостей. Выберите номер ещё раз.',capacity:'Вместимость',shortlist:'Подходящие номера',rate:'Тариф на сайте за ночь',
  pending:'Подбор по вместимости. Перед ответом уточните наличие номеров, условия и стоимость на выбранные даты.',
  sample:'Пример ответа · без отправки',thanks:'Спасибо за запрос. Мы учли ваши даты и количество гостей.',
  next:'Гостинице ещё предстоит проверить наличие номеров и стоимость. Бронирование не оформлено.',
  dates:'Проверьте местную дату заезда и срок проживания от 1 до 90 ночей.',roomError:'Выберите номер, в котором поместятся все гости.',
  form:'Укажите guest@example.invalid, введите до 500 символов в пожеланиях и подтвердите проверку.'}
};

function replyPreview(context,result,w,currency){
 const fits=context.rooms.filter((room,i)=>room.guests>=result.guests&&
  (result.choice==='any'||String(i)===result.choice));
 const options=fits.map(r=>`<li><strong>${e(r.name)}</strong>
 <span>${w.capacity} · ${r.guests}</span>
 ${Number.isFinite(r.night)&&r.night>=0&&/^[A-Z]{3}$/.test(currency)?`<span>${w.rate} · ${currency} ${r.night}</span>`:''}</li>`).join('');
 return `<section class="inquiry-options"><h2>${w.shortlist}</h2>
 <p>${w.pending}</p><ul>${options}</ul></section>
 <section class="inquiry-reply"><h2>${w.sample}</h2>
 <p>${w.thanks}</p><p>${e(result.arrival)} → ${e(result.departure)}<br>${w.guests} · ${result.guests}<br>${w.room} · ${e(result.room??w.any)}</p>
 <p>${w.next}</p></section>`;
}

export function renderInquiry(v,context,csrf,result,lang){
 const {hotel,profile,draft}=v.ctx,w=words[lang],path=publishingURL(hotel.id,v.version);
 const href=locale=>e(path+'&view=inquiry&lang='+locale);
 const ready=result&&!result.error;
 const fields=ready?['arrival','departure','nights','guests','room','contact','notes']:[];
 const retry=result?.retry;
 const choice=ready&&result.choice!=='any'?context.rooms[Number(result.choice)]:
  (ready||retry)?context.rooms.find(r=>r.guests>=Number(retry?.guests??result.guests)):null;
 const slot=choice?'category-'+profile.rooms.indexOf(choice):'rooms';
 const date=key=>`<label>${w[key]}<input type="date" name="${key}" min="${context.today}" value="${e(retry?.[key]??'')}" required></label>`;
 const photo=slotPhoto(profile,slot)?profilePicture(profile,slot):'';
 return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><title>${w.test} · ${e(hotel.dna.name)}</title>
 <link rel="stylesheet" href="/studio/website.css"><link rel="stylesheet" href="/studio/publishing.css"></head>
 <body class="publishing ${e(draft.collection)}"><header class="mast"><a href="${e(path)}">← ${w.back}</a>
 <nav aria-label="Language">${['en','ru'].map(k=>`<a href="${href(k)}" lang="${k}"${k===lang?' aria-current="page"':''}>${k.toUpperCase()}</a>`).join('')}</nav></header>
 <main class="rehearsal"><div><p class="eyebrow">${w.test} · ${e(hotel.dna.name)}</p>
 <h1>${ready?w.result:w.title}</h1><p>${w.notice}</p>${photo}</div>
 ${ready?`<div><dl>${fields.map(k=>`<div><dt>${w[k]}</dt><dd>${e(result[k]??w.any)||'—'}</dd></div>`).join('')}</dl>
 ${replyPreview(context,result,w,hotel.dna.currency)}
 <a class="destination" href="${href(lang)}">${w.again} →</a></div>`:
 `<form method="post" action="${href(lang)}" autocomplete="off">
 ${result?.error?`<p role="alert">${retry?w.fit:result.error==='room'?w.roomError:w[result.error]}</p>`:''}
 ${hidden('csrf',csrf)}${hidden('scope',context.scope)}
 <p>${e(hotel.dna.timezone)}</p><div class="dates">${date('arrival')}${date('departure')}</div>
 <label>${w.guests}<input type="number" name="guests" required min="1" max="${Math.max(...context.rooms.map(r=>r.guests))}" value="${e(retry?.guests??1)}"></label>
 <label>${w.room}<select name="room" required>${retry?'<option value="">—</option>':''}<option value="any">${w.any}</option>
 ${context.rooms.map((r,i)=>retry&&r.guests<Number(retry.guests)?'':`<option value="${i}">${e(r.name)} · ${w.guests} ${r.guests}</option>`).join('')}</select></label>
 <label>${w.contact}<input type="email" name="contact" value="${e(retry?.contact??'guest@example.invalid')}" maxlength="26" required></label>
 <label>${w.notes}<textarea name="notes" rows="3" maxlength="500">${e(retry?.notes??'')}</textarea></label>
 <label class="agree"><input type="checkbox" required name="confirm" value="yes">${w.confirm}</label>
 <button>${w.submit}</button></form>`}</main></body></html>`;
}
