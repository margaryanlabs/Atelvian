import {e,icon,action,pad,mark} from './ui.mjs';

export const moduleIds=Object.freeze(['website','booking','guest','staff','owner','growth']);
export const journeys=Object.freeze({
 discovery:Object.freeze(['growth','website','booking','owner']),
 service:Object.freeze(['guest','staff','owner','guest']),
 management:Object.freeze(['owner','growth','website'])
});
function sessionJourneyState({tasks,inquiries}){
 const active=tasks.filter(r=>['requested','assigned','accepted','in_progress'].includes(r.status));
 const awaiting=active.filter(r=>r.status==='requested');
 const finished=tasks.filter(r=>r.status==='completed');
 const next=awaiting[0]??active[0];
 return {open:active.length,awaiting:awaiting.length,completed:finished.length,inquiries:inquiries.length,
  destination:next?(next.status==='requested'?'reception':next.kind==='maintenance'?'maintenance':'housekeeping'):finished.length?'guest':'concierge'};
}
function sessionJourneyPanel(c){
 const {t,url,session}=c;
 const snapshot=session.scenario.view();
 const state=sessionJourneyState(snapshot);
 const empty=!snapshot.tasks.length&&!snapshot.inquiries.length;
 const routes={
  concierge:[url('guest',{view:'concierge'},'concierge'),t('Start with concierge','Начать с консьержа')],
  reception:[url('owner',{view:'reception',filter:'requested'},'requests'),t('Assign at reception','Назначить на ресепшене')],
  maintenance:[url('owner',{view:'maintenance'},'requests'),t('Continue in maintenance','Продолжить в техслужбе')],
  housekeeping:[url('owner',{view:'housekeeping'},'requests'),t('Continue in housekeeping','Продолжить в службе уборки')],
  guest:[url('guest',{view:'services'},'requests'),t('Review guest request status','Проверить статус у гостя')]
 };
 const [href,label]=routes[state.destination];
 const stats=[[state.inquiries,t('Direct inquiries','Прямые заявки')],[state.open,t('Open service requests','Открытые запросы')],[state.awaiting,t('Awaiting assignment','Ожидают назначения')],[state.completed,t('Completed requests','Выполненные запросы')]];
 return `<section class="pf-session-journey" data-pf-session-journey id="demo-snapshot"><header><div><span class="rn-kicker">${t('Shared demo session','Общая демосессия')}</span><h4>${empty?t('No demo activity yet','В демосессии пока нет действий'):t('Continue your actual demo','Продолжите вашу демосессию')}</h4></div>${action(url('',{snapshot:c.q.get('snapshot')==='1'?0:1},'demo-snapshot'),t('Refresh snapshot','Обновить состояние'),'arrow','text-link')}</header><div class="pf-session-stats">${stats.map(([value,name])=>`<div><strong>${value}</strong><small>${name}</small></div>`).join('')}</div><div class="pf-session-next"><span>${t('Suggested next action','Следующее действие')}</span>${action(href,label,'up')}${action(url('owner',{view:'reservations'},'inquiries'),t('Review direct inquiries','Посмотреть прямые заявки'),'arrow','text-link')}</div><small>${t('Snapshot of this demo session at page load. Refresh to see changes. No real guest or hotel records.','Состояние текущей демосессии при загрузке страницы. Обновите для просмотра изменений. Без реальных записей гостей или отеля.')}</small></section>`;
}

// Scenario designer is deliberately separate from the real demo snapshot and entitlements.
function moduleScenario(t,label,names){
 return `<details data-sov-config hidden>
  <summary>${t('Choose modules for your hotel','Подберите модули для отеля')}</summary>
  <p>${t('Change the selection to see which journeys you could complete. This preview leaves demo access and pricing unchanged.','Посмотрите, какие сценарии доступны с выбранными модулями. В демоверсии права доступа и цены остаются прежними.')}</p>
  <div class="sov-config-layout">
   <fieldset><legend>${t('Modules','Модули')}</legend>
   <div>${moduleIds.map(id=>`<label><input type="checkbox" data-sov-option="${id}" checked autocomplete="off"><span>${e(label(id))}</span></label>`).join('')}</div>
   <button type="button" data-sov-restore>${t('Restore all modules','Вернуть все модули')}</button></fieldset>
   <div role="status" aria-live="polite" aria-atomic="true">
    <h4>${t('Complete journeys','Полные сценарии')} <span data-sov-total></span></h4>
    <dl>${Object.keys(journeys).map(id=>`<div data-sov-path="${id}"><dt>${e(names[id])}</dt><dd data-ready-text="${t('All steps covered','Все этапы доступны')}" data-gap-text="${t('Add','Добавьте')}"></dd></div>`).join('')}</dl>
   </div>
  </div>
 </details>`;
}

export function connectedUniverse(c){
 const {h,t,url}=c;
 const modules=[
 ['website','globe','Website','Сайт','Hotel identity and approved content.','Айдентика и согласованный контент.',url('website')],
 ['booking','mail','Booking','Заявки','Direct inquiry with a server-calculated quote.','Прямая заявка с серверным расчётом.',url('website',{},'reserve')],
 ['guest','chat','Guest OS','Guest OS','Local concierge and confirmed service requests.','Локальный консьерж и подтверждение запросов.',url('guest',{view:'concierge'},'concierge')],
 ['staff','clean','Staff OS','Staff OS','Reception assignment and staff progress.','Назначение ресепшеном и работа персонала.',url('owner',{view:'reception'},'requests')],
 ['owner','grid','Owner OS','Owner OS','Scoped sample bookings and service records.','Демоброни и запросы текущей сессии.',url('owner',{view:'overview'},'overview')],
 ['growth','search','Growth','Рост','Structural readiness and missing measurement sources.','Структурная готовность и неподключённые источники.',url('growth')]
 ];
 const details={
 discovery:[t('Review search readiness; no live ranking data.','Проверьте поисковую готовность; реальные позиции не измеряются.'),t('Visit the working hotel website.','Откройте действующий демосайт.'),t('Review dates, room and the server quote. Submit only with consent.','Проверьте даты, номер и расчёт. Отправка только с согласием.'),t('See the submitted inquiry in Reservations.','Посмотрите отправленную заявку в бронированиях.')],
 service:[t('Ask the concierge and confirm a service proposal.','Спросите консьержа и подтвердите запрос.'),t('Assign and advance the task in staff workspaces.','Назначьте задачу и изменяйте её статус в рабочих кабинетах.'),t('Review the operational queue in Owner OS.','Проверьте рабочую очередь в Owner OS.'),t('Refresh the guest request page to see its latest status.','Обновите страницу запросов гостя для просмотра актуального статуса.')],
 management:[t('Review sample records and operational queues.','Проверьте демозаписи и очереди.'),t('Review structural readiness and missing evidence.','Проверьте готовность и недостающие подтверждения.'),t('Inspect the hotel content on the working website.','Проверьте контент действующего демосайта.')]
 };
 const names={discovery:t('Discovery to inquiry','От поиска до заявки'),service:t('Guest service journey','Путь запроса гостя'),management:t('Management review','Проверка управления')};
 const routes={discovery:[modules[5][6],modules[0][6],modules[1][6],url('owner',{view:'reservations'},'inquiries')],service:[modules[2][6],modules[3][6],modules[4][6],url('guest',{view:'services'},'requests')],management:[modules[4][6],modules[5][6],modules[0][6]]};
 const coords=[[300,76],[480,181],[480,389],[300,494],[120,389],[120,181]];
 const label=id=>{const m=modules.find(m=>m[0]===id);return t(m[2],m[3])};
 return `<div class="rn-ecosystem-map pf-connected" data-sg-ecosystem data-active="growth">
 <header class="sg-universe-head"><div><span class="rn-kicker">ATELVIAN / CONNECTED UNIVERSE</span><h3>${t('One connected operating layer','Единая операционная среда')}</h3></div><small>${t('Illustrative flows · Shared demo session','Иллюстрация потоков · Общая демосессия')}</small></header>
 <div class="sg-universe-layout">
 <div class="sg-universe-orbit"><svg viewBox="0 0 600 570" role="img" aria-label="${t('Six connected modules around one hotel','Шесть связанных модулей вокруг отеля')}">
 <circle cx="300" cy="285" r="208" class="sg-orbit-ring"/><circle cx="300" cy="285" r="160" class="sg-orbit-ring"/><circle cx="300" cy="285" r="112" class="sg-orbit-ring"/>
 ${coords.map(([x,y],i)=>`<g data-sg-spoke="${moduleIds[i]}"><path d="M300 285L${x} ${y}" class="sg-orbit-spoke"/><circle cx="${(300+x)/2}" cy="${(285+y)/2}" r="5" class="sg-orbit-pulse"/></g>`).join('')}
 <g class="pf-route-segments" aria-hidden="true">${Object.entries(journeys).map(([id,steps])=>steps.slice(1).map((to,i)=>{const from=steps[i],a=coords[moduleIds.indexOf(from)],b=coords[moduleIds.indexOf(to)];return `<path data-pf-segment="${id}:${i+1}" d="M${a[0]} ${a[1]} Q300 285 ${b[0]} ${b[1]}" class="pf-route-segment"/>`}).join('')).join('')}</g>
 <circle cx="300" cy="285" r="82" class="sg-orbit-core"/><text x="300" y="278" class="sg-orbit-brand" text-anchor="middle">ATELVIAN</text><text x="300" y="303" class="sg-orbit-sub" text-anchor="middle">CONNECTED CORE</text>
 ${coords.map(([x,y],i)=>`<g transform="translate(${x} ${y})" data-sg-orbit-node="${moduleIds[i]}"><circle r="48" class="sg-orbit-node"/><text text-anchor="middle" y="4" class="sg-orbit-label">${e(label(moduleIds[i]))}</text></g>`).join('')}
 </svg><p class="sg-universe-hotel">${e(h.name)} · ${t('One scoped demo session','Единая демосессия')}</p>
 <div class="sg-universe-modules" role="group" aria-label="${t('Select a module','Выберите модуль')}">${modules.map(([id,g,a,b])=>`<button type="button" data-sg-module="${id}" aria-pressed="${id==='growth'}">${icon(g)}${t(a,b)}</button>`).join('')}</div>
 ${modules.map(([id,g,a,b,p,r,href])=>`<section class="sg-universe-detail" data-sg-module-detail="${id}"${id==='growth'?'':' hidden'}><span class="rn-kicker">${t('Selected module','Выбранный модуль')}</span><h4>${t(a,b)}</h4><p>${t(p,r)}</p>${action(href,t('Open workspace','Открыть интерфейс'),'up')}</section>`).join('')}
 </div>
 <div class="sg-universe-console">
 <div class="pf-universe-routebar"><div><span class="rn-kicker">${t('Active journey','Активный сценарий')}</span><strong data-pf-route-title>${names.discovery}</strong></div><div class="pf-universe-transfer"><span data-pf-from>—</span>${icon('arrow')}<strong data-pf-to>${label('growth')}</strong></div><span data-pf-route-count role="status">1 / 4</span><progress data-pf-route-progress max="4" value="1" aria-label="${t('Journey progress','Ход сценария')}"></progress></div>
 <div class="sg-universe-route"><h4>${t('Explore a connected journey','Изучите сквозной сценарий')}</h4><div class="sg-universe-journeys" role="group" aria-label="${t('Journey','Сценарий')}">${Object.keys(journeys).map(id=>`<button type="button" data-sg-journey="${id}" data-pf-title="${e(names[id])}" aria-pressed="${id==='discovery'}">${names[id]}</button>`).join('')}</div>
 ${Object.entries(journeys).map(([id,steps])=>`<section data-sg-route="${id}"${id==='discovery'?'':' hidden'}><ol class="sg-universe-steps">${steps.map((node,i)=>`<li data-sg-route-step="${i}"${i===0?' aria-current="step"':''}><button type="button" data-sg-step="${i}" data-sg-node="${node}" data-pf-label="${e(label(node))}"><span>${pad(i+1)}</span><strong>${label(node)}</strong></button><div class="sg-step-detail"${i?' hidden':''}><p>${details[id][i]}</p>${action(routes[id][i],t('Open this step','Открыть этап'),'up','text-link')}</div></li>`).join('')}</ol></section>`).join('')}
 <div class="sg-universe-controls"><button type="button" data-pf-route-prev disabled>${icon('left')} ${t('Back','Назад')}</button><button type="button" data-sg-route-reset>${t('Start over','Сначала')}</button><button type="button" data-sg-route-next>${t('Next step','Далее')} ${icon('arrow')}</button></div></div>
 </div></div>
 ${moduleScenario(t,label,names)}
 ${sessionJourneyPanel(c)}
 <details><summary>${t('All workspaces','Все интерфейсы')}</summary><nav class="rn-ecosystem-nodes sg-universe-links" aria-label="${t('All workspaces','Все интерфейсы')}">${modules.map(([id,g,a,b,p,r,href])=>`<a href="${href}">${icon(g)}<span>${t(a,b)}</span>${icon('up')}</a>`).join('')}</nav></details>
 <small class="sg-universe-note">${t('Selecting a route only explains the flow. It does not submit requests or change records. Use the linked interfaces to perform actual demo actions.','Выбор сценария только объясняет поток. Он не отправляет заявки и не меняет записи. Для действий откройте рабочие интерфейсы.')}</small></div>`;
}
