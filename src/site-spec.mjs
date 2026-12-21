import {normalizeSections,visibleCopy} from './site-sections.mjs';
import {collectionIds as collections} from './collections.mjs';
import {layoutNames,navigationNames,editions,known} from './design-library.mjs';
const text=(x,n,max)=>{if(typeof x!=='string'||!x.trim()||x.trim().length>max)throw new TypeError('Invalid '+n);return x.trim()};
export function normalizeSiteSpec(spec){
 if(!spec||!collections.includes(spec.collection)||!Array.isArray(spec.pages)||!spec.pages.length||spec.pages.length>30)throw new TypeError('Invalid SiteSpec');
 const seen=new Set();
 const pages=spec.pages.map(p=>{
  if(!p||typeof p!=='object')throw new TypeError('Invalid page');
  const slug=text(p.slug,'slug',64);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||seen.has(slug))throw new TypeError('Invalid or duplicate slug');seen.add(slug);
  const layout=p.layout??'editorial';if(!known(layoutNames,layout))throw new TypeError('Invalid layout');
  const title=text(p.title,'title',160),body=text(p.body,'body',5000);
  return {slug,title,body,layout};
 });
 // Preserve the exact v2 shape when a page has no additional sections.
 pages.forEach((p,i)=>{
  if(!Object.hasOwn(spec.pages[i],'sections'))return;
  const sections=normalizeSections(spec.pages[i].sections,p.slug,seen);
  if(sections.length)p.sections=sections;
 });
 const out={schemaVersion:2,collection:spec.collection,pages};
 if(Object.hasOwn(spec,'navigation')){
  if(!known(navigationNames,spec.navigation))throw new TypeError('Invalid navigation');
  if(spec.navigation!=='auto')out.navigation=spec.navigation;
 }
 if(Object.hasOwn(spec,'edition')){
  if(!known(editions,spec.edition))throw new TypeError('Invalid edition');
  if(spec.edition!=='classic')out.edition=spec.edition;
 }
 return out;
}
export function inspectSite(spec){
 const s=normalizeSiteSpec(spec);const findings=[];
 for(const route of ['home','rooms','contact'])if(!s.pages.some(p=>p.slug===route))findings.push({severity:'blocker',code:'missing_'+route});
 for(const page of s.pages)if(/will be supplied|requires? owner approval|placeholder/i.test(visibleCopy(page)))findings.push({severity:'blocker',code:'unverified_content',page:page.slug});
 return {ready:!findings.some(f=>f.severity==='blocker'),findings};
}
export function applyPageEdit(spec,slug,patch){
 const s=normalizeSiteSpec(spec);if(!s.pages.some(p=>p.slug===slug))throw new Error('Page not found');
 if(!patch||Object.keys(patch).some(k=>!['title','body','layout'].includes(k)))throw new TypeError('Unsupported edit');
 return normalizeSiteSpec({...s,pages:s.pages.map(p=>p.slug===slug?{...p,...patch}:p)});
}
