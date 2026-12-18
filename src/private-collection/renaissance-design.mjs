import {editionURL} from './editions.mjs';
import {brandIdentity} from './concept-brand.mjs';
import {conceptPack,mediaRoles} from './signature-media.mjs';
import {collections} from '../collections.mjs';
import {designProfile} from '../design-engine.mjs';
import {e,icon,action,pad,documentPage} from './ui.mjs';

// Fictional design studies, not property listings. Use line drawings only as a fallback.
const studies={
 signature:['IH','Courtyard retreat','Отель с внутренним двориком','A quieter way to arrive.','Прибытие без суеты.','Linen, oak and warm limestone','Лён, дуб и светлый камень','Courtyard Suite','Люкс с двориком','editorial','<path d="M0 250H720V430H0Z" fill="P"/><path d="M90 260V92H630V260H550V145H170V260Z" fill="A"/><path d="M250 260V155H470V260" fill="B"/><path d="M290 260V190Q360 110 430 190V260" fill="I"/><path d="M205 260V185M515 260V185" stroke="I" stroke-width="12"/><path d="M0 370L720 282M0 420L720 320" stroke="A" stroke-width="2"/>'],
 imperial:['TR','Grand residence','Парадная резиденция','An arrival to remember.','Прибытие, которое запомнится.','Walnut, marble and restrained brass','Орех, мрамор и латунь','Grand Salon Suite','Парадный люкс','monument','<path d="M0 330H720V430H0Z" fill="A"/><path d="M65 125L360 25 655 125Z" fill="P"/><rect x="65" y="125" width="590" height="210" fill="B"/><path d="M90 140H630M90 310H630" stroke="A" stroke-width="8"/><path d="M140 155V310M215 155V310M505 155V310M580 155V310" stroke="P" stroke-width="27"/><path d="M295 335V220Q360 145 425 220V335Z" fill="I"/><path d="M180 345H540M120 365H600M70 390H650" stroke="I" stroke-width="3"/>'],
 metropolitan:['MR','Urban residence','Городская резиденция','A city in a different rhythm.','Город в другом ритме.','Steel, glass and graphic geometry','Сталь, стекло и геометрия','Skyline Studio','Студия с панорамой','grid','<path d="M0 320H720V430H0Z" fill="I"/><path d="M100 320V80L360 35V320Z" fill="B"/><path d="M370 320V118L650 70V320Z" fill="A"/><path d="M130 110L330 75M130 155L330 120M130 200L330 165M130 245L330 210M410 150L620 110M410 195L620 155M410 240L620 200" stroke="P" stroke-width="14"/><path d="M230 65V320M510 90V320" stroke="I" stroke-width="8"/>'],
 mediterranean:['CL','Sunlit courtyard','Солнечный дворик','Days filled with light.','Дни, наполненные светом.','Terracotta, limewash and woven linen','Терракота, известь и тканый лён','Terrace Room','Номер с террасой','arches','<circle cx="565" cy="76" r="43" fill="A"/><path d="M0 285H720V430H0Z" fill="A"/><path d="M45 290V125Q140 65 235 125V290H180V180Q140 115 100 180V290Z" fill="B"/><path d="M250 290V115Q360 45 470 115V290H405V175Q360 100 315 175V290Z" fill="B"/><path d="M485 290V140Q580 80 675 140V290H620V190Q580 125 540 190V290Z" fill="B"/><path d="M0 340H720M0 385H720" stroke="P" stroke-width="3"/>'],
 alpine:['NR','Mountain lodge','Горное шале','Closer to the quiet.','Ближе к тишине.','Timber, wool and mountain stone','Дерево, шерсть и горный камень','Ridge Suite','Люкс на склоне','wide','<path d="M0 250L140 48 280 215 410 25 720 255V430H0Z" fill="A"/><path d="M0 315L200 170 400 300 590 130 720 255V430H0Z" fill="B"/><path d="M180 345V240L360 120 540 240V345Z" fill="I"/><path d="M180 240L360 120 540 240" stroke="P" stroke-width="15" fill="none"/><path d="M280 345V220H440V345" fill="A"/><path d="M360 220V345M280 280H440" stroke="I" stroke-width="7"/>'],
 nordic:['FH','Minimal residence','Минималистичная резиденция','Less, but considered.','Меньше, но продуманнее.','Pale oak, wool and clean lines','Светлый дуб, шерсть и чистые линии','Light Studio','Светлая студия','minimal','<path d="M0 310H720V430H0Z" fill="A"/><rect x="85" y="90" width="550" height="230" fill="P" stroke="I" stroke-width="3"/><path d="M85 90H635M85 320H635" stroke="I" stroke-width="8"/><rect x="115" y="125" width="210" height="165" fill="B"/><rect x="390" y="125" width="210" height="165" fill="A"/><path d="M220 125V290M495 125V290" stroke="P" stroke-width="4"/><path d="M350 95V320" stroke="I" stroke-width="3"/>'],
 heritage:['HC','Historic courtyard','Исторический двор','History, quietly renewed.','История, бережно обновлённая.','Aged stone, plaster and wood','Старинный камень, штукатурка и дерево','Heritage Chamber','Исторический номер','monument','<path d="M0 330H720V430H0Z" fill="B"/><rect x="65" y="105" width="590" height="230" fill="A"/><path d="M65 105V75H655V105M75 160H645" stroke="I" stroke-width="6"/><path d="M110 335V235Q170 170 230 235V335M295 335V225Q360 145 425 225V335M490 335V235Q550 170 610 235V335" fill="I"/><path d="M100 115H620M100 145H620" stroke="P" stroke-width="3" stroke-dasharray="45 8"/>'],
 coastal:['TH','Seaside retreat','Отель у моря','Where the sea slows time.','Там, где море замедляет время.','Sea blue, sand and white plaster','Морской синий, песок и белая штукатурка','Ocean Terrace','Терраса у моря','wide','<path d="M0 210H720V430H0Z" fill="B"/><circle cx="565" cy="95" r="36" fill="A"/><path d="M0 245Q180 205 360 245T720 245M0 295Q180 255 360 295T720 295M0 345Q180 305 360 345T720 345" stroke="P" stroke-width="3" fill="none"/><path d="M65 265V100H390V265H330V155H125V265Z" fill="P"/><path d="M40 270H420" stroke="I" stroke-width="8"/><path d="M125 155V260M330 155V260" stroke="I" stroke-width="4"/>'],
 'urban-loft':['FL','Industrial atelier','Индустриальное ателье','Stay outside the ordinary.','Отдых вне привычного.','Brick, black steel and copper','Кирпич, чёрная сталь и медь','Foundry Loft','Лофт Foundry','grid','<path d="M0 330H720V430H0Z" fill="A"/><path d="M70 335V125L230 65 370 125 520 65 650 125V335Z" fill="B"/><path d="M70 125L230 65 370 125 520 65 650 125" stroke="I" stroke-width="12" fill="none"/><rect x="105" y="155" width="510" height="150" fill="P"/><path d="M105 205H615M105 255H615M190 155V305M275 155V305M360 155V305M445 155V305M530 155V305" stroke="I" stroke-width="8"/>'],
 wellness:['SG','Botanical sanctuary','Природное убежище','Return to yourself.','Вернитесь к себе.','Greenery, clay and natural textiles','Зелень, глина и натуральный текстиль','Garden Sanctuary','Садовый номер','organic','<path d="M0 330Q160 260 320 330T720 310V430H0Z" fill="B"/><path d="M160 325V215Q160 90 360 90T560 215V325Z" fill="A"/><path d="M240 325V220Q240 150 360 150T480 220V325Z" fill="I"/><path d="M95 325V185M625 325V185" stroke="I" stroke-width="9"/><circle cx="95" cy="150" r="55" fill="B"/><circle cx="625" cy="150" r="55" fill="B"/><circle cx="360" cy="40" r="26" fill="A"/>'],
 desert:['DS','Desert sanctuary','Уединение в пустыне','Silence has a landscape.','У тишины есть пейзаж.','Earth, sand and sculptural arches','Земля, песок и скульптурные арки','Dune Pavilion','Павильон среди дюн','arches','<circle cx="535" cy="85" r="55" fill="A"/><path d="M0 275Q180 155 360 275T720 245V430H0Z" fill="A"/><path d="M70 350V180H460V350Z" fill="B"/><path d="M460 350V120H650V350Z" fill="B"/><path d="M145 350V250Q265 105 385 250V350Z" fill="I"/><path d="M510 350V235Q555 175 600 235V350Z" fill="I"/><path d="M0 385Q360 330 720 385" stroke="P" stroke-width="5" fill="none"/>'],
 'avant-garde':['OH','Design atelier','Дизайнерское ателье','A stay like no other.','Отдых, непохожий на другие.','Art, contrast and sculptural form','Искусство, контраст и скульптурная форма','Object Studio','Студия Object','offset','<path d="M0 330H720V430H0Z" fill="I"/><path d="M45 320L280 65 440 320Z" fill="B"/><circle cx="485" cy="150" r="110" fill="A"/><path d="M390 320V100H650V320Z" fill="I" opacity=".82"/><path d="M450 155H600V265H450Z" fill="P"/><path d="M140 335V195H280V335Z" fill="P"/><path d="M0 385L720 335" stroke="A" stroke-width="5"/>']
};
export function concept(id){
 if(!Object.hasOwn(studies,id))return null;
 const collection=collections.find(c=>c.id===id),[monogram,setting,settingRu,headline,headlineRu,materials,materialsRu,room,roomRu,layout,art]=studies[id];
 return {...collection,monogram,setting,settingRu,headline,headlineRu,materials,materialsRu,room,roomRu,layout,art,palette:designProfile(id)};
}
export const conceptIds=Object.freeze(Object.keys(studies));
function studyCaption(d,t){
 return editionURL(d.id+'.webp')?t('AI concept · Fictional hotel','ИИ-концепция · Вымышленный отель'):t('Architectural study','Архитектурный эскиз');
}
function artwork(d,t,eager=false){
 const src=editionURL(d.id+'.webp');
 if(src)return `<img class="rn-study" width="756" height="500" src="${src}" alt="${e(t(d.setting,d.settingRu))}" decoding="async" ${eager?'fetchpriority="high"':'loading="lazy"'}>`;
 const {paper,ink,primary,accent}=d.palette;
 const colors={P:paper,I:ink,B:primary,A:accent};
 const image=d.art.replace(/"(P|I|B|A)"/g,(_,k)=>'"'+colors[k]+'"');
 return `<svg class="rn-concept-art" viewBox="0 0 720 430" role="img" aria-label="${t('Abstract architectural study','Абстрактный архитектурный эскиз')}"><rect width="720" height="430" fill="${paper}"/>${image}</svg>`;
}
const labels=[['Exterior','Фасад'],['Arrival','Прибытие'],['Lobby','Лобби'],['Signature suite','Люкс'],['Deluxe room','Делюкс'],['Classic room','Классический номер'],['Bathroom','Ванная'],['Dining','Ресторан'],['Grounds','Территория'],['Experience','Впечатления'],['Material detail','Детали'],['Evening','Вечер']];
function conceptPhoto(d,role,t,eager=false){
 const variants=conceptPack(d.id)?.images.get(role);
 if(!variants)return '';
 const medium=variants.get(1280),src='/private-collection/assets/concept-media/';
 const sizes=role==='hero'?'(max-width: 600px) 100vw, 80vw':'(max-width: 600px) 92vw, 44vw';
 return `<img class="sg-concept-photo" src="${src+medium.name}" srcset="${[...variants.values()].map(v=>src+v.name+' '+v.width+'w').join(', ')}" sizes="${sizes}" width="${medium.width}" height="${medium.height}" alt="${e(d.hotel)} · ${t(...labels[mediaRoles.indexOf(role)])}" decoding="async" ${eager?'fetchpriority="high"':'loading="lazy"'}>`;
}
const photoChapters=Object.freeze([
 {id:'arrival',en:'Architecture & arrival',ru:'Архитектура и прибытие',roles:['arrival','lobby','grounds']},
 {id:'stay',en:'Rooms & private spaces',ru:'Номера и личное пространство',roles:['suite','deluxe','classic','bathroom']},
 {id:'rituals',en:'Dining & quiet rituals',ru:'Ресторан и ритуалы отдыха',roles:['dining','experience','detail','evening']}
]);
function collectionGallery(d,t){
 const pack=conceptPack(d.id);
 if(!pack)return '';
 const base='/private-collection/assets/concept-media/';
 return `<section class="sg-photo-gallery pf-photo-editorial" id="visual-story"><header><span class="rn-kicker">03 / ${t('Visual story','Визуальная история')}</span><h2>${t('The character of a place.','Характер места.')}</h2><p>${t('Eleven views after the opening image. A fictional photographic study, not an offer of actual accommodation.','Одиннадцать ракурсов после главного кадра. Фотографическая концепция, не предложение реального проживания.')}</p><nav aria-label="${t('Photo chapters','Главы фотоколлекции')}">${photoChapters.map(group=>`<a href="#photo-${group.id}">${t(group.en,group.ru)}</a>`).join('')}</nav></header>${photoChapters.map((group,i)=>`<section class="pf-photo-chapter" id="photo-${group.id}"><div class="pf-photo-chapter-head"><span>${pad(i+1)}</span><h3>${t(group.en,group.ru)}</h3></div><div class="pf-photo-grid">${group.roles.map(role=>{const name=t(...labels[mediaRoles.indexOf(role)]),large=pack.images.get(role).get(1920);return `<figure data-photo-role="${role}"><a href="${base+large.name}" aria-label="${t('View full-size image','Открыть изображение полностью')} · ${e(name)}">${conceptPhoto(d,role,t)}</a><figcaption><span>${pad(mediaRoles.indexOf(role)+1)} / 12</span><strong>${e(name)}</strong><a href="${base+large.name}">${t('Full image','Полный кадр')} ${icon('up')}</a></figcaption></figure>`}).join('')}</div></section>`).join('')}</section>`;
}
function brandMark(d,t){
 const identity=brandIdentity(d.id);
 return `<svg class="rn-concept-monogram pf-brand-mark pf-type-${identity.type}" viewBox="0 0 72 72" role="img" aria-label="${e(d.hotel)} · ${t('Concept monogram','Концептуальная монограмма')}"><path d="${identity.path}" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/><text x="36" y="43" text-anchor="middle" fill="currentColor" font-size="23">${e(d.monogram)}</text></svg>`;
}
function brandSpecimen(d,t){
 const identity=brandIdentity(d.id);
 const colors=['paper','ink','primary','accent'],labels=[t('Paper','Фон'),t('Ink','Текст'),t('Primary','Основной'),t('Accent','Акцент')];
 return `<section id="concept-brand" class="pf-brand-specimen"><div><span class="rn-kicker">${t('Brand DNA · Design proposal','Brand DNA · Дизайн-концепция')}</span><h2>${t('A visual signature.','Собственный визуальный почерк.')}</h2><p>${t(identity.en,identity.ru)} · ${t('Fictional identity study, not an approved hotel logo.','Вымышленная айдентика, не утверждённый логотип отеля.')}</p></div><div class="pf-brand-board"><div class="pf-brand-wordmark pf-type-${identity.type}">${brandMark(d,t)}<strong>${e(d.hotel)}</strong><small>${identity.type==='serif'?'Cormorant Garamond':'Manrope'} / Manrope</small></div><div class="pf-brand-palette">${colors.map((key,i)=>`<div><span class="pf-brand-color"><svg viewBox="0 0 100 48" aria-hidden="true"><rect width="100" height="48" fill="${d.palette[key]}"/></svg></span><strong>${labels[i]}</strong><code>${d.palette[key].toUpperCase()}</code></div>`).join('')}</div></div></section>`;
}
function swatches(d,t){
 return `<svg class="rn-concept-colors" viewBox="0 0 240 38" role="img" aria-label="${t('Concept palette','Палитра концепции')}">${['paper','ink','primary','accent'].map((k,i)=>`<rect x="${i*60}" width="60" height="38" fill="${d.palette[k]}"/>`).join('')}</svg>`;
}
export function designUniverse(c){
 const {t,url}=c;
 const order=[...new Set([c.design,...conceptIds])].filter(id=>conceptIds.includes(id));
 const grid=(ids,start)=>`<div class="rn-concept-grid">${ids.map((id,i)=>{const d=concept(id),pack=conceptPack(id);return `<a class="rn-concept-card rn-layout-${d.layout}" href="${url('collection',{concept:id})}">${conceptPack(d.id)?conceptPhoto(d,'hero',t):artwork(d,t)}<div><span class="rn-kicker">${pad(start+i+1)} / ${e(d.name)}</span><h3 class="pf-type-${brandIdentity(id).type}">${e(d.hotel)}</h3>${swatches(d,t)}<p>${t(d.materials,d.materialsRu)}</p><span class="pf-collection-label">${pack?t('Photographic edition','Фотоколлекция'):studyCaption(d,t)}</span><span class="rn-concept-open">${t('Explore design study','Открыть концепцию')} ${icon('arrow')}</span></div></a>`}).join('')}</div>`;
 const ready=conceptIds.filter(id=>conceptPack(id)).length;
 return `<div class="rn-design"><header class="rn-editorial-head"><div><span class="rn-kicker">11 / DESIGN UNIVERSE</span><h2>${t('Twelve worlds. <i>One vision.</i>','Двенадцать миров. <i>Одна идея.</i>')}</h2></div><p>${t('Choose a palette and a mood. See how they suit your hotel with its own photographs, rooms and rates.','Выберите палитру и настроение. Посмотрите, как будет выглядеть сайт с фотографиями, номерами и ценами вашего отеля.')}</p></header>
 ${grid(order.slice(0,4),0)}
 <details class="pc-collection-all"><summary>${t('View all 12 directions','Все 12 направлений')}</summary>${grid(order.slice(4),4)}</details>
 <details class="study-notes"><summary>${t('About these images','Об изображениях')}</summary><div class="pf-collection-state"><strong>${ready} / ${conceptIds.length}</strong><span>${t('Approved photographic editions','Согласованные фотоколлекции')}</span><progress max="${conceptIds.length}" value="${ready}" aria-label="${t('Approved photographic editions','Согласованные фотоколлекции')}"></progress></div></details>
 <footer class="rn-editorial-foot"><small>${t('Fictional design studies · Images or sketches are concepts, not bookable properties.','Вымышленные концепции · Изображения или эскизы, не реальные отели для бронирования.')}</small>${action(url('website',{},'styles'),t('Apply a style to your hotel','Применить стиль к отелю'),'up','text-link')}</footer></div>`;
}
// The fictional study ends above this section. Reuse the authorized property's
// own content and server palette. The flat listing is an illustrative baseline.
function livingDesign(c,d){
 const {h,copy,t,url,photo,q,lang,design}=c;
 const choices=[['plain',t('Listing','Каталог')],['web',t('Website','Сайт')],['stay',t('Guest','Гость')]];
 const selected=choices.find(([key])=>key===q.get('surface'))?.[0]??'web';
 const name=e(h.name),place=copy(h.location),headline=copy(h.brand.headline);
 return `<section class="rn-concept-apply" id="concept-apply">
  <form class="sov-design" method="get" action="${e(c.path)}/collection#concept-apply">
   <div class="sov-copy"><span class="rn-kicker">${conceptPack(d.id)?'04':'03'} / ${t('Your property','Ваш отель')}</span>
   <h2>${t('Make this direction yours.','Примените это направление.')}</h2>
   <p>${t('Compare an illustrative listing with a website and a guest welcome. The listing is an example. No existing website was inspected.','Сравните условную карточку отеля с сайтом и приветствием для гостя. Карточка служит примером. Существующий сайт не анализировался.')}</p>

   <input type="hidden" name="lang" value="${e(lang)}"><input type="hidden" name="design" value="${e(design)}">
   <label>${t('Design direction','Дизайн')}<select name="concept">${conceptIds.map(id=>`<option value="${id}"${d.id===id?' selected':''}>${e(concept(id).name)}</option>`).join('')}</select></label>
   <button type="submit">${t('Preview style','Применить стиль')}</button>
   <small>${t('Preview only. The property profile, room rates and reservations stay unchanged.','Только предпросмотр. Профиль отеля, тарифы и бронирования не меняются.')}</small>
   </div>
   <fieldset>
    <legend>${t('Compare experiences','Сравнить варианты')}</legend>
    ${choices.map(([id])=>`<input type="radio" name="surface" id="sov-${id}" value="${id}"${selected===id?' checked':''}>`).join('')}
    <div class="sov-surfaces">${choices.map(([id,label])=>`<label for="sov-${id}">${label}</label>`).join('')}</div>
    <article class="sov-plain"><small>${t('Illustrative listing','Условная карточка')}</small>
     <h3>${name}</h3><p>${place}</p><p>${headline}</p><p>${copy(h.brand.story)}</p></article>
    <article class="sov-web">${photo('hero',h.city)}
     <div><small>${name} · ${place}</small><h3>${headline}</h3><p>${copy(h.brand.story)}</p>
     ${action(url('website',{design:d.id}),t('Preview your hotel in this style','Посмотреть ваш отель в этом стиле'),'up')}</div></article>
    <article class="sov-stay">${photo('welcome',t('Welcome detail','Деталь приветствия'))}
     <div><small>${name} · ${place}</small><h3>${t('Welcome to your stay.','Добро пожаловать.')}</h3>
     <p>${copy(h.facts.breakfast)}</p>${action(url('guest',{design:d.id,view:'home'}),t('Open guest experience','Открыть гостевой интерфейс'),'up')}</div></article>
   </fieldset>
  </form>
 </section>`;
}
export function collectionPage(c){
 const {t,url,q,lang,publicDemo,post}=c;
 const d=concept(q.get('concept'))??concept('signature');
 const i=conceptIds.indexOf(d.id),next=conceptIds[(i+1)%conceptIds.length],prev=conceptIds[(i+conceptIds.length-1)%conceptIds.length];
 const pack=conceptPack(d.id),following=concept(next);
 const storyLinks=[['concept-brand',t('Brand identity','Айдентика')],['concept-materials',t('Material language','Язык материалов')],...(pack?[['visual-story',t('Visual story','Визуальная история')]]:[]),['concept-apply',t('Your property','Ваш отель')]];
 const langLinks=c.h.languages.map(l=>`<a href="${url('collection',{concept:d.id,lang:l})}"${l===lang?' aria-current="true"':''}>${l.toUpperCase()}</a>`).join('');
 const exit=publicDemo?'':post('exit')+`<button class="text-link">${icon('lock')}${t('End session','Завершить сеанс')}</button></form>`;
 return documentPage({lang,title:d.hotel,cls:'renaissance rn-concept-body rn-layout-'+d.layout+(conceptPack(d.id)?' sg-photographic':''),renaissance:true,css:url('brand.css',{design:d.id}),body:`<a class="skip" href="#content">${t('Skip navigation','К содержанию')}</a><header class="rn-concept-header"><a href="${url('',{},'atelier')}">ATELVIAN / DESIGN UNIVERSE</a><nav>${langLinks}</nav></header><main id="content" class="rn-concept-page">
 <div class="rn-concept-hero"><div class="rn-concept-title"><span class="rn-kicker">${pad(i+1)} / 12 · ${e(d.name)}</span>${brandMark(d,t)}<h1>${e(d.hotel)}</h1><p>${t(d.headline,d.headlineRu)}</p><small>${t('Fictional design study · Not a real hotel','Вымышленная концепция · Не реальный отель')}</small></div><figure>${conceptPack(d.id)?conceptPhoto(d,'hero',t,true):artwork(d,t,true)}<figcaption>${conceptPack(d.id)?t('Fictional photographic concept','Вымышленная фотографическая концепция'):studyCaption(d,t)}</figcaption></figure></div>
 <nav class="pf-concept-story-nav" aria-label="${t('Explore this concept','Разделы концепции')}">${storyLinks.map(([id,label],index)=>`<a href="#${id}"><span>${pad(index+1)}</span>${label}${icon('down')}</a>`).join('')}</nav>
 ${brandSpecimen(d,t)}
 <section class="rn-concept-materials" id="concept-materials"><div><span class="rn-kicker">01 / ${t('Visual language','Визуальный язык')}</span><h2>${t(d.materials,d.materialsRu)}</h2>${swatches(d,t)}</div><div><span class="rn-kicker">02 / ${t('Accommodation idea','Концепция номера')}</span><h2>${t(d.room,d.roomRu)}</h2><p>${t('An editorial design direction, not a room listing. Photography and property facts require separate approval.','Художественное направление, не карточка номера. Фотографии и данные отеля требуют отдельного согласования.')}</p></div></section>
 ${conceptPack(d.id)?collectionGallery(d,t):''}\n ${livingDesign(c,d)}
 <aside class="pf-concept-next"><div><span class="rn-kicker">${t('Next world','Следующий мир')} / ${pad((i+1)%conceptIds.length+1)}</span><h2>${e(following.hotel)}</h2><p>${t(following.headline,following.headlineRu)}</p>${action(url('collection',{concept:next}),t('Explore next concept','Открыть следующую концепцию'),'arrow')}</div><figure>${artwork(following,t)}<figcaption>${studyCaption(following,t)}</figcaption></figure></aside>
 <nav class="rn-concept-paging" aria-label="${t('Browse collections','Навигация по коллекциям')}"><a href="${url('collection',{concept:prev})}">${icon('left')}${e(concept(prev).hotel)}</a><a href="${url('',{},'atelier')}">${t('All collections','Все коллекции')}</a><a href="${url('collection',{concept:next})}">${e(concept(next).hotel)}${icon('arrow')}</a></nav><footer class="rn-editorial-foot"><small>ATELVIAN · Markarian Technologies</small>${exit}</footer></main>`});
}
