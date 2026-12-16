import {e,icon,action,pad} from './ui.mjs';

// Public catalogue is illustrative; it never modifies the scoped private offer.
export const commercialPlans=Object.freeze([
 Object.freeze({id:'starter',name:'Starter',setup:99,monthly:19}),
 Object.freeze({id:'essential',name:'Essential',setup:249,monthly:29}),
 Object.freeze({id:'professional',name:'Professional',setup:499,monthly:49}),
 Object.freeze({id:'signature',name:'Signature',setup:999,monthly:99})
]);
export function publicPlans(c){
 const {t}=c;
 return `<details class="sg-public-plans"><summary>${t('Compare general ATELVIAN pricing','Сравнить общие тарифы ATELVIAN')}</summary><p>${t('General catalogue in USD. Your private proposal above is separate; these prices do not replace its terms or select a paid subscription. Scope is agreed individually.','Общая тарифная сетка в USD. Персональное предложение выше действует отдельно; эти цены не заменяют его условия и не подключают платную подписку. Объём работ согласовывается индивидуально.')}</p><div class="sg-plan-grid">${commercialPlans.map(p=>`<article><h4>${p.name}</h4><strong>\$${p.monthly}<small> / ${t('mo','мес.')}</small></strong><span>\$${p.setup} · ${t('implementation','внедрение')}</span></article>`).join('')}</div></details>`;
}
export function proposalEdition(c,card){
 const {h,t,photo,url}=c;
 return `<div class="rn-proposal-layout pf-proposal-edition"><figure class="sg-proposal-cover">${photo('interior',h.name)}<figcaption><small>ATELVIAN / PRIVATE EDITION</small><strong>${e(h.name)}</strong><span>${t('Your digital hospitality concept','Ваша концепция цифрового гостеприимства')}</span></figcaption></figure><div class="sg-proposal-document">${card}<div class="pf-proposal-review"><span class="rn-kicker">${t('Your next steps','Ваши следующие шаги')}</span><ol>${[[t('Review the private terms','Изучить персональные условия'),t('Pricing and scope belong to this offer.','Цена и объём работ относятся к этому предложению.')],[t('Choose design preferences','Выбрать дизайн'),t('Explore the invitation without commitment.','Открыть приглашение без обязательств.')],[t('Confirm the scope together','Согласовать объём работ'),t('No payment or publication is triggered here.','Здесь не запускается оплата или публикация.')]].map(([label,detail],i)=>`<li><span>${pad(i+1)}</span><div><strong>${label}</strong><small>${detail}</small></div></li>`).join('')}</ol></div><div class="sg-proposal-assurance">${icon('lock')}<p>${t('Review first. Agree the scope together. Publication only after approval.','Сначала ознакомление. Затем согласование объёма работ. Публикация только после приёмки.')}</p></div></div></div>${publicPlans(c)}`;
}
export function activationEdition(c){
 const {t}=c;
 const stages=[
 ['Discovery','Знакомство','Goals, materials and approved hotel facts','Цели, материалы и согласованные факты','Agreed brief','Согласованное задание'],
 ['Identity','Айдентика','Design, photography and editorial direction','Дизайн, фотографии и визуальный стиль','Owner design approval','Согласование дизайна владельцем'],
 ['Construction','Создание','Scoped website, direct request and guest service configuration','Настройка сайта, прямых заявок и гостевого сервиса','Working preview','Рабочая демоверсия'],
 ['Rehearsal','Репетиция','Test booking request and service workflow','Проверка заявки и сценария обслуживания','Scenario acceptance','Приёмка сценариев'],
 ['Opening','Открытие','Verify domain, integrations and publication permission','Проверка домена, интеграций и разрешения','Explicit release approval','Явное разрешение публикации'],
 ['Growth','Развитие','Agree support scope and measurement sources','Согласование поддержки и источников аналитики','Verified measurement setup','Проверенное подключение измерений']
 ];
 return `<div class="rn-activation-stages pf-activation" data-sg-activation><header class="pf-activation-header"><span class="rn-kicker">ATELVIAN / ACTIVATION</span><strong>${t('Six milestones. Six approval gates.','Шесть этапов. Шесть критериев приёмки.')}</strong><small>${t('Proposed workflow, not completion status.','Предлагаемый процесс, не статус выполнения.')}</small></header><ol class="sg-activation-road">${stages.map(([a,b,p,r,g,s],i)=>`<li><span class="sg-activation-point">${pad(i+1)}</span><article><details name="pf-activation-milestone"${i===0?' open':''}><summary><h3>${t(a,b)}</h3><span class="pf-activation-gate">${t(g,s)}</span>${icon('more')}</summary><div class="pf-activation-body"><small>${t('Proposed work','Предлагаемые работы')}</small><p>${t(p,r)}</p><small>${t('Approval gate','Критерий приёмки')}</small><strong>${t(g,s)}</strong></div></details></article></li>`).join('')}</ol></div>`;
}
export function invitationProgress(c,stage){
 const {t}=c;
 return `<ol class="sg-invitation-progress" aria-label="${t('Invitation progress','Этапы приглашения')}">${[[t('Preferences','Предпочтения'),1],[t('Review','Проверка'),2],[t('Response','Ответ'),3]].map(([label,i])=>`<li${i===stage?' aria-current="step"':''} class="${i<stage?'done':i===stage?'current':'pending'}"><span>${i<stage?icon('check'):pad(i)}</span><strong>${label}</strong></li>`).join('')}</ol>`;
}
