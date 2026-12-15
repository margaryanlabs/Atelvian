// Integration boundary, not a connected provider. No credentials or network calls.
// Unknown, stale or failed inventory must never become a confirmed booking.
const required=['availability','rates','createReservation','changeReservation','cancelReservation','verifyWebhook'];
export function validatePmsAdapter(adapter){
 if(!adapter||typeof adapter.id!=='string'||!adapter.id||required.some(k=>typeof adapter[k]!=='function'))throw new Error('Incomplete PMS adapter');
 return adapter
}
export function assessExternalAvailability(result,{now=Date.now(),maxAgeMs=60000}={}){
 if(!result||result.status!=='verified'||!Number.isFinite(result.observedAt)||result.observedAt>now||now-result.observedAt>maxAgeMs||!Number.isSafeInteger(result.remaining)||result.remaining<0)return {status:'unknown',canConfirm:false};
 // Even a fresh read does not reserve inventory: provider atomic confirmation is required.
 return {status:result.remaining>0?'available':'unavailable',canConfirm:false,requiresProviderConfirmation:result.remaining>0}
}
