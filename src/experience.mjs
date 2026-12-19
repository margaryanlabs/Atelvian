import {professionalOffer} from './public-offers.mjs';
import {collections} from './collections.mjs';
import {renderCommercialFlagship} from './commercial-experience.mjs';
import {renderReserveExperience} from './reserve-experience.mjs';
const e=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=(url,label)=>'<a class="text-link" href="'+e(url)+'">'+e(label)+' <span aria-hidden="true">↗</span></a>';
const scene=(id,kicker,heading,body,cls='')=>'<section id="'+id+'" class="scene '+cls+'"><p class="eyebrow">'+id.toUpperCase()+' / '+kicker+'</p><h2>'+heading+'</h2>'+body+'</section>';
const art=(cls='')=>'<div class="architectural-study '+cls+'" aria-hidden="true"><span></span><span></span><span></span></div>';
const steps=items=>'<ol class="sequence">'+items.map((x,i)=>'<li><small>0'+(i+1)+'</small><strong>'+e(x)+'</strong></li>').join('')+'</ol>';
const panel=(title,body)=>'<article class="feature-panel"><h3>'+title+'</h3><p>'+body+'</p></article>';
export function estimateROI(input={}){
 const number=(key,defaultValue,min,max)=>{const raw=input[key];const n=raw===undefined||raw===null||raw===''?defaultValue:Number(raw);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):defaultValue};
 const rooms=number('rooms',25,1,10000),occupancy=number('occupancy',70,0,100),adr=number('adr',80,0,100000),otaShare=number('otaShare',60,0,100),shift=number('shift',20,0,100),commission=number('commission',15,0,100);
 const directCostRate=number('directCostRate',0,0,100),extraMonthlyCost=number('extraMonthlyCost',0,0,100000);
 const revenue=rooms*30*occupancy/100*adr,shifted=revenue*otaShare/100*shift/100,saving=shifted*commission/100;
 const variableDirectCost=shifted*directCostRate/100,totalIncrementalCost=professionalOffer.monthly+variableDirectCost+extraMonthlyCost;
 return {rooms,occupancy,adr,otaShare,shift,commission,directCostRate,extraMonthlyCost,revenue,shifted,saving,variableDirectCost,totalIncrementalCost,net:saving-totalIncrementalCost};
}
const currency=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const field=(name,label,value,min,max)=>'<label>'+label+'<input type="number" required name="'+name+'" value="'+e(value)+'" min="'+min+'" max="'+max+'" step="any"></label>';
export function directEconomics(input={}){
 const r=estimateROI(input),otaBefore=r.revenue*r.otaShare/100,otaAfter=otaBefore-r.shifted;
 const directBefore=100-r.otaShare,directAfter=directBefore+r.otaShare*r.shift/100;
 const maximumContribution=otaBefore*(r.commission-r.directCostRate)/100,fixedMonthlyCost=professionalOffer.monthly+r.extraMonthlyCost;
 const monthlyBreakEvenShift=maximumContribution>0&&fixedMonthlyCost<=maximumContribution?fixedMonthlyCost/maximumContribution*100:null;
 const firstYearBreakEvenShift=maximumContribution>0&&fixedMonthlyCost+professionalOffer.setup/12<=maximumContribution?(fixedMonthlyCost+professionalOffer.setup/12)/maximumContribution*100:null;
 return {...r,otaBefore,otaAfter,directBefore,directAfter,commissionBefore:otaBefore*r.commission/100,commissionAfter:otaAfter*r.commission/100,monthlyBreakEvenShift,firstYearBreakEvenShift,annualNet:r.net*12,firstYearNet:r.net*12-professionalOffer.setup,paybackMonths:r.net>0?professionalOffer.setup/r.net:null};
}
const percent=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:1}).format(n)+'%';
const shareMeter=(label,n)=>'<div class="magnum-share"><div><span>'+e(label)+'</span><strong>'+percent(n)+'</strong></div><meter min="0" max="100" value="'+e(n)+'" aria-label="'+e(label)+'"></meter></div>';
export function economicsSensitivity(input={}){
 const base=directEconomics(input),shifts=[0,Math.max(0,base.shift/2),base.shift,Math.min(100,base.shift*1.5),100];
 return [...new Set(shifts)].sort((a,b)=>a-b).map(shift=>{const r=directEconomics({...base,shift});return {shift,net:r.net,firstYearNet:r.firstYearNet,selected:shift===base.shift};});
}
// Label existing sensitivity points by contribution direction. Equal shifts
// share one row at the boundaries. Do not invent a better outcome at zero.
export function scenarioComparison(input={}){
 const base=directEconomics(input);
 const low=base.shift/2,high=Math.min(100,base.shift*1.5);
 const downside=base.directCostRate>base.commission?high:low;
 const upside=downside===low?high:low;
 return economicsSensitivity(base).map(row=>{
  const labels=[];
  if(row.shift===downside)labels.push('Conservative');
  if(row.selected)labels.push('Base');
  if(row.shift===upside)labels.push('Optimistic');
  return {...row,labels};
 });
}
function renderScenarioMethod(){
 return `<details class="r7-method"><summary>Formulas and scenario assumptions</summary>
 <ol>
 <li>Monthly room revenue = rooms × 30 days × occupancy × nightly rate.</li>
 <li>Shifted booking value = room revenue × OTA share × shift. Gross saving = shifted value × commission rate.</li>
 <li>Monthly net = gross saving − shifted value × direct cost rate − $${professionalOffer.monthly} subscription − additional monthly costs.</li>
 <li>First year = 12 × monthly net − $${professionalOffer.setup} setup. Payback in months = setup ÷ positive monthly net.</li>
 </ol>
 <p>Percentages are divided by 100. Calculations use unrounded USD amounts. The table displays whole dollars. The base uses your selected shift. Compare half and 1.5 times that shift, capped at 100%. Higher direct costs than commission reverse which shift is more favourable. Equal shifts share a row. The 0% and 100% bounds show the full range.</p>
 <p>These are sensitivity cases with no assigned probabilities. Acquisition cost per guest, conversion, lost demand and upsell revenue need separate evidence and are not inferred.</p></details>`;
}
export function renderROI(query='',anchor='l16'){
 const r=directEconomics(Object.fromEntries(new URLSearchParams(query)));
 const summary=anchor==='l16'?'<div class="r2-economics-summary"><article><small>Estimated monthly room revenue</small><strong>'+currency(r.revenue)+'</strong></article><article><small>RevPAR · scenario</small><strong>'+currency(r.adr*r.occupancy/100)+'</strong></article><article><small>Shifted booking value</small><strong>'+currency(r.shifted)+'</strong></article></div>':'';
 const comparison='<div class="magnum-share-comparison">'+shareMeter('Direct share · current scenario',r.directBefore)+shareMeter('Direct share · modeled scenario',r.directAfter)+'</div><dl class="magnum-roi-breakdown"><div><dt>Current modeled OTA commission / month</dt><dd>'+currency(r.commissionBefore)+'</dd></div><div><dt>Modeled OTA commission after shift / month</dt><dd>'+currency(r.commissionAfter)+'</dd></div><div><dt>Modeled net monthly benefit after subscription and entered costs</dt><dd>'+currency(r.net)+'</dd></div><div><dt>First-year net after $'+professionalOffer.setup+' setup, subscription and entered costs</dt><dd>'+currency(r.firstYearNet)+'</dd></div><div><dt>Illustrative setup payback</dt><dd>'+(r.paybackMonths===null?'Not reached':r.paybackMonths.toFixed(1)+' months')+'</dd></div></dl>';
 const thresholds=anchor==='l16'?'<div class="magnum-economics-thresholds"><h3>Break-even under these assumptions</h3><dl><div><dt>OTA booking value shift to cover monthly subscription and entered costs</dt><dd>'+(r.monthlyBreakEvenShift===null?'Not reachable':percent(r.monthlyBreakEvenShift))+'</dd></div><div><dt>Shift to cover setup, subscription and entered costs over 12 modeled months</dt><dd>'+(r.firstYearBreakEvenShift===null?'Not reachable':percent(r.firstYearBreakEvenShift))+'</dd></div></dl><p class="ga-note">Not a target or forecast. Assumes constant room revenue and commission. Includes only entered incremental costs.</p></div>':'';
 const sensitivity=anchor==='l16'?'<section class="im-economics-sensitivity"><h3>Test the sensitivity of your assumptions</h3><p>Only the share of OTA booking value shifted to direct changes. Other inputs remain constant.</p><div class="im-sensitivity-table"><table><thead><tr><th scope="col">OTA shift</th><th scope="col">Monthly net</th><th scope="col">First-year net</th></tr></thead><tbody>'+scenarioComparison(r).map(x=>'<tr'+(x.selected?' class="im-scenario-selected"':'')+'><th scope="row">'+percent(x.shift)+(x.selected?' · selected':'')+(x.labels.length?'<small>'+x.labels.join(' / ')+'</small>':'')+'</th><td>'+currency(x.net)+'</td><td>'+currency(x.firstYearNet)+'</td></tr>').join('')+'</tbody></table></div><p class="ga-note">Illustrative bounds, not predicted outcomes. Negative amounts indicate modeled cost exceeding savings.</p>'+renderScenarioMethod()+'</section>':'';
 const costBridge=anchor==='l16'?'<div class="im-cost-bridge"><h3>Monthly cost comparison</h3><div><span>Current OTA commission</span><strong>'+currency(r.commissionBefore)+'</strong></div><div><span>Modeled OTA commission</span><strong>'+currency(r.commissionAfter)+'</strong></div><div><span>Subscription</span><strong>'+currency(professionalOffer.monthly)+'</strong></div><div><span>Variable cost of shifted direct bookings</span><strong>'+currency(r.variableDirectCost)+'</strong></div><div><span>Additional monthly cost</span><strong>'+currency(r.extraMonthlyCost)+'</strong></div><div><span>Total modeled monthly cost after shift</span><strong>'+currency(r.commissionAfter+r.totalIncrementalCost)+'</strong></div><div><span>Modeled monthly net saving</span><strong>'+currency(r.net)+'</strong></div></div>':'';
 return summary+'<div class="roi-grid magnum-roi"><form action="/#'+(anchor==='l07'?'l07':'l16')+'" method="get" class="roi-form"><p class="ga-index">YOUR HOTEL / SCENARIO INPUTS</p><div class="magnum-roi-fields">'+field('rooms','Rooms',r.rooms,1,10000)+field('occupancy','Occupancy %',r.occupancy,0,100)+field('adr','Average nightly rate USD',r.adr,0,100000)+field('otaShare','OTA share %',r.otaShare,0,100)+field('shift','Share of OTA revenue shifted to direct %',r.shift,0,100)+field('commission','OTA commission %',r.commission,0,100)+'</div><details class="mj-roi-costs"'+(r.directCostRate||r.extraMonthlyCost?' open':'')+'><summary>Additional direct booking costs</summary><div class="magnum-roi-fields">'+field('directCostRate','Incremental cost on shifted booking value %',r.directCostRate,0,100)+field('extraMonthlyCost','Other incremental monthly cost USD',r.extraMonthlyCost,0,100000)+'</div><p>Include estimated incremental payment or marketing expenses here, without counting the same expense twice. Zero leaves the original simplified scenario unchanged.</p></details><button class="cta" name="view" value="roi">Calculate estimate</button><p class="ga-note">30-day month. Proposed Professional tariff: $'+professionalOffer.setup+' setup + $'+professionalOffer.monthly+'/month.</p></form><div class="roi-result"><p class="eyebrow">ESTIMATED MONTHLY COMMISSION SAVING</p><strong>'+currency(r.saving)+'</strong><p>After subscription and entered incremental costs: '+currency(r.net)+'</p>'+costBridge+comparison+'<p>Scenario only. Assumes unchanged occupancy and rate. Includes only the incremental costs entered above. Taxes, refunds and unentered marketing, payment or other costs are excluded. No guaranteed outcome. Non-OTA revenue is treated as direct in this simplified model.</p>'+thresholds+'</div></div>'+sensitivity;
}
export function renderFlagship(query='',capabilities={}){ return renderCommercialFlagship(query,collections,renderROI,capabilities); }
export function renderGuestDemo(query=''){
 const q=new URLSearchParams(query),index=Math.max(0,Math.min(4,Number(q.get('step'))||0));const current=Math.floor(index);
 const service=['cleaning','towels','maintenance'].includes(q.get('service'))?q.get('service'):'cleaning';
 const stages=['Request received','Assigned','In progress','Completed','Guest informed'];
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Guest service demo</title><link rel="stylesheet" href="/styles.css"></head><body><header><a href="/" class="wordmark">ATELVIAN</a><span>SIMULATION</span></header><main><section class="guest-demo"><p class="eyebrow">FICTIONAL HOTEL / NO REQUEST SENT</p><h1>My stay.</h1><p>Choose a service and simulate its progress. This does not contact a real hotel.</p><form method="get" action="/guest-demo"><label>Service<select name="service">'+['cleaning','towels','maintenance'].map(s=>'<option'+(s===service?' selected':'')+'>'+s+'</option>').join('')+'</select></label><input type="hidden" name="step" value="0"><button class="cta">Start scenario</button></form><h2>'+e(service)+'</h2><ol class="service-track">'+stages.map((s,i)=>'<li class="'+(i<=current?'done':'pending')+'">'+e(s)+'</li>').join('')+'</ol>'+(current<4?'<a class="cta" href="/guest-demo?service='+service+'&amp;step='+(current+1)+'">Simulate next status</a>':'<a href="/guest-demo">Restart simulation</a>')+'</section></main></body></html>';
}
export function bookingScenario(query=''){
 const q=new URLSearchParams(query),arrival=q.get('arrival')??'',departure=q.get('departure')??'';
 const validDate=x=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
 const guests=Number(q.get('guests')??2);const valid=validDate(arrival)&&validDate(departure)&&departure>arrival&&Number.isInteger(guests)&&guests>=1&&guests<=6;
 return {arrival,departure,guests,valid,submitted:q.has('arrival')};
}
export function renderBookingDemo(query=''){ return renderReserveExperience(query); }
