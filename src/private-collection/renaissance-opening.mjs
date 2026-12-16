import {e,icon,action,pad} from './ui.mjs';

// The hotel remains the subject. All imagery and facts derive from its scoped profile.
export function arrival(c,chapterCount,chapterButton) {
  const {h,t,copy,publicDemo}=c;
  const words=h.name.trim().split(/\s+/);
  const name=words.length>1?e(words.slice(0,-1).join(' '))+' <i>'+e(words.at(-1))+'</i>':e(h.name);
  return `<div class="rn-arrival sg-arrival">
    <div class="rn-edition"><span>ATELVIAN · SIGNATURE</span><span>01 / ${pad(chapterCount)}</span></div>
    <div class="arrival-copy imperial-arrival rn-arrival-title">
      <p class="rn-kicker">${copy(h.location)}</p>
      <h1 class="${h.name.length>19?'long-name':''}">${name}</h1>
      <p class="sg-arrival-line">${copy(h.brand.headline)}</p>
    </div>
    <div class="rn-arrival-end"><div class="rn-arrival-statement"><p>${t('Your hotel. A new digital chapter.','Ваш отель. Новая цифровая глава.')}</p></div>
      <div class="start rn-arrival-actions">${action('#identity',t('Begin the journey','Начать путешествие'))}${chapterButton}</div></div>
    <small class="rn-arrival-disclosure">${publicDemo?t('Fictional hotel · Illustrative concept','Вымышленный отель · Дизайн-концепция'):t('Private concept · For your review','Персональная концепция · Для согласования')}</small>
  </div>`;
}

export function identity(c) {
  const {h,t,copy,photo,logo,url,publicDemo}=c;
  return `<div class="rn-identity sg-identity">
    <header class="rn-editorial-head"><div><span class="rn-kicker">02 / ${t('Hotel identity','Характер отеля')}</span><h2>${t('A place with <i>a point of view.</i>','Место со <i>своим характером.</i>')}</h2></div><p>${copy(h.brand.story)}</p></header>
    <div class="rn-identity-gallery">
      <figure class="rn-identity-primary">${photo('hero',h.city)}<figcaption>01 / ${t('Sense of place','Чувство места')}</figcaption></figure>
      <div class="rn-identity-brand">${logo}<strong>${e(h.name)}</strong><small>${copy(h.location)}</small><div class="rn-identity-swatches" aria-label="${t('Presentation palette','Палитра презентации')}"><span></span><span></span><span></span><span></span></div><small>${t('Concept palette','Концептуальная палитра')}</small><div class="sg-type-specimen"><span>Aa</span><small>Cormorant Garamond / Manrope</small></div></div>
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
    <header class="rn-editorial-head"><div><span class="rn-kicker">03 / ${t('Living website','Живой сайт')}</span><h2>${t('The stay begins <i>before arrival.</i>','Отдых начинается <i>до прибытия.</i>')}</h2></div><p>${t('Explore the hotel concept at three readable sizes, then open the working website.','Изучите концепцию в трёх масштабах и откройте работающий сайт.')}</p></header>
    <div class="sg-viewer-host" data-sg-viewer-host>
      <div class="imperial-website rn-device-stage" data-tabs data-sg-viewer data-sg-mode="auto"><div class="sg-viewer-toolbar"><span class="sg-viewer-caption">${t('Website studio','Студия сайта')}</span><div class="sg-viewer-modes" role="group" aria-label="${t('Preview size','Размер просмотра')}">${[['desktop','Desktop'],['fold','Fold'],['mobile','Mobile']].map(([mode,label])=>`<button type="button" data-sg-mode-button="${mode}" aria-pressed="false">${label}</button>`).join('')}</div><button type="button" class="sg-expand" data-sg-expand>${t('Expand','Развернуть')} ${icon('up')}</button></div>
      <div class="tab-bar rn-device-tabs" role="group" aria-label="${t('Website preview','Предпросмотр сайта')}">${slides.map((s,i)=>`<button type="button" aria-pressed="${i===0}"><small>${pad(i+1)}</small>${s[4]}</button>`).join('')}</div>
      ${slides.map(([img,headline,detail,anchor,label],i)=>`<article class="rn-device-pair"${i?' hidden':''}><div class="rn-browser"><div class="rn-browser-bar"><span aria-hidden="true">● ● ●</span><small>${e(h.name)} / ${label}</small>${icon('lock')}</div><div class="rn-browser-nav"><a href="${url('website')}">${logo}${e(h.name)}</a><div class="sg-site-links"><a href="${url('website',{},'rooms')}">${t('Rooms','Номера')}</a><a href="${url('website',{},'location')}">${t('Location','Расположение')}</a><a href="${url('website',{},'reserve')}">${t('Book','Заявка')}</a></div></div><figure>${photo(img)}<figcaption><small>${copy(h.location)}</small><h3>${headline}</h3></figcaption></figure><div class="rn-browser-detail"><p>${detail}</p>${action(url('website',{},anchor),t('Open working page','Открыть страницу'),'up')}</div></div>
        <div class="rn-phone"><div class="rn-phone-top"><a href="${url('website')}">${e(h.name)}</a><a href="${url('website',{},'rooms')}" aria-label="${t('Rooms','Номера')}">${icon('menu')}</a></div><figure>${photo(img)}<figcaption><h3>${headline}</h3></figcaption></figure><p>${detail}</p>${action(url('website',{},anchor),t('Open working page','Открыть страницу'),'up')}</div></article>`).join('')}
      </div>
      <dialog class="sg-viewer-dialog" data-sg-dialog aria-label="${t('Expanded website preview','Расширенный просмотр сайта')}"><div class="sg-dialog-top"><strong>${t('Website studio','Студия сайта')}</strong><button type="button" data-close>${t('Back to presentation','К презентации')} ×</button></div><div data-sg-dialog-slot></div></dialog>
    </div>
    <footer class="rn-editorial-foot"><small>${t('Interactive concept · Links open the working website','Интерактивная концепция · Ссылки открывают работающий сайт')}</small>${action(url('website'),t('Visit the full website','Открыть полноценный сайт'),'up')}</footer>
  </div>`;
}
