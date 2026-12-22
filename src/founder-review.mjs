import {e,hidden} from './factory-revenue-format.mjs';

const methods={owner_confirmation:'Owner confirmation',business_register:'Business register'};
const version=n=>Number.isInteger(n)&&n>=0&&n<2147483647;
export function reviewInput(input){
 const {version:v,revision,method,country,city,evidence}=input;
 const retract=method==='retracted';
 if(!version(v)||!v||!version(revision)||Object.keys(input).length!==(retract?3:6))return null;
 if(retract)return revision?{version:v,revision,method}:null;
 if(!Object.hasOwn(methods,method)||typeof method!=='string'||typeof country!=='string'||!/^[a-z]{2}$/i.test(country)||
  typeof city!=='string'||city.length>100||!/[\p{L}]/u.test(city)||/[^\p{L}\p{M}\p{N} .’'()\u002d]/u.test(city)||
  typeof evidence!=='string'||!/^([a-f0-9]{8})(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(evidence)||!/[1-9a-f]/i.test(evidence))return null;
 return {version:v,revision,method,country:country.toUpperCase(),city:city.trim().normalize('NFC'),evidence};
}

export function reviewBridge(call,id){
 return (actor,request,input)=>{
  const value=reviewInput(input);
  if(!value)throw Error('Invalid review');
  const {version,revision,method,evidence,country,city}=value;
  return call(actor,'SELECT atl_private.sovereign_review($1::uuid,$2::integer,$3::integer,$4::text,$5::uuid,$6::text,$7::text) AS result',
   [id(request),version,revision,method,evidence??null,country??null,city??null]);
 };
}

export function proposalHistory(approved,withdrawn,date){
 if(!approved)return '<p>Proposal approval pending</p>';
 return `<p>Approval recorded · ${date(approved)}</p>${withdrawn?`<p class="note">Approval withdrawn · ${date(withdrawn)}</p>`:''}`;
}

export function reviewPanel(r,csrf,date,action='/studio/inbox'){
 if(r.state!=='qualified')return '';
 const last=r.review,active=last&&last.method!=='retracted';
 const decision=last?.decision;
 const fields=hidden('request',r.request_id)+hidden('version',r.version)+hidden('csrf',csrf)+hidden('revision',last?.revision??0);
 return `<section class="review" id="property-${e(r.request_id)}" tabindex="-1"><p class="kicker">Property check · ${last?'V'+last.revision:'Pending'}</p>
 ${active?`<h3>${e(last.city)} · ${e(last.country)}</h3><p>${methods[last.method]} · ${date(last.at)}</p>
 ${last.country==='AM'?'<p>Armenia is excluded from initial outreach.</p>':
 `<p>Receipt ID · ${e(r.request_id)}</p>
 ${decision?`<p>Owner linked · ${date(decision.linked)} · ${decision.revoked?'Removed '+date(decision.revoked):'Original deadline '+date(decision.expires)}</p>
 ${proposalHistory(decision.approved,decision.withdrawn,date)}
 <p>Historical decision only. The owner must reopen Publishing to check access.</p>`:'<p>Awaiting a separate owner decision.</p>'}`}`:
 last?`<p>Check withdrawn · ${date(last.at)}</p>`:''}
 <details><summary>${active?'Correct or withdraw check':'Record a property check'}</summary>
 <p>Source · Presentation form. Keep the supporting record in the private evidence store. Enter its reference only. This check grants no contact or hotel access.</p>
 <form method="post" action="${e(action)}">${fields}
 <label>Country code<input name="country" required maxlength="2" pattern="[A-Za-z]{2}" placeholder="GE"></label>
 <label>City<input name="city" required maxlength="100"></label>
 <label>Checked against<select name="method">${Object.entries(methods).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
 <label>Evidence reference (UUID)<input name="evidence" required maxlength="36" autocomplete="off"></label>
 <label class="agree"><input type="checkbox" name="confirm" value="yes" required>I checked this hotel and location against the cited record.</label>
 <button>Save check</button></form>
 ${active?`<form method="post" action="${e(action)}">${fields}${hidden('method','retracted')}
 <label class="agree"><input type="checkbox" name="confirm" value="yes" required>Invalidate this check.</label>
 <button class="close">Withdraw check</button></form>`:''}</details></section>`;
}
