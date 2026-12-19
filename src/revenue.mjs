// Operational totals, not recognized accounting revenue or profitability.
export function confirmedAmounts(rows,currency){
 const confirmed=rows.filter(b=>b.status==='confirmed');
 if(confirmed.some(b=>b.currency!==currency))throw Error('Mixed currency ledger; reconciliation required');
 const booked=confirmed.reduce((n,b)=>n+b.total,0),cash=confirmed.reduce((n,b)=>n+b.paid,0);
 if(!Number.isSafeInteger(booked)||!Number.isSafeInteger(cash))throw Error('Ledger amount out of range');
 return {confirmedCount:confirmed.length,confirmedBookingValue:booked,cashRecorded:cash,outstanding:booked-cash};
}
export function revenueSummary({reservations,foundation},actor,propertyId){
 const currency=foundation.getHotel(actor,propertyId).dna.currency,rows=reservations.ledger(actor,propertyId);
 const totals=confirmedAmounts(rows,currency);
 const extras=rows.filter(b=>b.status==='confirmed').reduce((n,b)=>n+b.extras.reduce((s,e)=>s+e.unitPrice,0),0);
 return {source:'reservation_reference_ledger',currency,...totals,requestedCount:rows.filter(b=>b.status==='requested').length,cancelledCount:rows.filter(b=>b.status==='cancelled').length,bookedExtras:extras,recognizedRevenue:null,occupancy:null,profit:null};
}
