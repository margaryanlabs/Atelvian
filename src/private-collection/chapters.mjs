import {livingOperations} from './signature-operations.mjs';
import {searchStudio} from './signature-discovery.mjs';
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
  const {h:{offer,name},copy,t}=c;
  const money=new Intl.NumberFormat(c.lang,{style:'currency',currency:offer.currency}).format;
  return `<div class="paper proposal-card imperial-proposal"><div class="imperial-proposal-head"><span class="eyebrow">ATELVIAN / PRIVATE PROPOSAL · ${e(offer.currency)}</span><h3>${e(offer.plan)}</h3><small>${t('Prepared for','Подготовлено для')} ${e(name)}</small></div>
    <div class="pair"><div><small>${t('Implementation','Внедрение')}</small><strong>${c.publicDemo?t('On request','По запросу'):money(offer.setup)}</strong><small>${t('One-time','Разово')}</small></div>
    <div><small>${t('Per month','В месяц')}</small><strong>${c.publicDemo?t('On request','По запросу'):money(offer.monthly)}</strong><small>${t('Subscription','Подписка')}</small></div></div>
    <div class="imperial-proposal-scope"><span class="eyebrow">${t('Proposed scope','Предлагаемый объём работ')}</span><p>${copy(offer.scope)}</p></div>
    <div class="imperial-proposal-terms"><span class="eyebrow">${t('Terms','Условия')}</span><small>${copy(offer.terms)}</small></div>
    <div class="imperial-proposal-foot">${icon('lock')}<small>${t('Private discussion · No paid commitment','Персональное обсуждение · Без финансовых обязательств')}</small></div></div>`;
}

export function discovery(c) { return searchStudio(c); }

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
  scene('arrival rn-opening',arrival(c,chapterButton),'hero');
  scene('rn-opening rn-identity-scene',identity(c));
  scene('rn-opening rn-website-scene',livingWebsite(c));

  scene('rn-opening rn-discovery-scene',discoveryJourney(c,discovery(c)));

  scene('rn-opening rn-reservation-scene',reservationExperience(c,bookingFields(c)));
  scene('rn-opening rn-revenue-scene',revenueExperience(c,model));

  scene('rn-opening rn-guest-scene',guestExperience(c));
  scene('rn-opening rn-operations-scene',operationsExperience(c,livingOperations(c)));
  scene('rn-opening rn-owner-scene',ownerExperience(c));

  scene('rn-opening rn-growth-scene',growthExperience(c));
  scene('rn-opening rn-design-scene',designUniverse(c));
  scene('rn-opening rn-ecosystem-scene',ecosystem(c));
  scene('rn-opening rn-proposal-scene',proposal(c,offerCard(c)));
  scene('rn-opening rn-activation-scene',activation(c));
  scene('finale rn-opening rn-finale-scene',finale(c),'exterior');

  // W01: grouping is presentation-only; retain the canonical chapter IDs, order and controller.
  const chapterGroups=[
    [0,2,t('Your hotel','Ваш отель')],
    [2,5,t('Your digital presence','Цифровое присутствие')],
    [5,9,t('Hotel performance & experience','Экономика и опыт гостей')],
    [9,12,t('Growth & design','Рост и дизайн')],
    [12,15,t('Your invitation','Ваше приглашение')]
  ];
  const list=`<dialog id="chapters" aria-label="${index}"><button data-close class="circle" aria-label="${t('Close','Закрыть')}">${icon('close')}</button>
    <h2>${index}</h2><nav class="pc-chapter-index" aria-label="${index}">${chapterGroups.map(([start,end,label])=>`<section class="pc-chapter-group"><h3>${label}</h3>${chapters.slice(start,end).map(([id,en,ru],i)=>`<a href="#${id}"><small>${pad(start+i+1)}</small>${t(en,ru)}</a>`).join('')}</section>`).join('')}</nav>
    ${publicDemo?`<small>${t('Fictional concept · Markarian Technologies','Вымышленный отель · Markarian Technologies')}</small>`:
      post('exit')+'<button class="text-link">'+icon('lock')+t('End session','Завершить сеанс')+'</button></form>'}</dialog>`;
  const foot=`<footer class="transport"><button data-show="chapters" class="counter" aria-label="${index}" aria-describedby="pc-current-chapter">
    <span class="pc-chapter-number"><span data-current>01</span><span aria-hidden="true">/</span><span>${chapters.length}</span></span>
    <progress max="${chapters.length}" value="1" aria-hidden="true"></progress>
    <span id="pc-current-chapter" data-caption>${t('The Arrival','Прибытие')}</span></button>
    <a class="scroll" href="#identity">${t('Scroll to explore','Листайте дальше')}${icon('down')}</a>
    <div class="paging"><button class="sound" type="button" aria-label="${t('Ambient sound','Фоновый звук')}" title="${t('Ambient sound','Фоновый звук')}" aria-pressed="false" data-off="${t('Sound off','Без звука')}" data-on="${t('Sound on','Со звуком')}">
    <span class="bars" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></span><span>${t('Sound off','Без звука')}</span></button>
    <a class="circle" data-prev href="#invitation" aria-label="${back}">${icon('left')}</a>
    <a class="circle" data-next href="#identity" aria-label="${next}">${icon('arrow')}</a></div></footer>`;
  const qa=publicDemo&&c.q.get('qa')==='visual'?`<details class="pf-visual-qa" data-pf-visual-qa><summary>${icon('tool')} ${t('Visual QA','Визуальная проверка')}</summary><div class="pf-qa-panel"><h2>${t('Device diagnostics','Диагностика устройства')}</h2><p>${t('Public demo only. No data is sent or saved. Run after exploring the scenes; the report describes the current viewport and visible layout, not artistic quality.','Только публичное демо. Данные не отправляются и не сохраняются. Запустите после просмотра сцен: отчёт описывает текущий экран и видимую компоновку, а не художественное качество.')}</p><div class="pf-qa-actions"><button type="button" data-pf-qa-run>${t('Run checks','Проверить')}</button><button type="button" data-pf-qa-copy disabled>${t('Copy report','Копировать отчёт')}</button>${action(url(),t('Normal preview','Обычный просмотр'),'left','text-link')}</div><label>${t('Local report','Локальный отчёт')}<textarea rows="9" readonly data-pf-qa-output></textarea></label><small data-pf-qa-status role="status"></small><span hidden data-pf-qa-ready>${t('Report ready.','Отчёт готов.')}</span><span hidden data-pf-qa-copied>${t('Copied.','Скопировано.')}</span><span hidden data-pf-qa-select>${t('Select and copy the report manually.','Выделите и скопируйте отчёт вручную.')}</span></div></details>`:'';
  return shell(c,`<main id="content">${scenes.join('')}</main>${foot}${qa}`,list);
}
