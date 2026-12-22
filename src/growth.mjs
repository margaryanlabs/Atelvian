import {visibleCopy} from './site-sections.mjs';
import {normalizeSiteSpec} from './site-spec.mjs';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function baseURL(value){
 const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('Verified HTTPS origin required');return u.origin;
}
export function auditSEO(spec){
 const s=normalizeSiteSpec(spec),findings=[],titles=new Set();
 for(const route of ['home','rooms','contact'])if(!s.pages.some(p=>p.slug===route))findings.push({code:'missing_page',page:route,severity:'blocker'});
 for(const p of s.pages){
  const t=p.title.toLowerCase();if(titles.has(t))findings.push({code:'duplicate_title',page:p.slug,severity:'warning'});titles.add(t);
  if(p.title.length>60)findings.push({code:'long_title',page:p.slug,severity:'advisory'});
  const content=visibleCopy(p);
  if(content.length<80)findings.push({code:'short_content',page:p.slug,severity:'advisory'});
  if(/placeholder|will be supplied|requires? owner approval|fictional/i.test(content))findings.push({code:'unverified_content',page:p.slug,severity:'blocker'});
 }
 return {source:'site_spec_structural_audit',pageCount:s.pages.length,findings,liveRanking:null,liveIndexing:null};
}
export function searchPage(p,origin){return {slug:p.slug,title:p.title,description:[...p.body.replace(/\s+/g,' ')].slice(0,155).join(''),canonical:origin+(p.slug==='home'?'/':'/'+p.slug)}}
// Explicit server approval is required; preview remains noindex with empty sitemap.
// verifiedOrigin is a trusted server input, not proof of DNS ownership.
export function buildSearchArtifacts(spec,{verifiedOrigin,published=false,approved=false}={}){
 const s=normalizeSiteSpec(spec);
 if(published!==true||approved!==true||auditSEO(s).findings.some(f=>f.severity==='blocker'))return {indexable:false,robots:'User-agent: *\nDisallow: /',sitemap:null,pages:[]};
 const origin=baseURL(verifiedOrigin);
 const pages=s.pages.map(p=>searchPage(p,origin));
 return {indexable:true,robots:'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml',sitemap:'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+esc(p.canonical)+'</loc></url>').join('')+'</urlset>',pages};
}
export function createGrowth({foundation,now=Date.now}){
 const observations=[];
 function guard(actor,p){if(!['owner','manager'].includes(foundation.getPropertyRole(actor,p)))throw Error('Access denied')}
 function recordObservation(actor,p,input){
  guard(actor,p);const {provider,query,mentioned,cited,evidenceRef}=input;
  if(!['chatgpt','google_ai','gemini','perplexity','other'].includes(provider)||typeof query!=='string'||!query.trim()||query.length>500||typeof mentioned!=='boolean'||typeof cited!=='boolean'||typeof evidenceRef!=='string'||!evidenceRef.trim()||evidenceRef.length>500)throw Error('Invalid observation');
  if(cited&&!mentioned)throw Error('Citation requires mention');
  const row={propertyId:p,provider,query:query.trim(),mentioned,cited,evidenceRef:evidenceRef.trim(),observedAt:now(),source:'manual_unverified'};
  observations.push(row);return structuredClone(row)
 }
 function report(actor,p){guard(actor,p);const rows=observations.filter(x=>x.propertyId===p);const providers=[...new Set(rows.map(x=>x.provider))].map(provider=>{const sample=rows.filter(x=>x.provider===provider);return {provider,sampleSize:sample.length,mentions:sample.filter(x=>x.mentioned).length,citations:sample.filter(x=>x.cited).length}});return {source:'manual_unverified_sample',providers,rows:structuredClone(rows),automatedRanking:null}}
 return Object.freeze({recordObservation,report})
}
