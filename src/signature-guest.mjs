// Public, fictional views only. No guest, request or hotel session passes into the return journey.
import {renderPrivilegeCard,ivoryArch} from './signature-return.mjs';
import {renderReserveForm} from './reserve-experience.mjs';
import {royalePhoto} from './collections-royale.mjs';

const pages={
 farewell:'Farewell',card:'Guest card',privileges:'Member privileges',
 return:'Welcome back',collection:'My hotel collection',cedar:'Cedar Vale privileges'
};
export const isReturnView=view=>Object.hasOwn(pages,view);
const route=view=>'/guest-demo?view='+view;
const go=(view,label,secondary=false)=>`<a class="stay-button${secondary?' stay-outline':''}" href="${route(view)}">${label} <span aria-hidden="true">→</span></a>`;
const photo=key=>royalePhoto(key,{width:1000,credit:false,eager:true});
const pine=`<svg viewBox="0 0 80 60" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4">
 <path d="M2 53 30 14l9 13L55 5l23 48H2Zm13 0 15-21 14 21m-14 0 24-33 13 33m-25 0 12-17 8 17"/>
 <circle cx="17" cy="12" r="6"/>
</svg>`;
function card(cedar=false,letter=false){
 const art=cedar?`<div class="av-card av-cedar">
  <div class="av-card-head">${pine}<span>Cedar Vale</span></div>
  <div class="av-card-base"><span>Guest privileges</span><small>Demo</small></div>
 </div>`:renderPrivilegeCard();
 return `<div class="av-guest-card">${letter?'<span class="av-envelope" aria-hidden="true"></span>':''}${art}</div>`;
}

export function guestInvitation(){
 return `<aside class="av-guest-invite" aria-label="Guest privileges demo">
  ${ivoryArch}<div><p class="av-overline">Ivory House · Demo</p><h2>The art of returning.</h2></div>
  <a href="${route('card')}">Guest privileges →</a><a href="${route('farewell')}">Preview farewell →</a>
 </aside>`;
}

function scene(art,eyebrow,title,description,actions){
 return `<div class="av-after-scene"><div class="av-after-art">${art}</div>
  <section class="av-after-text"><p class="av-overline">${eyebrow}</p>
   <h1>${title}</h1><p>${description}</p>${actions}
  </section></div>`;
}
function membership(cedar){
 const hotel=cedar?'Cedar Vale':'Ivory House';
 return scene(card(cedar),hotel+' · Demo','Member privileges.',
  'Privileges belong to each hotel separately. This example does not issue a membership.',
  `<div class="av-benefits"><h2>No active offers</h2><p>There are no member rates or benefits to apply at ${hotel} in this preview.</p></div>
  ${cedar?go('collection','Back to my collection'):go('return','Request your next stay')+go('collection','My hotel collection',true)}`);
}
function collection(){
 return `<section class="av-collection"><p class="av-overline">Guest profile · Demo</p>
  <h1>My hotel collection.</h1>
  <p>Two fictional hotels. Open a card to explore that hotel’s privileges. No cards or stays are saved.</p>
  <div class="av-collection-cards">
   ${[false,true].map(cedar=>`<a href="${route(cedar?'cedar':'privileges')}">${card(cedar)}
    <span>View ${cedar?'Cedar Vale':'Ivory House'} privileges →</span></a>`).join('')}
  </div></section>`;
}
function content(view){
 switch(view){
  case 'farewell':
   return scene(photo('quietCourt'),'Ivory House · After your stay','Until we meet again.',
    'Thank you for spending a little time with us. We hope you take the quiet of the courtyard home with you.',
    go('card','View my privileges'));
  case 'card':
   return scene(card(false,true),'Ivory House · Card preview','A personal invitation.',
    'A keepsake from Ivory House. This is a sample design. No card has been issued or saved.',
    go('privileges','Explore privileges')+go('collection','My hotel collection',true));
  case 'return':
   return scene(photo('lounge'),'Ivory House · Return visit','Welcome back.',
    'Choose one to thirty nights to explore sample rooms. No member rate applies.',
    renderReserveForm()+'<p class="av-terms">Sample dates and prices only. No live availability, booking or payment.</p>');
  case 'collection':return collection();
  default:return membership(view==='cedar');
 }
}
export function renderReturnView(view){
 const nav=view==='cedar'?[['cedar','Cedar Vale'],['collection','Collection']]:[['farewell','Farewell'],['privileges','Privileges'],['return','Return'],['collection','Collection']];
 const active=view==='card'?'privileges':view;
 const brand=view==='cedar'?pine+'CEDAR VALE':view==='collection'?ivoryArch+'GUEST PROFILE':ivoryArch+'IVORY HOUSE';
 return `<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="robots" content="noindex,nofollow"><title>${pages[view]} · Guest preview</title>
  <link rel="stylesheet" href="/styles.css"></head>
  <body class="grand-arrival stay-experience sovereign-stay ux-guest av-after av-after-${view}">
   <header class="stay-header"><div class="ga-wordmark">${brand}<span>FICTIONAL HOTEL · DEMO</span></div>
    <a class="av-replay" href="${route('home')}">Restart demo</a></header>
   <main tabindex="0" aria-label="${pages[view]}"><div class="stay-shell">${content(view)}</div>
    <footer>Guest journey demo · No live checkout or membership · <a href="/experience">ATELVIAN</a></footer>
   </main>
   <nav aria-label="Return journey" class="stay-nav">${nav.map(([id,name])=>`<a href="${route(id)}"${id===active?' aria-current="page"':''}>${name}</a>`).join('')}</nav>
  </body></html>`;
}
