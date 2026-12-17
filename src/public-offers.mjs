// Proposed public offer only. Runtime entitlements remain a separate legacy reference contract.
export const publicPlans=Object.freeze([
 {id:'starter',name:'Starter',setup:99,monthly:19,description:'A compact digital presence.',features:['Hotel website concept','Direct reservation enquiry','Essential search readiness']},
 {id:'essential',name:'Essential',setup:249,monthly:29,description:'A stronger independent hotel identity.',features:['Starter direction','Expanded website and brand presentation','Guest entry and service concept']},
 {id:'professional',name:'Professional',setup:499,monthly:49,description:'The connected hotel experience.',features:['Essential direction','Guest and staff operations','Commerce and SEO / AI discovery foundation']},
 {id:'signature',name:'Signature',setup:999,monthly:99,description:'A more individually considered experience.',features:['Professional direction','Custom design and implementation consultation','Expanded growth and service scope by agreement']}
].map(p=>Object.freeze({...p,features:Object.freeze(p.features)})));
export const professionalOffer=publicPlans.find(p=>p.id==='professional');
export const offerLabel=p=>p.name+' · $'+p.setup+' setup + $'+p.monthly+'/month (proposed)';
export const offerDisclaimer='Proposed commercial offer. Feature scope, room limits, AI usage, support and third-party costs require confirmation. No live subscription checkout or automatic entitlement activation.';
