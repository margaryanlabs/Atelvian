import {e,icon,action,pad} from './ui.mjs';

// The hotel remains the subject. All imagery and facts derive from its scoped profile.
export function arrival(c,chapterCount,chapterButton) {
  const {h,t,copy,publicDemo}=c;
  const words=h.name.trim().split(/\s+/);
  const name=words.length>1?e(words.slice(0,-1).join(' '))+' <i>'+e(words.at(-1))+'</i>':e(h.name);
  return `<div class="rn-arrival">
    <div class="rn-edition"><span>ATELVIAN / PRIVATE COLLECTION</span><span>01 — ${pad(chapterCount)}</span></div>
    <div class="arrival-copy imperial-arrival rn-arrival-title">
      <p class="rn-kicker">${t('A private vision for','Персональная концепция для')}</p>
      <h1 class="${h.name.length>19?'long-name':''}">${name}</h1>
      <p class="rn-place">${icon('pin')}${copy(h.location)}</p>
    </div>
    <div class="rn-arrival-end"><div class="rn-arrival-statement"><p>${t('The art of exceptional hospitality.','Искусство исключительного гостеприимства.')}</p><small>${t('A new digital chapter for your hotel.','Новая цифровая глава вашего отеля.')}</small></div>
      <div class="start rn-arrival-actions">${action('#identity',t('Begin the journey','Начать путешествие'))}${chapterButton}</div></div>
    <small class="rn-arrival-disclosure">${publicDemo?t('Fictional hotel · Illustrative concept','Вымышленный отель · Дизайн-концепция'):t('Private concept · For your review','Персональная концепция · Для согласования')}</small>
  </div>`;
}

export function identity(c) {
  const {h,t,copy,photo,logo,url,publicDemo}=c;
  return `<div class="rn-identity">
    <header class="rn-editorial-head"><div><span class="rn-kicker">02 / ${t('Hotel identity','Характер отеля')}</span><h2>${t('A place with <i>a point of view.</i>','Место со <i>своим характером.</i>')}</h2></div><p>${copy(h.brand.story)}</p></header>
    <div class="rn-identity-gallery">
      <figure class="rn-identity-primary">${photo('exterior',h.city)}<figcaption>01 / ${t('Sense of place','Чувство места')}</figcaption></figure>
      <div class="rn-identity-brand">${logo}<strong>${e(h.name)}</strong><small>${copy(h.location)}</small><div class="rn-identity-swatches" aria-label="${t('Presentation palette','Палитра презентации')}"><span></span><span></span><span></span><span></span></div><small>${t('Concept palette','Концептуальная палитра')}</small></div>
      <figure class="rn-identity-secondary">${photo('interior')}<figcaption>02 / ${t('Interior language','Язык интерьера')}</figcaption></figure>
      <figure class="rn-identity-detail">${photo('welcome')}<figcaption>03 / ${t('The arrival ritual','Ритуал прибытия')}</figcaption></figure>
    </div>
    <footer class="rn-editorial-foot"><small>${h.roomCount} ${t('rooms','номеров')} · ${publicDemo?t('Fictional concept · Illustrations','Вымышленная концепция · Иллюстрации'):t('Private design study','Персональная концепция')}</small>${action(url('website'),t('Discover the website','Увидеть сайт'),'up','text-link')}</footer>
  </div>`;
}

export function livingWebsite(c) {
  const {h,t,copy,photo,logo,url}=c;
  const slides=[
    ['hero',copy(h.brand.headline),copy(h.brand.story),'',t('Arrival','Главная')],
    [h.rooms[0].photo,e(h.rooms[0].name),copy(h.rooms[0].description),'rooms',t('Rooms','Номера')],
    ['dining',t('A stay to remember','Отдых, который запомнится'),copy(h.facts.breakfast),h.services.length?'experiences':'location',t('Experiences','Впечатления')],
    ['interior',t('Your next escape','Ваше следующее путешествие'),t('Choose your dates and send a direct request.','Выберите даты и отправьте прямую заявку.'),'reserve',t('Reservation','Бронирование')]
  ];
  return `<div class="rn-website">
    <header class="rn-editorial-head"><div><span class="rn-kicker">03 / ${t('Living website','Живой сайт')}</span><h2>${t('The stay begins <i>before arrival.</i>','Отдых начинается <i>до прибытия.</i>')}</h2></div><p>${t('One hotel identity, two perfectly connected screen experiences. Explore the concept, then open the working website.','Один характер гостиницы, два согласованных интерфейса. Изучите концепцию, затем откройте работающий сайт.')}</p></header>
    <div class="imperial-website rn-device-stage" data-tabs><div class="tab-bar rn-device-tabs" role="group" aria-label="${t('Website preview','Предпросмотр сайта')}">${slides.map((s,i)=>`<button type="button" aria-pressed="${i===0}"><small>${pad(i+1)}</small>${s[4]}</button>`).join('')}</div>
      ${slides.map(([img,headline,detail,anchor,label],i)=>`<article class="rn-device-pair"${i?' hidden':''}><div class="rn-browser"><div class="rn-browser-bar"><span aria-hidden="true">● ● ●</span><small>${e(h.name)} / ${label}</small>${icon('lock')}</div><div class="rn-browser-nav"><span>${logo}${e(h.name)}</span><small>${t('Rooms · Stay · Discover','Номера · Отдых · Открытия')}</small></div><figure>${photo(img)}<figcaption><small>${copy(h.location)}</small><h3>${headline}</h3></figcaption></figure><div class="rn-browser-detail"><p>${detail}</p>${action(url('website',{},anchor),t('Open page','Открыть страницу'),'up','text-link')}</div></div>
        <div class="rn-phone"><div class="rn-phone-top"><span>${e(h.name)}</span>${icon('menu')}</div><figure>${photo(img)}<figcaption><h3>${headline}</h3></figcaption></figure><p>${detail}</p>${action(url('website',{},anchor),t('Explore','Открыть'),'up','text-link')}</div></article>`).join('')}
    </div>
    <footer class="rn-editorial-foot"><small>${t('Interactive concept · Select a chapter to update both devices','Интерактивная концепция · Переключение обновляет оба устройства')}</small>${action(url('website'),t('Visit the full website','Открыть полноценный сайт'),'up')}</footer>
  </div>`;
}
