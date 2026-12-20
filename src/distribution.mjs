// Staff-entered source attribution; no external analytics or causal claims.
export const bookingChannels=Object.freeze(['direct_website','direct_phone','walk_in','ota','other','unknown']);
export function distributionSummary({reservations,foundation},actor,p,{arrival,departure}){
 const rows=reservations.ledger(actor,p),currency=foundation.getHotel(actor,p).dna.currency;
 const valid=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
 if(!valid(arrival)||!valid(departure)||arrival>=departure)throw Error('Invalid report range');
 const confirmed=rows.filter(b=>b.status==='confirmed'&&b.arrival>=arrival&&b.arrival<departure);
 if(confirmed.some(b=>b.currency!==currency))throw Error('Mixed currency ledger');
 return {source:'staff_attributed_reference_ledger',arrival,departure,currency,
  ...channelTotals(confirmed.map(b=>({channel:b.channel,bookings:1,total:b.total,paid:b.paid}))),
  recognizedRevenue:null,conversionRate:null,actualCommissionSavings:null}
}
// The same channel definitions apply to single entries and grouped SQL rows.
export function channelTotals(confirmed){
 const channels=bookingChannels.map(channel=>{
  const sample=confirmed.filter(b=>(bookingChannels.includes(b.channel)?b.channel:'unknown')===channel);
  return {channel,count:sample.reduce((n,b)=>n+b.bookings,0),bookingValue:sample.reduce((n,b)=>n+b.total,0),
   cashRecorded:sample.reduce((n,b)=>n+b.paid,0)};
 });
 const confirmedCount=channels.reduce((n,c)=>n+c.count,0);
 const directCount=channels.filter(c=>c.channel.startsWith('direct_')||c.channel==='walk_in').reduce((n,c)=>n+c.count,0);
 const unknownCount=channels.find(c=>c.channel==='unknown').count;
 return {confirmedCount,directCount,unknownCount,directShare:confirmedCount?directCount/confirmedCount:null,channels};
}
