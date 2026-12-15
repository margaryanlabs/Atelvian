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
  const notes=[t('Warm editorial','Тёплая классика'),t('Formal symmetry','Симметрия'),
    t('Graphic grid','Строгая сетка'),t('Open horizons','Свобода линий')];
  return `<div class="directions">${designs.map(({collection,name},i)=>`
    <a class="sample ${collection}" href="${url('website',{design:collection})}" ${design===collection&&active?'aria-current="true"':''}>
    ${photo(['hero','interior','journey','exterior'][i])}<span>${pad(i+1)} ${icon('up')}</span>
    <div><strong>${name}</strong><small>${notes[i]}</small></div></a>`).join('')}</div>`;
}

export function offerCard(c) {
  const {h:{offer},copy,t,money}=c;
  return `<div class="paper proposal-card"><span class="eyebrow">${e(offer.plan)} · ATELVIAN</span>
    <div class="pair"><div><small>${t('Implementation','Внедрение')}</small><strong>${money(offer.setup)}</strong></div>
    <div><small>${t('Per month','В месяц')}</small><strong>${money(offer.monthly)}</strong></div></div>
    <p>${copy(offer.scope)}</p><small>${copy(offer.terms)}</small></div>`;
}

export function discovery(c) {
  const {t,h:{discovery:d},copy}=c;
  return `<div class="paper search" data-tabs>
    <div class="tab-bar"><button aria-pressed="true">${icon('search')} SEO</button><button aria-pressed="false">✧ GEO</button></div>
    <article><small>${t('Search result preview','Пример в поисковой выдаче')}</small>
    <h3>${copy(d.title)}</h3><p>${copy(d.description)}</p></article>
    <article hidden><small>${t('Example AI answer','Пример ответа ИИ')}</small>
    <h3>${copy(d.query)}</h3><p>${copy(d.answer)}</p><small>${copy(d.source)}</small></article>
    <small>${t('Concept only. No ranking or citation data.','Макет без данных о позициях и цитировании.')}</small></div>`;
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
  const {h,lang,design,t}=c;
  const audit=passport(h,lang,design);
  const names=['Основные страницы','Согласование контента','Профиль отеля','Подтверждение домена','Доступ поисковиков','Система бронирования'];
  return `<div class="paper readiness"><div class="row"><span class="eyebrow">${t('Readiness','Готовность')}</span>
    <strong>${audit.readyCount} / ${audit.totalChecks}</strong></div>
    ${audit.checks.map((s,i)=>`<div class="row"><span>${t(s.title,names[i])}</span>
    ${s.ready?icon('check'):`<small>${t('Pending','В ожидании')}</small>`}</div>`).join('')}</div>`;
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
  const hero=`<div class="arrival-copy"><p class="eyebrow ruled">${t('A private presentation for','Персональная презентация для')}</p>
    <h1 class="${h.name.length>19?'long-name':''}">${title(h.name)}</h1>
    <p class="location">${icon('pin')}${copy(h.location)}</p>
    <div class="start">${action('#identity',t('Begin the journey','Начать путешествие'))}${chapterButton}</div></div>`;
  scene('arrival',hero,'hero');

  split(t('The character of <i>a place.</i>','Характер <i>места.</i>'),copy(h.brand.story),
    `<div class="print">${photo('exterior',h.city)}<div>${logo}<span>${e(h.name)}</span></div></div>`,
    `<small>${publicDemo?t('Fictional concept · Original illustrations','Вымышленная гостиница · Авторские иллюстрации'):t('Private design study','Персональная концепция дизайна')} · ${h.roomCount} ${t('rooms','номеров')}</small>`,'portrait');

  split(t('The first <i>impression.</i>','Первое <i>впечатление.</i>'),
    t('Before a guest steps inside, they meet your hotel online. Walk through the rooms, the experiences and the path to a stay.',
      'Знакомство начинается задолго до заселения. Пройдите путь гостя от первой фотографии до выбора номера.'),
    `<a class="mini-site" href="${url('website')}"><div>••• <span>${e(h.name)}</span>${icon('up')}</div>
      <figure>${photo('hero')}<figcaption>${copy(h.brand.headline)}</figcaption></figure></a>`,
    action(url('website'),t('Visit the website','Открыть сайт'),'up'),'flip');

  split(t('How guests <i>find you.</i>','Как вас <i>находят.</i>'),
    t('Compare a search listing with an answer to a traveller’s question. Both start with the same hotel facts.',
      'Сравните поисковую выдачу с ответом на вопрос путешественника. Оба примера используют данные отеля.'),
    discovery(c),action(url('growth'),t('Inspect the sources','Изучить источники')),'','journey');

  split(t('A direct <i>request.</i>','Напрямую <i>в отель.</i>'),
    t('Choose a room and dates to build a sample stay. The hotel makes the final decision.','Выберите даты и номер. Решение по заявке принимает отель.'),
    `<form class="paper booking" method="get" action="${c.path}/website#reserve">${c.params}<input type="hidden" name="view" value="quote">
    <span class="eyebrow">${t('Sample stay','Пример проживания')}</span>${bookingFields(c)}
    ${submit(t('Review stay','Посмотреть расчёт'))}</form>`,
    `<small>${t('Demo only · No payment or real reservation','Демонстрация без оплаты и реальной брони')}</small>`,'flip','suite');

  split(t('The value of <i>direct.</i>','Ценность прямых <i>заявок.</i>'),
    t('Move a share of agency sales to your website. See how the estimated monthly commission changes.',
      'Перенесите часть продаж с агрегаторов на сайт. Посмотрите, как изменится расчётная экономия на комиссии.'),
    `<div class="paper projection"><small>${t('Monthly fees saved, less subscription','Экономия в месяц за вычетом подписки')}</small>
      <output class="figure" data-savings>${money(model.net)}</output>
      <label>${t('Agency sales shifted','Доля переноса')} <output>${model.shift}%</output>
      <input type="range" value="${model.shift}" min="0" max="100" data-shift="${model.saving*100/model.shift}" data-cost="${h.offer.monthly}" data-currency="${h.currency}"></label>
      <small>${t('Illustration','Модель')} · ${h.roomCount} × ${money(model.adr)} · ${model.occupancy}% ${t('occupancy','загрузка')} · ${model.otaShare}% OTA · ${model.commission}% ${t('fee','комиссия')}</small></div>`,
    action(url('owner',{},'model'),t('Change assumptions','Изменить расчёт')),'numbers');

  split(t('Already <i>at home.</i>','Уже <i>как дома.</i>'),
    t('When is breakfast? Can I have fresh towels? Open the guest view to try the concierge and follow a request.',
      'Когда завтрак? Можно свежие полотенца? Спросите консьержа и проследите за выполнением заявки.'),
    `<a href="${url('guest')}" class="phone">${photo('dining')}<div>${logo}<h3>${c.status('guest')}</h3>
      <small>${t('Room','Номер')} ${guest.room.label}</small><p>${copy(h.facts.breakfast)}</p></div></a>`,
    action(url('guest'),t('Enter as a guest','Войти как гость'),'up'),'flip','interior');

  split(t('One quiet <i>gesture.</i>','Один <i>жест.</i>'),
    t('A room card leads to guest services. Reception verifies the stay separately. Try the digital entry here.',
      'Карточка в номере ведёт к услугам отеля. Проживание отдельно подтверждает администратор. Откройте пример цифрового входа.'),
    `<div class="key-card">${logo}<strong>${e(h.name)}</strong>${qrSvg(h.qrEntry)}
    <small>${h.qrOrigin?t('Public demo','Открытый пример'):t('QR specimen · public demo path','Макет QR · путь к демоверсии')}</small></div>`,
    action(url('guest'),t('Simulate a scan','Имитировать сканирование')),'','welcome');

  split(t('The view from <i>your side.</i>','С точки зрения <i>владельца.</i>'),
    t('Follow guest requests behind the scenes and see which channels brought business this week.',
      'Посмотрите, как команда обрабатывает заявки и какие каналы привели гостей за неделю.'),
    `<div class="paper"><span class="eyebrow">${t('Sample week','Пример недели')}</span>
    <strong class="figure">${money(revenue.confirmedBookingValue/100)}</strong><small>${t('Booking value','Сумма броней')}</small>
    <div class="row"><span>${t('Direct share','Доля прямых броней')}</span>${Math.round(channels.directShare*100)}%</div>
    <div class="row"><span>${t('Service requests','Запросы гостей')}</span>${guest.requests.length}</div></div>`,
    action(url('owner'),t('Explore operations','Взгляд изнутри'),'up'),'flip numbers');

  split(t('Ready to <i>be seen?</i>','Готовы <i>к открытию?</i>'),
    t('Check what a public launch would require. This private presentation stays out of search results.',
      'Проверим, что потребуется для публикации сайта. Эта презентация закрыта для индексации.'),
    growthChecks(c),action(url('growth'),t('Open observatory','Открыть обзор')),'','exterior');

  scene('atelier',`<div class="section-heading"><span class="eyebrow ruled">11 &nbsp; ${t('Design Atelier','Дизайн-ателье')}</span>
    <h2>${t('One address, <i>four expressions.</i>','Один отель, <i>четыре стиля.</i>')}</h2></div>
    ${designSelector(c)}`);

  split(t('Each request, <i>connected.</i>','Одна заявка, <i>вся команда.</i>'),
    t('Ask for towels as a guest, assign the task as reception and finish it with housekeeping. The same request follows you.',
      'Попросите полотенца как гость, передайте заявку от стойки регистрации горничной и отметьте выполнение.'),
    `<div class="flow">${[['guest',t('Guest','Гость'),t('Ask the concierge','Обратиться к консьержу')],
      ['owner',t('Team','Команда'),t('Assign & complete','Назначить и выполнить')],
      ['guest',t('Guest','Гость'),t('Check the status','Проверить статус')]].map(([id,title,detail],i)=>
      `<a href="${url(id,{},i?'requests':'concierge')}"><small>${pad(i+1)}</small><div><h3>${title}</h3><span>${detail}</span></div>${icon('up')}</a>`).join('')}</div>`,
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

  scene('finale',`<div>${mark}<p class="eyebrow">${e(h.name)} &nbsp; × &nbsp; ATELVIAN</p>
    <h2>${t('An invitation <i>to begin.</i>','Приглашение <i>к началу.</i>')}</h2>
    ${action(url('invitation'),t('Open invitation','Открыть приглашение'),'mail')}
    <small>${publicDemo?t('Fictional preview · No commitment','Демонстрация без обязательств'):t('Private · No commitment','Конфиденциально · Без обязательств')}</small></div>`,'hero');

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
