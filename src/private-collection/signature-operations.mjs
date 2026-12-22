import {e,icon,action,pad} from './ui.mjs';

export const serviceStages=Object.freeze(['requested','assigned','accepted','in_progress','completed']);
export function serviceTimeline(c,record){
 const {t,status,lang,h}=c;
 const fields=['createdAt','assignedAt','acceptedAt','startedAt','completedAt'];
 const position=serviceStages.indexOf(record.status);
 const format=new Intl.DateTimeFormat(lang,{timeZone:h.timezone,dateStyle:'medium',timeStyle:'short'});
 return `<ol class="sg-service-timeline" aria-label="${t('Service timeline','История услуги')}">${serviceStages.map((stage,i)=>`<li class="${i===position?'current':i<position?'done':'pending'}"><span aria-hidden="true">${i<=position?icon('check'):pad(i+1)}</span><div><strong>${status(stage)}</strong><small>${Number.isFinite(record[fields[i]])?e(format.format(record[fields[i]])):i<=position?t('Recorded stage','Этап пройден'):t('Not reached','Ожидается')}</small></div></li>`).join('')}</ol>`;
}
export function operationQueue(rows,view,filter='all',order='work'){
 const actionable=r=>view==='reception'?r.status==='requested':['assigned','accepted','in_progress'].includes(r.status);
 const active=r=>['requested','assigned','accepted','in_progress'].includes(r.status);
 const orderMode=order==='recent'?'recent':'work';
 const time=r=>Number.isFinite(r.createdAt)?r.createdAt:0;
 const updated=r=>Number.isFinite(r.updatedAt)?r.updatedAt:time(r);
 const visible=rows.filter(r=>filter==='all'||r.status===filter).map((record,index)=>({record,index}));
 visible.sort((a,b)=>orderMode==='recent'?updated(b.record)-updated(a.record)||b.index-a.index:
 Number(actionable(b.record))-Number(actionable(a.record))||Number(active(b.record))-Number(active(a.record))||time(a.record)-time(b.record)||a.index-b.index);
 return {order:orderMode,visible:visible.map(x=>x.record),actionable:rows.filter(actionable).length,active:rows.filter(active).length};
}

export function livingOperations(c){
 const {t,h,url,photo,session}=c;
 const {guest}=session.scenario.view();
 const category=guest.sampleCategory??h.rooms[0];
 const states=[
 [t('Cleaning requested','Уборка запрошена'),t('New request','Новая заявка'),t('Awaiting assignment','Ожидает назначения'),t('Assign housekeeping','Назначить уборку'),t('Guest requests cleaning; reception receives the request.','Гость запрашивает уборку; ресепшен получает заявку.')],
 [t('Team assigned','Команда назначена'),t('Assigned to housekeeping','Назначено службе уборки'),t('New assigned task','Новая задача'),t('Accept task','Принять задачу'),t('Reception hands the task to housekeeping.','Ресепшен передаёт задачу службе уборки.')],
 [t('Request accepted','Запрос принят'),t('Staff accepted','Сотрудник принял'),t('Ready to start','Готов к началу'),t('Start cleaning','Начать уборку'),t('The worker accepts the assigned task.','Сотрудник принимает назначенную задачу.')],
 [t('Cleaning in progress','Идёт уборка'),t('Service in progress','Услуга выполняется'),t('Cleaning in progress','Идёт уборка'),t('Complete cleaning','Завершить уборку'),t('The worker starts cleaning and the guest can check progress.','Сотрудник начинает уборку, гость может проверить статус.')],
 [t('Cleaning completed','Уборка завершена'),t('Request completed','Заявка выполнена'),t('Task completed','Задача выполнена'),t('Completed','Выполнено'),t('The guest sees completion on the next page refresh.','Гость видит завершение после обновления страницы.')]
 ];
 const routeGuest=url('guest',{view:'services'},'requests'),routeDesk=url('owner',{view:'reception'},'requests'),routeStaff=url('owner',{view:'housekeeping'},'requests');
 const open=(href,label)=>action(href,label,'up','text-link');
 return `<div class="imperial-operations sg-operations-studio" data-tabs data-sg-operations><header class="sg-ops-toolbar"><span>ATELVIAN / LIVING OPERATIONS</span><small>${t('Illustrative rehearsal','Иллюстративная репетиция')}</small></header>
 <div class="tab-bar sg-ops-stages" role="group" aria-label="${t('Service stages','Этапы услуги')}">${serviceStages.map((stage,i)=>`<button type="button" aria-pressed="${i===0}"><span class="pc-ops-stage-icon" aria-hidden="true">${icon(['clock','grid','check','clean','check'][i])}</span><small class="pc-ops-stage-index">${pad(i+1)}</small><span class="pc-ops-stage-label">${c.status(stage)}</span></button>`).join('')}</div>
 <div class="pc-roles" role="group" aria-label="${t('View as','Роль')}">
 ${[['guest',t('Guest','Гость')],['desk',t('Reception','Ресепшен')],['worker',t('Staff','Сотрудник')]].map(([id,label])=>`<button type="button" data-role-view="${id}" aria-pressed="${id==='desk'}">${label}</button>`).join('')}
 </div>
 <p class="pc-service-state" role="status"></p>
 ${states.map(([g,r,w,next,description],i)=>`<article class="sg-ops-panel"${i?' hidden':''}><div class="sg-ops-flow" aria-hidden="true"><span>${icon('bed')}${t('Guest','Гость')}</span><i class="${i===0?'active':''}"></i><span>${icon('grid')}${t('Reception','Ресепшен')}</span><i class="${i>0&&i<4?'active':''}"></i><span>${icon('clean')}${t('Staff','Персонал')}</span></div>
 <div class="sg-ops-devices">
 <section class="sg-ops-guest"><header>${icon('bed')}<span>${e(h.name)}</span><small>GUEST OS</small></header><figure>${photo(category.photo,category.name,'',false,i!==0)}<figcaption>${e(category.name)} · ${t('Room','Номер')} ${e(guest.room.label)}</figcaption></figure><div class="sg-ops-guest-status">${icon(i===4?'check':'clock')}<h3>${g}</h3><div class="sg-ops-meter">${serviceStages.map((_,j)=>`<span class="${j<=i?'done':''}"></span>`).join('')}</div><small>${t('Illustrative status','Пример статуса')}</small></div><footer>${open(routeGuest,t('Open guest','Открыть гостя'))}</footer></section>
 <section class="sg-ops-desk"><header>${icon('grid')}<strong>RECEPTION DESK</strong><small>DEMO</small></header><div class="sg-ops-desk-tabs"><span>${t('Service queue','Очередь услуг')}</span><span>${t('Room','Номер')} ${e(guest.room.label)}</span></div><div class="sg-ops-desk-row"><span>01</span><div><strong>${t('Housekeeping','Уборка')}</strong><small>${r}</small></div><span class="sg-ops-state">${pad(i+1)} / 05</span></div><div class="sg-ops-desk-detail"><small>${t('Assignment','Назначение')}</small><strong>${i===0?t('Unassigned','Не назначено'):t('Housekeeping team','Служба уборки')}</strong><p>${description}</p></div><footer>${open(routeDesk,t('Open reception','Открыть ресепшен'))}</footer></section>
 <section class="sg-ops-worker"><header>${icon('clean')}<strong>HOUSEKEEPING</strong></header><div class="sg-ops-worker-room"><small>${t('Room','Номер')}</small><strong>${e(guest.room.label)}</strong><span>${w}</span></div><div class="sg-ops-worker-task"><small>${t('Illustrative next action','Пример следующего действия')}</small><strong>${i===0?t('Wait for assignment','Ожидать назначения'):next}</strong></div><footer>${open(routeStaff,t('Open housekeeping','Открыть уборку'))}</footer></section>
 </div><p class="sg-ops-description">${description}</p></article>`).join('')}
 <div class="sg-ops-controls"><button type="button" data-sg-ops-reset>${icon('left')} ${t('Replay','Сначала')}</button><button type="button" data-sg-ops-next>${t('Next stage','Следующий этап')} ${icon('arrow')}</button>${action(url('guest',{view:'concierge'}),t('Try actual demo request','Создать действующий демозапрос'),'up')}</div>
 <small class="sg-ops-notice">${t('Illustration only. The buttons above change the illustration, not service records. Use the linked workspaces to change actual session state.','Иллюстрация. Кнопки выше меняют только демонстрацию. Откройте рабочие пространства, чтобы изменить состояние демосессии.')}</small></div>`;
}
