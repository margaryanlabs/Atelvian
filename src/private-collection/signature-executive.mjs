import {e,icon,action} from './ui.mjs';

export function executiveData({week,channels,tasks,inquiries,revenue}){
 const dates=new Map();
 for(const row of week)dates.set(row.arrival,(dates.get(row.arrival)??0)+row.total);
 const arrivals=[...dates].sort(([a],[b])=>a.localeCompare(b)).map(([date,value])=>({date,value}));
 const open=tasks.filter(r=>!['completed','cancelled'].includes(r.status));
 const counts={inquiries:inquiries.length,unassigned:open.filter(r=>r.status==='requested').length,housekeeping:open.filter(r=>r.kind!=='maintenance'&&r.status!=='requested').length,maintenance:open.filter(r=>r.kind==='maintenance'&&r.status!=='requested').length,open:open.length};
 return {arrivals,counts,revenue,channels,direct:channels.directShare===null?null:Math.round(channels.directShare*100)};
}
export function executiveCharts(c,data){
 const {t,money,lang}=c,{arrivals,channels,direct}=data;
 const max=Math.max(1,...arrivals.map(r=>r.value));
 const format=new Intl.DateTimeFormat(lang,{month:'short',day:'numeric',timeZone:'UTC'});
 const channelNames={direct_website:t('Website','Сайт'),direct_phone:t('Phone','Телефон'),walk_in:t('Walk-in','Без брони'),ota:'OTA',other:t('Other','Другие'),unknown:t('Unknown','Неизвестно')};
 return `<div class="rn-owner-analysis sg-exec-analysis"><article class="rn-owner-card sg-exec-chart"><h2>${t('Booking value by arrival','Сумма броней по заездам')}</h2><small>${t('Confirmed sample records · not accounting revenue','Подтверждённые демозаписи · не бухгалтерская выручка')}</small>${arrivals.length?`<div class="pc-axis">0 – ${money(max/100)} · ${e(c.h.currency)}</div><div class="sg-exec-bars" role="group" aria-label="${t('Daily booking values from zero','Дневные суммы броней от нуля')}">${arrivals.map(r=>`<div class="sg-exec-bar"><strong>${money(r.value/100)}</strong><svg viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0" width="40" y="${100-r.value*100/max}" height="${r.value*100/max}"/></svg><small>${e(format.format(Date.parse(r.date)))}</small></div>`).join('')}</div>`:`<p>${t('No confirmed sample bookings','Нет подтверждённых демоброней')}</p>`}</article><article class="rn-owner-card sg-exec-channel"><h2>${t('Distribution intelligence','Каналы продаж')}</h2><div class="sg-exec-donut"><svg viewBox="0 0 120 120" role="img" aria-label="${direct===null?t('No data','Нет данных'):direct+'%'}"><circle cx="60" cy="60" r="46" fill="none" stroke="#394650" stroke-width="12"/>${direct===null?'':`<circle cx="60" cy="60" r="46" fill="none" stroke="#87a9cc" stroke-width="12" pathLength="100" stroke-dasharray="${direct} ${100-direct}" transform="rotate(-90 60 60)"/>`}<text x="60" y="66" text-anchor="middle" fill="#f4f0e7" font-size="22">${direct===null?'—':direct+'%'}</text></svg><div><strong>${channels.directCount} / ${channels.confirmedCount}</strong><small>${t('Direct sample bookings','Прямые демоброни')}</small></div></div><div class="sg-exec-channel-list">${channels.channels.map(r=>`<div><span>${channelNames[r.channel]??e(r.channel)}</span><progress max="${Math.max(1,channels.confirmedCount)}" value="${r.count}" aria-label="${channelNames[r.channel]??e(r.channel)}"></progress><strong>${r.count}</strong></div>`).join('')}</div><small>${e(channels.arrival)} — ${e(channels.departure)} · ${t('Departure bound excluded','Конечная дата не включена')}</small></article></div>`;
}
export function executiveQueues(c,data){
 const {t,url}=c,{counts}=data;
 return `<div class="rn-owner-queues sg-exec-queues">${[['reservations','inquiries','mail',t('Direct inquiries','Прямые заявки'),counts.inquiries],['reception','requests','bell',t('Awaiting assignment','Ожидают назначения'),counts.unassigned],['housekeeping','requests','clean',t('Housekeeping','Уборка'),counts.housekeeping],['maintenance','requests','tool',t('Maintenance','Техслужба'),counts.maintenance]].map(([view,hash,g,label,n])=>`<a href="${url('owner',{view},hash)}">${icon(g)}<small>${label}</small><strong>${n}</strong>${icon('arrow')}</a>`).join('')}</div>`;
}
export function executiveLedger(c,data){
 const {t,money}=c,{revenue}=data;
 return `<section class="rn-owner-card sg-exec-ledger"><h2>${t('Financial ledger','Финансовый реестр')}</h2><div>${[[t('Confirmed booking value','Сумма подтверждённых броней'),money(revenue.confirmedBookingValue/100)],[t('Recorded cash','Учтённые оплаты'),money(revenue.cashRecorded/100)],[t('Outstanding booking value','Неоплаченная сумма броней'),money(revenue.outstanding/100)],[t('Recognized revenue','Признанная выручка'),'—'],[t('Occupancy','Загрузка'),'—'],[t('Profit','Прибыль'),'—']].map(([label,value])=>`<article><small>${label}</small><strong>${value}</strong></article>`).join('')}</div><p>${t('Sample ledger. No real payment or occupancy data.','Демореестр. Нет реальных платежей и данных загрузки.')}</p></section>`;
}

export function ownerActionQueue({tasks,inquiries}){
 const active=tasks.filter(r=>['requested','assigned','accepted','in_progress'].includes(r.status));
 const rows=[
 {id:'reception',view:'reception',filter:'requested',count:active.filter(r=>r.status==='requested').length,anchor:'requests'},
 {id:'maintenance',view:'maintenance',count:active.filter(r=>r.kind==='maintenance'&&r.status!=='requested').length,anchor:'requests'},
 {id:'housekeeping',view:'housekeeping',count:active.filter(r=>r.kind!=='maintenance'&&r.status!=='requested').length,anchor:'requests'},
 {id:'reservations',view:'reservations',count:inquiries.length,anchor:'inquiries'}
 ];
 return {rows:rows.filter(r=>r.count>0),open:active.length,completed:tasks.filter(r=>r.status==='completed').length};
}
export function executiveActions(c,source){
 const {t,url}=c;
 const data=ownerActionQueue(source);
 const labels={
 reception:[t('Assign incoming requests','Назначить входящие запросы'),t('Reception assignment queue','Очередь назначения на ресепшене'),'bell'],
 maintenance:[t('Continue maintenance','Продолжить техобслуживание'),t('Open assigned technical tasks','Открытые задачи техслужбы'),'tool'],
 housekeeping:[t('Continue housekeeping','Продолжить обслуживание'),t('Open assigned service tasks','Открытые задачи службы уборки'),'clean'],
 reservations:[t('Review direct inquiries','Проверить прямые заявки'),t('Requests are not confirmed bookings','Заявки не являются подтверждёнными бронями'),'mail']
 };
 return `<section class="pf-owner-actions rn-owner-card" aria-label="${t('Action center','Центр действий')}"><header><div><span class="rn-owner-kicker">ATELVIAN / ACTION CENTER</span><h2>${t('What needs attention','Что требует внимания')}</h2></div>${action(url('owner',{view:'overview'},'overview'),t('Refresh snapshot','Обновить состояние'),'arrow','text-link')}</header><small>${t('Suggested workflow order, not a measured urgency or SLA. Demo snapshot at page load.','Рекомендуемый порядок работы, не оценка срочности или SLA. Состояние демосессии при загрузке.')}</small><div class="pf-owner-action-list">${data.rows.length?data.rows.map(row=>{const [title,detail,glyph]=labels[row.id];return `<a href="${url('owner',{view:row.view,...(row.filter?{filter:row.filter}:{})},row.anchor)}"><span class="pf-owner-action-icon">${icon(glyph)}</span><span><strong>${title}</strong><small>${detail}</small></span><strong class="pf-owner-action-count">${row.count}</strong>${icon('arrow')}</a>`}).join(''):`<p>${t('No open work in these queues.','В этих очередях нет открытых задач.')}</p>`}</div><footer><span>${data.completed} · ${t('Completed service requests','Выполненных запросов')}</span>${action(url('owner',{view:'analytics',period:7}),t('Review booking analytics','Проверить аналитику броней'),'arrow','text-link')}</footer></section>`;
}
