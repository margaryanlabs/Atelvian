// A single first-party export, in units of the property's own currency.
// No channel joins, spend decisions, OTA adjustments or revenue recognition.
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
   ||!amount(s.spend)||!count(s.clicks)||!count(s.conversions)||s.conversions>s.clicks
   ||!(s.conversion_value===null||amount(s.conversion_value))||(!s.conversions&&s.conversion_value>0))throw Error('Invalid booking attribution');
 if(customers&&(!count(customers.newCustomers)||customers.newCustomers>s.conversions
   ||!amount(customers.allAcquisitionCosts)||customers.allAcquisitionCosts<s.spend))throw Error('Invalid acquisition costs');
 for(const [key,value] of Object.entries(targets)){
  if(!['maxCpa','maxCpc','targetRoas','targetConversionRate'].includes(key)
   ||!amount(value)||value===0||(key==='targetConversionRate'&&value>1))throw Error('Invalid performance target');
 }
 const {clicks,conversions,spend,conversion_value:value}=s;
 const cpc=clicks?spend/clicks:null;
 const cpa=conversions?spend/conversions:null;
 const conversionRate=clicks?conversions/clicks:null;
 const roas=spend&&value!==null?value/spend:null;
 if(roas!==null&&!Number.isFinite(roas))throw Error('Invalid return ratio');
 // PROMPTENCE treats non-positive ratios as unavailable. Do not let a
 // successful cost-per-click hide zero conversions in a partial composite.
 const efficiency=conversions&&spend&&(!targets.targetRoas||roas>0)?
  derivePaidEfficiency({...targets,spend,conversions,cpc,conversionRate,roas}):null;
 return {propertyId:scope.propertyId,verification:'unverified_import',snapshotRef:s.id,source:s.source,
  periodStart:s.period_start,periodEnd:s.period_end,currency:s.currency_code,
  clicks,conversions,spend,attributedValue:value,cpc,cpa,roas,conversionRate,
  newCustomers:customers?.newCustomers??null,allAcquisitionCosts:customers?.allAcquisitionCosts??null,
  cac:customers?.newCustomers?customers.allAcquisitionCosts/customers.newCustomers:null,
  targets:{...targets},efficiency,recognizedRevenue:null,profit:null,spendAuthorized:false};
}
