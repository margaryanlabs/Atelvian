import {ownerMoney} from './owner-command.mjs';
import {scenarioContext} from './factory-scenarios.mjs';
import {revenueURL} from './factory-revenue.mjs';
import {e,link,list,hidden,percent,major,shownAmount} from './factory-revenue-format.mjs';

const share=n=>Number(n.toFixed(3))+'%';
const shifts=points=>points.filter(p=>p.labels.length).sort((a,b)=>{
 const order=['Conservative','Base','Optimistic'];
 return order.indexOf(a.labels[0])-order.indexOf(b.labels[0]);
});

// Signed bars share an origin and scale. The corresponding HTML always
// gives the amount and direction, including when charts are unavailable.
function bar(value,limit){
 const width=limit?Math.abs(value)/limit*198:0;
 return `<svg aria-hidden="true" focusable="false" viewBox="0 0 400 30" preserveAspectRatio="none">
 <path d="M0 15H400" stroke="currentColor" opacity=".28"/>
 <rect x="${value<0?200-width:200}" y="10" height="10" width="${width}" fill="currentColor"/>
 <path d="M200 0V30" stroke="currentColor" stroke-width="1.5"/></svg>`;
}
function comparison(v,r){
 const rows=shifts(r.points),amount=n=>major(n,v.currency);
 const difference=p=>amount(Number(shownAmount(p.afterSetup))-Number(shownAmount(r.base.afterSetup)));
 const limit=Math.max(...rows.map(p=>Math.abs(p.afterSetup)));
 const direction=!r.ota?'There is no modeled OTA value to move. Fixed costs still apply.':
  !r.margin?'The two rates are equal. Moving more bookings does not change the result.':
  r.margin<0?'Direct costs exceed commission. Shifting more value reduces the result.':
  'Avoided commission exceeds variable direct costs. Shifting more value improves the result.';
 const threshold=r.minimum==null?
  (r.margin<=0||!r.ota?'No positive contribution from a shift':'Even a full shift falls short'):
  share(r.minimum)+' of OTA value';
 const source=r.planning?'30-day plan · Assumptions only':'Confirmed OTA value · '+(v.from?v.from+(v.to===v.from?'':' to '+v.to):'All arrivals');
 return `<section class="comparison" aria-labelledby="comparison">
 <header><div><p class="eyebrow">${e(source)}</p><h2 id="comparison" tabindex="-1">Change after setup</h2></div>
 <p>${direction} The centre line is zero. Changes are estimates in ${e(v.currency)}.</p></header>
 <ol>${rows.map(p=>`<li class="${p.selected?'chosen':''}"><div><h3>${p.labels.join(' / ')}</h3>
 <p>${share(p.shift)} shifted · ${amount(p.shifted)}</p></div>
 ${bar(p.afterSetup,limit)}<div class="outcome"><strong>${amount(p.afterSetup)}</strong>
 <p>${p.selected?'Base estimate':difference(p)+' vs base'}</p></div></li>`).join('')}</ol>
 ${rows.length<3?'<p>Matching shifts share one row.</p>':''}
 <div class="threshold"><p>Minimum shift to cover costs including setup</p><strong>${threshold}</strong></div>
 </section>
 <section class="breakdown"><div class="pair"><h2>Inside the estimates</h2>${link('#assumptions','Edit inputs')}</div>
 <p>${r.planning?'Modeled room value · '+amount(r.planning.roomValue)+'. Modeled':'Confirmed'} OTA value · ${amount(r.ota)}. Fixed costs · ${amount(r.input.fixed)}. Setup · ${amount(r.input.setup)}.</p>
 ${rows.map(p=>`<details><summary>${p.labels.join(' / ')} · ${share(p.shift)}</summary>
 ${list([['Shifted booking value',amount(p.shifted)],['Avoided commission',amount(p.saving)],
 ['Variable direct costs',amount(p.variable)],['Change before setup',amount(p.net)],
 ['Change after setup',amount(p.afterSetup)],['Return on incremental costs',percent(p.roi)],
 ...(r.monthly?[['First-year change',amount(p.firstYearNet)],['Setup payback',p.paybackMonths==null?
  (r.input.setup?'No positive monthly change':'No setup cost'):p.paybackMonths.toFixed(2)+' months']]:[])])}</details>`).join('')}
 <details><summary>Check the limits · 0% and 100%</summary>
 <p>Both limits include your fixed and setup costs, even if nothing shifts.</p>
 ${list([['No shift',amount(r.points[0].afterSetup)],['Full shift',amount(r.points.at(-1).afterSetup)]])}</details>
 <p>${r.monthly?'The first year assumes twelve identical months and one setup charge. Seasonality may change the outcome.':'Annual estimates and payback require one complete calendar month or the 30-day plan.'} These estimates do not establish realized savings or profit.</p></section>`;
}

export function renderScenarios(v,csrf,result,error){
 const ledger=revenueURL(v.base,v.version,'scenarios',v.from,v.to);
 const plan=revenueURL(v.base,v.version,'scenarios',null,null,true);
 if(!v.plan&&!v.ota)return `<section class="no-volume"><h2>No confirmed OTA value</h2>
 <p>Choose arrival dates with confirmed agency bookings, or model a month using room and pricing assumptions.</p>
 ${link(plan,'Plan a 30-day month')}</section>`;
 const current=v.plan?plan:ledger;
 const values=error?error.form:{...result?.input,...result?.bounds,...result?.planning};
 const field=(key,title,max=100,required=true)=>{
  const value=values[key]??(key==='rooms'?v.roomCount:'');
  const safe=/^\d{1,7}(\.\d{1,2})?$/.test(String(value))?value:'';
  return `<label>${e(title)}<input name="${key}" type="number" ${required?'required':''} min="${key==='rooms'?1:0}" max="${max}" step="${key==='rooms'?1:'0.01'}" inputmode="${key==='rooms'?'numeric':'decimal'}" value="${e(safe)}"></label>`;
 };
 return `<div class="simulator">${result?comparison(v,result):''}
 <section class="assumptions"><div class="context"><p class="eyebrow">${v.plan?'Planning assumptions':'Confirmed OTA booking value'}</p>
 <h2 id="assumptions" tabindex="-1">${v.plan?'A 30-day month':ownerMoney(v.ota,v.currency)}</h2>
 <p>${v.plan?'Start with the room count in your profile. Set the nightly rate, occupancy and agency share for a hypothetical month. No reservations are included.':
 'Compare how much you could retain by moving part of this booking value from online travel agencies to direct sales.'}</p>
 <p>Only the share moved varies between scenarios. Keep room prices and total demand constant. The comparison is private and is not saved.</p>
 ${link(v.plan?ledger:plan,v.plan?'Use confirmed bookings':'Plan a 30-day month')}</div>
 <form method="post" action="${e(current)}#comparison" autocomplete="off">
 ${hidden('csrf',csrf)}${hidden('basis',v.plan?'plan':v.ota)}${hidden('context',scenarioContext(v))}
 ${error?`<p role="alert" id="comparison" tabindex="-1">${e(error.message)}</p>`:''}
 ${v.plan?`<fieldset><legend>Room assumptions</legend><div class="fields">${field('rooms','Rooms',10000)}${field('occupancy','Occupancy %')}
 ${field('adr','Nightly rate · '+v.currency,100000)}${field('otaShare','OTA value share %')}</div></fieldset>`:''}
 <fieldset><legend>Shift to direct</legend>
 ${field('shift','Base shift %')}
 <p>By default, compare half and 1.5 times your base shift, capped at 100%. Set either limit below to change the range.</p>
 <div class="fields">${field('lower','Lower shift % · optional',100,false)}${field('upper','Upper shift % · optional',100,false)}</div></fieldset>
 <fieldset><legend>Costs · ${e(v.currency)}</legend><div class="fields">
 ${field('commission','OTA commission %')}${field('directCostRate','Variable direct cost %')}
 ${field('fixed',v.plan?'Monthly fixed costs':'Fixed costs for period',9999999.99)}${field('setup','One-time setup',9999999.99)}</div>
 <p>Include subscriptions, marketing and payment charges once. Enter zero where a cost does not apply.</p></fieldset>
 <div class="pair"><button>${result?'Recalculate scenarios':'Compare scenarios'}</button>${link(current,'Reset')}</div>
 </form></section>
 <section class="method"><h2>How to read the comparison</h2>
 ${v.plan?'<p>Room value = rooms × 30 days × occupancy × nightly rate. Multiply by the OTA share to estimate agency booking value.</p>':''}
 <p>Change after setup = OTA value × shift × (commission rate − variable direct cost rate) − fixed costs − setup. The minimum shift rounds up to the next 0.01 percentage point.</p>
 <p>Differences from the base use displayed amounts. Other calculations use unrounded inputs. Return divides this change by all incremental costs including setup. With zero costs the ratio is unavailable. Payback divides setup by positive monthly change before setup. A year repeats that monthly change twelve times and deducts setup once.</p>
 <p>Conservative and optimistic describe the lower and higher modeled results. They do not assign probabilities. Ad attribution, receipts and service orders are separate.</p></section></div>`;
}
