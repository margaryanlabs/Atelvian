import {executiveWorkspace} from './perfection-executive.mjs';
import {executiveData,executiveCharts,executiveQueues,executiveLedger,executiveActions} from './signature-executive.mjs';
import {serviceTimeline,operationQueue} from './signature-operations.mjs';
import {e,action,hidden,submit,icon,documentPage} from './ui.mjs';
import {economics} from './scenario.mjs';
import {revenueExperience} from './renaissance-commerce.mjs';

// All role views are explicitly synthetic; this is not a production RBAC surface.
export function ownerOS(c) {
  const {h,t,session,money,url,task,status,post,lang,q,logo,publicDemo}=c;
  const {tasks,inquiries,revenue,channels,week}=session.scenario.view();
  const pending=tasks.filter(r=>r.status!=='completed'&&r.status!=='cancelled');
  const reception=pending.filter(r=>r.status==='requested');
  const housekeeping=tasks.filter(r=>r.kind!=='maintenance'&&r.status!=='requested');
  const maintenance=tasks.filter(r=>r.kind==='maintenance'&&r.status!=='requested');
  const sections=[['overview',t('Overview','Обзор'),'grid'],['analytics',t('Analytics','Аналитика'),'globe'],['reservations',t('Reservations','Бронирования'),'mail'],['reception',t('Reception','Ресепшен'),'globe'],['housekeeping',t('Housekeeping','Уборка'),'check'],['maintenance',t('Maintenance','Техслужба'),'check'],['economics',t('Economics','Экономика'),'arrow']];
  const view=sections.some(([id])=>id===q.get('view'))?q.get('view'):'overview';
  const filters=['all','requested','assigned','accepted','in_progress','completed','cancelled'];
  const filter=filters.includes(q.get('filter'))?q.get('filter'):'all';
  const order=q.get('order')==='recent'?'recent':'work';
  const link=(id,hash='')=>url('owner',{view:id},hash);
  const filterNav=rows=>`<nav class="sg-exec-filters" aria-label="${t('Filter tasks','Фильтр задач')}">${filters.map(k=>`<a href="${url('owner',{view,filter:k,order},'requests')}"${k===filter?' aria-current="true"':''}>${k==='all'?t('All','Все'):status(k)} <small>${k==='all'?rows.length:rows.filter(r=>r.status===k).length}</small></a>`).join('')}</nav>`;
  const nav=sections.map(([id,label,glyph])=>`<a href="${link(id)}"${id===view?' aria-current="page"':''}>${icon(glyph)}<span>${label}</span>${id==='reception'&&reception.length?`<small>${reception.length}</small>`:id==='reservations'&&inquiries.length?`<small>${inquiries.length}</small>`:''}</a>`).join('');
  const head=(label,title,detail)=>`<header class="rn-owner-heading"><span class="rn-owner-kicker">${label}</span><h1>${title}</h1><p>${detail}</p></header>`;
  const data=executiveData({week,channels,tasks,inquiries,revenue});
  const direct=data.direct===null?'—':data.direct+'%';
  const overview=`<section id="overview">${head('ATELVIAN / PRIVATE OFFICE',t('Your hotel, in focus.','Ваш отель в фокусе.'),t('Sample week · Synthetic session records','Пример недели · Условные записи сессии'))}
    <div class="rn-owner-kpis">${[[t('Confirmed booking value','Сумма подтверждённых броней'),money(revenue.confirmedBookingValue/100)],[t('Confirmed bookings','Подтверждённые брони'),revenue.confirmedCount],[t('Direct booking share','Доля прямых броней'),direct],[t('Open service requests','Открытые запросы'),pending.length]].map(([label,value])=>`<article><small>${label}</small><strong>${value}</strong></article>`).join('')}</div>
    ${executiveActions(c,{tasks,inquiries})}
    ${executiveCharts(c,data)}<div class="pf-exec-expand">${action(url('owner',{view:'analytics',period:7}),t('Open expanded analytics','Открыть расширенную аналитику'),'up')}</div>${executiveQueues(c,data)}${executiveLedger(c,data)}
    <p class="rn-owner-note">${t('Illustrative records only. No real payments, live occupancy or real hotel records.','Условные записи. Без реальных платежей, загрузки и данных гостиницы.')}</p></section>`;
  const reservations=`<section id="inquiries">${head('ATELVIAN / RESERVATIONS',t('Direct reservations.','Прямые заявки.'),t('Review requests submitted from this demo website. Requests are not confirmed bookings.','Просмотр заявок с демосайта. Заявки не являются подтверждёнными бронями.'))}<div class="rn-owner-card rn-owner-table"><div class="rn-owner-table-head"><span>${t('Room and dates','Номер и даты')}</span><span>${t('Status','Статус')}</span><span>${t('Quote','Расчёт')}</span></div>${inquiries.length?inquiries.toReversed().map(r=>`<article><div><strong>${e(r.room)}</strong><small>${e(r.arrival)} — ${e(r.departure)}</small></div><span class="rn-owner-status">${status('requested')}</span><strong>${money(r.total/100)}</strong></article>`).join(''):`<p class="rn-owner-empty">${t('No direct requests yet.','Прямых заявок пока нет.')}</p>`}</div>${action(url('website',{},'reserve'),t('Create a sample request','Создать демозаявку'),'up','cta')}</section>`;
  const stepLabels={requested:t('Assign','Назначить'),assigned:t('Accept','Принять'),accepted:t('Start','Начать'),in_progress:t('Complete','Завершить')};
  const roles={reception:[t('Reception desk','Рабочее место ресепшена'),tasks],housekeeping:[t('Housekeeping workspace','Рабочее место уборки'),housekeeping],maintenance:[t('Maintenance workspace','Рабочее место техслужбы'),maintenance]};
  function service() {
    const [label,rows]=roles[view];
    const queue=operationQueue(rows,view,filter,order);
    const visible=queue.visible;
    const permitted=r=>view==='reception'?r.status==='requested':['assigned','accepted','in_progress'].includes(r.status);
    const stageList=['requested','assigned','accepted','in_progress','completed'];
    return `<section id="requests" class="sg-staff-workspace sg-staff-${view}">${head('ATELVIAN / SERVICE OPERATIONS',label,t('Role simulation · Shared guest session, not a real staff login','Симуляция роли · Общая демосессия гостя, не реальный вход персонала'))}
      <div class="rn-owner-stage-summary">${stageList.map(k=>`<div><small>${status(k)}</small><strong>${rows.filter(r=>r.status===k).length}</strong></div>`).join('')}</div>
      <div class="pf-operations-queue"><div><strong>${queue.actionable}</strong><small>${t('Ready for action in this workspace','Готовы к действию в этом кабинете')}</small></div><div><strong>${queue.active}</strong><small>${t('Open requests in this workspace','Открытые запросы в этом кабинете')}</small></div><nav aria-label="${t('Queue order','Порядок очереди')}">${[['work',t('Actionable first','Сначала доступные действия')],['recent',t('Recently updated','Недавно обновлённые')]].map(([key,label])=>`<a href="${url('owner',{view,filter,order:key},'requests')}"${queue.order===key?' aria-current="true"':''}>${label}</a>`).join('')}</nav><small>${t('Suggested order by available action and creation time, not measured urgency.','Порядок по доступному действию и времени создания, не оценка срочности.')}</small></div>
      ${filterNav(rows)}<div class="rn-owner-task-list">${visible.length?visible.map(r=>`<article class="rn-owner-card rn-owner-task"><div><span class="rn-owner-kicker">${t('Room','Номер')} 01</span><h2>${task(r.kind)}</h2><span class="rn-owner-status">${status(r.status)}</span></div><div class="rn-owner-task-progress" aria-label="${status(r.status)}">${stageList.map((k,i)=>`<span class="${i<=stageList.indexOf(r.status)?'done':''}"></span>`).join('')}</div>
        ${r.status==='cancelled'?'':`<details class="sg-staff-history"><summary>${t('Task timeline','История задачи')}</summary>${serviceTimeline(c,r)}</details>`}
        ${permitted(r)?`<p class="pf-operations-next">${t('Next available action','Следующее доступное действие')}: <strong>${stepLabels[r.status]}</strong></p>`:''}
        ${permitted(r)?post('advance')+hidden('id',r.id)+hidden('version',r.version)+hidden('returnView',view)+submit(stepLabels[r.status])+'</form>':r.status==='requested'||r.status==='completed'||r.status==='cancelled'?'':action(link(r.kind==='maintenance'?'maintenance':'housekeeping','requests'),t('Open staff workspace','Открыть рабочее место'),'up','text-link')}</article>`).join(''):`<p class="rn-owner-empty">${t('No tasks match this view. Change the filter or start from the guest concierge.','Нет задач в этом представлении. Измените фильтр или начните с консьержа гостя.')}</p>`}</div>
      ${action(url('owner',{view,filter,order},'requests'),t('Refresh workspace','Обновить рабочее место'),'arrow','text-link')}${action(url('guest',{view:tasks.length?'services':'concierge'},tasks.length?'requests':'concierge'),t('Return to guest','Вернуться к гостю'),'up','text-link')}</section>`;
  }
  const economicsPanel=()=>`<section id="model">${revenueExperience(c,economics(h,q))}</section>`;
  const content=view==='overview'?overview:view==='analytics'?executiveWorkspace(c,{week,channels,tasks,inquiries,revenue}):view==='reservations'?reservations:view==='economics'?economicsPanel():service();
  const languages=h.languages.length>1?`<nav class="rn-owner-language" aria-label="${t('Language','Язык')}">${h.languages.map(l=>`<a href="${url('owner',{lang:l,view,filter,order,...(view==='analytics'?{period:q.get('period')??7}:{})})}"${l===lang?' aria-current="true"':''}>${l.toUpperCase()}</a>`).join('')}</nav>`:'';
  const exit=publicDemo?'':post('exit')+`<button class="text-link">${icon('lock')}${t('End session','Завершить сеанс')}</button></form>`;
  return documentPage({lang,title:h.name,cls:'inside owner renaissance rn-owner-body sg-executive '+(view==='analytics'?'pf-executive-expanded ':'')+'theme-'+c.design,renaissance:true,css:url('brand.css'),body:`<a class="skip" href="#content">${t('Skip navigation','К содержанию')}</a><header class="rn-owner-header"><a class="rn-owner-brand" href="${link('overview')}">${logo}<span>ATELVIAN<small>${e(h.name)} / PRIVATE OFFICE</small></span></a><div class="rn-owner-header-tools"><span class="rn-owner-demo">${t('Demo session','Демосессия')}</span>${languages}</div></header>
    <main id="content" class="rn-owner-app"><aside class="rn-owner-sidebar"><details class="sg-owner-navigation" data-sg-owner-nav open><summary><span>${t('Workspaces','Рабочие пространства')}</span><strong>${sections.find(([id])=>id===view)[1]}</strong>${icon('more')}</summary><nav aria-label="${t('Owner navigation','Навигация владельца')}">${nav}</nav></details><div class="rn-owner-sidebar-foot">${action(url('growth'),t('Growth observatory','Обсерватория роста'),'up','text-link')}${action(url(),t('Presentation','Презентация'),'left','text-link')}${exit}</div></aside><div class="rn-owner-main">${content}<footer class="rn-owner-footer"><small>${t('Synthetic demonstration · No production staff access','Демонстрация · Без доступа к реальному персоналу')}</small>${action(url('growth'),t('Growth observatory','Обсерватория роста'),'up','text-link')}${action(url(),t('Presentation','Презентация'),'left','text-link')}${exit}</footer></div></main>`});
}
