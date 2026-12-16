import {action} from './ui.mjs';

// Inputs describe an invented funnel, never measured hotel activity.
export function labModel(impressions,clicks,inquiries){
 const bound=(value,max)=>{const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(max,Math.floor(n))):0};
 const i=bound(impressions,10000000),c=bound(clicks,i),q=bound(inquiries,c);
 return {impressions:i,clicks:c,inquiries:q,ctr:i?100*c/i:null,conversion:c?100*q/c:null};
}
export function growthLab(c){
 const {t,url}=c;
 const sample=labModel(10000,500,25);
 return `<div class="pf-growth-lab" data-pf-growth-lab><header class="rn-editorial-head"><div><span class="rn-kicker">ATELVIAN / INTELLIGENCE LAB</span><h2>${t('Explore a hypothetical funnel.','Изучите условную воронку.')}</h2></div><p>${t('Training data only. Change the assumptions to see how ratios are calculated. Nothing here is a measured result or forecast.','Только учебные данные. Меняйте параметры, чтобы увидеть расчёт коэффициентов. Это не измеренные результаты и не прогноз.')}</p></header>
 <div class="pf-lab-disclosure">${t('HYPOTHETICAL DATA · No connected analytics · No hotel attribution','УСЛОВНЫЕ ДАННЫЕ · Без подключённой аналитики · Без привязки к отелю')}</div>
 <div class="pf-lab-layout"><section class="pf-lab-inputs"><h3>${t('Model assumptions','Параметры модели')}</h3>${[['impressions','Search impressions','Показы поиска',sample.impressions,10000000],['clicks','Clicks','Клики',sample.clicks,sample.impressions],['inquiries','Inquiries','Заявки',sample.inquiries,sample.clicks]].map(([key,a,b,value,max])=>`<label>${t(a,b)}<input type="number" data-pf-lab-field="${key}" min="0" max="${max}" step="1" value="${value}"></label>`).join('')}<button type="button" data-pf-lab-reset>${t('Reset example','Сбросить пример')}</button></section>
 <section class="pf-lab-result"><h3>${t('Illustrative search funnel','Условная поисковая воронка')}</h3>${[['impressions','Impressions','Показы'],['clicks','Clicks','Клики'],['inquiries','Inquiries','Заявки']].map(([key,a,b])=>`<div class="pf-lab-row"><span>${t(a,b)}</span><strong data-pf-lab-value="${key}">${sample[key]}</strong><progress data-pf-lab-bar="${key}" max="${sample.impressions}" value="${sample[key]}" aria-label="${t(a,b)}"></progress></div>`).join('')}<div class="pf-lab-rates"><article><small>${t('Click-through rate','CTR')}</small><strong data-pf-lab-ctr>${sample.ctr.toFixed(1)}%</strong></article><article><small>${t('Click-to-inquiry ratio','Доля заявок от кликов')}</small><strong data-pf-lab-conversion>${sample.conversion.toFixed(1)}%</strong></article></div><p>${t('This assumes a simple one-path funnel: impressions ≥ clicks ≥ inquiries. Real attribution requires connected measurement and may differ.','Упрощённая модель одного пути: показы ≥ клики ≥ заявки. Реальная атрибуция требует подключения измерений и может отличаться.')}</p></section></div>
 <footer class="rn-editorial-foot"><small>${t('No data is sent, saved or added to real readiness.','Данные не отправляются, не сохраняются и не добавляются к фактическим проверкам.')}</small>${action(url('growth'),t('Return to real readiness','Вернуться к фактической готовности'),'left','text-link')}</footer></div>`;
}

export function growthEvidencePlan(checks){
 const order=['identity','content','structure','domain','booking','publication'];
 const groups={identity:'owner',content:'owner',structure:'implementation',domain:'owner',booking:'implementation',publication:'joint'};
 return checks.filter(r=>!r.ready).map((r,i)=>({id:r.id,title:r.title,group:Object.hasOwn(groups,r.id)?groups[r.id]:'joint',index:i})).sort((a,b)=>(order.includes(a.id)?order.indexOf(a.id):order.length)-(order.includes(b.id)?order.indexOf(b.id):order.length)||a.index-b.index);
}
export function growthEvidenceBoard(c,checks){
 const {t,url}=c,rows=growthEvidencePlan(checks);
 const labels={
 identity:[t('Hotel identity','Профиль отеля'),t('Approved address and contact details','Согласованные адрес и контакты')],
 content:[t('Content approval','Согласование контента'),t('Owner-approved text and media','Согласованные владельцем тексты и медиа')],
 structure:[t('Page structure','Структура страниц'),t('Verify required pages and their content','Проверка необходимых страниц и их содержания')],
 domain:[t('Domain ownership','Владение доменом'),t('Domain control and DNS verification','Подтверждение управления доменом и DNS')],
 booking:[t('Booking connection','Подключение бронирования'),t('Verify the chosen inquiry or booking workflow','Проверка выбранного сценария заявки или бронирования')],
 publication:[t('Publication approval','Согласование публикации'),t('Explicit approval and indexability inspection','Явное согласие и проверка индексируемости')]
 };
 const owners={owner:t('Hotel owner','Владелец отеля'),implementation:t('Implementation team','Команда внедрения'),joint:t('Joint review','Совместная проверка')};
 return `<section class="pf-growth-evidence" id="growth-evidence"><header><span class="rn-kicker">ATELVIAN / EVIDENCE ROADMAP</span><h3>${t('From readiness to measurement','От готовности к измерениям')}</h3><p>${t('Suggested responsibilities, not assigned work. Approval and measurement remain separate.','Предлагаемые ответственные, не назначенные задачи. Согласование и измерения разделены.')}</p></header><div class="pf-growth-evidence-stages"><article><small>01 / HOTEL AI PASSPORT</small><strong>${t('Verify facts and launch prerequisites','Проверить факты и условия запуска')}</strong><span>${rows.length} · ${t('Pending checks','Открытые проверки')}</span></article><article><small>02 / AURORA</small><strong>${t('Connect search and website measurement','Подключить поисковые и веб-измерения')}</strong><span>${t('Not connected','Не подключено')}</span></article><article><small>03 / HORIZON</small><strong>${t('Record repeatable AI discovery observations','Фиксировать повторяемые наблюдения AI Discovery')}</strong><span>${t('Not measured','Не измеряется')}</span></article></div><div class="pf-growth-evidence-rows">${rows.map(row=>{const [title,proof]=Object.hasOwn(labels,row.id)?labels[row.id]:[String(row.title??row.id),t('Evidence required','Нужны подтверждения')];return `<article><div><strong>${Object.hasOwn(labels,row.id)?title:t('Additional readiness item','Дополнительный пункт готовности')}</strong><small>${proof}</small></div><span>${owners[row.group]}</span></article>`}).join('')||`<p>${t('No open structural checks; external measurement still requires verification.','Нет открытых структурных проверок; внешние измерения всё ещё требуют подтверждения.')}</p>`}</div><footer>${action(url('website'),t('Inspect hotel website','Проверить сайт гостиницы'),'up','text-link')}${action(url('owner',{view:'analytics',period:7}),t('Inspect sample direct business','Проверить демоаналитику прямых продаж'),'up','text-link')}</footer></section>`;
}
