// Operational totals, not recognized accounting revenue or profitability.
export function revenueSummary({reservations,foundation},actor,propertyId){
 const currency=foundation.getHotel(actor,propertyId).dna.currency,rows=reservations.ledger(actor,propertyId),confirmed=rows.filter(b=>b.status==='confirmed');
 if(confirmed.some(b=>b.currency!==currency))throw Error('Mixed currency ledger; reconciliation required');
 const booked=confirmed.reduce((n,b)=>n+b.total,0),cash=confirmed.reduce((n,b)=>n+b.paid,0),extras=confirmed.reduce((n,b)=>n+b.extras.reduce((s,e)=>s+e.unitPrice,0),0);
 return {source:'reservation_reference_ledger',currency,confirmedCount:confirmed.length,requestedCount:rows.filter(b=>b.status==='requested').length,cancelledCount:rows.filter(b=>b.status==='cancelled').length,confirmedBookingValue:booked,cashRecorded:cash,outstanding:booked-cash,bookedExtras:extras,recognizedRevenue:null,occupancy:null,profit:null};
}
