// Currency-neutral L07/L16 arithmetic shared by the public illustration
// and the private hotel's explicitly priced period. No exchange assumptions.
export function directContribution(otaBefore,{shift,commission,directCostRate,extraMonthlyCost},{monthly,setup}){
 const shifted=otaBefore*shift/100,saving=shifted*commission/100;
 const variableDirectCost=shifted*directCostRate/100,totalIncrementalCost=monthly+variableDirectCost+extraMonthlyCost;
 // Cancellation at break-even can leave a positive residual and invent a payback.
 const delta=saving-totalIncrementalCost;
 const net=Math.abs(delta)<=4*Number.EPSILON*Math.max(saving,totalIncrementalCost)?0:delta;
 const maximumContribution=otaBefore*(commission-directCostRate)/100,fixed=monthly+extraMonthlyCost;
 const threshold=cost=>maximumContribution>0&&cost<=maximumContribution?cost/maximumContribution*100:null;
 return {shifted,saving,variableDirectCost,totalIncrementalCost,net,monthlyBreakEvenShift:threshold(fixed),
  firstYearBreakEvenShift:threshold(fixed+setup/12),annualNet:net*12,firstYearNet:net*12-setup,
  paybackMonths:net>0?setup/net:null};
}

// Public L16 and the owner's planning model use the same 30-day convention.
export const roomMonth=({rooms,occupancy,adr})=>rooms*30*occupancy/100*adr;

// Keep boundary points for sensitivity, even when no scenario selects them.
// A higher shift is the downside when variable direct costs exceed commission.
export function shiftPoints({shift,commission,directCostRate},low=shift/2,high=Math.min(100,shift*1.5)){
 const [downside,upside]=directCostRate>commission?[high,low]:[low,high];
 return [...new Set([0,low,shift,high,100])].sort((a,b)=>a-b).map(value=>{
  const labels=[];
  if(value===downside)labels.push('Conservative');
  if(value===shift)labels.push('Base');
  if(value===upside)labels.push('Optimistic');
  return {shift:value,selected:value===shift,labels};
 });
}
