import {pageCatalog} from './design-engine.mjs';
import {renderArchitectStudio} from './architect-studio.mjs';
import {collectionIds} from './collections.mjs';
import {normalizeSiteSpec,applyPageEdit,inspectSite} from './site-spec.mjs';
import {escapeHtml as e} from './render.mjs';
const sampleBase={collection:'signature',pages:[{slug:'home',title:'Ivory House',body:'A fictional architectural concept for a quieter way to arrive.',layout:'editorial'},{slug:'rooms',title:'A place to unwind',body:'Illustrative accommodation content. No actual room inventory.',layout:'gallery'},{slug:'contact',title:'Plan your visit',body:'Fictional property. No real contact or booking service.',layout:'immersive'}]};
const sample={...sampleBase,pages:[...sampleBase.pages,...pageCatalog.filter(p=>!sampleBase.pages.some(x=>x.slug===p.slug)).map(p=>({slug:p.slug,title:p.title,body:'Fictional concept. Content requires owner approval.',layout:'editorial'}))]};
export function renderSpecFragment(spec,slug){
 const s=normalizeSiteSpec(spec),p=s.pages.find(p=>p.slug===slug);if(!p)throw new Error('Page not found');
 return '<article class="spec-fragment '+e(s.collection)+' layout-'+e(p.layout)+'"><div class="spec-copy"><p class="eyebrow">CONCEPT / '+e(p.slug)+'</p><h2>'+e(p.title)+'</h2><p>'+e(p.body)+'</p></div><div class="architecture" aria-hidden="true"><div></div></div></article>';
}
export function renderComposerDemo(query='',capabilities={}){return renderArchitectStudio(query,capabilities);}
