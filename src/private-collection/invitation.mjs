import {invitationProgress,publicPlans} from './signature-commercial.mjs';
import {randomUUID} from 'node:crypto';
import {designs,secret,acceptOnce,receipt} from './hotels.mjs';
import {offerCard} from './chapters.mjs';
import {shell,action,submit,hidden,e,mark,icon} from './ui.mjs';

const goals={
  direct:['Direct bookings','Прямые продажи'],
  service:['Guest experience','Гостевой сервис'],
  discovery:['Discovery','Поисковая видимость']
};
const meetings={video:['Video call','Видеозвонок'],email:['Written brief','Обсуждение по почте']};
function select(name,title,list,value,t) {
  return `<label>${title}<select name="${name}" required>${Object.entries(list).map(([k,labels])=>
    `<option value="${k}"${k===value?' selected':''}>${t(...labels)}</option>`).join('')}</select></label>`;
}

function preferences(name,title,list,value,t) {
  const selected=Object.hasOwn(list,value)?value:Object.keys(list)[0];
  return `<fieldset class="pc-invitation-options"><legend>${title}</legend><div class="pc-invitation-choices">${Object.entries(list).map(([k,labels])=>`<label><input type="radio" name="${name}" value="${k}" required${k===selected?' checked':''}><span>${t(...labels)}</span></label>`).join('')}</div></fieldset>`;
}

export function prepare(c,form) {
  const design=form.get('collection'),goal=form.get('goal'),meeting=form.get('meeting');
  if(!designs.some(d=>d.collection===design) || !Object.hasOwn(goals,goal) ||
    !Object.hasOwn(meetings,meeting)) throw Error('Select preferences');
  c.session.draft={design,goal,meeting,nonce:secret()};
}

export async function confirm(c,form,pass) {
  const {session,h,lang,now,publicDemo}=c;
  if(session.accepted) return;
  const draft=session.draft;
  if(!draft || form.get('nonce')!==draft.nonce || form.get('consent')!=='on') throw Error('Review required');
  const {design,goal,meeting}=draft;
  const data={reference:randomUUID(),acceptedAt:new Date(now).toISOString(),design,goal,meeting,lang,
    intent:'nonbinding_project_discussion',scope:h.offer.scope[lang],terms:h.offer.terms[lang],
    plan:h.offer.plan,monthly:h.offer.monthly,setup:h.offer.setup,currency:h.offer.currency,demo:publicDemo};
  session.accepted=publicDemo?data:await acceptOnce(pass,data);
  delete session.draft;
}
export async function responseFor(c,pass) {
  return c.publicDemo?c.session.accepted:receipt(pass);
}

export async function invitation(c,pass) {
  const {t,h,session,design,url,photo,post,q,publicDemo}=c;
  const accepted=await responseFor(c,pass);
  const draft=session.draft;
  const review=draft && q.get('stage')==='review';
  const chosen=accepted??draft??{design};
  const name=designs.find(d=>d.collection===chosen.design)?.name??e(chosen.design);
  const details=(accepted||review)?`<div class="row">${t('Design','Стиль')}<strong>${name}</strong></div>
    <div class="row">${t('Priority','Приоритет')}<strong>${t(...goals[chosen.goal])}</strong></div>
    <div class="row">${t('First contact','Формат')}<strong>${t(...meetings[chosen.meeting])}</strong></div>`:'';
  let form;
  if(accepted) {
    form=`<article class="paper" role="status"><span class="eyebrow">${icon('check')} 03 / 03</span>
      <h2>${publicDemo?t('Demo complete.','Демо завершено.'):t('Invitation accepted.','Приглашение принято.')}</h2>
      ${details}<p>${publicDemo?t('This sample response lasts for this session. No message was sent.',
        'Пробный ответ хранится до конца сеанса. Сообщения не отправлялись.'):
        t('Your response is saved for the team. Use the original invitation channel to arrange a time. No automatic email was sent.',
        'Ответ сохранён для команды. Договоритесь о времени там, где получили приглашение. Автоматической рассылки нет.')}</p>
      <small>${e(accepted.reference)}</small>
      ${action(url('receipt'),t('Download response','Скачать ответ'),'down','text-link')}
      ${action(url('',{},'activation'),t('Review next steps','Посмотреть этапы'))}</article>`;
  } else if(review) {
    form=`<section class="paper"><span class="eyebrow">02 / 03</span><h2>${t('Review your choice.','Проверьте выбор.')}</h2>
      ${details}<p class="sg-review-offer">${t('Review the private scope and price before confirming. This response is not a paid contract.','Перед подтверждением проверьте персональные условия и стоимость. Ответ не является платным договором.')}</p>${post('accept')}${hidden('nonce',draft.nonce)}
      <label class="check"><input type="checkbox" name="consent" required>
      ${publicDemo?t('Simulate acceptance for this session only.','Смоделировать принятие в этом сеансе.'):
        t('I agree to share these preferences with Markarian Technologies to discuss the project. This creates no paid commitment.',
          'Согласен передать эти предпочтения Markarian Technologies для обсуждения проекта без финансовых обязательств.')}</label>
      ${submit(publicDemo?t('Accept demo invitation','Принять демоприглашение'):t('Accept invitation','Принять приглашение'),'check')}</form>
      <a class="text-link" href="${url('invitation')}">${t('Edit preferences','Изменить выбор')}</a></section>`;
  } else {
    form=`<section class="paper"><span class="eyebrow">01 / 03</span><h2>${t('Your priorities.','Ваши цели.')}</h2>
      ${post('prepare')}${select('collection',t('Design','Дизайн'),Object.fromEntries(designs.map(d=>[d.collection,[d.name,d.name]])),chosen.design,t)}
      ${preferences('goal',t('Priority','Приоритет'),goals,chosen.goal,t)}
      ${preferences('meeting',t('Preferred format','Желаемый формат'),meetings,chosen.meeting,t)}
      <p>${publicDemo?t('Demo only. No personal details, messages or payments.','Демо без персональных данных, рассылок и платежей.'):
        t('This invitation starts a discussion with Markarian Technologies. No contract, payment or account is created.',
          'Приглашение открывает обсуждение с Markarian Technologies. Без договора, оплаты и создания аккаунта.')}</p>
      ${submit(t('Review response','Проверить ответ'))}</form>
      ${action(url('website',{},'styles'),t('Compare designs','Сравнить стили'),'up','text-link')}</section>`;
  }
  const stage=accepted?3:review?2:1;
  // A saved response keeps the agreed-at-review snapshot, even if current profile text changes.
  const card=accepted?offerCard({...c,h:{...h,offer:{...h.offer,plan:accepted.plan,setup:accepted.setup,monthly:accepted.monthly,currency:accepted.currency,scope:{[c.lang]:accepted.scope},terms:{[c.lang]:accepted.terms}}},money:n=>new Intl.NumberFormat(c.lang,{style:'currency',currency:accepted.currency,maximumFractionDigits:2}).format(n)}):offerCard(c);
  return shell(c,`<main id="content" class="letter sg-invitation">${photo('hero','','backdrop',true)}
    <div class="sg-invitation-layout"><div class="sg-invitation-offer">${mark}<p class="eyebrow">${t('Private proposal','Персональное предложение')}</p><h1>${e(h.name)}</h1>${accepted?`<p class="sg-snapshot-note">${t('Saved response terms','Условия сохранённого ответа')} · ${e(accepted.lang.toUpperCase())}</p>`:''}${card}${accepted?'':publicPlans(c)}<button type="button" class="text-link sg-print" data-sg-print>${t('Print / save proposal','Печать / сохранить предложение')}</button></div>
    <div class="sg-invitation-workflow">${invitationProgress(c,stage)}${form}</div></div></main>`);
}
