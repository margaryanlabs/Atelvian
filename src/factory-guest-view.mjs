import {readFile} from 'node:fs/promises';
import {guestIcon,guestNavContent} from './guest-presentation.mjs';
import {guestViews,guestURL} from './factory-guest.mjs';
import {slotPhoto,profilePicture} from './factory-profile-view.mjs';
import {words} from './factory-property-language.mjs';
import {translate} from './locale.mjs';

export const guestCSS=await readFile(new URL('../public/factory-guest.css',import.meta.url),'utf8');
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const languages=Object.freeze({en:'English',ru:'Русский',ka:'ქართული',hy:'Հայերեն'});
const titles={
 en:{home:'Welcome',concierge:'Ask',dining:'Dining',services:'Services',hotel:'Guide',language:'Language',welcome:'Welcome to',ask:'Ask the hotel',question:'Your question',submit:'Find answer',example:'What time is breakfast?',privacy:'Use a short phrase. Leave out names, room numbers and personal details.',missing:'No verified answer in this language. Please ask reception.',stay:'A verified stay is required for room services and request status. No request was sent.',rate:'Reference prices. Confirm availability and terms with reception.',approved:'Hotel information reviewed',suggest:'Quick questions',info:'Hotel guide',help:'Ask reception',source:'Private guide · No live requests'},
 ru:{home:'Главная',concierge:'Вопрос',dining:'Питание',services:'Услуги',hotel:'Об отеле',language:'Язык',welcome:'Добро пожаловать в',ask:'Спросить об отеле',question:'Ваш вопрос',submit:'Найти ответ',example:'Когда завтрак?',privacy:'Задайте короткий вопрос без имени, номера комнаты и личных данных.',missing:'Нет проверенного ответа на этом языке. Уточните на стойке регистрации.',stay:'Для услуг в номере и проверки статуса нужно подтвердить проживание. Заявка не отправлена.',rate:'Цены для ознакомления. Уточните доступность и условия на стойке регистрации.',approved:'Сведения об отеле проверены',suggest:'Частые вопросы',info:'Об отеле',help:'Стойка регистрации',source:'Приватный просмотр · Без отправки заявок'},
 ka:{home:'მთავარი',concierge:'კითხვა',dining:'კვება',services:'სერვისი',hotel:'გზამკვლევი',language:'ენა',welcome:'მოგესალმებით',ask:'ჰკითხეთ სასტუმროს',question:'თქვენი შეკითხვა',submit:'პასუხის პოვნა',example:'საუზმე?',privacy:'დასვით მოკლე კითხვა სახელის, ოთახის ნომრისა და პირადი მონაცემების გარეშე.',missing:'ამ ენაზე დადასტურებული პასუხი არ არის. მიმართეთ მიმღებს.',stay:'მომსახურებისა და სტატუსის სანახავად საჭიროა ყოფნის დადასტურება. მოთხოვნა არ გაგზავნილა.',rate:'ფასები საორიენტაციოა. პირობები დააზუსტეთ მიმღებთან.',approved:'სასტუმროს ინფორმაცია შემოწმებულია',suggest:'ხშირი კითხვები',info:'სასტუმროს გზამკვლევი',help:'მიმღები',source:'პირადი გადახედვა · მოთხოვნები არ იგზავნება'},
 hy:{home:'Սկիզբ',concierge:'Հարց',dining:'Սնունդ',services:'Ծառայություններ',hotel:'Ուղեցույց',language:'Լեզու',welcome:'Բարի գալուստ',ask:'Հարց հյուրանոցին',question:'Ձեր հարցը',submit:'Գտնել պատասխանը',example:'Նախաճաշ',privacy:'Տվեք կարճ հարց՝ առանց անվան, սենյակի համարի կամ անձնական տվյալների։',missing:'Այս լեզվով հաստատված պատասխան չկա։ Դիմեք ընդունարան։',stay:'Ծառայությունների և կարգավիճակի համար անհրաժեշտ է հաստատել կեցությունը։ Հարցում չի ուղարկվել։',rate:'Գները նախնական են։ Պայմանները ճշտեք ընդունարանում։',approved:'Տեղեկությունը ստուգվել է',suggest:'Հաճախակի հարցեր',info:'Հյուրանոցի ուղեցույց',help:'Ընդունարան',source:'Մասնավոր դիտում · Հարցումներ չեն ուղարկվում'}
};
const navIcons={home:'home',concierge:'concierge',dining:'dining',services:'requests',hotel:'hotel'};
const link=(href,title)=>`<a class="guide-link" href="${e(href)}">${e(title)}${guestIcon('arrow')}</a>`;
const copy=value=>`<p class="guide-copy">${e(value)}</p>`;
function contacts(g,w){
 return g.contacts.length?`<dl class="guide-contacts">${g.contacts.map(c=>`<div><dt>${w[c.key]}</dt><dd>${e(c.value)}</dd></div>`).join('')}</dl>`:'';
}
function approval(row,lang,w){
 if(!Number.isSafeInteger(row.approvedAt))return '';
 const date=new Date(row.approvedAt);
 if(!Number.isFinite(date.valueOf()))return '';
 return `<small>${w.approved} · <time datetime="${date.toISOString()}">${e(new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'}).format(date))}</time></small>`;
}
function answer(g,w,url){
 if(!g.topic)return '';
 const value=g.answer;
 let detail,title=w.help;
 if(value){
  title=w[g.topic];
  detail=copy(value.value)+approval(value,g.lang,w);
 }else if(g.topic==='services'&&g.services.length){
  title=w.services;
  detail=link(url('services'),w.services);
 }else{
  const message=g.topic==='stay'?w.stay:g.topic==='reception'&&g.contacts.length?'':w.missing;
  detail=(message?copy(message):'')+contacts(g,w);
 }
 return `<section class="answer" id="answer" tabindex="-1"><h2>${title}</h2>${detail}</section>`;
}
function questions(g,w,url,csrf){
 const topics=['breakfast','checkout','location','policy','services','reception'];
 return `<div class="ask"><div><h1>${w.ask}</h1>
  ${g.architectBack?'':`<form method="post" action="${g.base}/guest" autocomplete="off">
   <input type="hidden" name="version" value="${g.version}"><input type="hidden" name="lang" value="${g.lang}"><input type="hidden" name="csrf" value="${e(csrf)}">
   <label for="question">${w.question}</label><div class="query"><input id="question" name="question" maxlength="500" required placeholder="${w.example}" aria-describedby="privacy"><button>${w.submit}${guestIcon('arrow')}</button></div>
   <small id="privacy">${w.privacy}</small>
  </form>`}${answer(g,w,url)}</div>
  <aside><h2>${w.suggest}</h2>${topics.map(k=>link(url('concierge',k)+'#answer',k==='reception'?w.contact:w[k])).join('')}</aside></div>`;
}
function content(g,w,url,csrf){
 const {view,facts}=g;
 const fallback=copy(w.missing)+contacts(g,w);
 if(view==='concierge')return questions(g,w,url,csrf);
 if(view==='home'){
  const quick=['breakfast','checkout','location'].filter(k=>facts[k]);
  return `<div class="guide-arrival"><p class="eyebrow">${w.welcome}</p><h1>${e(g.name)}</h1>
   ${g.city?'<p class="guide-place">'+e(g.city)+'</p>':''}</div>
   ${g.story?copy(g.story):''}
   <div class="quick">${quick.map(k=>link(url('concierge',k)+'#answer',w[k])).join('')}
   ${link(url('services'),w.services)}</div>${link(url('concierge'),w.ask)}`;
 }
 if(view==='dining')return `<p class="eyebrow">${w.dining}</p><h1>${w.breakfast}</h1>
  ${facts.breakfast?copy(facts.breakfast.value)+approval(facts.breakfast,g.lang,w):fallback}${link(url('services'),w.services)}`;
 if(view==='services')return `<h1>${w.services}</h1>${g.services.length?`<div class="service-list">${g.services.map(s=>`<details><summary><span>${e(s.title)}</span> <span>${e(g.currency)} ${e(s.price)}</span></summary>${copy(s.value)}</details>`).join('')}</div><small>${w.rate}</small>`:fallback}
  ${link(url('hotel')+'#desk',w.contact)}`;
 const sections=['location','checkout','policy'].filter(k=>facts[k]);
 return `<h1>${w.info}</h1>${sections.map(k=>`<section class="guide-item"><h2>${w[k]}</h2>${copy(facts[k].value)}</section>`).join('')}
  <section class="guide-item" id="desk"><h2>${w.contact}</h2>${contacts(g,w)||copy(w.missing)}</section>`;
}

export const guideWords=lang=>({...words[lang],...titles[lang]});
export const guideSlot=view=>({home:'hero',dining:'restaurant',services:'services',hotel:'exterior'})[view];
export function renderGuestGuide(g,profile,csrf){
 const w=guideWords(g.lang);
 const url=(view,topic=null,lang=g.lang)=>g.architectURL?g.architectURL(view,topic,lang):guestURL(g.base,g.version,lang,view,topic);
 const languagesList=Object.entries(languages).map(([lang,label])=>`<a href="${e(url(g.view,g.topic,lang))}" lang="${lang}" hreflang="${lang}"${g.lang===lang?' aria-current="true"':''}>${label}</a>`).join('');
 const tabbar=guestViews.map(view=>`<a href="${e(url(view))}"${view===g.view?' aria-current="page"':''}>${guestNavContent(navIcons[view],w[view])}</a>`).join('');
 const slot=guideSlot(g.view);
 const picture=slot&&slotPhoto(profile,slot)?profilePicture(profile,slot):'';
 const logo=slotPhoto(profile,'logo');
 return `<!doctype html><html lang="${g.lang}"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
 <title>${w[g.view]} · ${e(g.name)}</title><link rel="stylesheet" href="/studio/website.css"><link rel="stylesheet" href="/studio/guest.css"></head>
 <body class="${g.collection} guide"><a class="skip" href="#guide-main">${w.skip}</a>
 <div class="preview"><a lang="en" href="${e(g.architectBack??g.base)}">← ${g.architectBack?'Architect':'Studio'}</a><span>${translate(g.lang,'preview')} · V${g.version}</span></div>
 <header class="mast"><a class="identity" href="${e(url('home'))}">${logo?`<img src="${e(logo.url)}" width="${logo.width}" height="${logo.height}" alt="">`:''}${e(g.name)}</a>
 <details class="languages"><summary aria-label="${w.language} · ${languages[g.lang]}">${g.lang.toUpperCase()}</summary><div>${languagesList}</div></details></header>
 <nav class="guide-nav" aria-label="${w.info}">${tabbar}</nav>
 <main id="guide-main" class="stage ${g.view}${picture?' illustrated':''}">${picture}<div class="guide-body">${content(g,w,url,csrf)}</div></main>
 <footer><span>${e(g.city)}</span><small>${w.source}</small></footer></body></html>`;
}
