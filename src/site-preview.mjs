import {pageCatalog} from './design-engine.mjs';
import {collectionIds} from './collections.mjs';
import {normalizeSiteSpec,applyPageEdit,inspectSite} from './site-spec.mjs';
import {escapeHtml as e} from './render.mjs';
const sampleBase={collection:'signature',pages:[{slug:'home',title:'Ivory House',body:'A fictional architectural concept for a quieter way to arrive.',layout:'editorial'},{slug:'rooms',title:'A place to unwind',body:'Illustrative accommodation content. No actual room inventory.',layout:'gallery'},{slug:'contact',title:'Plan your visit',body:'Fictional property. No real contact or booking service.',layout:'immersive'}]};
const sample={...sampleBase,pages:[...sampleBase.pages,...pageCatalog.filter(p=>!sampleBase.pages.some(x=>x.slug===p.slug)).map(p=>({slug:p.slug,title:p.title,body:'Fictional concept. Content requires owner approval.',layout:'editorial'}))]};
export function renderSpecFragment(spec,slug){
 const s=normalizeSiteSpec(spec),p=s.pages.find(p=>p.slug===slug);if(!p)throw new Error('Page not found');
 return '<article class="spec-fragment '+e(s.collection)+' layout-'+e(p.layout)+'"><div class="spec-copy"><p class="eyebrow">CONCEPT / '+e(p.slug)+'</p><h2>'+e(p.title)+'</h2><p>'+e(p.body)+'</p></div><div class="architecture" aria-hidden="true"><div></div></div></article>';
}
export function renderComposerDemo(query){
 const q=new URLSearchParams(query);
 const collection=collectionIds.includes(q.get('collection'))?q.get('collection'):'signature';
 const slug=pageCatalog.some(p=>p.slug===q.get('page'))?q.get('page'):'home';
 const base=normalizeSiteSpec({...sample,collection});const active=base.pages.find(p=>p.slug===slug);
 const layout=['editorial','immersive','gallery'].includes(q.get('layout'))?q.get('layout'):active.layout;
 const rawTitle=q.get('title');const title=rawTitle&&rawTitle.trim()&&rawTitle.trim().length<=160?rawTitle:active.title;
 const spec=applyPageEdit(base,slug,{title,layout});const inspect=inspectSite(spec);
 const options=(values,selected)=>values.map(x=>'<option value="'+e(x)+'"'+(x===selected?' selected':'')+'>'+e(x)+'</option>').join('');
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>ATELVIAN / Composer concept</title><link rel="stylesheet" href="/styles.css"></head><body><header><a class="wordmark" href="/">ATELVIAN</a><span>COMPOSER / DEMO</span></header><main><section class="composer"><aside><p class="eyebrow">WEBSITE STUDIO</p><h2>Compose your hotel.</h2><p>Interactive synthetic preview only. Changes are not persisted. Do not enter personal or confidential information.</p><form method="get" action="/composer-demo"><label>Collection<select name="collection">'+options(collectionIds,collection)+'</select></label><label>Page<select name="page">'+options(pageCatalog.map(p=>p.slug),slug)+'</select></label><label>Layout<select name="layout">'+options(['editorial','immersive','gallery'],layout)+'</select></label><label>Heading<input name="title" maxlength="160" value="'+e(title)+'"></label><button class="cta">Preview changes</button></form><p>Structure inspector: '+(inspect.ready?'sample structure passes':'requires review')+'. Live release disabled.</p><a href="/composer-demo">Reset concept</a></aside><div><p class="eyebrow">RESPONSIVE PREVIEW · FICTIONAL PROPERTY</p>'+renderSpecFragment(spec,slug)+'</div></section></main><footer>ATELVIAN · Development preview · No live publishing</footer></body></html>';
}
