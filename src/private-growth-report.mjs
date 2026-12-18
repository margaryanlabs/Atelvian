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
export function ownerDraftReport(hotel,draft,csrf,rate=null){
 if(rate!==null&&(!Number.isSafeInteger(rate)||rate<0||rate>999999999))throw Error('Invalid rate');
 if(!hotel.id||hotel.id!==draft.propertyId)throw Error('Scope mismatch');
 const passport=buildGrowthPassport({spec:draft});
 const {dna}=hotel,base='/studio/project/'+hotel.id;
 const currency=/^[A-Z]{3}$/.test(dna.currency??'')?dna.currency:null;
 const amount=rate===null?'':(rate/100).toFixed(2);
 const rows=ownerActions(passport,{sample:false}).map((a,i)=>`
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
  <section><h2>Growth Observatory</h2>
  <dl>
   <div><dt>AURORA · Structure</dt><dd>${passport.audit.pageCount} saved pages. ${issues.filter(f=>f.code==='missing_page').length} missing essentials. ${issues.length} structural findings.</dd></div>
   <div><dt>Pages to review</dt><dd>${[...flagged].map(slug=>`<a href="${e(base)}?${draft.pages.some(p=>p.slug===slug)?'page':'new'}=${e(slug)}#page-editor">${e(slug)}</a>`).join(' ')||'No structural findings'}</dd></div>
   <div><dt>Local search</dt><dd>No verified listing, search traffic or indexing evidence in this draft.</dd></div>
   <div><dt>HORIZON · AI discovery</dt><dd>Visibility, citations and competitor share are unavailable. No provider observations supplied.</dd></div>
   <div><dt>Direct business</dt><dd>Booking attribution, acquisition cost and revenue are unavailable in this report.</dd></div>
  </dl></section>
  <section><h2>Priority actions</h2><p>Based on the saved draft alone. Status reflects checklist evidence. Confirm checks with the owner before taking action.</p>
  <form action="${e(base)}/report" method="post">
   <input type="hidden" name="csrf" value="${e(csrf)}"><input type="hidden" name="version" value="${e(draft.version)}">
   <label>Hourly labour rate (${e(currency??'currency unavailable')})<input name="rate" type="number" inputmode="decimal" min="0" max="9999999.99" step="0.01" value="${amount}"></label>
   <button type="submit" class="ga-button">Estimate labour</button>
  </form>
  <p>Illustrative hours × ${rate===null||!currency?'your optional hourly rate':e(currency)+' '+amount+' per hour'}. External fees excluded. Estimates may overlap. The rate is used for this response only.</p>
  <ol>${rows}</ol></section></article>`;
}
