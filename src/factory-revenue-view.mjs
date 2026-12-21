import {e,link,list,hidden,percent,major} from './factory-revenue-format.mjs';
import {renderScenarios} from './factory-scenarios-view.mjs';
import {scenarioContext} from './factory-scenarios.mjs';
import {readFile} from 'node:fs/promises';
import {revenueURL,revenueViews,costFields} from './factory-revenue.mjs';
import {ownerMoney} from './owner-command.mjs';
import {ownerURL} from './factory-owner.mjs';
import {paidPanel} from './private-growth-report.mjs';

export const revenueCSS=await readFile(new URL('../public/factory-revenue.css',import.meta.url),'utf8');
const labels={overview:'Overview',channels:'Channels',acquisition:'Acquisition',return:'Costs',scenarios:'Scenarios'};
const titles={channels:'Booking channels',acquisition:'Paid acquisition',return:'Direct booking costs',scenarios:'Scenario simulator'};
export const sources={direct_website:'Hotel website',direct_phone:'Phone',walk_in:'Walk-in',ota:'Online travel agencies',other:'Other',unknown:'Unknown'};
const states={requested:'Requested',confirmed:'Confirmed',completed:'Completed',cancelled:'Cancelled'};
const rate=r=>r==null?'Unavailable':r.toFixed(2)+'×';
const bookings=n=>n+(n===1?' booking':' bookings');
const meter=(value,max,label)=>max>0?`<meter aria-label="${e(label)}" min="0" max="${max}" value="${value}">${percent(value/max)}</meter>`:'';

function period(v){
 const day=d=>'<time>'+e(d)+'</time>';
 return `<div class="period"><strong>${v.from?'Arrivals · '+day(v.from)+(v.from===v.to?'':' through '+day(v.to)):'All arrival dates'}</strong>
 <details><summary>Change dates</summary><form method="get" action="${e(v.base)}/revenue">
 ${hidden('version',v.version)}${hidden('view',v.view)}
 <label>First arrival<input type="date" name="from" value="${e(v.from)}" required></label>
 <label>Last arrival<input type="date" name="to" value="${e(v.to)}" required></label>
 <button>Apply dates</button>${link(revenueURL(v.base,v.version,v.view),'All dates')}</form></details></div>`;
}

function overview(v,money,url){
 const {mix,confirmedBookingValue:booked,cashRecorded:cash,outstanding:due}=v;
 const total=mix.confirmedCount;
 const balance=total?`<div><p class="eyebrow">Confirmed booking value</p>
 <h2>${money(booked)}</h2><p>${total} confirmed · ${v.nights} booked ${v.nights===1?'night':'nights'}</p></div>
 <div><div class="pair"><span>Cash recorded</span><strong>${money(cash)}</strong></div>
 ${meter(cash,booked,'Cash recorded against confirmed value')}
 <div class="pair"><span>Balance due</span><strong>${money(due)}</strong></div></div>`:
 `<div><h2>No confirmed bookings</h2><p>Confirmed value and payments will appear here for arrivals in this window.</p></div>`;
 const orders=v.orders;
 return `<section class="balance">${balance}</section>
 <div class="columns"><section><p class="eyebrow">Booking mix</p><h2>Direct share</h2>
 <p class="figure">${percent(mix.directShare)}</p>
 <p>${total?'Direct bookings · '+mix.directCount+' of '+total+'. Includes website, phone and walk-in bookings. Unknown source · '+mix.unknownCount+'.':'No confirmed booking count to divide by.'}</p>
 ${link(url('channels'),'Compare channels')}</section>
 <section><p class="eyebrow">Distribution costs</p><h2>OTA booking value</h2>
 <p class="figure">${total?money(v.ota):'Unavailable'}</p>
 <p>${v.ota?'Use your commission and direct costs to estimate how much a change in channel mix could save.':'A cost estimate needs confirmed value attributed to online travel agencies.'}</p>
 ${link(url('return'),'Review direct costs')}</section></div>
 <section><h2>Reservation status</h2>
 <p>Each row shows booking count and face value. The balance above includes only confirmed reservations. Cash is counted against these bookings regardless of receipt date.</p>
 ${list(v.buckets.map(b=>[states[b.status],b.count+' · '+money(b.value)]))}
 <p>Recognized revenue and profit are unavailable. An open balance does not establish a loss.</p></section>
 <section><p class="eyebrow">Hotel services · All dates</p><h2>Additional orders</h2>
 ${orders?list([['Requested',orders.requested],['Accepted',orders.accepted+' · '+money(orders.acceptedValue)],['Fulfilled',orders.fulfilled+' · '+money(orders.fulfilledValue)]]):'<p>No service orders recorded.</p>'}
 <p>Order values are separate from room bookings. Collection and margins are unknown.</p></section>`;
}

function channels(v,money,url){
 const {mix}=v;
 return `<section><h2>${mix.confirmedCount} confirmed</h2>
 <p>Bars show each channel’s share of confirmed bookings by count. Sources are staff-entered. Unknown bookings stay in the denominator.</p>
 ${mix.confirmedCount?`<ol class="channels">${mix.channels.map(c=>`<li><div><h3>${sources[c.channel]}</h3>
 <p>${bookings(c.count)} · ${percent(c.count/mix.confirmedCount)}</p></div>
 ${meter(c.count,mix.confirmedCount,sources[c.channel])}
 <div><strong>${money(c.bookingValue)}</strong><p>Cash · ${money(c.cashRecorded)}</p></div></li>`).join('')}</ol>`:'<p>No channel breakdown for these arrival dates.</p>'}
 ${link(url('return'),'Estimate direct costs')}</section>
 <section><h2>Attribution coverage</h2>${list([['Known channel',mix.confirmedCount-mix.unknownCount+' of '+mix.confirmedCount],
 ['Unknown booking value',money(mix.channels.find(c=>c.channel==='unknown').bookingValue)],['Direct share',percent(mix.directShare)]])}
 <p>Direct includes website, phone and walk-in bookings. Paid attribution uses independent evidence and may overlap these channels.</p>
 ${link(url('acquisition'),'Check acquisition data')}</section>`;
}

function acquisition(v){
 const a=v.acquisition,p=v.paid,money=x=>major(x,v.currency);
 const targets={maxCpa:'Maximum cost per booking',maxCpc:'Maximum cost per click',targetRoas:'Target return on ad spend',targetConversionRate:'Target conversion'};
 return `<section><h2>${p?'Latest supplied period':'No acquisition data'}</h2>
 <p>These dates come from a separate operator export. Arrival filters do not apply. No automatic match is made to reservations.</p>
 <dl>${paidPanel(p)}</dl>
 ${p?list([['Cost per click',money(p.cpc)],['Click-through rate',percent(p.ctr)],['Target attainment',percent(p.efficiency)]])+
 (p.efficiency==null?'<p>Comparable outcomes and explicit targets are needed for an efficiency estimate.</p>':
 `<p>Mean of the applicable target ratios, capped at 100% each. Cost targets use target divided by observed cost. Return and conversion use observed divided by target.</p>
 ${list(Object.entries(p.targets).map(([k,x])=>[targets[k],k==='targetRoas'?rate(x):k==='targetConversionRate'?percent(x):money(x)]))}`):
 '<p>Supply a property-matched PROMPTENCE export with confirmed direct bookings and hotel currency through the private operator workflow.</p>'}</section>
 ${a&&a.periods.length>1?`<section><p class="eyebrow">Unverified import</p><h2>${a.periods.length} supplied periods</h2>
 <p>Only listed periods contribute. Ratios use summed inputs. Missing exposure or value makes the corresponding ratio unavailable.</p>
 ${list([['Ad spend',money(a.spend)],['Attributed booking value',money(a.attributedValue)],['Clicks / impressions',a.clicks+' / '+(a.impressions??'unknown')],
 ['Bookings / clicks',a.conversions+' / '+a.clicks+' · '+percent(a.conversionRate)],['Spend per booking',money(a.cpa)],['Return on ad spend',rate(a.roas)]])}
 ${list(a.periods.toReversed().map(r=>[r.periodStart+' — '+r.periodEnd,bookings(r.conversions)+' · '+money(r.spend)+' spent · '+rate(r.roas)+' return']))}</section>`:''}
 <section><h2>Evidence limits</h2><p>Ad spend, booking value and customer acquisition costs may overlap. These figures do not authorize spending or establish profit.</p>
 ${link(v.base+'/report','Open growth report')}</section>`;
}

function costs(v,money,url,csrf,r){
 const unit=v.currency,amount=x=>major(x,unit);
 if(!v.ota)return `<section><h2>No eligible OTA value</h2><p>Choose dates with a confirmed booking from an online travel agency. Requested and cancelled bookings cannot support an estimate.</p>${link(url('channels'),'Review booking sources')} ${link(revenueURL(v.base,v.version,'scenarios',null,null,true),'Plan a 30-day month')}</section>`;
 const fields=['OTA commission %','OTA value moved to direct %','Variable direct cost %','Fixed costs for this period · '+unit,'One-time setup · '+unit];
 return `<section class="model"><div><p class="eyebrow">Confirmed OTA booking value</p>
 <h2>${money(v.ota)}</h2><p>Enter your own rates and costs. Include payment and marketing charges, subscriptions and other incremental expenses once. Enter zero for costs that do not apply.</p>
 <p>Assumes the same room prices, volume and commission rate across the selected bookings. This private estimate is not saved.</p></div>
 <form action="${e(url('return'))}#estimate" method="post">${hidden('csrf',csrf)}${hidden('basis',v.ota)}
 ${costFields.map((field,i)=>`<label>${e(fields[i])}<input name="${field}" type="number" required step="0.01" min="0" max="${i<3?100:9999999.99}" inputmode="decimal" value="${e(r?.input[field])}"></label>`).join('')}
 <button>Calculate estimate</button>
 <button class="compare" formaction="${e(url('scenarios'))}#comparison" name="context" value="${e(scenarioContext(v))}">Compare scenarios</button></form></section>
 ${r?`<section class="result"><div class="balance"><div id="estimate" tabindex="-1"><p class="eyebrow">Estimated change after setup</p><h2>${amount(r.afterSetup)}</h2>
 <p>Selected period · Assumptions only</p></div><div><p>Return on incremental costs</p><strong class="figure">${percent(r.roi)}</strong></div></div>
 ${list([['Estimated commission before shift',amount(r.commission)],['Booking value shifted',amount(r.shifted)],['Avoided commission',amount(r.saving)],
 ['Variable direct costs',amount(r.variable)],['Fixed costs',amount(r.input.fixed)],['Change before setup',amount(r.net)],['Setup cost',amount(r.input.setup)],
 ['Break-even shift before setup',r.breakEven==null?'No positive margin or costs exceed savings':percent(r.breakEven/100)]])}
 ${r.monthly?`<h3>If this month repeats</h3>${list([['First-year change',amount(r.firstYearNet)],['Setup payback',r.paybackMonths==null?(r.input.setup?'No positive monthly change':'No setup cost'):r.paybackMonths.toFixed(2)+' months']])}
 <p>First year = 12 × monthly change less setup. Payback = setup divided by positive monthly change. Seasonality can materially change both.</p>`:
 '<p>Choose one full calendar month to estimate setup payback and first-year change.</p>'}
 <p>These estimates do not establish realized savings or profit. Results use unrounded values and display two decimals.</p></section>`:''}
 <section><h2>Calculation method</h2><p>Shifted value = confirmed OTA value × shift rate. Avoided commission = shifted value × commission rate. Direct costs = shifted value × variable rate plus fixed costs.</p>
 <p>Change after setup = avoided commission less direct costs and setup. Return = change after setup ÷ (direct costs + setup). A positive denominator is required. Break-even shift = fixed costs divided by the saving available if all OTA value moves direct.</p></section>`;
}
export function renderRevenue(v,csrf,result=null,error=null){
 const url=k=>revenueURL(v.base,v.version,k,v.from,v.to),money=x=>ownerMoney(x,v.currency);
 const nav=revenueViews.map(k=>`<a href="${e(v.plan&&k==='scenarios'?revenueURL(v.base,v.version,k,null,null,true):url(k))}"${k===v.view?' aria-current="page"':''}>${labels[k]}</a>`).join('');
 const body=v.view==='overview'?overview(v,money,url):v.view==='channels'?channels(v,money,url):
  v.view==='acquisition'?acquisition(v):v.view==='scenarios'?
  renderScenarios(v,csrf,result,error):costs(v,money,url,csrf,result);
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><title>${e(v.name)} · Revenue · ${labels[v.view]}</title>
 <link rel="stylesheet" href="/studio/website.css"><link rel="stylesheet" href="/studio/revenue.css"></head>
 <body class="revenue ${e(v.collection)}"><a class="skip" href="#revenue">Skip to content</a>
 <div class="review"><a href="${e(ownerURL(v.base,v.version))}">← Owner overview</a><span>Owner · Private · V${v.version}</span></div>
 <header class="mast"><a class="identity" href="${e(url('overview'))}">ATELVIAN</a><nav aria-label="Revenue Intelligence">${nav}</nav></header>
 <main id="revenue"><div class="heading"><p class="eyebrow">Revenue Intelligence · ${e(v.city)}</p>
 <h1>${e(titles[v.view]??v.name)}</h1><p>${v.view==='overview'?'':e(v.name)+' · '}${e(v.asOf)} · ${e(v.timezone)}</p></div>
 ${v.view==='acquisition'||v.plan?'':period(v)}${body}</main>
 <footer><span>${e(v.name)}</span>${link(v.base,'Return to studio')}</footer></body></html>`;
}
