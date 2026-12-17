import {qrSvg} from '../qr.mjs';
import {designs,passport} from './hotels.mjs';
import {economics,shiftDate,today} from './scenario.mjs';
import {e,icon,action,pad,submit,shell,mark} from './ui.mjs';

export const chapters=[
  ['arrival','The Arrival','Прибытие'],
  ['identity','Hotel Identity','Характер отеля'],
  ['website','The Website','Сайт отеля'],
  ['discovery','Discovery Intelligence','Поиск и рекомендации'],
  ['booking','Direct Booking','Прямые заявки'],
  ['revenue','Revenue Intelligence','Экономика отеля'],
  ['guest','Guest Experience','Опыт гостя'],
  ['invisible','Invisible Technology','Невидимые технологии'],
  ['owner',"Owner’s Perspective",'Взгляд владельца'],
  ['growth','Growth Observatory','Обсерватория роста'],
  ['atelier','Design Atelier','Дизайн-ателье'],
  ['ecosystem','Connected Ecosystem','Связанная экосистема'],
  ['proposal','Private Proposal','Личное предложение'],
  ['activation','Activation Journey','Путь к запуску'],
  ['invitation','Final Invitation','Приглашение']
];

export function designSelector(c,active=false) {
  const {t,url,design,photo}=c;
  const directions={
    signature:['hero','Warm editorial','Тёплая классика','Quiet luxury · Natural textures','Тихая роскошь · Натуральные фактуры'],
    heritage:['interior','Formal symmetry','Симметрия','Classical proportions · Timeless detail','Классические пропорции · Детали'],
    metropolitan:['journey','Graphic grid','Строгая сетка','Bold typography · Architectural rhythm','Выразительная типографика · Ритм'],
    coastal:['exterior','Open horizons','Свобода линий','Light spaces · A sense of escape','Светлые пространства · Свобода'],
    imperial:['hero','Grand arrival','Торжественное прибытие','Deep tones · Formal elegance','Глубокие тона · Элегантность'],
    mediterranean:['dining','Sunlit living','Солнечная жизнь','Warm earth · Open courtyards','Тёплые оттенки · Простор'],
    alpine:['journey','Mountain retreat','Горное уединение','Timber tones · Natural calm','Древесные тона · Природный покой'],
    nordic:['interior','Considered simplicity','Осмысленная простота','Clear grids · Calm neutrals','Чёткая сетка · Спокойные тона'],
    'urban-loft':['interior','Industrial rhythm','Индустриальный ритм','Structural lines · Warm metal','Чёткие линии · Тёплый металл'],
    wellness:['exterior','Restorative spaces','Пространство отдыха','Botanical tones · Gentle rhythm','Природные тона · Мягкий ритм'],
    desert:['journey','Sculptural silence','Скульптурная тишина','Warm earth · Expansive space','Тёплая земля · Простор'],
    'avant-garde':['dining','Artful contrast','Художественный контраст','Asymmetry · Expressive geometry','Асимметрия · Выразительная геометрия']
  };
  return `<div class="imperial-v3 iv3-worlds"><header class="iv3-worlds-heading"><small>ATELVIAN / TWELVE WORLDS</small><h3>${t('Twelve distinct identities','Двенадцать уникальных идентичностей')}</h3><p>${t('Explore the collection and open a website concept in your chosen direction.','Изучите коллекцию и откройте концепцию сайта в выбранном направлении.')}</p></header><div class="directions imperial-atelier">${designs.map(({collection,name},i)=>{
    const [image,en,ru,descriptionEn,descriptionRu]=directions[collection];
    return `<a class="sample ${collection}" href="${url('website',{design:collection})}" ${design===collection&&active?'aria-current="true"':''}>
    ${photo(image,'','atelier-photo')}<span>${pad(i+1)} ${icon('up')}</span>
    <div><small>ATELVIAN / ${t(en,ru)}</small><strong>${name}</strong><small class="atelier-description">${t(descriptionEn,descriptionRu)}</small><span class="atelier-open">${t('Explore design','Изучить дизайн')} ${icon('arrow')}</span></div></a>`;}).join('')}</div></div>`;
}

export function offerCard(c) {
  const {h:{offer,name},copy,t,money}=c;
  return `<div class="paper proposal-card imperial-proposal"><div class="imperial-proposal-head"><span class="eyebrow">ATELVIAN / PRIVATE PROPOSAL</span><h3>${e(offer.plan)}</h3><small>${t('Prepared for','Подготовлено для')} ${e(name)}</small></div>
    <div class="pair"><div><small>${t('Implementation','Внедрение')}</small><strong>${money(offer.setup)}</strong><small>${t('One-time','Разово')}</small></div>
    <div><small>${t('Per month','В месяц')}</small><strong>${money(offer.monthly)}</strong><small>${t('Subscription','Подписка')}</small></div></div>
    <div class="imperial-proposal-scope"><span class="eyebrow">${t('Proposed scope','Предлагаемый объём работ')}</span><p>${copy(offer.scope)}</p></div>
    <div class="imperial-proposal-terms"><span class="eyebrow">${t('Terms','Условия')}</span><small>${copy(offer.terms)}</small></div>
    <div class="imperial-proposal-foot">${icon('lock')}<small>${t('Private discussion · No paid commitment','Персональное обсуждение · Без финансовых обязательств')}</small></div></div>`;
}

export function discovery(c) {
  const {t,h,copy,url,photo}=c; const d=h.discovery;
  const query=t('Find a boutique hotel in','Найти бутик-отель в')+' '+e(h.city);
  const label=t('Illustrative preview','Демонстрационный пример');
  const tabNames=['Google',t('AI Overview','Обзор ИИ'),'ChatGPT','Perplexity',t('Local','Карта')];
  const searchHeader=(name,style='')=>`<div class="search-mast imperial-mast ${style}"><span>${name}</span><small>${label}</small></div>`;
  const source=`<div class="imperial-source">${icon('globe')}<div><strong>${t('Hotel website concept','Концепт сайта отеля')}</strong><small>${copy(d.source)}</small></div></div>`;
  const google='<span class="google-word" aria-label="Google"><b>G</b><b>o</b><b>o</b><b>g</b><b>l</b><b>e</b></span>';
  return `<div class="discovery-experience imperial-discovery">
    <div class="imperial-discovery-intro"><span>ATELVIAN / DISCOVERY LAB</span><small>${t('Five discovery perspectives','Пять способов поиска')}</small></div>
    <div class="paper search imperial-search" data-tabs>
      <div class="tab-bar" role="group" aria-label="${t('Discovery modes','Режимы поиска')}">${tabNames.map((name,i)=>`<button type="button" aria-pressed="${i===0}">${name}</button>`).join('')}</div>
      <article>${searchHeader(google,'google-mode')}<div class="query-line">${icon('search')}${query}</div>
      <div class="imperial-search-nav"><strong>${t('All','Все')}</strong><span>${t('Hotels','Отели')}</span><span>${t('Images','Фото')}</span></div>
      <div class="result-layout"><div><small>${t('Official website concept','Концепт официального сайта')}</small><h3>${copy(d.title)}</h3><p>${copy(d.description)}</p></div>${photo('hero')}</div>
      </article>
      <article hidden>${searchHeader(google,'google-mode')}<div class="query-line">${icon('search')}${copy(d.query)}</div>
      <div class="imperial-answer overview"><div class="imperial-answer-label">✧ ${t('AI Overview','Обзор ИИ')}</div><p>${copy(d.answer)}</p>${source}</div></article>
      <article hidden>${searchHeader('ChatGPT','chat-mode')}<div class="imperial-prompt">${copy(d.query)}</div>
      <div class="imperial-answer"><div class="imperial-answer-label">✧ ${t('Example assistant response','Пример ответа ассистента')}</div><p>${copy(d.answer)}</p>${source}</div></article>
      <article hidden>${searchHeader('Perplexity','perplexity-mode')}<div class="query-line">${icon('search')}${copy(d.query)}</div>
      <div class="imperial-answer"><div class="imperial-answer-label">${t('Example answer with source','Пример ответа с источником')}</div><p>${copy(d.answer)}</p>${source}</div></article>
      <article hidden>${searchHeader(t('Local Discovery','Локальный поиск'),'local-mode')}
      <div class="imperial-local-photo">${photo('exterior')}<span>${icon('pin')} ${e(h.city)}</span></div>
      <div class="imperial-local-details"><h3>${e(h.name)}</h3><p>${copy(h.location)}</p><small>${t('Profile concept · No verified map listing','Концепт профиля · Без подтверждённой карточки на карте')}</small></div></article>
      <div class="imperial-evidence-note">${icon('globe')}<small>${t('Simulated interfaces, not live results. No affiliation, verified rankings, referrals or AI citations.','Симуляции интерфейсов, не реальная выдача. Без связи с сервисами, подтверждённых позиций, переходов или цитирования ИИ.')}</small></div>
      <div class="discovery-actions">${action(url('website'),t('Explore website','Изучить сайт'),'up')}${action(url('website',{},'reserve'),t('Try direct booking','Попробовать бронирование'),'arrow','text-link')}</div>
    </div>
    <div class="discovery-path"><span><small>01 · DISCOVER</small>${t('Search & AI','Поиск и ИИ')}</span><span><small>02 · EXPLORE</small>${t('Official website','Официальный сайт')}</span><span><small>03 · RESERVE</small>${t('Direct request','Прямая заявка')}</span></div>
    <div class="discovery-foundation"><span>Technical SEO</span><span>Local discovery</span><span>Structured data</span><span>GEO</span></div>
  </div>`;
}

export function bookingFields(c,room=0,params=new URLSearchParams()) {
  const {h,t,now}=c;
  const min=today(h,now);
  const arrival=params.get('arrival')||shiftDate(min,7);
  const departure=params.get('departure')||shiftDate(min,9);
  return `<div class="field-row"><label>${t('Arrival','Заезд')}
    <input type="date" required name="arrival" min="${min}" value="${e(arrival)}"></label>
    <label>${t('Departure','Выезд')}<input type="date" required name="departure" min="${min}" value="${e(departure)}"></label></div>
    <div class="field-row"><label>${t('Room','Номер')}<select name="room">${h.rooms.map((r,i)=>
      `<option value="${i}" data-capacity="${r.guests}"${room===i?' selected':''}>${e(r.name)}</option>`).join('')}</select></label>
    <label>${t('Guests','Гости')}<input type="number" name="guests" min="1" max="${h.rooms[room].guests}" required
    value="${e(params.get('guests')||Math.min(2,h.rooms[room].guests))}"></label></div>`;
}

export function growthChecks(c) {
  const {h,lang,design,t,url}=c;
  const audit=passport(h,lang,design);
  const names=['Основные страницы','Согласование контента','Профиль отеля','Подтверждение домена','Доступ поисковиков','Система бронирования'];
  const {channels}=c.session.scenario.view();
  const pct=Math.round(audit.readyCount*100/audit.totalChecks);
  return `<div class="imperial-growth paper readiness">
    <div class="imperial-growth-head"><div><span class="eyebrow">ATELVIAN / GROWTH OBSERVATORY</span><h3>${t('Discovery readiness','Готовность к поиску')}</h3></div><div class="imperial-growth-score"><strong>${audit.readyCount}/${audit.totalChecks}</strong><small>${t('Checks passed','Проверок пройдено')}</small></div></div>
    <progress max="100" value="${pct}" aria-label="${t('Launch readiness','Готовность к запуску')}"></progress>
    <div class="imperial-growth-checks">${audit.checks.map((check,i)=>`<div class="row"><span>${t(check.title,names[i])}</span><span class="imperial-check ${check.ready?'ready':''}">${check.ready?icon('check'):'○'} ${check.ready?t('Ready','Готово'):t('Pending','Ожидает')}</span></div>`).join('')}</div>
    <div class="imperial-growth-measure"><span class="eyebrow">${t('Live measurement','Реальные измерения')}</span><div class="imperial-growth-metrics">${[t('Search impressions','Показы в поиске'),t('AI citations','Цитирование ИИ'),t('Website traffic','Посещения сайта')].map(name=>`<div><small>${name}</small><strong>—</strong><small>${t('Not connected','Не подключено')}</small></div>`).join('')}</div></div>
    <div class="imperial-growth-channel"><small>${t('Sample booking channels · Fictional data','Пример каналов · Условные данные')}</small><strong>${Math.round(channels.directShare*100)}% <small>${t('direct','напрямую')}</small></strong><progress max="100" value="${Math.round(channels.directShare*100)}" aria-label="${t('Sample direct share','Пример доли прямых броней')}"></progress></div>
    <small class="imperial-growth-note">${t('Readiness is not a search ranking. Private previews are not indexed.','Готовность не равна позициям в поиске. Закрытые демо не индексируются.')}</small>
  </div>`;
}
function title(name) {
  const words=name.trim().split(/\s+/);
  const last=words.pop();
  return (words.length?e(words.join(' '))+' ':'')+'<i>'+e(last)+'</i>';
}

export function presentation(c) {
  const {h,t,photo,copy,url,money,logo,publicDemo,post}=c;
  const {revenue,channels,guest}=c.session.scenario.view();
  const model=economics(h,new URLSearchParams());
  const next=t('Next chapter','Следующая глава');
  const back=t('Previous chapter','Предыдущая глава');
  const index=t('Chapters','Главы');
  const chapterButton=`<button class="index-button" data-show="chapters">${icon('grid')}${index}</button>`;
  const scenes=[];
  function scene(style,content,bg='') {
    const [id,en,ru]=chapters[scenes.length];
    scenes.push(`<section id="${id}" class="scene ${style}" data-label="${t(en,ru)}" aria-label="${t(en,ru)}">
      ${bg?photo(bg,'','backdrop',!scenes.length):''}<div class="frame">${content}</div></section>`);
  }
  function split(heading,text,content,cta='',style='',bg='') {
    const [,en,ru]=chapters[scenes.length];
    scene('split '+style,`<div class="copy"><span class="eyebrow ruled">${pad(scenes.length+1)} &nbsp; ${t(en,ru)}</span>
      <h2>${heading}</h2><p>${text}</p>${cta}</div><div class="exhibit">${content}</div>`,bg);
  }
  const hero=`<div class="arrival-copy imperial-arrival imperial-v3">
    <p class="eyebrow ruled">${t('A private presentation for','Персональная презентация для')}</p>
    <h1 class="${h.name.length>19?'long-name':''}">${title(h.name)}</h1>
    <p class="location">${icon('pin')}${copy(h.location)}</p>
    <div class="imperial-hero-rule"></div>
    <p class="hero-promise">${t('Exceptional hospitality deserves exceptional technology.','Исключительное гостеприимство заслуживает исключительных технологий.')}</p>
    <p class="imperial-hero-detail">${t('Your identity. Your guests. Your independence.','Ваш характер. Ваши гости. Ваша независимость.')}</p>
    <div class="start">${action('#identity',t('Begin the journey','Начать путешествие'))}${chapterButton}</div>
    </div><aside class="imperial-cover-note"><span>ATELVIAN / PRIVATE EDITION</span><small>${publicDemo?t('Fictional hotel concept','Концепт вымышленного отеля'):t('Prepared for your property','Подготовлено для вашего отеля')}</small><div class="imperial-cover-line"></div><span>01 / ${pad(chapters.length)}</span></aside>`;
  scene('arrival iv3-arrival-scene',hero,'hero');

  split(t('Let the world <i>discover you.</i>','Пусть мир <i>узнает о вас.</i>'),copy(h.brand.story),
    `<div class="iv3-transformation imperial-v3" data-tabs>
      <div class="iv3-transform-head"><span>ATELVIAN / 02</span><small>${t('Illustrative comparison','Демонстрационное сравнение')}</small></div>
      <div class="tab-bar" role="group" aria-label="${t('Transformation comparison','Сравнение трансформации')}"><button type="button" aria-pressed="true">${t('Before','До')}</button><button type="button" aria-pressed="false">${t('After','После')}</button></div>
      <article class="iv3-before"><div class="iv3-transform-image">${photo('exterior',h.city)}</div><div class="iv3-transform-copy"><small>${t('Conventional digital presence','Обычное цифровое присутствие')}</small><h3>${e(h.name)}</h3><p>${t('A basic listing with fragmented guest information.','Базовая карточка с разрозненной информацией для гостя.')}</p></div></article>
      <article class="iv3-after" hidden><div class="iv3-transform-image">${photo('exterior',h.city)}<div class="iv3-transform-brand">${logo}<span>${e(h.name)}</span></div></div><div class="iv3-transform-copy"><small>${t('ATELVIAN digital identity','Цифровая идентичность ATELVIAN')}</small><h3>${t('One connected experience','Единое цифровое пространство')}</h3><p>${t('A branded website, direct contact and connected guest services.','Фирменный сайт, прямой контакт и связанные гостевые сервисы.')}</p>${action(url('website'),t('Explore the concept','Открыть концепт'),'up','text-link')}</div></article>
      </div>`,
    `<small>${publicDemo?t('Fictional concept · Original illustrations','Вымышленная гостиница · Авторские иллюстрации'):t('Private design study','Персональная концепция дизайна')} · ${h.roomCount} ${t('rooms','номеров')}</small>`,'portrait');

  split(t('The first <i>impression.</i>','Первое <i>впечатление.</i>'),
    t('Before a guest steps inside, they meet your hotel online. Walk through the rooms, the experiences and the path to a stay.',
      'Знакомство начинается задолго до заселения. Пройдите путь гостя от первой фотографии до выбора номера.'),
    `<div class="imperial-website imperial-v3 iv3-website-studio" data-tabs data-preview-mode="auto"><div class="iv3-device-bar" role="group" aria-label="${t('Preview width','Ширина предпросмотра')}">${[['auto','Auto'],['desktop','Desktop'],['fold','Fold'],['mobile','Mobile']].map(([mode,label])=>`<button type="button" data-preview-width="${mode}" aria-pressed="${mode==='auto'}">${label}</button>`).join('')}</div><div class="imperial-browser-top"><span>● ● ●</span><small>${e(h.name)} / ${t('Website Studio · Preview','Website Studio · Предпросмотр')}</small>${icon('globe')}</div><div class="tab-bar" role="group" aria-label="${t('Website preview','Предпросмотр сайта')}">${[t('Arrival','Главная'),t('Rooms','Номера'),t('Experiences','Впечатления'),t('Reservation','Бронирование')].map((name,i)=>`<button type="button" aria-pressed="${i===0}">${name}</button>`).join('')}</div>
    ${[['hero',copy(h.brand.headline),copy(h.brand.story),''],[h.rooms[0].photo,e(h.rooms[0].name),copy(h.rooms[0].description),'rooms'],['dining',t('A stay to remember','Отдых, который запомнится'),copy(h.facts.breakfast),h.services.length?'experiences':'location'],['interior',t('Your next escape','Ваше следующее путешествие'),t('Choose your dates and send a direct request.','Выберите даты и отправьте прямую заявку.'),'reserve']].map(([image,headline,detail,anchor],i)=>`<article${i?' hidden':''}><figure>${photo(image)}<figcaption><span>${e(h.name)}</span><h3>${headline}</h3></figcaption></figure><div class="imperial-website-body"><p>${detail}</p>${action(url('website',{},anchor),t('Explore','Открыть'),'up','text-link')}</div></article>`).join('')}
    <div class="imperial-website-footer"><span>ATELVIAN / ${t('Interactive preview','Интерактивный просмотр')}</span><small>${t('Preview only · Open website for full interaction','Предпросмотр · Откройте сайт для полного взаимодействия')}</small></div></div>`,
    action(url('website'),t('Visit the website','Открыть сайт'),'up'),'flip');

  split(t('Be found. <i>Be booked.</i>','Быть найденным. <i>Быть выбранным.</i>'),
    t('SEO and GEO make reliable hotel information discoverable. An optimized direct channel helps turn discovery into a reservation request. Explore five illustrative discovery perspectives.',
      'SEO и GEO помогают сделать достоверную информацию об отеле доступной. Собственный сайт помогает превратить поиск в прямую заявку. Изучите пять демонстрационных режимов поиска.'),
    discovery(c),action(url('growth'),t('Inspect the sources','Изучить источники')),'','journey');

  split(t('A direct <i>request.</i>','Напрямую <i>в отель.</i>'),
    t('Choose a room and dates to build a sample stay. The hotel makes the final decision.','Выберите даты и номер. Решение по заявке принимает отель.'),
    `<div class="imperial-reservation"><div class="imperial-reservation-photo">${photo(h.rooms[0].photo)}<div><span class="eyebrow">${t('DIRECT RESERVATIONS','ПРЯМЫЕ ЗАЯВКИ')}</span><h3>${e(h.name)}</h3></div></div><form class="paper booking" method="get" action="${c.path}/website#reserve">${c.params}<input type="hidden" name="view" value="quote">
    <div class="imperial-booking-head"><span class="eyebrow">${t('Sample stay','Пример проживания')}</span><small>${t('No real availability','Без реального наличия')}</small></div>${bookingFields(c)}
    ${submit(t('Review stay','Посмотреть расчёт'))}<small>${t('No payment · Request only','Без оплаты · Только заявка')}</small></form></div>`,
    `<small>${t('Demo only · No payment or real reservation','Демонстрация без оплаты и реальной брони')}</small>`,'flip','suite');

  split(t('The value of <i>direct.</i>','Ценность прямых <i>заявок.</i>'),
    t('Move a share of agency sales to your website. See how the estimated monthly commission changes.',
      'Перенесите часть продаж с агрегаторов на сайт. Посмотрите, как изменится расчётная экономия на комиссии.'),
    `<div class="paper projection imperial-roi" data-imperial-roi data-rooms="${h.roomCount}" data-cost="${h.offer.monthly}" data-setup="${h.offer.setup}" data-currency="${h.currency}">
      <span class="eyebrow">ATELVIAN / DIRECT REVENUE SIMULATOR</span><small>${t('Estimated monthly saving, less subscription','Расчётная экономия в месяц за вычетом подписки')}</small>
      <output class="figure" data-savings aria-live="polite">${money(model.net)}</output>
      <div class="revenue-annual"><small>${t('First-year difference after setup','Разница за первый год после внедрения')}</small><strong data-year>${money(model.net*12-h.offer.setup)}</strong></div>
      <div class="imperial-roi-fields">${[['adr',t('Nightly rate','Цена ночи'),model.adr,0,100000],['occupancy',t('Occupancy %','Загрузка %'),model.occupancy,0,100],['otaShare',t('OTA share %','Доля OTA %'),model.otaShare,0,100],['commission',t('OTA fee %','Комиссия OTA %'),model.commission,0,100]].map(([key,label,value,min,max])=>`<label>${label}<input type="number" data-roi-field="${key}" value="${value}" min="${min}" max="${max}" step="any"></label>`).join('')}</div>
      <label>${t('Agency sales shifted','Доля переноса')} <output>${model.shift}%</output><input type="range" value="${model.shift}" min="0" max="100" data-shift data-roi-field="shift"></label>
      <div class="imperial-roi-share"><small>${t('Direct booking share','Доля прямых бронирований')}</small><div><strong data-direct-before>${100-model.otaShare}%</strong><span>→</span><strong data-direct-after>${(100-model.otaShare+model.otaShare*model.shift/100).toFixed(1)}%</strong></div><progress data-direct-progress max="100" value="${100-model.otaShare+model.otaShare*model.shift/100}" aria-label="${t('Modeled direct share','Расчётная доля прямых броней')}"></progress></div>
      <small>${h.roomCount} ${t('rooms · 30-day model','номеров · модель на 30 дней')}</small><small class="model-note">${t('Scenario, not a forecast. Unchanged occupancy and rate. Excludes marketing, taxes and payment costs.','Сценарий, не прогноз. Загрузка и цена неизменны. Без маркетинга, налогов и платёжных затрат.')}</small></div>`,
    action(url('owner',{},'model'),t('Change assumptions','Изменить расчёт')),'numbers');

  split(t('Already <i>at home.</i>','Уже <i>как дома.</i>'),
    t('When is breakfast? Can I have fresh towels? Open the guest view to try the concierge and follow a request.',
      'Когда завтрак? Можно свежие полотенца? Спросите консьержа и проследите за выполнением заявки.'),
    `<div class="guest-stage imperial-guest"><div class="imperial-phone-shell">
      <a href="${url('guest')}" class="phone imperial-phone">
        <div class="imperial-phone-top"><span>${e(h.name)}</span><span>${icon('globe')}</span></div>
        <figure>${photo('dining')}<figcaption><small>${t('YOUR PRIVATE RETREAT','ВАШ ЛИЧНЫЙ ОТДЫХ')}</small><h3>${c.status('guest')}</h3></figcaption></figure>
        <div class="imperial-phone-content"><div class="imperial-room"><span>${t('Your stay','Ваше пребывание')}</span><strong>${t('Room','Номер')} ${e(guest.room.label)}</strong></div>
        <div class="imperial-concierge"><span>✧ ATELVIAN CONCIERGE</span><p>${t('How may we make your stay exceptional?','Как сделать ваш отдых особенным?')}</p></div>
        <div class="guest-shortcuts">${[[t('Wi-Fi','Wi-Fi'),'globe'],[t('Housekeeping','Уборка'),'check'],[t('Concierge','Консьерж'),'mail'],[t('My stay','Мой визит'),'arrow']].map(([v,k])=>`<span>${icon(k)}${v}</span>`).join('')}</div>
        <p class="imperial-breakfast">${copy(h.facts.breakfast)}</p>
        <span class="imperial-enter">${t('Open guest experience','Открыть кабинет гостя')} ${icon('arrow')}</span></div>
      </a></div><div class="guest-qr"><span class="eyebrow">${t('A seamless arrival','Простое подключение')}</span>${logo}<strong>${e(h.name)}</strong>${qrSvg(h.qrEntry).replace('<svg ','<svg width="120" height="120" ')}<small>${h.qrOrigin?t('Scan demo','Сканируйте демо'):t('QR specimen','Макет QR')}</small><p>${t('No app download required','Без установки приложения')}</p></div></div>`,
    action(url('guest'),t('Enter as a guest','Войти как гость'),'up'),'flip','interior');

  split(t('One request. <i>One hotel.</i>','Один запрос. <i>Вся гостиница.</i>'),
    t('Open the guest demo and send a request. Switch to operations to assign it, then return to the guest view to see the status in the same session.',
      'Отправьте запрос в гостевом демо. Перейдите в управление, назначьте заявку и вернитесь в гостевой интерфейс, чтобы увидеть статус в той же сессии.'),
    `<div class="imperial-operations" data-tabs>
      <div class="imperial-ops-head"><span>ATELVIAN / SERVICE ORCHESTRATION</span><small>${t('Interactive simulation','Интерактивная симуляция')}</small></div>
      <div class="tab-bar" role="group" aria-label="${t('Service journey','Путь запроса')}">${[t('Requested','Запрос'),t('Assigned','Назначен'),t('Cleaning','Уборка'),t('Ready','Готов')].map((label,i)=>`<button type="button" aria-pressed="${i===0}"><small>${pad(i+1)}</small>${label}</button>`).join('')}</div>
      ${[
        [t('Cleaning requested','Уборка запрошена'),t('New request','Новая заявка'),t('Awaiting assignment','Ожидает назначения')],
        [t('Request confirmed','Запрос подтверждён'),t('Assigned to team','Передано службе уборки'),t('Task received','Задача получена')],
        [t('Your room is being cleaned','Ваш номер убирают'),t('Service in progress','Услуга выполняется'),t('Cleaning in progress','Идёт уборка')],
        [t('Your room is ready','Ваш номер готов'),t('Request completed','Заявка выполнена'),t('Room ready','Номер готов')]
      ].map((state,i)=>`<article${i?' hidden':''}><div class="imperial-ops-progress" aria-hidden="true">${Array.from({length:4},(_,j)=>`<span class="${j<=i?'done':''}"></span>`).join('')}</div>
      <div class="imperial-ops-devices">${[[t('Guest','Гость'),'globe',url('guest',{},'requests')],[t('Reception','Ресепшен'),'grid',url('owner',{},'requests')],[t('Housekeeping','Уборка'),'check',url('owner',{},'requests')]].map(([role,glyph,href],j)=>`<a class="imperial-ops-device" href="${href}"><div class="imperial-ops-role">${icon(glyph)}<span>${role}</span></div><small>${t('Room','Номер')} ${e(guest.room.label)}</small><h3>${state[j]}</h3><span class="imperial-ops-state"><i></i>${i===3?t('Complete','Готово'):t('Step','Этап')+' '+pad(i+1)}</span><span class="imperial-ops-link">${t('Open demo','Открыть демо')} ${icon('up')}</span></a>`).join('')}</div>
      <p class="imperial-ops-caption">${[t('A guest asks for cleaning from their phone.','Гость запрашивает уборку со смартфона.'),t('Reception assigns the request to the team.','Ресепшен назначает заявку сотруднику.'),t('The team updates progress; the guest can follow it.','Команда обновляет статус, а гость видит ход уборки.'),t('The team marks the task complete.','Команда отмечает задачу выполненной.')][i]}</p></article>`).join('')}
      <small class="imperial-ops-note">${t('Illustration only. Open the guest and owner demos to change actual session state.','Иллюстрация. Откройте демо гостя и владельца, чтобы изменить состояние текущей сессии.')}</small></div>`,
    action(url('guest'),t('Start guest request','Создать запрос гостя')),'','welcome');

  split(t('The view from <i>your side.</i>','С точки зрения <i>владельца.</i>'),
    t('Follow guest requests behind the scenes and see which channels brought business this week.',
      'Посмотрите, как команда обрабатывает заявки и какие каналы привели гостей за неделю.'),
    `<div class="imperial-owner"><div class="imperial-owner-head"><div><span class="eyebrow">ATELVIAN / PRIVATE OFFICE</span><h3>${t('Your hotel, at a glance.','Ваш отель — в одном взгляде.')}</h3></div><span class="imperial-owner-tag">${t('Sample week','Пример недели')}</span></div>
    <div class="imperial-owner-revenue"><small>${t('Confirmed booking value','Сумма подтверждённых броней')}</small><strong class="figure">${money(revenue.confirmedBookingValue/100)}</strong></div>
    <div class="imperial-owner-metrics"><div><small>${t('Confirmed bookings','Подтверждённые брони')}</small><strong>${revenue.confirmedCount}</strong></div><div><small>${t('Service requests','Запросы гостей')}</small><strong>${guest.requests.length}</strong></div></div>
    <div class="imperial-owner-channel"><div class="row"><span>${t('Direct booking share','Доля прямых броней')}</span><strong>${Math.round(channels.directShare*100)}%</strong></div><progress class="direct-share" max="100" value="${Math.round(channels.directShare*100)}" aria-label="${t('Sample direct booking share','Демонстрационная доля прямых броней')}"></progress><div class="imperial-channel-legend"><span><i></i>${t('Direct','Прямые')}</span><span><i></i>${t('Other channels','Другие каналы')}</span></div></div>
    <div class="imperial-office-links">${action(url('owner',{},'requests'),t('Service desk','Запросы гостей'),'up','text-link')}${action(url('growth'),t('Growth observatory','Обсерватория роста'),'up','text-link')}</div>
    <small class="imperial-owner-disclaimer">${t('Synthetic session data · No live hotel records','Синтетические данные сессии · Не реальные данные гостиницы')}</small></div>`,
    action(url('owner'),t('Explore operations','Взгляд изнутри'),'up'),'flip numbers');

  split(t('Ready to <i>be seen?</i>','Готовы <i>к открытию?</i>'),
    t('See the readiness of your future website, then explore how search visibility, traffic sources and direct booking conversion could be measured after activation. The private demo is not indexed.',
      'Проверьте готовность будущего сайта и узнайте, как после подключения можно измерять видимость, источники трафика и конверсию прямых бронирований. Приватное демо не индексируется.'),
    growthChecks(c),action(url('growth'),t('Open observatory','Открыть обзор')),'','exterior');

  scene('atelier',`<div class="section-heading"><span class="eyebrow ruled">11 &nbsp; ${t('Design Atelier','Дизайн-ателье')}</span>
    <h2>${t('One address, <i>twelve expressions.</i>','Один отель, <i>двенадцать стилей.</i>')}</h2></div>
    <div class="imperial-v3 iv3-architect" data-tabs><header><small>ATELVIAN / ARCHITECT STUDIO</small><h3>${t('Three creative directions','Три творческих направления')}</h3><p>${t('Compare curated concepts for your hotel.','Сравните подготовленные концепции для вашего отеля.')}</p></header><div class="tab-bar" role="group" aria-label="${t('Creative directions','Творческие направления')}">${[t('Signature','Классика'),t('Imperial','Империал'),t('Wellness','Природа')].map((label,i)=>`<button type="button" aria-pressed="${i===0}">${label}</button>`).join('')}</div>${[['signature','hero',['#F3F0E7','#C4AE83','#202C26'],t('Warm editorial','Тёплая классика')],['imperial','interior',['#101C17','#17382E','#C4AE83'],t('Formal elegance','Торжественная элегантность')],['wellness','exterior',['#FAF9F5','#829487','#52645A'],t('Botanical calm','Природное спокойствие')]].map(([id,img,palette,label],i)=>`<article${i?' hidden':''}><div class="iv3-architect-photo">${photo(img)}</div><div class="iv3-architect-detail"><h4>${label}</h4><div class="iv3-swatches">${palette.map(color=>`<span data-color="${color}">${color}</span>`).join('')}</div>${action(url('website',{design:id}),t('Preview website','Предпросмотр сайта'),'up','text-link')}</div></article>`).join('')}<footer>${t('Curated design previews · No AI generation in this demo','Подготовленные концепции · Без генерации ИИ в этом демо')}</footer></div>
    ${designSelector(c)}`);

  split(t('Each request, <i>connected.</i>','Одна заявка, <i>вся команда.</i>'),
    t('One connected experience, from the first discovery to the last moment of a stay. Explore the working demo modules and their boundaries.','Единый путь от первого знакомства до завершения отдыха. Изучите работающие демомодули и их границы.'),
    `<div class="imperial-ecosystem imperial-v3 iv3-ecosystem"><div class="imperial-ecosystem-core">${mark}<strong>ATELVIAN</strong><small>${t('One hotel identity','Единый профиль отеля')}</small></div>
    <div class="iv3-journey" data-tabs><div class="tab-bar" role="group" aria-label="${t('Guest journey','Путь гостя')}">${[t('Discover','Поиск'),t('Contact','Контакт'),t('Stay','Проживание'),t('Improve','Развитие')].map((label,i)=>`<button type="button" aria-pressed="${i===0}">${label}</button>`).join('')}</div>
    ${[['website','globe','',t('Discover the hotel','Открыть отель'),t('A branded website introduces rooms and experiences.','Фирменный сайт знакомит с номерами и впечатлениями.')],['website','mail','reserve',t('Contact the hotel','Связаться с отелем'),t('A direct inquiry starts a conversation with the property.','Прямая заявка начинает диалог с гостиницей.')],['guest','check','concierge',t('Request a service','Запросить услугу'),t('Guest requests enter the demo service workflow.','Запрос гостя поступает в демонстрационный сервисный процесс.')],['growth','grid','',t('Review opportunities','Изучить возможности'),t('The owner can inspect growth opportunities and evidence gaps.','Владелец изучает возможности роста и недостающие данные.')]].map(([id,glyph,hash,heading,detail],i)=>`<article${i?' hidden':''}><span class="iv3-journey-icon">${icon(glyph)}</span><div><small>0${i+1} / 04</small><h3>${heading}</h3><p>${detail}</p>${action(url(id,{},hash),t('Explore demo','Открыть демо'),'up','text-link')}</div></article>`).join('')}</div>
    ${`<div class="imperial-ecosystem-grid">${[['website',t('Website','Сайт'),'globe',''],['website',t('Direct requests','Прямые заявки'),'mail','reserve'],['guest',t('Guest concierge','Консьерж'),'mail','concierge'],['owner',t('Service desk','Сервис'),'check','requests'],['owner',t('Private office','Кабинет'),'grid',''],['growth',t('Growth intelligence','Аналитика'),'globe','']].map(([id,label,glyph,hash])=>`<a href="${url(id,{},hash)}">${icon(glyph)}<strong>${label}</strong><small>${t('Explore demo','Открыть демо')} ${icon('up')}</small></a>`).join('')}</div><div class="imperial-ecosystem-note"><small>${t('Connected within this demo session. External PMS, payment and analytics integrations require separate verification.','Связано внутри демосессии. Внешние PMS, платежи и аналитика требуют отдельной проверки.')}</small></div>`}</div>`,
    '', 'flip');

  split(t('Prepared <i>for you.</i>','Специально <i>для вас.</i>'),
    t('Your own direct channel, with zero ATELVIAN commission on bookings.','Собственный канал продаж с нулевой комиссией ATELVIAN за бронирования.'),
    offerCard(c),action(url('invitation'),t('Review invitation','Посмотреть приглашение')),'','interior');

  const steps=[
    [t('A conversation','Знакомство'),t('Agree on languages, goals and the visual direction.','Определим цели, языки и стиль.')],
    [t('The first edition','Первый макет'),t('Review the rooms, photography, rates and hotel facts.','Проверим описания, фотографии, цены и факты об отеле.')],
    [t('Rehearsal','Репетиция'),t('Test a stay with the front desk and housekeeping.','Пройдём путь гостя со стойкой регистрации и службой уборки.')],
    [t('Your approval','Ваше согласование'),t('Verify the domain and connections. Publish only with your sign-off.','Проверим домен и подключения. Публикация только с вашего согласия.')]
  ];
  split(t('From idea <i>to opening.</i>','От идеи <i>к открытию.</i>'),
    t('Explore the four stages of a proposed launch.','Познакомьтесь с четырьмя этапами подготовки к запуску.'),
    `<div class="steps">${steps.map(([name,note],i)=>`<details name="steps"${i===0?' open':''}><summary><small>${pad(i+1)}</small>${name}</summary><p>${note}</p></details>`).join('')}</div>`,
    action('#invitation',t('Continue','Далее')),'flip');

  scene('finale',`<div class="imperial-finale">${mark}<p class="eyebrow">${e(h.name)} &nbsp; × &nbsp; ATELVIAN</p><div class="imperial-finale-rule"></div>
    <h2>${t('Let your hotel become <i>unforgettable.</i>','Пусть ваш отель станет <i>незабываемым.</i>')}</h2><p class="imperial-finale-copy">${t('Your identity. Your guests. Your next chapter.','Ваш характер. Ваши гости. Ваша новая глава.')}</p>
    ${action(url('invitation'),t('Open private invitation','Открыть приглашение'),'mail')}
    <small>${publicDemo?t('Fictional preview · No commitment','Демонстрация без обязательств'):t('Private · No commitment','Конфиденциально · Без обязательств')}</small><span class="imperial-finale-signature">ATELVIAN / MARKARIAN TECHNOLOGIES</span></div>`,'exterior');

  const list=`<dialog id="chapters" aria-label="${index}"><button data-close class="circle" aria-label="${t('Close','Закрыть')}">${icon('close')}</button>
    <h2>${index}</h2><nav>${chapters.map(([id,en,ru],i)=>`<a href="#${id}"><small>${pad(i+1)}</small>${t(en,ru)}</a>`).join('')}</nav>
    ${publicDemo?`<small>${t('Fictional concept · Markarian Technologies','Вымышленный отель · Markarian Technologies')}</small>`:
      post('exit')+'<button class="text-link">'+icon('lock')+t('End session','Завершить сеанс')+'</button></form>'}</dialog>`;
  const foot=`<footer class="transport"><button data-show="chapters" class="counter" aria-label="${index}">
    <span data-current>01</span><progress max="${chapters.length}" value="1"></progress><span>${chapters.length}</span>
    <span data-caption>${t('The Arrival','Прибытие')}</span></button>
    <a class="scroll" href="#identity">${t('Scroll to explore','Листайте дальше')}${icon('down')}</a>
    <div class="paging"><button class="sound" aria-pressed="false" data-off="${t('Sound off','Без звука')}" data-on="${t('Sound on','Со звуком')}">
    <span class="bars" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></span><span>${t('Sound off','Без звука')}</span></button>
    <a class="circle" data-prev href="#invitation" aria-label="${back}">${icon('left')}</a>
    <a class="circle" data-next href="#identity" aria-label="${next}">${icon('arrow')}</a></div></footer>`;
  return shell(c,`<main id="content">${scenes.join('')}</main>${foot}`,list);
}
