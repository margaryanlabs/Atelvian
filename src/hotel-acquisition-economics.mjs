// A single first-party export, in units of the property's own currency.
// No channel joins, spend decisions, OTA adjustments or revenue recognition.
import {aggregatePaidAiPerformance} from './promptence/paidAiPerformance.mjs';
import {derivePaidEfficiency} from './promptence/paidDemandIntelligence.mjs';

const amount=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1e12;
const count=x=>Number.isSafeInteger(x)&&x>=0;
const label=x=>typeof x==='string'&&x.length>0&&x.length<=180&&x.trim()===x;
const date=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
export function hotelAcquisitionEconomics(input,scope,now=Date.now()){
 const {snapshot:s,targets={},customers}=input;
 if(!Number.isSafeInteger(now)||typeof targets!=='object'||!targets||Array.isArray(targets)
   ||input.propertyId!==scope.propertyId||!label(scope.propertyId)||!label(scope.companyId)||s.company_id!==scope.companyId
   ||!label(s.id)||!label(s.audit_id)||!label(s.source)||!label(s.provider)
   ||scope.conversionEvent!=='confirmed_direct_booking'||!(/^[A-Z]{3}$/).test(scope.currency)||scope.currency!==s.currency_code
   ||!date(s.period_start)||!date(s.period_end)||s.period_start>s.period_end||Date.parse(s.period_end)>now
   ||(s.impressions!=null&&(!count(s.impressions)||s.impressions<s.clicks))
   ||!amount(s.spend)||!count(s.clicks)||!count(s.conversions)||s.conversions>s.clicks
   ||!(s.conversion_value===null||amount(s.conversion_value))||(!s.conversions&&s.conversion_value>0))throw Error('Invalid booking attribution');
 if(customers&&(!count(customers.newCustomers)||customers.newCustomers>s.conversions
   ||!amount(customers.allAcquisitionCosts)||customers.allAcquisitionCosts<s.spend))throw Error('Invalid acquisition costs');
 for(const [key,value] of Object.entries(targets)){
  if(!['maxCpa','maxCpc','targetRoas','targetConversionRate'].includes(key)
   ||!amount(value)||value===0||(key==='targetConversionRate'&&value>1))throw Error('Invalid performance target');
 }
 const {clicks,conversions,spend,conversion_value:value}=s;
 const {cpc,conversionRate,ctr,roas:rawReturn}=aggregatePaidAiPerformance([s]);
 const cpa=conversions?spend/conversions:null;
 const roas=value===null?null:rawReturn;
 if(roas!==null&&!Number.isFinite(roas))throw Error('Invalid return ratio');
 // PROMPTENCE treats non-positive ratios as unavailable. Do not let a
 // successful cost-per-click hide zero conversions in a partial composite.
 const efficiency=conversions&&spend&&(!targets.targetRoas||roas>0)?
  derivePaidEfficiency({...targets,spend,conversions,cpc,conversionRate,roas}):null;
 return {propertyId:scope.propertyId,verification:'unverified_import',snapshotRef:s.id,source:s.source,
  periodStart:s.period_start,periodEnd:s.period_end,currency:s.currency_code,
  impressions:s.impressions??null,ctr,clicks,conversions,spend,attributedValue:value,cpc,cpa,roas,conversionRate,
  newCustomers:customers?.newCustomers??null,allAcquisitionCosts:customers?.allAcquisitionCosts??null,
  cac:customers?.newCustomers?customers.allAcquisitionCosts/customers.newCustomers:null,
  targets:{...targets},efficiency,recognizedRevenue:null,profit:null,spendAuthorized:false};
}

// Keep the original latest-period projection for G16. Never pool customer
// counts across periods or infer attribution from bookings with similar dates.
export function acquisitionSeries(input,scope,now=Date.now()){
 const {history=[],snapshot:current}=input;
 if(!Array.isArray(history)||history.length>11)throw Error('Invalid paid window');
 const entries=[...history,input],seen=new Set();
 let previous,paid;
 const periods=entries.map(entry=>{
  if(entry!==input&&Object.hasOwn(entry,'history'))throw Error('Nested paid window');
  const row=entry.snapshot;
  paid=hotelAcquisitionEconomics(entry,scope,now);
  if(seen.has(row.id)||(previous&&previous>=row.period_start)||
    (history.length&&(!label(scope.paidClusterId)||row.demand_cluster_id!==scope.paidClusterId||
     row.audit_id!==current.audit_id||row.provider!==current.provider||row.source!==current.source)))
   throw Error('Incompatible paid periods');
  seen.add(row.id);
  previous=row.period_end;
  const {periodStart,periodEnd,clicks,spend,conversions,attributedValue,cpa,roas}=paid;
  return {periodStart,periodEnd,clicks,spend,conversions,attributedValue,cpa,roas};
 });
 const rows=entries.map(x=>x.snapshot);
 const a=aggregatePaidAiPerformance(rows);
 const completeValue=rows.every(r=>r.conversion_value!==null);
 const completeExposure=rows.every(r=>r.impressions!=null);
 if(a.mixedCurrency||a.currencyCode!==scope.currency||![a.clicks,a.conversions,a.impressions].every(count)||
  ![a.cpc,a.roas].every(x=>x===null||Number.isFinite(x)))throw Error('Invalid paid aggregate');
 // PROMPTENCE normalizes null values to zero. Restore unknowns before exposing
 // the summary. Its delivery heuristics cannot establish source authenticity.
 return {paid,acquisition:{propertyId:scope.propertyId,verification:'unverified_import',currency:a.currencyCode,
  periods,impressions:completeExposure?a.impressions:null,ctr:completeExposure?a.ctr:null,
  clicks:a.clicks,spend:a.spend,conversions:a.conversions,conversionRate:a.conversionRate,cpc:a.cpc,
  cpa:a.conversions?a.spend/a.conversions:null,attributedValue:completeValue?a.conversionValue:null,
  roas:completeValue?a.roas:null,spendAuthorized:false}};
}
