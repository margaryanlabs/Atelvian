import {guestSpaces} from './perfection-guest.mjs';
import {ownerActionQueue,executiveData,executiveCharts,executiveQueues,executiveLedger} from './signature-executive.mjs';
import {e,icon,action,pad} from './ui.mjs';
import {qrSvg} from '../qr.mjs';

const heading=(t,k,a,b,p,r)=>`<header class="rn-editorial-head"><div><span class="rn-kicker">${k}</span><h2>${t(a,b)}</h2></div><p>${t(p,r)}</p></header>`;

export function guestExperience(c){
 const {h,t,copy,photo,url,logo,session}=c;
 const {guest}=session.scenario.view();
 // Private QR destinations never contain the access key or point to the demo hotel.
 const entry=c.publicDemo?h.qrEntry:(h.qrOrigin||'')+c.path+'/guest';
 const scannable=h.qrOrigin&&entry.length<=53;
 const category=guest.sampleCategory??{name:h.rooms[0].name,photo:h.rooms[0].photo};
 const modules=guestSpaces.slice(1).map(([id,a,b,g,p,r])=>[id,g,a,b,p,r]);
 const primary=new Set(['stay','concierge','services']);
 const links=main=>`<div class="rn-guest-feature-links">${modules.filter(([id])=>primary.has(id)===main).map(([id,g,a,b,p,r],i)=>`<a href="${url('guest',{view:id})}"><span class="rn-kicker">${pad(i+(main?1:4))} / ${icon(g)}</span><h3>${t(a,b)}</h3><p>${t(p,r)}</p></a>`).join('')}</div>`;
 const featured=modules.filter(([id])=>['stay','services','concierge','guide'].includes(id));
 return `<div class="rn-experience rn-guest-experience pf-guest-showcase">${heading(t,'07 / GUEST EXPERIENCE','Hospitality, <i>within reach.</i>','Гостеприимство <i>под рукой.</i>','Nine guest destinations with an integrated hotel guide, service progress and local concierge.','Девять разделов приложения: справочник отеля, статусы услуг и локальный консьерж.')}
 <div class="rn-guest-showcase"><div class="rn-guest-specimen"><div class="rn-guest-specimen-head">${logo}<span>${e(h.name)}</span></div><figure>${photo(category.photo,category.name)}<figcaption><small>${t('Sample room','Демонстрационный номер')} ${e(guest.room.label)}</small><h3>${e(category.name)}</h3></figcaption></figure><div class="rn-guest-specimen-body"><strong>${t('Welcome to your stay.','Добро пожаловать.')}</strong><a href="${url('guest',{view:'concierge'})}">${icon('spark')}${t('Private concierge','Личный консьерж')}${icon('arrow')}</a><div class="rn-guest-specimen-nav">${featured.map(([id,g,a,b])=>`<a href="${url('guest',{view:id})}">${icon(g)}<small>${t(a,b)}</small></a>`).join('')}</div></div></div>
 <div class="rn-guest-showcase-content">
 ${links(true)}
 <details><summary>${t('More guest services','Другие возможности')} · 6</summary>${links(false)}</details><div class="rn-guest-qr">${entry.length<=53?qrSvg(entry).replace('<svg ','<svg width="104" height="104" '):icon('bed')}<div><h3>${entry.length<=53?t('Arrive. Scan. Explore.','Прибыть. Сканировать. Открыть.'):e(h.name)}</h3><p>${scannable?(c.publicDemo?t('Scan to open the public demo.','Сканируйте для открытия публичного демо.'):t('Private access required.','Требуется частный доступ.')):entry.length<=53?t('Illustrative QR specimen.','Демонстрационный QR-макет.'):''}</p><small>${t('No installation required','Без установки приложения')}</small>${action(url('guest'),t('Enter Guest OS','Открыть Guest OS'),'up')}</div></div></div></div><footer class="rn-editorial-foot"><small>${t('Demo guest session · No live AI or real hotel staff.','Демосессия гостя · Без внешнего ИИ и реального персонала.')}</small></footer></div>`;
}
export function operationsExperience(c,operations){
 const {t,url}=c;
 return `<div class="rn-experience rn-operations-experience">${heading(t,'08 / INVISIBLE TECHNOLOGY','One request. <i>One team.</i>','Один запрос. <i>Одна команда.</i>','See the handoff from a guest request to reception and housekeeping. Then try the actual demo workflow.','Проследите передачу запроса от гостя к ресепшену и службе уборки. Затем проверьте действующий сценарий.')}${operations}<footer class="rn-editorial-foot"><small>${t('Illustrative stages. Actual updates occur in the shared demo session.','Иллюстрация этапов. Реальные изменения внутри общей демосессии.')}</small>${action(url('guest',{view:'concierge'}),t('Start a guest request','Создать запрос гостя'),'up')}</footer></div>`;
}
export function ownerExperience(c){
 const {h,t,url,money,session}=c;
 const {revenue,channels,tasks,inquiries,week}=session.scenario.view();
 const priority=ownerActionQueue({tasks,inquiries}).rows[0];
 const actions={reception:t('Assign requests','Распределить запросы'),maintenance:t('Review maintenance','Проверить техслужбу'),housekeeping:t('Review housekeeping','Проверить уборку'),reservations:t('Review inquiries','Рассмотреть заявки')};
 const data=executiveData({week,channels,tasks,inquiries,revenue});
 return `<div class="rn-experience rn-owner-experience">${heading(t,'09 / OWNER COMMAND CENTER','Clarity, <i>behind the scenes.</i>','Ясность <i>за кулисами.</i>','A connected view of requests, booking channels and service operations. Explore the working role simulations.','Единый обзор заявок, каналов бронирования и работы персонала. Откройте действующие демоинтерфейсы.')}
 <div class="rn-owner-preview sg-executive"><details class="pc-workspaces"><summary>${t('Workspaces','Рабочие разделы')}</summary><nav class="rn-owner-preview-side"><span class="rn-kicker">PRIVATE OFFICE</span><strong>${e(h.name)}</strong>${[['overview','grid','Overview','Обзор'],['reservations','mail','Reservations','Заявки'],['reception','globe','Reception','Ресепшен'],['housekeeping','check','Housekeeping','Уборка'],['maintenance','check','Maintenance','Техслужба'],['economics','arrow','Economics','Экономика']].map(([v,g,a,b])=>`<a href="${url('owner',{view:v})}">${icon(g)}${t(a,b)}</a>`).join('')}</nav></details><div class="rn-owner-preview-main"><span class="rn-kicker">${t('Sample week · Simulation','Пример недели · Симуляция')}</span><div class="rn-owner-kpis">${[[t('Confirmed value','Сумма броней'),money(revenue.confirmedBookingValue/100)],[t('Confirmed bookings','Подтверждённые брони'),revenue.confirmedCount],[t('Direct requests','Прямые заявки'),inquiries.length],[t('Open tasks','Открытые задачи'),tasks.filter(r=>!['completed','cancelled'].includes(r.status)).length]].map(([label,value],i)=>`<article><span class="pc-kpi-icon" aria-hidden="true">${icon(['arrow','grid','mail','bell'][i])}</span><small>${label}</small><strong>${value}</strong></article>`).join('')}</div><div class="pc-priority">${priority?action(url('owner',{view:priority.view,...(priority.filter?{filter:priority.filter}:{})},priority.anchor),actions[priority.id]+' · '+priority.count,'arrow','text-link'):t('No open work in the demo queues.','Нет открытых задач в демоочередях.')}</div>${executiveCharts(c,data)}</div></div><footer class="rn-editorial-foot"><small>${t('Synthetic records only · No live hotel analytics or real staff access.','Условные записи · Без реальной аналитики и доступа персонала.')}</small>${action(url('owner'),t('Open Owner OS','Открыть Owner OS'),'up')}</footer></div>`;
}
