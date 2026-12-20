// Currency-neutral L07/L16 arithmetic shared by the public illustration
// and the private hotel's explicitly priced period. No exchange assumptions.
export function directContribution(otaBefore,{shift,commission,directCostRate,extraMonthlyCost},{monthly,setup}){
 const shifted=otaBefore*shift/100,saving=shifted*commission/100;
 const variableDirectCost=shifted*directCostRate/100,totalIncrementalCost=monthly+variableDirectCost+extraMonthlyCost;
 const net=saving-totalIncrementalCost;
 const maximumContribution=otaBefore*(commission-directCostRate)/100,fixed=monthly+extraMonthlyCost;
 const threshold=cost=>maximumContribution>0&&cost<=maximumContribution?cost/maximumContribution*100:null;
 return {shifted,saving,variableDirectCost,totalIncrementalCost,net,monthlyBreakEvenShift:threshold(fixed),
  firstYearBreakEvenShift:threshold(fixed+setup/12),annualNet:net*12,firstYearNet:net*12-setup,
  paybackMonths:net>0?setup/net:null};
}
