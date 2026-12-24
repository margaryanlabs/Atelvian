import {previewSizes,brandStudy} from './signature-workspace.mjs';
import {navigationNames,editions,openingName} from './design-library.mjs';
import {libraryStyle,options,navigationOptions} from './design-library-view.mjs';
import {readFile} from 'node:fs/promises';
import {themeManifest} from './theme-manifest.mjs';
import {architectURL,layoutLabels} from './architect-preview.mjs';
import {hidden,e,link} from './factory-revenue-format.mjs';
import {profilePicture} from './factory-profile-view.mjs';
import {guideWords,languages} from './factory-guest-view.mjs';
import {guestIcon} from './guest-presentation.mjs';
import {words} from './factory-property-language.mjs';

export const architectCSS=await readFile(new URL('../public/factory-decision.css',import.meta.url),'utf8')+
 await readFile(new URL('../public/architect.css',import.meta.url),'utf8');
const palettes=themeManifest.collections;
const swatches='<span class="chips" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
const saved=v=>v.base+'/architect?version='+v.selection.version+'&page='+v.selection.page;

function picker(v){
 const s=v.selection;
 const index=palettes.indexOf(v.theme);
 const next=offset=>palettes[(index+offset+palettes.length)%palettes.length];
 const arrow=offset=>`<a class="step" href="${e(architectURL(v,{collection:next(offset).id}))}" aria-label="${offset<0?'Previous':'Next'} collection · ${e(next(offset).name)}"><span class="arrow" aria-hidden="true"></span></a>`;
 return `<div class="spread"><div><p class="eyebrow">${e(v.site.name)} · ${e(v.site.city)}</p>
 <h1>${e(v.theme.name)}</h1><p>${e(v.theme.description)}</p></div>
 <div class="turn">${arrow(-1)}<span>${String(index+1).padStart(2,'0')} / ${palettes.length}</span>${arrow(1)}</div></div>
 <form class="picker" method="get" action="${e(v.base)}/architect">${hidden('version',s.version)}${s.edition?hidden('edition',s.edition):''}
 <label>Collection<select name="collection">${options(palettes.map(c=>[c.id,c.name+(c===v.saved?' · saved':'')]),s.collection)}</select></label>
 <label>Website page<select name="page">${options(v.site.pages.map(p=>[p.slug,'/'+p.slug]),s.page)}</select></label>
 <label>Page layout<select name="layout">${options(Object.entries(layoutLabels),s.layout)}</select></label>
 <label>Site navigation<select name="navigation">${navigationOptions(s.navigation)}</select></label>
 <label>Guide language<select name="lang">${options(Object.entries(languages),s.lang)}</select></label>
 <button>Preview together</button></form>`;
}

function web(v,profile){
 const {site:s}=v;
 const w=words[s.locale]??words.en;
 const photos=s.photos.map(k=>profilePicture(profile,k)).join('');
 const target=s.pages.find(p=>p.slug==='rooms'&&p!==s.current)??s.pages.find(p=>p.slug==='contact'&&p!==s.current);
 const href=architectURL(v,{surface:'website'});
 return `<section class="proof"><div class="caption"><h2>Website</h2>${link(href,'Open website')}</div>
 <article lang="${e(s.locale)}" class="web" data-layout="${v.components.web.hero}">
 <header><strong>${e(s.name)}</strong><details><summary>${e(w.menu)}</summary>
 <nav aria-label="${e(w.menu)}">${s.pages.map(p=>`<a href="${e(p.href)}">${e(p.slug==='home'?w.home:p.title)}</a>`).join('')}</nav></details></header>
 <div class="composition" data-scene="${v.components.web.hero}"><div class="letter scene-copy"><p class="eyebrow">${e(s.city)} · ${e(s.country)}</p>
 <h3>${e(s.current.title)}</h3>${s.body?`<p class="excerpt">${e(s.body)}</p>`:''}
 ${target?link(target.href,target.title):''}</div>
 ${photos?`<div class="images scene-media">${photos}</div>`:''}</div></article>
 <p class="annotation">${openingName(v.components.web.hero)} · ${s.blocks.length} visible section${s.blocks.length===1?'':'s'}${s.omitted?' · '+s.omitted+' unavailable':''}</p></section>`;
}
function guide(v,profile){
 const g=v.guide,w=guideWords(g.lang);
 const row=(icon,view,label,topic)=>`<a href="${e(g.architectURL(view,topic,g.lang))}${topic?'#answer':''}">${guestIcon(icon)}<span>${e(label)}</span><span class="arrow" aria-hidden="true"></span></a>`;
 return `<section class="proof"><div class="caption"><h2>Guest guide</h2>${link(architectURL(v,{surface:'guide'}),'Open guide')}</div>
 <article lang="${g.lang}" class="guide-study">
 ${v.guestSlot?profilePicture(profile,v.guestSlot):''}
 <div><p class="eyebrow">${e(w.welcome)}</p><h3>${e(g.name)}</h3>
 ${g.facts.breakfast?row('dining','dining',w.breakfast):''}
 ${row('requests','services',w.services)}${row('hotel','hotel',w.info)}
 ${row('concierge','concierge',w.ask)}</div></article>
 <p class="annotation">${languages[g.lang]} · Private guide</p></section>`;
}
function summary(v){
 const web=v.components.web;
 return `<div class="specs"><div>${swatches}<span>${e(v.theme.materials)}</span></div>
 <details><summary>Design details</summary><dl>
 ${[['Collection',v.theme.name],['Website opening',openingName(web.hero)],['Navigation',navigationNames[web.navigation]],
  ['Type',web.type==='serif'?'Serif and sans serif':'Sans serif'],['Cover proportion',v.theme.composition.cover.replace('/', ' × ')],
  ['Site details',editions[v.proposed.edition??'classic']],['Room inventory',web.rooms?'Included':'Outside this page'],['Reservations',web.booking?'Page only':'No reservation page'],
  ['Theme manifest','V'+themeManifest.schemaVersion+' · '+v.manifest.slice(0,8)]].map(([k,value])=>`<div><dt>${k}</dt><dd>${e(value)}</dd></div>`).join('')}
 </dl></details></div>`;
}
function review(v,profile,{stamp,csrf,message,target}){
 const approved=stamp&&target;
 const photo=approved&&v.site.photos.length?profilePicture(profile,v.site.photos[0]):'';
 const title=approved?'Switch to '+v.theme.name:'Review design';
 const line=(label,before,after)=>`<div><dt>${e(label)}</dt><dd>${e(before)}${before===after?' · unchanged':`<span> → </span><strong>${e(after)}</strong>`}</dd></div>`;
 return `<section class="heading${photo?' transition':''}"><div><p class="eyebrow">${e(v.site.name)} · V${v.selection.version}</p>
 <h1>${e(title)}</h1><p>${e(v.theme.description)}</p>
 ${approved?`<div class="materials">${swatches}${e(v.theme.materials)}</div>`:''}</div>${photo}</section>
 <div class="decision"><section><h2>Proposed changes</h2><dl>
 ${line('Collection',v.saved.name,v.theme.name)}${line('/'+v.current.slug+' layout',layoutLabels[v.current.layout],layoutLabels[v.chosen])}
 ${line('Site details',editions[v.original.edition??'classic'],editions[v.proposed.edition??'classic'])}
 ${line('Site navigation',navigationNames[v.original.navigation??'auto'],navigationNames[v.proposed.navigation??'auto'])}
 </dl><p>Page copy, sections, rates and guest records stay unchanged.</p>
 ${approved?`<p>${target.kind==='base'?'Original profile collection':'Approved for this hotel'} · Website and guest guide</p>
 <p>To undo this change, restore V${v.selection.version} in Website history.</p>`:''}
 ${link(architectURL(v),'Back to preview')}</section>
 <section><h2>Private draft</h2>${stamp?`<p>Saving creates version ${v.selection.version+1}. Review pages and permissions again before staging. Previous candidate links will stop opening.</p>
 <form method="post" action="${e(architectURL(v,{surface:'review'}))}">${hidden('csrf',csrf)}${hidden('stamp',stamp)}
 <label><input type="checkbox" name="confirm" value="yes" required><span>I confirm this design for ${e(v.site.name)}.</span></label>
 <button>Save design as V${v.selection.version+1}</button></form>`:
 `<p>${e(message)}</p>${v.changeCollection?link(architectURL(v,{collection:v.saved.id}),'Use '+v.saved.name):''}`}
 </section></div>`;
}
export function renderArchitect(v,profile,decision){
 const comparing=v.surface==='review';
 const tab=(isReview,label)=>`<a href="${e(architectURL(v,isReview?{surface:'review'}:{}))}"${isReview===comparing?' aria-current="page"':''}>${label}</a>`;
 const pair=`<div class="av-editor">
 <label class="av-configure"><input type="checkbox" aria-controls="av-tools"><span>Design settings</span><span>Back to preview</span></label>
 <div class="av-tools" id="av-tools">${picker(v)}</div>
 <div class="av-proof">${previewSizes()}<div class="pair">${web(v,profile)}${guide(v,profile)}</div>
 <details class="av-brand-panel"><summary>Guest card · Design preview</summary>${brandStudy(v.site.name)}</details>
 ${summary(v)}</div></div>
 <div class="closing"><p>${v.changed?'Temporary preview · Saved design is '+e(v.saved.name):'Saved design'} · V${v.selection.version}</p>
 ${v.changed?link(saved(v),'Reset preview')+link(architectURL(v,{surface:'review'}),'Review changes'):''}</div>`;
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><title>Architect · ${e(v.site.name)}</title>
 <link rel="stylesheet" href="/studio/website.css"><link rel="stylesheet" href="/studio/architect.css">${libraryStyle}</head>
 <body class="architect ${v.theme.id}"><a class="skip" href="#main">Skip to content</a>
 <div class="review"><a href="${v.base}">← Studio</a><span>Private draft · V${v.selection.version}</span></div>
 <header class="mast"><a class="identity" href="${v.base}">ATELVIAN <span>Architect</span></a>
 <nav aria-label="Design studio">${tab(false,'Preview')}<a href="${e(architectURL(v,{surface:'library'}))}">Library</a><a href="${e(architectURL(v,{surface:'cinema'}))}">Cinema</a>${tab(true,'Review')}</nav></header>
 <main id="main">${comparing?review(v,profile,decision):pair}</main>
 <footer><p>Design preview only. No live stays, bookings or publication.</p>${link(v.base+'?page='+v.current.slug,'Return to editor')}</footer></body></html>`;
}
