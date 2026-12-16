import {e,icon,action,pad,submit} from './ui.mjs';

export function reservationExperience(c,fields) {
  const {h,t,copy,photo,money,url}=c;
  return `<div class="rn-reservation"><header class="rn-editorial-head"><div><span class="rn-kicker">05 / DIRECT RESERVATIONS</span><h2>${t('A stay, <i>made yours.</i>','Отдых <i>по вашим правилам.</i>')}</h2></div><p>${t('Choose a room, dates and optional experiences. The hotel receives a direct request after your review and explicit confirmation.','Выберите номер, даты и дополнительные услуги. После проверки и явного подтверждения гостиница получает прямую заявку.')}</p></header>
    <div class="rn-booking-layout"><div class="rn-booking-rooms" data-rn-rooms>${h.rooms.map((r,i)=>`<article data-rn-room="${i}"${i?' hidden':''}><figure>${photo(r.photo,r.name)}<figcaption><span>${e(h.name)} / ${pad(i+1)}</span><h3>${e(r.name)}</h3></figcaption></figure><div class="rn-room-description"><div><span>${r.area} m² · ${t('Sleeps','Мест')} ${r.guests}</span><p>${copy(r.description)}</p></div><strong>${money(r.night)} <small>/ ${t('night','ночь')}</small></strong></div></article>`).join('')}</div>
    <form class="booking rn-booking-form" data-rn-booking method="get" action="${c.path}/website#reserve">${c.params}<input type="hidden" name="view" value="quote">
    <div class="rn-booking-heading"><span class="rn-kicker">ATELVIAN / ${t('PRIVATE STAY','ПЕРСОНАЛЬНЫЙ ОТДЫХ')}</span><h3>${t('Your reservation request.','Ваша заявка на отдых.')}</h3><small>${t('Simulation · No real availability','Демо · Без проверки реальной доступности')}</small></div>
    ${fields}
    ${h.services.length?`<fieldset class="rn-booking-extras"><legend>${t('Make it memorable','Дополните отдых')}</legend>${h.services.map((s,i)=>`<label><input type="checkbox" name="extra" value="${i}"><span>${copy(s.name)}</span><strong>${money(s.price)}</strong></label>`).join('')}</fieldset>`:''}
    ${submit(t('Review stay','Посмотреть расчёт'))}<small class="rn-booking-note">${t('No charge. A request is not a confirmed booking.','Без оплаты. Заявка не является подтверждённой бронью.')}</small></form></div>
    <footer class="rn-editorial-foot"><small>${t('Sample prices are from this hotel profile. Final demo quote is calculated on the server.','Примерные цены взяты из профиля отеля. Итоговый деморасчёт выполняется сервером.')}</small>${action(url('website'),t('Explore all rooms','Посмотреть все номера'),'up','text-link')}</footer></div>`;
}

export function revenueExperience(c,m) {
  const {h,t,money,url}=c;
  const before=100-m.otaShare,after=before+m.otaShare*m.shift/100;
  const currentFee=m.revenue*m.otaShare/100*m.commission/100;
  const modelFee=currentFee-m.saving;
  const percent=(n)=>n.toFixed(1)+'%';
  const fields=[['adr',t('Average nightly rate','Средняя цена ночи'),m.adr,100000],['occupancy',t('Occupancy %','Загрузка %'),m.occupancy,100],['otaShare',t('OTA share %','Доля OTA %'),m.otaShare,100],['commission',t('OTA commission %','Комиссия OTA %'),m.commission,100]];
  return `<div class="rn-revenue"><header class="rn-editorial-head"><div><span class="rn-kicker">06 / REVENUE INTELLIGENCE</span><h2>${t('Own the value <i>of every stay.</i>','Сохраняйте ценность <i>каждой брони.</i>')}</h2></div><p>${t('Explore what shifting part of existing OTA sales to your direct channel could mean. The model assumes unchanged demand and nightly rates.','Изучите, что может дать перенос части существующих продаж с OTA в прямой канал. Модель предполагает неизменный спрос и цены.')}</p></header>
    <div class="rn-revenue-lab" data-imperial-roi data-rn-revenue data-rooms="${h.roomCount}" data-cost="${h.offer.monthly}" data-setup="${h.offer.setup}" data-currency="${h.currency}">
    <section class="rn-revenue-controls"><span class="rn-kicker">${t('Scenario assumptions','Параметры сценария')}</span><h3>${t('Your hotel','Ваш отель')}</h3><p>${h.roomCount} ${t('rooms · 30-day model','номеров · модель на 30 дней')}</p>
      <div class="rn-finance-fields">${fields.map(([key,label,value,max])=>`<label>${label}<input type="number" data-roi-field="${key}" value="${value}" min="0" max="${max}" step="any"></label>`).join('')}</div>
      <label class="rn-finance-shift">${t('Share of OTA sales shifted','Доля переноса продаж OTA')} <output>${m.shift}%</output><input type="range" min="0" max="100" value="${m.shift}" data-shift data-roi-field="shift"></label>
      <div class="rn-finance-presets" role="group" aria-label="${t('Scenario presets','Сценарии')}">${[0,10,20,40].map(n=>`<button type="button" data-rn-preset="${n}" aria-pressed="${n===m.shift}">${n}%</button>`).join('')}</div>
      <small>${t('Monthly subscription','Подписка в месяц')}: ${money(h.offer.monthly)} · ${t('Setup','Внедрение')}: ${money(h.offer.setup)}</small>
    </section>
    <section class="rn-revenue-result"><span class="rn-kicker">${t('Estimated net monthly difference','Расчётная разница в месяц')}</span><output class="rn-finance-total" data-savings aria-live="polite">${money(m.net)}</output><div class="rn-finance-annual"><small>${t('First year after setup','Первый год после внедрения')}</small><strong data-year>${money(m.net*12-h.offer.setup)}</strong></div>
      <div class="rn-finance-chart"><h3>${t('Direct channel share','Доля прямого канала')}</h3><div class="rn-finance-legend"><span>${t('Direct','Прямые')}</span><span>OTA</span></div>
      <div class="rn-channel-row"><span>${t('Current','Сейчас')}</span><strong data-direct-before>${percent(before)}</strong><progress data-rn-before max="100" value="${before}" aria-label="${t('Current direct share','Текущая доля прямого канала')}"></progress></div>
      <div class="rn-channel-row"><span>${t('Scenario','Сценарий')}</span><strong data-direct-after>${percent(after)}</strong><progress data-direct-progress max="100" value="${after}" aria-label="${t('Modeled direct share','Расчётная доля прямого канала')}"></progress></div></div>
      <div class="rn-finance-breakdown"><div><small>${t('Current OTA fee','Текущая комиссия OTA')}</small><strong data-rn-current-fee>${money(currentFee)}</strong></div><div><small>${t('Modeled OTA fee','Расчётная комиссия OTA')}</small><strong data-rn-modeled-fee>${money(modelFee)}</strong></div><div><small>${t('Commission saved','Экономия на комиссии')}</small><strong data-rn-gross>${money(m.saving)}</strong></div></div>
      <small class="rn-finance-disclaimer">${t('Illustrative scenario, not a forecast. Excludes marketing, taxes, refunds and payment processing; no increase in demand assumed.','Расчётный сценарий, не прогноз. Без маркетинга, налогов, возвратов и платёжных расходов; рост спроса не предполагается.')}</small>
    </section></div><footer class="rn-editorial-foot"><small>${t('0% ATELVIAN commission on direct requests. Other provider charges may apply.','0% комиссии ATELVIAN за прямые заявки. Возможны расходы на сторонние сервисы.')}</small>${action(url('owner',{view:'economics'},'model'),t('Explore owner economics','Открыть экономику владельца'),'up','text-link')}</footer></div>`;
}
