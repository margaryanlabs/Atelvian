import {guestExperience,operationsExperience,ownerExperience} from './renaissance-experience.mjs';
import {growthExperience,ecosystem,proposal,activation,finale} from './renaissance-commercial.mjs';
import {designUniverse} from './renaissance-design.mjs';
import {reservationExperience,revenueExperience} from './renaissance-commerce.mjs';
import {discoveryJourney} from './renaissance-discovery.mjs';
import {arrival,identity,livingWebsite} from './renaissance-opening.mjs';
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
  return `<div class="directions imperial-atelier">${designs.map(({collection,name},i)=>{
    const [image,en,ru,descriptionEn,descriptionRu]=directions[collection];
    return `<a class="sample ${collection}" href="${url('website',{design:collection})}" ${design===collection&&active?'aria-current="true"':''}>
    ${photo(image,'','atelier-photo')}<span>${pad(i+1)} ${icon('up')}</span>
    <div><small>ATELVIAN / ${t(en,ru)}</small><strong>${name}</strong><small class="atelier-description">${t(descriptionEn,descriptionRu)}</small><span class="atelier-open">${t('Explore design','Изучить дизайн')} ${icon('arrow')}</span></div></a>`;}).join('')}</div>`;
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
  scene('arrival rn-opening',arrival(c,chapters.length,chapterButton),'hero');
  scene('rn-opening rn-identity-scene',identity(c));
  scene('rn-opening rn-website-scene',livingWebsite(c));

  scene('rn-opening rn-discovery-scene',discoveryJourney(c,discovery(c)));

  scene('rn-opening rn-reservation-scene',reservationExperience(c,bookingFields(c)));
  scene('rn-opening rn-revenue-scene',revenueExperience(c,model));

  scene('rn-opening rn-guest-scene',guestExperience(c));
  scene('rn-opening rn-operations-scene',operationsExperience(c,`<div class="imperial-operations" data-tabs>
      <div class="imperial-ops-head"><span>ATELVIAN / SERVICE ORCHESTRATION</span><small>${t('Interactive simulation','Интерактивная симуляция')}</small></div>
      <div class="tab-bar" role="group" aria-label="${t('Service journey','Путь запроса')}">${[t('Requested','Запрос'),t('Assigned','Назначен'),t('Cleaning','Уборка'),t('Ready','Готов')].map((label,i)=>`<button type="button" aria-pressed="${i===0}"><small>${pad(i+1)}</small>${label}</button>`).join('')}</div>
      ${[
        [t('Cleaning requested','Уборка запрошена'),t('New request','Новая заявка'),t('Awaiting assignment','Ожидает назначения')],
        [t('Request confirmed','Запрос подтверждён'),t('Assigned to team','Передано службе уборки'),t('Task received','Задача получена')],
        [t('Your room is being cleaned','Ваш номер убирают'),t('Service in progress','Услуга выполняется'),t('Cleaning in progress','Идёт уборка')],
        [t('Your room is ready','Ваш номер готов'),t('Request completed','Заявка выполнена'),t('Room ready','Номер готов')]
      ].map((state,i)=>`<article${i?' hidden':''}><div class="imperial-ops-progress" aria-hidden="true">${Array.from({length:4},(_,j)=>`<span class="${j<=i?'done':''}"></span>`).join('')}</div>
      <div class="imperial-ops-devices">${[[t('Guest','Гость'),'globe',url('guest',{view:'services'},'requests')],[t('Reception','Ресепшен'),'grid',url('owner',{view:'reception'},'requests')],[t('Housekeeping','Уборка'),'check',url('owner',{view:'housekeeping'},'requests')]].map(([role,glyph,href],j)=>`<a class="imperial-ops-device" href="${href}"><div class="imperial-ops-role">${icon(glyph)}<span>${role}</span></div><small>${t('Room','Номер')} ${e(guest.room.label)}</small><h3>${state[j]}</h3><span class="imperial-ops-state"><i></i>${i===3?t('Complete','Готово'):t('Step','Этап')+' '+pad(i+1)}</span><span class="imperial-ops-link">${t('Open demo','Открыть демо')} ${icon('up')}</span></a>`).join('')}</div>
      <p class="imperial-ops-caption">${[t('A guest asks for cleaning from their phone.','Гость запрашивает уборку со смартфона.'),t('Reception assigns the request to the team.','Ресепшен назначает заявку сотруднику.'),t('The team updates progress; the guest can follow it.','Команда обновляет статус, а гость видит ход уборки.'),t('The team marks the task complete.','Команда отмечает задачу выполненной.')][i]}</p></article>`).join('')}
      <small class="imperial-ops-note">${t('Illustration only. Open the guest and owner demos to change actual session state.','Иллюстрация. Откройте демо гостя и владельца, чтобы изменить состояние текущей сессии.')}</small></div>`));
  scene('rn-opening rn-owner-scene',ownerExperience(c));

  scene('rn-opening rn-growth-scene',growthExperience(c));
  scene('rn-opening rn-design-scene',designUniverse(c));
  scene('rn-opening rn-ecosystem-scene',ecosystem(c));
  scene('rn-opening rn-proposal-scene',proposal(c,offerCard(c)));
  scene('rn-opening rn-activation-scene',activation(c));
  scene('finale rn-opening rn-finale-scene',finale(c),'exterior');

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
