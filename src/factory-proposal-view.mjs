import {activationURL} from './factory-activation.mjs';
import {readFile} from 'node:fs/promises';
import {e,link,hidden} from './factory-revenue-format.mjs';
import {slotPhoto,profilePicture} from './factory-profile-view.mjs';
import {ownerURL} from './factory-owner.mjs';
import {websiteURL} from './factory-website.mjs';
import {revenueURL} from './factory-revenue.mjs';
import {proposalURL,terms} from './factory-proposal.mjs';
import {publicPlans} from './public-offers.mjs';

export const proposalCSS=await readFile(new URL('../public/factory-proposal.css',import.meta.url),'utf8');
const translations={
 'Website and reservation enquiry':'Сайт и заявки на бронирование',
 'Expanded brand and guest entry':'Фирменный стиль и вход для гостей',
 'Guest and staff operations':'Обслуживание гостей и работа персонала',
 'Commerce and growth foundation':'Продажи и инструменты роста',
 'Custom design and expanded scope':'Индивидуальный дизайн и дополнительные возможности',
 Proposed:'Предлагается',Discuss:'Обсудить','By agreement':'По договорённости'
};
const option=(plan,current)=>`<option value="${e(plan.id)}"${plan.id===current?' selected':''}>${e(plan.name)}</option>`;
function plans(v,{t,money,months}){
 const {left,right,difference,rows}=v.catalog;
 const local=s=>e(t(s,translations[s]??s));
 const field=(name,label)=>`<label>${label}<select name="${name}">${publicPlans.map(p=>option(p,v[name])).join('')}</select></label>`;
 const row=(label,a,b)=>`<tr><th scope="row">${label}</th><td>${a}</td><td>${b}</td></tr>`;
 const prices=(k,label)=>row(label,money(left[k]),money(right[k]));
 return `<section class="options">
 <form method="get" action="${e(v.base)}/proposal#comparison">
 ${hidden('version',v.version)}${hidden('view','plans')}${hidden('lang',v.lang)}${hidden('months',v.months)}
 ${field('from',t('Starting plan','Исходный тариф'))}${field('to',t('Compare with','Второй тариф'))}
 <button>${t('Compare plans','Сравнить тарифы')}</button></form>
 ${months}
 <table><caption><span id="comparison" tabindex="-1">${t('Public estimates in USD','Ориентировочные цены в USD')}</span></caption>
 <thead><tr><th scope="col">${t('Plan','Тариф')}</th><th scope="col">${e(left.name)}</th><th scope="col">${e(right.name)}</th></tr></thead>
 <tbody>${prices('setup',t('One-time setup','Подключение'))}${prices('monthly',t('Per month','В месяц'))}
 ${prices('total',t('Total for period','Итого за период'))}</tbody></table>
 <p class="delta">${v.from===v.to?t('Same plan selected. Choose a different plan to compare.','Выбран один тариф. Для сравнения выберите другой.'):
 e(right.name)+t(' compared with ',' по сравнению с ')+e(left.name)+' · '+(difference>0?'+':'')+money(difference)}</p>
 <p>${t('One setup fee plus the monthly fee for each selected month. No currency conversion or hotel-specific terms.','В расчёт входят разовое подключение и плата за каждый выбранный месяц. Без пересчёта валют и индивидуальных условий отеля.')}</p>
 <h2>${t('Proposed scope','Состав тарифов')}</h2>
 <div class="features">${rows.map(r=>`<section><h3>${local(r.name)}</h3>
 <dl>${[left,right].map((p,i)=>`<div><dt>${e(p.name)}</dt><dd>${local(i?r.right:r.left)}</dd></div>`).join('')}</dl></section>`).join('')}</div>
 <p>${t('Confirm room limits, AI usage, support, integrations and third-party charges before signing.','До подписания уточните лимит номеров, использование ИИ, поддержку, интеграции и расходы на сторонние сервисы.')}</p>
 </section>`;
}
function offerBody(v,{t,money,months}){
 const o=v.offer;
 const date=n=>e(new Intl.DateTimeFormat(v.lang==='ru'?'ru-RU':'en-GB',{timeZone:v.zone,dateStyle:'medium',timeStyle:'medium'}).format(n));
 return `<section class="investment">
 <div><h2>${t('Estimated cost','Ориентировочная стоимость')}</h2>
 <strong id="investment" tabindex="-1">${money(o.total)}</strong>${months}</div>
 <dl><div><dt>${t('One-time setup','Подключение')}</dt><dd>${money(o.setup)}</dd></div>
 <div><dt>${t('Monthly fee','Плата за месяц')}</dt><dd>${money(o.monthly)}</dd></div>
 <div><dt>${v.months} × ${money(o.monthly)}</dt><dd>${money(o.recurring)}</dd></div></dl>
 <p>${t('Setup plus recurring fees at the listed rate. The period changes this estimate only. Additional charges may apply under the terms below.','Разовое подключение и платежи по указанному тарифу. Выбранный период влияет только на расчёт. Возможные дополнительные расходы указаны в условиях.')}</p>
 </section>
 <section class="clauses"><div><h2>${t('Commercial terms','Условия предложения')}</h2>
 <p class="passage">${e(o.terms)}</p></div>
 <dl><div><dt>${t('Reviewed for display','Проверено для показа')}</dt><dd>${date(o.approvedAt)}</dd></div>
 <div><dt>${t('Private access until','Доступ до')}</dt><dd>${date(o.expiresAt)}</dd></div></dl>
 <p>${e(v.zone)} · ${t('Access dates do not set the contract term.','Срок доступа не определяет срок договора.')}</p></section>`;
}

function approvalPanel(v,review,t,money){
 const {path,action,csrf,sequence,stamp,approved,deadline}=review;
 const date=n=>e(new Intl.DateTimeFormat(v.lang==='ru'?'ru-RU':'en-GB',{timeZone:v.zone,dateStyle:'medium',timeStyle:'medium'}).format(new Date(n)));
 return `<section class="review-links approval" id="approval" tabindex="-1"><div>
 <p class="eyebrow">${t('Owner decision','Решение владельца')} · V${v.version} / ${sequence}</p>
 <h2>${approved?t('Proposal approved','Предложение согласовано'):t('Review this edition','Согласование условий')}</h2>
 <p>${approved?date(approved)+' · '+e(v.zone):t('Review by ','Срок согласования до ')+date(deadline)+' · '+e(v.zone)}</p>
 <p>${t('Approval saves these terms for onboarding. It does not sign a contract, activate a plan or authorize payment or contact.','Условия сохранятся для подготовки подключения. Согласование не заключает договор, не подключает тариф и не разрешает оплату или рассылку.')}</p>
 ${link(path,t('Return to publishing','Вернуться к публикации'))}</div>
 <form method="post" action="${e(action)}">
 ${hidden('csrf',csrf)}${hidden('sequence',sequence)}${hidden('action',approved?'withdraw':'approve')}${approved?'':hidden('stamp',stamp)}
 <label><input type="checkbox" required name="confirm" value="yes"><span>${approved?
 t('Withdraw approval permanently for this edition. The original record will be kept.','Отзываю согласование этой версии без возможности восстановления. Запись останется в истории.'):
 t('I approve the scope and terms above. Estimate for 12 months','Согласую состав услуг и условия выше. Расчёт на 12 месяцев')+' · '+money(v.offer.total)}</span></label>
 <button>${approved?t('Withdraw approval','Отозвать согласование'):t('Approve proposal','Согласовать предложение')}</button>
 </form></section>`;
}

export function renderProposal(v,profile,review=null){
 const ru=v.lang==='ru',t=(en,russian)=>ru?russian:en;
 const currency=v.catalog?'USD':v.offer?.currency;
 const money=n=>e(currency+' '+n.toLocaleString(ru?'ru-RU':'en-US'));
 const url=patch=>proposalURL(v.base,v.version,{...v,...patch});
 const change=(patch,label,active,anchor='')=>`<a href="${e(url(patch))}${anchor}"${active?' aria-current="page"':''}>${label}</a>`;
 const title=t('Hotel proposal','Предложение для отеля'),compare=t('Public plans','Публичные тарифы');
 const months=review?t('12-month estimate','Расчёт за 12 месяцев'):`<nav class="periods" aria-label="${t('Estimate period in months','Период расчёта в месяцах')}">
 <span>${t('Months','Месяцы')}</span>${terms.map(n=>change({months:n},n,n===v.months,v.catalog?'#comparison':'#investment')).join('')}</nav>`;
 const image=slotPhoto(profile,'hero')?profilePicture(profile,'hero'):'';
 const context={t,money,months};
 const heading=v.catalog?compare:v.offer?e(v.offer.plan):t('Awaiting review','Ожидает проверки');
 const copy=v.catalog?t('Compare published plan estimates separately from any individual agreement.','Сравните ориентировочные цены из каталога отдельно от индивидуальных условий.'):
 v.offer?e(v.offer.scope):t('No current offer is available in English. Check another language or explore the public plans.','На русском языке пока нет доступного предложения. Выберите другой язык или посмотрите публичные тарифы.');
 const owner=ownerURL(v.base,v.version);
 return `<!doctype html><html lang="${v.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><title>${e(v.name)} · ${v.catalog?compare:title}</title>
 <link rel="stylesheet" href="/studio/website.css"><link rel="stylesheet" href="/studio/proposal.css"></head>
 <body class="proposal ${e(v.collection)}"><a class="skip" href="#proposal">${t('Skip to proposal','К предложению')}</a>
 <div class="review"><a href="${e(owner)}">← ${t('Owner overview','Обзор отеля')}</a><span>${t('Private · Owner','Приватно · Владелец')} · V${v.version}</span></div>
 <header class="mast"><a class="identity" href="${e(v.base)}">ATELVIAN</a>
 ${review?`<nav><a aria-current="page" href="#approval">${t('Owner decision','Решение владельца')} · ${v.lang.toUpperCase()}</a></nav>`:`<nav aria-label="${t('Commercial review','Коммерческие условия')}">${change({view:'proposal'},title,!v.catalog)}${change({view:'plans'},compare,!!v.catalog)}</nav>
 <nav class="languages" aria-label="${t('Language','Язык')}">${change({lang:'en'},'EN',!ru)}${change({lang:'ru'},'RU',ru)}</nav>`}</header>
 <main id="proposal"><div class="folio${image?' illustrated':''}"><div>
 <p class="eyebrow">${v.catalog?t('Catalog comparison','Сравнение тарифов'):title} · ${e(v.city)}, ${e(v.country)}</p>
 <h1>${e(v.name)}</h1><p class="property-meta">${t('Rooms','Номера')} · ${v.rooms} · ${e(v.design)}</p>
 <h2>${heading}</h2><p class="passage">${copy}</p>
 ${!v.offer&&!v.catalog?link(url({view:'plans'}),t('Compare public plans','Сравнить публичные тарифы')):''}</div>${image}</div>
 ${v.catalog?plans(v,context):v.offer?offerBody(v,context):''}
 ${review?approvalPanel(v,review,t,money):''}
 <section class="review-links"><div><h2>${review?t('Related reviews','Дополнительные проверки'):t('Before you decide','Перед принятием решения')}</h2>
 <p>${t('Review the saved website and test your own costs. This private document does not create a contract, collect payment or activate services.','Проверьте сохранённый сайт и рассчитайте собственные расходы. Просмотр предложения не влечёт заключения договора, списания средств или подключения услуг.')}</p></div>
 <div>${link(websiteURL(v.base,v.page,v.version),t('Preview hotel website','Открыть сайт отеля'))}
 ${v.offer&&profile?.state==='active'&&v.lang===v.activationLanguage?link(activationURL(v.base,v.version,true),t('Check price and modules','Проверить цену и модули')):''}
 ${link(revenueURL(v.base,v.version,'scenarios'),t('Open scenario simulator','Рассчитать сценарии'))}</div></section>
 </main><footer><span>${e(v.name)}</span>${link(v.base,t('Return to studio','Вернуться в студию'))}</footer></body></html>`;
}
