import {roomMonth,shiftPoints} from './direct-contribution.mjs';
import {costFields,costInputs,decimalInput,contributionEstimate,isCalendarMonth} from './factory-revenue.mjs';

// Context for stale/misrouted forms only. Authorization and current amounts
// always come from a fresh owner-scoped read, never from this value.
export function scenarioContext(v){
 return [v.base,v.version,v.currency,v.plan?'plan':'ledger',v.from,v.to].join('|');
}
export const planningFields=['rooms','occupancy','adr','otaShare'];
const invalid=message=>({status:400,message});
const stale={status:409,message:'The hotel, period or booking value changed. Reopen the simulator.'};
export function compareShifts(v,form){
 const allowed=['csrf','basis','context','lower','upper',...costFields,...(v.plan?planningFields:[])];
 if(v.view!=='scenarios'||Object.keys(form).some(k=>!allowed.includes(k)))return invalid('Check the scenario fields.');
 if(form.context!==scenarioContext(v)||form.basis!==(v.plan?'plan':String(v.ota))||(!v.plan&&!v.ota))return stale;
 const input=costInputs(form);
 if(!input)return invalid('Enter all costs and percentages using up to two decimal places.');
 const bounds={};
 for(const field of ['lower','upper']){
  if(form[field]===undefined||form[field]==='')continue;
  const value=decimalInput(form[field],100);
  if(value===null||(field==='lower'?value>input.shift:value<input.shift))
   return invalid('The base shift must be between the lower and upper shifts, from 0 to 100%.');
  bounds[field]=value;
 }
 let planning=null,ota=v.ota/100;
 if(v.plan){
  if(v.from||v.to)return stale;
  planning={};
  for(const field of planningFields){
   const max=field==='rooms'?10000:field==='adr'?100000:100;
   const n=decimalInput(form[field],max);
   if(n===null||field==='rooms'&&(!Number.isInteger(n)||n<1))return invalid('Check room count, occupancy, rate and OTA share.');
   planning[field]=n;
  }
  planning.roomValue=roomMonth(planning);
  ota=planning.roomValue*planning.otaShare/100;
 }
 const monthly=v.plan||isCalendarMonth(v);
 const points=shiftPoints(input,bounds.lower,bounds.upper).map(point=>{
  const estimate=contributionEstimate(ota,{...input,shift:point.shift},monthly);
  return {...point,shifted:estimate.shifted,saving:estimate.saving,variable:estimate.variable,
   net:estimate.net,afterSetup:estimate.afterSetup,roi:estimate.roi,firstYearNet:estimate.firstYearNet,
   paybackMonths:estimate.paybackMonths};
 });
 const base=points.find(p=>p.selected);
 const margin=input.commission-input.directCostRate;
 const minimum=requiredShift(v.ota,planning,input);
 return {status:200,input,bounds,planning,ota,monthly,margin,points,base,minimum};
}

// Rates in basis points and amounts in hundredths of a currency unit.
// Keep the fractional OTA value in a plan until the final ceiling division.
function requiredShift(ledger,plan,{fixed,setup,commission,directCostRate}){
 const hundredths=n=>BigInt(Math.round(n*100));
 const full=10000n,spread=hundredths(commission)-hundredths(directCostRate);
 const value=plan?BigInt(plan.rooms*30)*hundredths(plan.adr)*hundredths(plan.occupancy)*hundredths(plan.otaShare):BigInt(ledger);
 const scale=plan?full*full:1n;
 const margin=value*spread;
 if(margin<=0n)return null;
 const costs=(hundredths(fixed)+hundredths(setup))*scale;
 const required=(costs*full*full+margin-1n)/margin;
 return required<=full?Number(required)/100:null;
}
