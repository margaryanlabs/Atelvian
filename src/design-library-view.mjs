import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {e,hidden} from './factory-revenue-format.mjs';
import {openings,layoutNames,navigationNames,editions,openingName} from './design-library.mjs';

export const roomCSS=await readFile(new URL('../public/hotel-rooms.css',import.meta.url));
export const roomPath='/studio/rooms-'+createHash('sha256').update(roomCSS).digest('hex')+'.css';
export const roomStyle=`<link rel="stylesheet" href="${roomPath}">`;
export const journalCSS=await readFile(new URL('../public/hotel-journal.css',import.meta.url));
export const journalPath='/studio/journal-'+createHash('sha256').update(journalCSS).digest('hex')+'.css';
export const journalStyle=`<link rel="stylesheet" href="${journalPath}">`;
export const libraryCSS=await readFile(new URL('../public/design-library.css',import.meta.url));
// The candidate hashes its own HTML. Bind the additional stylesheet to
// that evidence only for pages which use it, without changing old releases.
export const libraryPath='/studio/library-'+createHash('sha256').update(libraryCSS).digest('hex')+'.css';
export const libraryStyle=`<link rel="stylesheet" href="${libraryPath}">`;
export const options=(pairs,selected)=>pairs.map(([value,label])=>
 `<option value="${e(value)}"${value===selected?' selected':''}>${e(label)}</option>`).join('');
export const navigationOptions=choice=>options(Object.entries({saved:'Current setting',...navigationNames}),choice??'saved');

export function libraryBar(v,url){
 const {base,site,selection:s,components:{web}}=v;
 const keys=Object.keys(openings);
 const current=site.layout==='editorial'?'split':site.layout;
 const at=keys.indexOf(current);
 const step=offset=>{
  const layout=keys[(at+offset+keys.length)%keys.length];
  return `<a href="${e(url({layout}))}" aria-label="${offset<0?'Previous':'Next'} opening · ${openings[layout]}"><span aria-hidden="true" class="arrow"></span></a>`;
 };
 const fallback=!site.photos.length?'Text only · No approved cover':site.layout==='diptych'&&site.photos.length===1?
  'Single image · No second approved subject':openingName(web.hero);
 const fields=['version','collection','page','lang'].map(k=>hidden(k,s[k])).join('');
 return `<aside class="library" lang="en" aria-label="Design library">
 <div class="library-line"><a href="${e(site.architectBack)}">← Architect</a>
 <span>Design library · Private V${s.version}</span>
 <a href="${e(url({surface:'review'}))}">Review changes →</a></div>
 <form method="get" action="${e(base)}/architect">${fields}${hidden('surface','library')}
 <label>Opening · /${e(s.page)}<select name="layout">${options(Object.entries(layoutNames),v.chosen)}</select></label>
 <label>Site navigation<select name="navigation">${options(Object.entries(navigationNames),v.proposed.navigation??'auto')}</select></label>
 <label>Site details<select name="edition">${options(Object.entries(editions),v.proposed.edition??'classic')}</select></label>
 <button>Preview design</button>
 <div class="leaf">${step(-1)}<span>${String(at+1).padStart(2,'0')} / ${keys.length}</span>${step(1)}</div>
 </form>
 <div class="library-line"><span>${e(v.theme.name)} · ${fallback} · ${navigationNames[web.navigation]}</span>
 ${v.changed?`<a href="${e(url({collection:v.saved.id,layout:'saved',navigation:'saved',edition:'saved'}))}">Reset to saved</a>`:'<span>Saved design</span>'}</div>
 </aside>`;
}
