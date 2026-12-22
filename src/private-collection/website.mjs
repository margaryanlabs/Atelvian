import {hotelContacts,bookingLink,e,icon,action,pad,hidden,submit,shell} from './ui.mjs';
import {bookingFields,designSelector} from './chapters.mjs';
import {designs} from './hotels.mjs';

function booking(c) {
  const {t,h,q,post,params,url,copy,path,money}=c;
  const idx=h.rooms[q.get('room')] && /^\d+$/.test(q.get('room'))?Number(q.get('room')):0;
  let quote;
  if(q.get('view')==='quote'){
    try { quote=c.session.scenario.quote(q) } catch { quote=null }
  }
  const error=q.get('view')==='quote' && !quote;
  const review=quote?`<div class="paper review" id="review"><p class="eyebrow">${t('Your sample stay','Ваше проживание')}</p>
    <h3>${e(h.rooms[idx].name)}</h3><p>${quote.arrival} — ${quote.departure}</p>
    <div class="row">${quote.nightly.length} × ${money(h.rooms[idx].night)}<span>${money(quote.nightly.length*h.rooms[idx].night)}</span></div>
    ${quote.indexes.map(i=>`<div class="row">${copy(h.services[i].name)}<span>${money(h.services[i].price)}</span></div>`).join('')}
    <div class="row"><strong>${t('Total','Итого')}</strong><strong>${money(quote.total/100)}</strong></div>
    <p>${copy(h.policy)}</p>
    ${post('inquiry')}${['arrival','departure','room','guests'].map(k=>hidden(k,quote[k])).join('')}
      ${quote.indexes.map(i=>hidden('extra',i)).join('')}
      <label class="check"><input type="checkbox" name="consent" required>${t('I understand this is a simulation.','Я понимаю, что это демоверсия.')}</label>
      ${submit(t('Send demo request','Создать демозаявку'))}</form>
    <a href="#edit">${t('Edit stay','Изменить параметры')}</a></div>`:'';
  const requested=c.session.scenario.view().inquiries;
  const done=q.get('view')==='sent' && requested.length;
  return `<section id="reserve" class="reserve"><div>${bookingLink(c)}<span class="eyebrow">${t('Direct booking · Demo','Прямые заявки · Демо')}</span>
    <h2>${t('Plan a stay.','Планы на отдых.')}</h2>
    <p>${t('Try the request flow. No real availability, reservations or payments.','Пример заявки без проверки реального наличия, бронирования и оплаты.')}</p>
    ${done?`<div class="notice" role="status">${icon('check')} ${t('Demo request created. No stay confirmed.','Демозаявка создана. Бронь не подтверждена.')}
      ${action(url('owner',{view:'reservations'},'inquiries'),t('See the owner view','Открыть у владельца'),'up','text-link')}</div>`:''}
    ${error?`<p role="alert">${t('Check the dates, room capacity and length of stay (1–90 nights).','Проверьте даты, вместимость и длительность проживания (1–90 ночей).')}</p>`:''}
    </div>
    <div>${review}<details id="edit" ${quote?'':'open'}><summary>${t('Dates & options','Даты и услуги')}</summary>
    <form class="booking" action="${path}/website#reserve" method="get">
      ${params}${hidden('view','quote')}${bookingFields(c,idx,q)}
      ${h.services.map((s,i)=>`<label class="check"><input type="checkbox" name="extra" value="${i}"${q.getAll('extra').includes(String(i))?' checked':''}>
      ${copy(s.name)} · ${money(s.price)}</label>`).join('')}
      ${submit(t('Review stay','Посмотреть расчёт'))}</form></details></div>
    </section>`;
}

function hotelHero(c) {
  const {h,t,photo,copy,logo,design}=c;
  const name=e(h.name);
  const heading=`<div class="hotel-heading"><span class="eyebrow">${copy(h.location)}</span>
    <h1>${copy(h.brand.headline)}</h1>${action('#rooms',t('Explore rooms','Выбрать номер'),'down')}</div>`;
  const cover=photo('hero',name,'cover',true);
  const nav=`<div class="hotel-nav"><a class="hotel-brand" href="#content">${logo}${name}</a>
    <nav aria-label="${t('Hotel navigation','Навигация по отелю')}"><a href="#story">${t('About','Об отеле')}</a><a href="#rooms">${t('Rooms','Номера')}</a>${h.services.length?`<a href="#experiences">${t('Experiences','Впечатления')}</a>`:''}<a href="#location">${t('Location','Расположение')}</a></nav>
    <a href="#reserve">${t('Plan a stay','Выбрать даты')} ${icon('up')}</a></div>`;
  const layouts={
    signature:()=>heading+cover,
    heritage:()=>cover+`<div class="crest">${logo}${heading}</div>`,
    metropolitan:()=>heading+`<div class="diptych">${photo('journey',name,'cover',true)}${photo('interior')}</div>`,
    coastal:()=>`<figure>${photo('exterior',name,'cover',true)}</figure>`+heading,
    imperial:()=>cover+`<div class="imperial-hotel-crest">${logo}${heading}</div>`,
    mediterranean:()=>`<div class="hotel-triptych">${photo('exterior',name,'cover',true)}${photo('dining')}${photo('interior')}</div>`+heading,
    alpine:()=>`<div class="hotel-aside-image">${photo('journey',name,'cover',true)}<span>${copy(h.location)}</span></div>`+heading,
    nordic:()=>heading+`<figure class="hotel-nordic-image">${photo('interior',name,'cover',true)}</figure>`,
    'urban-loft':()=>`<div class="hotel-loft-heading">${heading}<small>01 / ${t('The stay','Проживание')}</small></div>`+`<div class="hotel-loft-image">${photo('interior',name,'cover',true)}${photo('journey')}</div>`,
    wellness:()=>`<figure class="hotel-wellness-image">${photo('exterior',name,'cover',true)}</figure>`+heading,
    desert:()=>`<div class="hotel-desert-image">${photo('journey',name,'cover',true)}</div>`+heading,
    'avant-garde':()=>`<div class="hotel-avant-heading">${heading}</div><div class="hotel-avant-image">${photo('interior',name,'cover',true)}${photo('dining')}</div>`
  };
  return `${nav}<section class="hotel-hero">${layouts[design]()}</section>`;
}

export function website(c) {
  const {h,t,url,photo,design,copy,money}=c;
  const name=designs.find(d=>d.collection===design).name;
  const rooms=h.rooms.map((r,i)=>`<article>${photo(r.photo,r.name)}
    <div><span class="eyebrow">${pad(i+1)} / ${r.area} m² · ${t('Sleeps','Мест')} ${r.guests}</span>
    <h3>${e(r.name)}</h3><p>${copy(r.description)}</p>
    ${action(url('website',{room:i},'reserve'),money(r.night)+' / '+t('night','ночь'),'arrow','text-link')}</div></article>`);
  const extras=h.services.map((s,i)=>`<article>${photo(s.photo,s.name[c.lang])}<div><h3>${copy(s.name)}</h3>
    <p>${copy(s.detail)}</p>${action(url('website',{extra:i},'reserve'),
      money(s.price)+' · '+t('Add to stay','Добавить к поездке'),'up','text-link')}</div></article>`);
  return shell(c,`<main id="content"><div class="demo-strip">
    <span>${t('Concept website','Макет сайта')} · ${name}</span>
    <a href="#styles">${t('Change design','Выбрать стиль')} ${icon('grid')}</a></div>
    <div class="hotel">${hotelHero(c)}
    <section class="hotel-story" id="story" aria-label="${t('About the hotel','Об отеле')}"><span class="eyebrow">${e(h.name)}</span><p>${copy(h.brand.story)}</p></section>
    <section class="rooms" id="rooms"><h2>${t('Rooms & suites','Номера и люксы')}</h2><div>${rooms.join('')}</div></section>
    ${extras.length?`<section class="experiences" id="experiences"><h2>${t('Experiences','Впечатления')}</h2><div>${extras.join('')}</div></section>`:''}
    <section id="location" class="location-panel">${photo('exterior',h.city)}
      <div><span class="eyebrow">${icon('pin')} ${copy(h.location)}</span><h2>${e(h.city)}</h2>
      <p>${copy(h.facts.checkout)}</p>${hotelContacts(c)}${action(url('guest'),t('Explore guest services','Сервисы для гостей'),'up','text-link')}</div></section>
    ${booking(c)}</div>
    <section class="styles" id="styles"><p class="eyebrow">ATELVIAN · Design Atelier</p>
      <h2>${t('Choose a direction.','Выберите стиль.')}</h2>${designSelector(c,true)}
      ${action(url('invitation'),t('Continue with ','Продолжить с ')+name)}</section></main>`);
}
