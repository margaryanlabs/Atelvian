import {hotelContacts,e,icon,action,pad} from './ui.mjs';

// The hotel remains the subject. All imagery and facts derive from its scoped profile.
export function arrival(c,chapterButton) {
  const {h,t,copy,publicDemo}=c;
  const words=h.name.trim().split(/\s+/);
  const name=words.length>1?e(words.slice(0,-1).join(' '))+' <i>'+e(words.at(-1))+'</i>':e(h.name);
  return `<div class="rn-arrival sg-arrival">
    <div class="arrival-copy imperial-arrival rn-arrival-title">
      <p class="rn-kicker">${copy(h.location)}</p>
      <h1 class="${h.name.length>19?'long-name':''}">${name}</h1>
      <p class="sg-arrival-line">${copy(h.brand.headline)}</p>
    </div>
    <div class="rn-arrival-end">
      <div class="pc-arrival-context"><p>${t('A digital concept for your hotel.','Цифровая концепция для вашего отеля.')}</p>
        <small class="rn-arrival-disclosure">${publicDemo?t('Fictional hotel · Illustrative concept','Вымышленный отель · Дизайн-концепция'):t('Private concept · For your review','Персональная концепция · Для согласования')}</small></div>
      <div class="start rn-arrival-actions">${action('#identity',t('Explore the concept','Посмотреть концепцию'))}${chapterButton}</div>
    </div>
  </div>`;
}

export function identity(c) {
  const {h,t,copy,photo,logo,url,publicDemo}=c;
  const swatches=[t('Obsidian','Обсидиан'),t('Forest','Лесной'),t('Champagne','Шампань'),t('Ivory','Айвори')];
  const photograph=(cls,key,alt,caption)=>`<figure class="${cls}"><div class="pc-identity-media">${photo(key,alt)}</div><figcaption>${caption}</figcaption></figure>`;
  return `<div class="rn-identity sg-identity">
    <header class="rn-editorial-head"><div><span class="rn-kicker">02 / ${t('Hotel identity','Характер отеля')}</span><h2>${t('A place with <i>a point of view.</i>','Место со <i>своим характером.</i>')}</h2></div><p>${copy(h.brand.story)}</p></header>
    <div class="rn-identity-gallery">
      ${photograph('rn-identity-primary','hero',h.city,t('Sense of place','Чувство места'))}
      <section class="rn-identity-brand" aria-label="${t('Hotel identity board','Дизайн-концепция отеля')}">
        <div class="pc-identity-signature">${logo}<strong>${e(h.name)}</strong><small>${copy(h.location)}</small></div>
        <div class="pc-identity-palette"><h3>${t('Concept palette','Концептуальная палитра')}</h3><div class="rn-identity-swatches">${swatches.map(label=>`<div><span aria-hidden="true"></span><small>${label}</small></div>`).join('')}</div></div>
        <div class="sg-type-specimen"><div><span aria-hidden="true">Aa</span><small>Cormorant Garamond</small></div><div class="pc-sans-specimen"><span aria-hidden="true">Aa</span><small>Manrope</small></div></div>
      </section>
      ${photograph('rn-identity-secondary','interior','',t('Interior language','Язык интерьера'))}
      ${photograph('rn-identity-detail','welcome','',t('The arrival ritual','Ритуал прибытия'))}
    </div>
    ${hotelContacts(c)}<footer class="rn-editorial-foot"><small>${h.roomCount} ${t('rooms','номеров')} · ${publicDemo?t('Fictional concept · Illustrations','Вымышленная концепция · Иллюстрации'):t('Private design study','Персональная концепция')}</small>${action(url('website'),t('Discover the website','Увидеть сайт'),'up','text-link')}</footer>
  </div>`;
}

// Studio cards use only the current hotel profile; links open the existing demo flow.
function studioDetails(c,i){
 const {h,t,copy,url,money}=c;
 const link=(part,values,hash,label)=>action(url(part,values,hash),label,'arrow','text-link');
 if(i===0)return `<div class="pf-studio-content"><h4>${t('Discover the hotel','Знакомство с отелем')}</h4><div class="pf-studio-facts"><span><strong>${e(h.city)}</strong><small>${t('Location','Расположение')}</small></span><span><strong>${h.roomCount}</strong><small>${t('Rooms','Номеров')}</small></span></div>${link('website',{},'story',t('About the hotel','Об отеле'))}</div>`;
 if(i===1)return `<div class="pf-studio-content"><h4>${t('Rooms & suites','Номера и люксы')}</h4><div class="pf-studio-items">${h.rooms.map((r,j)=>`<div><span><strong>${e(r.name)}</strong><small>${r.area} m² · ${t('Guests','Гостей')}: ${r.guests}</small></span>${link('website',{room:j},'reserve',money(r.night)+' / '+t('night','ночь'))}</div>`).join('')}</div></div>`;
 if(i===2)return `<div class="pf-studio-content"><h4>${t('Hotel experiences','Впечатления в отеле')}</h4>${h.services.length?`<div class="pf-studio-items">${h.services.map((s,j)=>`<div><span><strong>${copy(s.name)}</strong><small>${copy(s.detail)}</small></span>${link('website',{extra:j},'reserve',money(s.price))}</div>`).join('')}</div>`:link('website',{},'location',t('Explore location','Расположение'))}</div>`;
 return `<div class="pf-studio-content"><h4>${t('Plan your stay','Спланируйте поездку')}</h4><ol class="pf-studio-steps"><li>${t('Choose dates and room','Выберите даты и номер')}</li><li>${t('Review the sample price','Посмотрите пример расчёта')}</li><li>${t('Send a demo request','Создайте демозаявку')}</li></ol><p class="pf-studio-disclaimer">${t('Demonstration only. No real availability, booking or payment.','Только демонстрация. Без реального наличия номеров, бронирования и оплаты.')}</p>${link('website',{},'reserve',t('Open date selection','Открыть выбор дат'))}</div>`;
}

export function livingWebsite(c) {
  const {h,t,copy,photo,logo,url}=c;
  const slides=[
    ['hero',copy(h.brand.headline),copy(h.brand.story),'',t('Arrival','Главная')],
    [h.rooms[0].photo,e(h.rooms[0].name),copy(h.rooms[0].description),'rooms',t('Rooms','Номера')],
    ['dining',t('A stay to remember','Отдых, который запомнится'),copy(h.facts.breakfast),h.services.length?'experiences':'location',t('Experiences','Впечатления')],
    ['interior',t('Your next escape','Ваше следующее путешествие'),t('Choose your dates and send a direct request.','Выберите даты и отправьте прямую заявку.'),'reserve',t('Reservation','Бронирование')]
  ];
  const modeLabels=[['auto',t('Auto','Авто')],['desktop',t('Desktop','Desktop')],['tablet',t('Tablet','Tablet')],['fold','Fold'],['mobile',t('Mobile','Mobile')]];
  const insideNav=i=>`<nav class="pf-site-navigation" aria-label="${t('Preview pages','Страницы предпросмотра')}">${slides.map((slide,j)=>`<button type="button" data-pf-slide="${j}"${i===j?' aria-current="page"':''}>${slide[4]}</button>`).join('')}</nav>`;
  return `<div class="rn-website">
    <header class="rn-editorial-head"><div><span class="rn-kicker">03 / ${t('Living website','Живой сайт')}</span><h2>${t('The stay begins <i>before arrival.</i>','Отдых начинается <i>до прибытия.</i>')}</h2></div><p>${t('Explore the hotel concept across four device layouts, or open the working website.','Посмотрите концепцию отеля на четырёх типах экранов или откройте рабочий сайт.')}</p></header>
    <div class="sg-viewer-host" data-sg-viewer-host>
      <div class="imperial-website rn-device-stage pf-immersive pc-studio" data-sg-viewer data-sg-mode="auto" data-sg-requested="auto" data-pf-active-page="0">
        <div class="sg-viewer-toolbar">
          <div class="sg-viewer-modes" role="group" aria-label="${t('Preview device','Устройство предпросмотра')}">${modeLabels.map(([mode,label])=>`<button type="button" ${mode==='auto'?'data-pf-auto-mode':'data-sg-mode-button="'+mode+'"'} aria-pressed="${mode==='auto'}">${label}</button>`).join('')}</div>
          <label class="pc-mode-picker"><span>${t('Preview device','Устройство')}</span><select data-sg-mode-select>${modeLabels.map(([mode,label])=>`<option value="${mode}">${label}</option>`).join('')}</select></label>
          <div class="pc-studio-tools">
            <div class="pc-studio-status" data-pf-studio-transport><span class="pf-mode-readout" data-pf-mode-readout data-auto="${t('Auto','Авто')}" data-desktop="${t('Desktop','Desktop')}" data-tablet="${t('Tablet','Tablet')}" data-fold="Fold" data-fold-compact="${t('Fold · Compact','Fold · Компактно')}" data-mobile="${t('Mobile','Mobile')}" aria-live="polite">${t('Auto','Авто')}</span><output data-pf-studio-position aria-live="polite">${slides[0][4]}</output></div>
            <button type="button" data-pf-studio-top aria-label="${t('Back to top of preview','К началу предпросмотра')}">${t('Top','Вверх')} ${icon('up')}</button>
            <button type="button" class="sg-expand" data-sg-expand aria-haspopup="dialog" aria-expanded="false">${t('Expand','Развернуть')} ${icon('up')}</button>
          </div>
        </div>
      ${slides.map(([img,headline,detail,anchor,label],i)=>`<article class="rn-device-pair" data-pf-page-label="${e(label)}"${i?' hidden':''}><div class="rn-browser"><div class="rn-browser-bar"><small>${e(h.name)} · ${label}</small><span>${t('Concept preview','Демоконцепция')}</span></div><div class="rn-browser-nav"><a href="${url('website')}">${logo}${e(h.name)}</a>${insideNav(i)}</div><div class="pf-site-viewport" tabindex="0" role="region" aria-label="${t('Scrollable site preview','Прокручиваемый предпросмотр сайта')}"><figure>${photo(img,'','',false,i!==0)}<figcaption><small>${copy(h.location)}</small><h3>${headline}</h3></figcaption></figure><div class="rn-browser-detail"><p>${detail}</p>${action(url('website',{},anchor),t('Open working page','Открыть страницу'),'up')}<small class="pf-site-note">${t('Concept page · Live site opens separately','Концепция страницы · Рабочий сайт открывается отдельно')}</small>${studioDetails(c,i)}</div></div></div>
        <div class="rn-phone"><div class="rn-phone-top"><a href="${url('website')}">${e(h.name)}</a><small class="pc-phone-concept">${t('Concept','Концепция')}</small></div>${insideNav(i)}<div class="pf-site-viewport" tabindex="0" role="region" aria-label="${t('Scrollable mobile preview','Прокручиваемый мобильный предпросмотр')}"><figure>${photo(img,'','',false,i!==0)}<figcaption><h3>${headline}</h3></figcaption></figure><p>${detail}</p>${action(url('website',{},anchor),t('Open working page','Открыть страницу'),'up')}${studioDetails(c,i)}</div></div></article>`).join('')}
      </div>
      <dialog class="sg-viewer-dialog" data-sg-dialog aria-label="${t('Expanded website preview','Расширенный просмотр сайта')}"><div class="sg-dialog-top"><strong>${t('Website studio','Студия сайта')}</strong><button type="button" data-close>${t('Back to presentation','К презентации')} ×</button></div><div data-sg-dialog-slot></div></dialog>
    </div>
    <footer class="rn-editorial-foot"><small>${t('Interactive concept · Links open the working website','Интерактивная концепция · Ссылки открывают работающий сайт')}</small>${action(url('website'),t('Visit the full website','Открыть полноценный сайт'),'up')}</footer>
  </div>`;
}
