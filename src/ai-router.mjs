// Native first. External models can suggest a typed intent only, never execute.
const intents=['fact','service','status','unknown'];
const topics=['checkin','checkout','breakfast','wifi_help','parking','reception','amenities','policies'];
const kinds=['cleaning','towels','maintenance'];
export function validateIntent(x){
 if(!x||!intents.includes(x.intent))throw Error('Invalid intent');
 if(x.intent==='fact'){if(!topics.includes(x.topic))throw Error('Invalid topic');return {intent:'fact',topic:x.topic}}
 if(x.intent==='service'){if(!kinds.includes(x.kind))throw Error('Invalid service');return {intent:'service',kind:x.kind}}
 return {intent:x.intent}
}
export function nativeIntent(input){
 if(typeof input!=='string'||!input.trim()||input.length>500)throw Error('Invalid request');
 // Exact normalized phrases only: ambiguous or negated commands must not trigger actions.
 const s=input.trim().toLowerCase().replace(/[?!.]+$/,'').trim();
 const map={'breakfast':'breakfast','breakfast time':'breakfast','завтрак':'breakfast','wifi':'wifi_help','wi-fi':'wifi_help','parking':'parking','check in':'checkin','check out':'checkout','reception':'reception','checkout time':'checkout','checkin time':'checkin','парковка':'parking'};
 if(Object.hasOwn(map,s))return {intent:'fact',topic:map[s]};
 const services={'request cleaning':'cleaning','cleaning':'cleaning','уборка':'cleaning','request towels':'towels','towels':'towels','полотенца':'towels','maintenance':'maintenance','request maintenance':'maintenance'};
 if(Object.hasOwn(services,s))return {intent:'service',kind:services[s]};
 if(['status','request status','статус'].includes(s))return {intent:'status'};
 return {intent:'unknown'}
}
export function createAIRouter({adapter=null,allowExternal=false,maxCalls=0,maxCostMinor=0}={}){
 if(!Number.isSafeInteger(maxCalls)||maxCalls<0||!Number.isSafeInteger(maxCostMinor)||maxCostMinor<0)throw Error('Invalid AI budget');
 let calls=0,reserved=0;
 async function route(input,{externalConsent=false}={}){
  const native=nativeIntent(input);if(native.intent!=='unknown')return {source:'native',...native};
  // Never transmit raw guest text or identifiers in this reference implementation.
  // Adapter is deliberately not called until a privacy-reviewed redaction flow exists.
  return {source:'native',intent:'unknown',externalStatus:allowExternal&&adapter&&externalConsent?'privacy_gate_closed':'disabled'}
 }
 function budget(){return {calls,reserved,maxCalls,maxCostMinor,externalEnabled:false}}
 return Object.freeze({route,budget})
}
