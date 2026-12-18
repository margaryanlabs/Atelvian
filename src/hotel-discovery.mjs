// Offline only. The operator supplies approved first-party captures, never a URL to fetch.
import {normalizeDomain} from './horizon.mjs';
import {analyzeZeroHtml} from './promptence/zeroIntelligenceHtml.mjs';
import {parseZeroRobots,parseZeroSitemap,emptyZeroSitemap} from './promptence/zeroSiteDiscovery.mjs';
import {summarizeZeroTechnicalEvidence} from './promptence/zeroTechnicalCoverage.mjs';
import {deriveZeroActionPlan} from './promptence/zeroActionPlan.mjs';
import {scoreDiscoveryCandidate,discoveryPriorityLabel} from './promptence/discovery.mjs';

const check=(ok)=>{if(!ok)throw Error('Invalid first-party hotel capture')};
const validText=(x,max)=>typeof x==='string'&&!!x.trim()&&x.length<=max;
const sameHost=(value,origin)=>{
 try{
  const url=new URL(value);
  return url.origin===origin&&!url.username&&!url.password&&!url.hash;
 }catch{return false}
};
function documentBody(record,max){
 check(record?.status===200||record?.status===404);
 if(record.status===404)return null;
 check(typeof record.body==='string'&&record.body.length<=max);
 return record.body;
}
export function auditHotelSite(snapshot,scope,now=Date.now()){
 const domain=normalizeDomain(scope.domain),origin='https://'+domain;
 check(validText(scope.propertyId,180)&&scope.propertyId===snapshot.propertyId&&snapshot.origin===origin
  &&Number.isSafeInteger(snapshot.capturedAt)&&snapshot.capturedAt>0&&Number.isSafeInteger(now)&&snapshot.capturedAt<=now
  &&validText(snapshot.html,820000)&&/<html[\s>]/i.test(snapshot.html));
 const {observations}=analyzeZeroHtml(snapshot.html);
 const robots=snapshot.robots==null?{state:'not_checked',homepageAllowed:null,declaredSitemaps:[]}:
  parseZeroRobots(documentBody(snapshot.robots,64000),origin+'/robots.txt',domain);
 let sitemap=emptyZeroSitemap(null,'not_checked');
 if(snapshot.sitemap!=null){
  const {url}=snapshot.sitemap;
  check(sameHost(url,origin)&&(url===origin+'/sitemap.xml'||robots.declaredSitemaps.includes(url)));
  const xml=documentBody(snapshot.sitemap,1000000);
  sitemap=xml===null?emptyZeroSitemap(url,'not_found'):parseZeroSitemap(xml,url,domain);
 }
 const input={observations,robots,sitemap};
 const coverage=summarizeZeroTechnicalEvidence(input);
 const plan=deriveZeroActionPlan(input);
 const value=key=>observations.find(x=>x.key===key)?.value;
 const types=value('json_ld_types');
 // ZERO assumes both files were attempted. Do not include unavailable inputs.
 const checked=coverage.checked-[robots,sitemap].filter(x=>x.state==='not_checked').length;
 return {
  propertyId:scope.propertyId,origin,capturedAt:snapshot.capturedAt,verification:'unverified_capture',
  methodology:plan.methodology,observed:coverage.observed,checked,
  signals:coverage.confirmed.map(x=>x.key),review:coverage.review.map(x=>x.key),
  robots:robots.state,homepageAllowed:robots.homepageAllowed,sitemap:sitemap.state,
  listedEntries:sitemap.state==='observed'?sitemap.listedEntries:null,
  noindexInMeta:value('noindex_in_meta')===true,
  hotelType:types.some(t=>/^(?:https?:\/\/schema\.org\/)?Hotel$/i.test(t)),
  canonicalSameOrigin:value('canonical')?sameHost(value('canonical'),origin):null,
  languageMatches:scope.locale&&value('html_lang')?value('html_lang').toLowerCase().split('-')[0]===scope.locale.toLowerCase().split('-')[0]:null,
  actions:plan.actions,indexed:null,ranking:null,visibility:null
 };
}

// Sales qualification only. No inferred "live" status from a supplied URL.
export function prioritizeHotelDiscovery(candidates,{market,category}){
 check(validText(market,160)&&validText(category,100)&&Array.isArray(candidates)&&candidates.length<=500);
 const seen=new Set();
 return candidates.map(c=>{
  check(validText(c.id,180)&&!seen.has(c.id)&&validText(c.name,160)&&validText(c.city,160)&&validText(c.category,100)
   &&['manual_import','web_search','maps','directory','referral','csv'].includes(c.source)
   &&['live','outdated','social_only','none','unknown'].includes(c.website_status??'unknown'));
  seen.add(c.id);
  const domain=c.domain?normalizeDomain(c.domain):null;
  const {score,breakdown}=scoreDiscoveryCandidate({...c,domain,industry:'hospitality'},{market,category,industry:'hospitality'});
  return {id:c.id,estimate:score,breakdown,priority:discoveryPriorityLabel(score),basis:'sales_qualification_only'};
 }).sort((a,b)=>b.estimate-a.estimate);
}
