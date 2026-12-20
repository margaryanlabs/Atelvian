import {currentHotelEvidence} from './hotel-measurements.mjs';
import {prepareHotelAudit} from './hotel-audit-preflight.mjs';
import {ownerActions} from './growth-observatory.mjs';
import {buildGrowthPassport} from './growth-passport.mjs';

const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// The studio accepts an optional, per-request planning assumption. All arithmetic
// uses hundredths of the entered currency unit, rounded half up per endpoint.
export function planningRate(value){
 if(value==='')return null;
 if(typeof value!=='string'||!/^(0|[1-9]\d{0,6})(\.\d{1,2})?$/.test(value))throw Error('Invalid hourly rate');
 const [units,fraction='']=value.split('.');
 return Number(units)*100+Number(fraction.padEnd(2,'0'));
}
function labourCost(hours,rate,currency){
 if(rate===null||!currency)return 'Hourly rate or currency required';
 const values=hours.split('–').map(Number);
 if(values.length!==2||!values.every(n=>Number.isSafeInteger(n*2)&&n>=0)||values[1]<values[0])return 'Effort unavailable';
 return currency+' '+values.map(n=>(Math.round(n*rate)/100).toFixed(2)).join('–');
}
const date=ms=>new Date(ms).toISOString().slice(0,10);
export function paidPanel(paid){
 if(!paid)return '<div><dt>Direct business</dt><dd>Booking attribution, acquisition cost and revenue are unavailable in this report.</dd></div>';
 const money=value=>value===null?'Unavailable':e(paid.currency)+' '+value.toFixed(2);
 return `<div><dt>Direct business</dt><dd>Unverified import · ${e(paid.periodStart)} to ${e(paid.periodEnd)}. ${paid.conversions} attributed direct bookings from ${paid.clicks} clicks. Spend · ${money(paid.spend)}. Attributed value · ${money(paid.attributedValue)}.</dd></div>
 <div><dt>Booking conversion</dt><dd>Bookings ÷ clicks · ${paid.conversionRate===null?'Unavailable':(paid.conversionRate*100).toFixed(2)+'%'}. Spend ÷ bookings · ${money(paid.cpa)}.</dd></div>
 <div><dt>Acquisition cost</dt><dd>All acquisition costs (${money(paid.allAcquisitionCosts)}) ÷ new customers (${paid.newCustomers??'unknown'}) · ${money(paid.cac)}.</dd></div>
 <div><dt>Return on ad spend</dt><dd>Attributed value ÷ spend · ${paid.roas===null?'Unavailable':paid.roas.toFixed(2)+'×'}. Booking value does not establish revenue or profit.</dd></div>`;
}
export function technicalPanel(site){
 if(!site)return '';
 const status={not_checked:'Not supplied',not_found:'HTTP 404',observed:'Present',invalid:'Unrecognized format'};
 const checks=[
  ['Crawler rules',status[site.robots]+(site.homepageAllowed===null?'':site.homepageAllowed?' · crawler allowed':' · crawler blocked')],
  ['Sitemap',status[site.sitemap]+(site.listedEntries===null?'':' · '+site.listedEntries+' entries inspected')],
  ['Hotel type',site.hotelType?'Found in JSON-LD · validation pending':'Not found in JSON-LD'],
  ['Canonical',site.canonicalSameOrigin===null?'Not found':site.canonicalSameOrigin?'Same origin':'Check destination'],
  ['Page language',site.languageMatches===null?'Unknown':site.languageMatches?'Matches profile':'Check language'],
  ['Robots meta',site.noindexInMeta?'Explicit noindex':'No explicit noindex detected']
 ];
 return `<section class="growth-capture">
  <div class="growth-source"><div><p class="ga-index">AURORA · SOURCE REVIEW</p><h2>Hotel website</h2>
  <p>${e(site.origin)} · ${date(site.capturedAt)} UTC</p></div>
  <div><strong>${site.observed} / ${site.checked}</strong> signals observed</div></div>
  <p>Unverified capture of one page. The count describes supplied HTML and discovery files. It cannot establish search position or indexing.</p>
  <dl>${checks.map(([key,value])=>`<div><dt>${key}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>
 </section>`;
}
export function measurementPanel(evidence){
 const {api,change,previous}=evidence??{};
 if(!api)return '<div><dt>HORIZON · AI discovery</dt><dd>Visibility, citations and competitor share are unavailable. No provider observations supplied.</dd></div>';
 const percent=rate=>rate===null?'Unavailable':(rate*100).toFixed(1)+'%';
 const detail=api.comparable?`${api.mentions} of ${api.comparable} comparable answers mention the hotel. Wilson 95% interval ${percent(api.interval.lower)}–${percent(api.interval.upper)}.`:'No comparable answers.';
 const trend=change?`<div><dt>Repeat assessment</dt><dd>${date(previous.completedAt)} to ${date(api.completedAt)} · ${e(change.direction)}. ${change.delta===null?'No estimate.':(change.delta*100).toFixed(1)+' percentage points.'} No causal attribution.</dd></div>`:'';
 return `<div><dt>HORIZON · API sample</dt><dd>Unverified import · ${date(api.completedAt)} UTC${api.stale?' · Historical only':''}<br>${e(api.label)} · ${e(api.model)} · ${e(api.locale)} · ${e(api.mode)}. Consumer visibility and recommendations remain unknown.</dd></div>
  <div><dt>Answer presence</dt><dd>${detail} ${api.excluded} excluded out of ${api.answers}. Domain source matches · ${api.domainSourceMatches??'Unavailable'}. Explicit citations · ${api.citations??'Unavailable'}.</dd></div>
  <div><dt>Intent coverage</dt><dd>${api.demand.intents.map(x=>e(x.intent)+' · '+(x.comparable?x.mentions+' of '+x.comparable:'No comparable answers')).join('<br>')}<br>Intent weights do not measure demand volume.</dd></div>${trend}`;
}
export function researchPanel(dna){
 if(!dna.name?.trim()||!dna.city?.trim())return '';
 const {questions,summary}=prepareHotelAudit(dna);
 const groups=new Map();
 for(const row of questions){
  if(!groups.has(row.intent))groups.set(row.intent,[]);
  const text=row.text.replace(/^how much does hotel cost/,'how much does a hotel cost')
   .replace(/^what should I look for when choosing hotel$/,'what should I look for when choosing a hotel');
  groups.get(row.intent).push(text);
 }
 return `<details class="growth-questions"><summary>Review ${summary.total} draft search queries for ${e(dna.city)}</summary>
 <p>English research prompts prepared locally from the hotel profile. No provider was queried. Search volume and actual guest demand are unknown.</p>
 ${[...groups].map(([intent,items])=>`<div><h3>${e(intent)}</h3><ul>${items.map(text=>`<li>${e(text)}</li>`).join('')}</ul></div>`).join('')}</details>`;
}
function technicalActions(site){
 return (site?.actions??[]).map(item=>({
  title:item.title.en,reason:item.explanation.en,next:item.nextStep.en,
  priority:({review_now:'High',review_next:'Medium',optional:'Low'})[item.priority],
  owner:'Website team',status:'Review capture',difficulty:'Low',hours:'0.5–1',
  effect:'Review may clarify how the hotel page is described. Remediation is priced separately.'
 }));
}
export function scopedEvidence(hotel,draft,evidence,now=Date.now()){
 if(!hotel.id||hotel.id!==draft.propertyId)throw Error('Scope mismatch');
 if(!evidence)return null;
 const parts=[evidence,evidence.site,evidence.api,evidence.previous,evidence.paid,...(evidence.timeline??[]),...(evidence.peers??[])];
 if(parts.some(x=>x&&x.propertyId!==hotel.id))throw Error('Evidence scope mismatch');
 if(evidence.paid&&evidence.paid.currency!==hotel.dna.currency)throw Error('Currency mismatch');
 return currentHotelEvidence(evidence,now);
}
const interventions={
 conversion:'Check that the room page states occupancy, booking conditions and how to reserve.',
 authority:'Compare verified hotel amenities and location details with the alternatives named in this sample.',
 content:'Check that the relevant room or service page answers this guest question with approved facts.',
 citation:'Check whether the official page and authorized listings agree on the hotel name, address and contact details.'
};
export function growthActions(passport,evidence){
 const order=['High','Medium','Low'];
 const actions=[...ownerActions(passport,{sample:false}),...technicalActions(evidence?.site)];
 const api=evidence?.api,d=evidence?.diagnosis;
 if(api&&!api.stale){
  const review={priority:'Medium',owner:'Hotel marketing',status:'Verify import',difficulty:'Moderate',hours:'1–2'};
  if(d)actions.push({...review,title:'Compare API samples',
   reason:'Commercial mention rates differ by '+d.spread+' percentage points in unverified samples.',
   next:d.check+' '+d.falsification,effect:'A repeat could distinguish sampling variation from an API-specific difference.'});
  for(const r of api.reviews??[]){
   const sample=api.demand.intents.find(i=>i.intent===r.intent);
   actions.push({...review,title:'Review '+r.intent+' coverage',
    reason:'Unverified API sample · '+sample.mentions+' mentions in '+sample.comparable+' comparable answers for this intent.',
    next:interventions[r.type]+' Repeat the same question set after checking any change.',
    effect:'Clearer hotel information may help guests compare options. Search and booking effects remain unknown.'});
  }
 }
 return actions.sort((a,b)=>order.indexOf(a.priority)-order.indexOf(b.priority));
}
export function ownerDraftReport(hotel,draft,csrf,rate=null,evidence=null){
 evidence=scopedEvidence(hotel,draft,evidence);
 if(rate!==null&&(!Number.isSafeInteger(rate)||rate<0||rate>999999999))throw Error('Invalid rate');
 const passport=buildGrowthPassport({spec:draft});
 const {dna}=hotel,base='/studio/project/'+hotel.id;
 const currency=/^[A-Z]{3}$/.test(dna.currency??'')?dna.currency:null;
 const amount=rate===null?'':(rate/100).toFixed(2);
 const rows=growthActions(passport,evidence).map((a,i)=>`
  <li><div><p class="ga-index">${String(i+1).padStart(2,'0')} · ${e(a.priority)} priority</p>
   <h3>${e(a.title)}</h3><p>${e(a.owner)} · ${e(a.status)}</p></div>
   <div><p><strong>Reason</strong> ${e(a.reason)}</p><p><strong>Action</strong> ${e(a.next)}</p>
   <p><strong>Possible effect</strong> ${e(a.effect)} Impact is unmeasured.</p>
   <p>${e(a.difficulty)} difficulty · ${e(a.hours)} h · ${e(labourCost(a.hours,rate,currency))}</p></div></li>`).join('');
 const issues=passport.audit.findings;
 const flagged=new Set(issues.map(f=>f.page));
 return `<article class="factory-report">
  <p class="ga-kicker">OWNER REPORT · PRIVATE DRAFT · VERSION ${e(draft.version)}</p>
  <h1>${e(dna.name)}</h1>
  <p>${e(dna.city)} · ${e(dna.country)} · ${e(dna.roomCount)} rooms · Profile language ${e(dna.locale??'unavailable')}</p>
  <a class="ga-link" href="${e(base)}#review">Review draft pages</a>
  <a class="ga-link" href="${e(base)}/growth?version=${e(draft.version)}">Growth Observatory</a>
  <section><h2>Growth Observatory</h2>
  <dl>
   <div><dt>AURORA · Structure</dt><dd>${passport.audit.pageCount} saved pages. ${issues.filter(f=>f.code==='missing_page').length} missing essentials. ${issues.length} structural findings.</dd></div>
   <div><dt>Pages to review</dt><dd>${[...flagged].map(slug=>`<a href="${e(base)}?${draft.pages.some(p=>p.slug===slug)?'page':'new'}=${e(slug)}#page-editor">${e(slug)}</a>`).join(' ')||'No structural findings'}</dd></div>
   <div><dt>Local search</dt><dd>No verified listing, search traffic or indexing evidence in this draft.</dd></div>
   ${measurementPanel(evidence)}
   ${paidPanel(evidence?.paid)}
  </dl>${researchPanel(dna)}</section>
  ${technicalPanel(evidence?.site)}
  <section id="estimates"><h2>Priority actions</h2><p>Based on the saved draft${evidence?.site?' and the separate website capture':''}${evidence?.api?' and unverified API evidence':''}. Status reflects checklist evidence. Confirm checks with the owner before taking action.</p>
  <form action="${e(base)}/report" method="post">
   <input type="hidden" name="csrf" value="${e(csrf)}"><input type="hidden" name="version" value="${e(draft.version)}">
   <label>Hourly labour rate (${e(currency??'currency unavailable')})<input name="rate" type="number" inputmode="decimal" min="0" max="9999999.99" step="0.01" value="${amount}"></label>
   <button type="submit" class="ga-button">Estimate labour</button>
  </form>
  <p>Illustrative hours × ${rate===null||!currency?'your optional hourly rate':e(currency)+' '+amount+' per hour'}. External fees excluded. Estimates may overlap. The rate is used for this response only.</p>
  <ol>${rows}</ol></section></article>`;
}
