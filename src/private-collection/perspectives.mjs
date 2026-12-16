import {guestOS} from './renaissance-guest.mjs';
import {e,action,hidden,submit,shell,icon} from './ui.mjs';
import {passport} from './hotels.mjs';
import {economics} from './scenario.mjs';
import {discovery,growthChecks} from './chapters.mjs';

function heading({photo,h},label,title,bg) {
  return `<section class="feature">${photo(bg,'','backdrop',true)}<div><span class="eyebrow ruled">${e(h.name)} · ${label}</span><h1>${title}</h1></div></section>`;
}
export function guest(c) { return guestOS(c); }

function model(c) {
  const {h,t,q,params,money,path}=c;
  const m=economics(h,q);
  const fields=[['adr',t('Nightly rate','Цена за ночь'),100000],['occupancy',t('Occupancy','Загрузка')+' %'],
    ['otaShare',t('Agency sales','Доля агрегаторов')+' %'],['shift',t('Share shifted','Перенос продаж')+' %'],
    ['commission',t('Commission','Комиссия')+' %']];
  return `<section class="work-row" id="model"><div><span class="eyebrow">${t('Scenario · 30 days','Сценарий · 30 дней')}</span>
    <h2>${t('Direct economics.','Прямые продажи.')}</h2>
    <strong class="figure">${money(m.net)}</strong>
    <p>${t('Estimated commission avoided','Экономия на комиссии')} ${money(m.saving)} − ${money(h.offer.monthly)} ${t('subscription','подписка')}</p>
    <small>${h.roomCount} ${t('rooms. Assumes constant demand. Excludes setup, marketing and processing costs.','номеров. Спрос постоянный. Без затрат на внедрение, маркетинг и приём платежей.')}</small></div>
    <form class="paper" method="get" action="${path}/owner#model">${params}
    ${fields.map(([key,label,max=100])=>`<label>${label}<input type="number" min="0" max="${max}" step="any" name="${key}" value="${m[key]}" required></label>`).join('')}
    ${submit(t('Recalculate','Пересчитать'))}</form></section>`;
}

export function owner(c) {
  const {t,session,money,url,task,status,post}=c;
  const {tasks,inquiries,revenue,channels,week}=session.scenario.view();
  const steps={requested:t('Assign','Назначить'),assigned:t('Accept','Принять'),accepted:t('Start','Начать'),in_progress:t('Complete','Завершить')};
  const max=Math.max(1,...week.map(r=>r.total));
  const days=new Intl.DateTimeFormat(c.lang,{month:'2-digit',day:'2-digit',timeZone:'UTC'});
  const bars=week.map(r=>`<div><span title="${money(r.total/100)}">${r.total/100}</span>
    <svg viewBox="0 0 30 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0" width="30" y="${100-r.total*100/max}" height="${r.total*100/max}"/></svg>
    <small>${days.format(Date.parse(r.arrival))}</small></div>`).join('');
  const pending=tasks.filter(r=>r.status!=='completed').length;
  return shell(c,`<main id="content" class="imperial-owner-app">${heading(c,t('Simulation','Симуляция'),t('Owner’s <i>perspective.</i>','Взгляд <i>владельца.</i>'),'interior')}
    <div class="work"><nav class="imperial-app-nav" aria-label="${t('Owner navigation','Навигация владельца')}"><a href="#overview">${icon('grid')}${t('Overview','Обзор')}</a><a href="#inquiries">${icon('mail')}${t('Reservations','Заявки')}</a><a href="#requests">${icon('check')}${t('Service desk','Сервис')}</a><a href="#model">${icon('globe')}${t('Economics','Экономика')}</a></nav>
    <section id="overview" class="imperial-office-dashboard"><div class="imperial-office-head"><div><span class="eyebrow">ATELVIAN / PRIVATE OFFICE</span><h2>${t('Your hotel, today.','Ваш отель сегодня.')}</h2></div><small>${t('Sample week · Simulation','Пример недели · Симуляция')}</small></div>
    <div class="imperial-office-kpis">${[[t('Confirmed booking value','Сумма подтверждённых броней'),money(revenue.confirmedBookingValue/100)],[t('Direct share','Прямые брони'),Math.round(channels.directShare*100)+'%'],[t('New inquiries','Новые заявки'),inquiries.length],[t('Open service requests','Открытые запросы'),pending]].map(([label,value])=>`<div><small>${label}</small><strong>${value}</strong></div>`).join('')}</div>
    <div class="imperial-office-chart"><div><span class="eyebrow">${t('Booking value by arrival date','Сумма броней по дате заезда')}</span><p>${channels.directCount} / ${channels.confirmedCount} ${t('direct bookings','прямых броней')}</p></div><div class="chart">${bars}</div></div>
    <small>${t('Illustrative records only. No payments collected.','Пример на условных данных. Платежи не принимались.')}</small></section>
    <section id="inquiries" class="work-row imperial-office-section"><h2>${t('Direct requests','Прямые заявки')}</h2>
      <div>${inquiries.length?inquiries.toReversed().map(r=>`<div class="row"><div>${e(r.room)}<br><small>${r.arrival} — ${r.departure} · ${status('requested')}</small></div>${money(r.total/100)}</div>`).join(''):
      `<p>${t('Your demo booking requests appear here.','Здесь появятся ваши демозаявки с сайта.')}</p>`}
      ${action(url('website',{},'reserve'),t('Plan a sample stay','Выбрать проживание'),'up','text-link')}</div></section>
    <section id="requests" class="work-row imperial-office-section"><div><span class="eyebrow">${t('Staff experience','Персонал')}</span><h2>${t('Service desk','Сервис')}</h2>
    <p>${t('Move the guest’s request through each staff handoff.','Проведите запрос гостя через все этапы обслуживания.')}</p></div>
    <div>${tasks.length?tasks.toReversed().map(r=>`<div class="row"><span>${task(r.kind)}<br>
      <small>${t('Room','Номер')} 01 · ${status(r.status)}</small></span>${steps[r.status]?
      post('advance')+hidden('id',r.id)+hidden('version',r.version)+submit(steps[r.status])+'</form>':icon('check')}</div>`).join(''):
      `<p>${t('Ask for towels in the guest view to start.','Запросите полотенца в режиме гостя.')}</p>`}
      ${action(url('guest',{view:tasks.length?'services':'concierge'},tasks.length?'requests':'concierge'),t('Return to guest','Открыть режим гостя'),'up','text-link')}</div></section>
    ${model(c)}</div></main>`);
}

export function growth(c) {
  const {h,lang,t,design,copy,session,url}=c;
  const {audit}=passport(h,lang,design);
  const {channels}=session.scenario.view();
  const names={direct_website:t('Website','Сайт'),direct_phone:t('Phone','Телефон'),ota:t('Agency','Агрегатор')};
  const issues={short_content:t('Add specific details','Добавьте подробности'),duplicate_title:t('Differentiate the title','Сделайте заголовок уникальным'),
    long_title:t('Shorten the title','Сократите заголовок'),unverified_content:t('Verify content','Проверьте факты')};
  return shell(c,`<main id="content">${heading(c,t('Discovery intelligence','Поисковая видимость'),t('Growth <i>Observatory.</i>','Обсерватория <i>роста.</i>'),'journey')}
    <div class="work"><section class="work-row"><div><span class="eyebrow">SEO · GEO</span>
      <h2>${t('A single source.','Единый источник.')}</h2><p>${t('Example evidence','Источник примера')} · ${copy(h.discovery.source)}</p>
      <details><summary>${t('Inspect hotel facts','Посмотреть данные отеля')}</summary>
        <p>${e(h.name)} · ${e(h.city)} · ${e(h.country)}</p><p>${copy(h.discovery.answer)}</p></details></div>${discovery(c)}</section>
    <section class="work-row"><div><span class="eyebrow">${t('Private · Indexing off','Индексация отключена')}</span>
      <h2>${t('Before launch.','До запуска.')}</h2>
      <p>${t('An audit of the draft content, with no live search or AI traffic data.','Проверка черновика без подключения поисковой аналитики и данных о трафике из ИИ.')}</p>
      ${audit.findings.map(f=>`<div class="row">${e(f.page)}<small>${issues[f.code]??e(f.code)}</small></div>`).join('')}
      <details><summary>${t('Review action plan','План действий')}</summary>
      <p>${t('Confirm address and phone with the hotel, approve multilingual content, then verify domain ownership and test the direct channel before publishing.',
        'Уточните адрес и телефон, согласуйте переводы, подтвердите домен и проверьте прямые заявки перед публикацией.')}</p></details></div>
      ${growthChecks(c)}</section>
    <section class="work-row"><div><span class="eyebrow">${t('Sample week','Пример недели')}</span>
      <h2>${t('Booking channels','Каналы продаж')}</h2></div><div>
      ${channels.channels.filter(r=>r.count).map(r=>`<div class="row">${names[r.channel]}<strong>${r.count} / ${channels.confirmedCount}</strong></div>`).join('')}
      ${action(url('owner',{},'model'),t('Model a change','Изменить модель'),'up','text-link')}</div></section></div></main>`);
}
