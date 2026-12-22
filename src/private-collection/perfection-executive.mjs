import {e,icon,action} from './ui.mjs';
import {executiveData,executiveCharts} from './signature-executive.mjs';

const periods=Object.freeze([3,7,30]);
const names={direct_website:['Website','Сайт'],direct_phone:['Phone','Телефон'],walk_in:['Walk-in','Без брони'],ota:['OTA','OTA'],other:['Other','Другие'],unknown:['Unknown','Неизвестно']};
const sum=(rows,key)=>rows.reduce((n,r)=>n+r[key],0);

export function executivePeriod({week,channels,tasks,inquiries,revenue},requested){
 const days=periods.includes(Number(requested))?Number(requested):7;
 const end=channels.departure;
 const start=new Date(Date.parse(end)-days*86400000).toISOString().slice(0,10);
 const rows=week.filter(r=>r.status==='confirmed'&&r.arrival>=start&&r.arrival<end).sort((a,b)=>a.arrival.localeCompare(b.arrival));
 const channelRows=Object.keys(names).map(channel=>{
  const matches=rows.filter(r=>(Object.hasOwn(names,r.channel)?r.channel:'unknown')===channel);
  return {channel,count:matches.length,bookingValue:sum(matches,'total'),cashRecorded:sum(matches,'paid')};
 });
 const directCount=channelRows.filter(r=>r.channel.startsWith('direct_')||r.channel==='walk_in').reduce((n,r)=>n+r.count,0);
 const distribution={...channels,arrival:start,departure:end,confirmedCount:rows.length,directCount,unknownCount:channelRows.at(-1).count,directShare:rows.length?directCount/rows.length:null,channels:channelRows};
 return {days,start,end,rows,value:sum(rows,'total'),cash:sum(rows,'paid'),data:executiveData({week:rows,channels:distribution,tasks,inquiries,revenue})};
}
export function executiveWorkspace(c,source){
 const {t,url,money,q}=c;
 const p=executivePeriod(source,q.get('period'));
 const label=r=>t(...(names[r.channel]??names.unknown));
 const direct=p.data.direct===null?'—':p.data.direct+'%';
 return `<section class="pf-executive-workspace" id="analytics"><header class="rn-owner-heading"><span class="rn-owner-kicker">ATELVIAN / EXECUTIVE INTELLIGENCE</span><h1>${t('Booking intelligence','Аналитика бронирований')}</h1><p>${t('Expanded workspace · Synthetic session ledger','Расширенное пространство · Условный реестр сессии')}</p></header>
 <div class="pf-exec-toolbar"><nav aria-label="${t('Arrival period','Период заездов')}">${periods.map(n=>`<a href="${url('owner',{view:'analytics',period:n})}"${n===p.days?' aria-current="true"':''}>${n} ${t('days','дн.')}</a>`).join('')}</nav><span>${e(p.start)} — ${e(p.end)} · ${t('End excluded','Конец не включён')}</span>${action(url('owner',{view:'overview'}),t('Return to overview','Вернуться к обзору'),'left','text-link')}</div>
 <p class="pf-exec-coverage">${t('Only the seven seeded sample days are available. A longer window does not create new records.','Доступны только семь исходных демонстрационных дней. Более длинный период не создаёт новые записи.')}</p>
 <div class="rn-owner-kpis">${[[t('Confirmed booking value','Сумма подтверждённых броней'),money(p.value/100)],[t('Confirmed bookings','Подтверждённые брони'),p.rows.length],[t('Direct booking share','Доля прямых броней'),direct],[t('Recorded cash','Учтённые оплаты'),money(p.cash/100)]].map(([k,v])=>`<article><small>${k}</small><strong>${v}</strong></article>`).join('')}</div>
 ${executiveCharts(c,p.data)}
 <section class="rn-owner-card pf-exec-detail"><h2>${t('Confirmed booking details','Детализация подтверждённых броней')}</h2><div class="pf-exec-table" role="region" tabindex="0" aria-label="${t('Booking details','Детализация броней')}"><table><thead><tr>${[['Arrival','Заезд'],['Departure','Выезд'],['Channel','Канал'],['Guests','Гости'],['Value','Сумма'],['Cash','Оплаты']].map(([a,b])=>`<th scope="col">${t(a,b)}</th>`).join('')}</tr></thead><tbody>${p.rows.map(r=>`<tr><th scope="row">${e(r.arrival)}</th><td>${e(r.departure)}</td><td>${label(r)}</td><td>${e(r.guests)}</td><td>${money(r.total/100)}</td><td>${money(r.paid/100)}</td></tr>`).join('')||`<tr><td colspan="6">${t('No confirmed sample bookings','Нет подтверждённых демоброней')}</td></tr>`}</tbody><tfoot><tr><th colspan="4" scope="row">${t('Period total','Итого за период')}</th><td>${money(p.value/100)}</td><td>${money(p.cash/100)}</td></tr></tfoot></table></div></section>
 <p class="rn-owner-note">${t('Arrival-based booking value, not recognized revenue. No live occupancy, profit or payment data.','Сумма броней по датам заезда, не признанная выручка. Без реальных данных загрузки, прибыли и платежей.')}</p></section>`;
}
