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
