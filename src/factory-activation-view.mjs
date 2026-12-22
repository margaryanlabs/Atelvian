import {readFile} from 'node:fs/promises';
import {activationURL,modules,decisionURL} from './factory-activation.mjs';
import {ownerURL} from './factory-owner.mjs';
import {qualityURL} from './factory-quality.mjs';
import {proposalURL} from './factory-proposal.mjs';
import {profilePicture,slotPhoto} from './factory-profile-view.mjs';
import {e,link,list,hidden} from './factory-revenue-format.mjs';

export const activationCSS=await readFile(new URL('../public/factory-decision.css',import.meta.url),'utf8')+
 await readFile(new URL('../public/factory-activation.css',import.meta.url),'utf8');
const plans={preview:'Preview',starter:'Starter',professional:'Professional',intelligence:'Intelligence'};
const states={
 pending:['Private preview','Register this hotel for a free preview. No paid plan starts and the website stays private.'],
 enrolled:['Preview registered','Registration is saved. An authorized platform operator can now review the hotel for a plan.'],
 trial:['Trial period','The assigned plan has a time limit. Check the included modules and the hotel’s room count.'],
 active:['Plan active','Review the current allowance and the outstanding checks before opening any service.'],
 expired:['Plan expired','Ask the platform operator to review the term. A new registration is unnecessary.'],
 suspended:['Plan suspended','Contact the platform operator before resuming service. The saved draft remains available.']
};
const ledger=(rows,operator=false)=>`<ul>${rows.map(([title,ok,key])=>`<li${operator?' id="operator-'+e(key)+'" tabindex="-1"':''}><span>${e(title)}</span><strong>${ok?'Recorded':'Pending'}</strong></li>`).join('')} </ul>`;
function overview(v,profile,csrf){
 const {plan:p}=v;
 const [title,message]=states[p.state];
 const slot=['interior','hero'].find(k=>slotPhoto(profile,k));
 const decision=v.enroll?`<form method="post" action="${e(activationURL(v.base,v.version))}">
 ${hidden('csrf',csrf)}${hidden('stamp',v.scope)}
 <label><input type="checkbox" name="confirm" value="yes" required><span>I confirm free preview registration for ${e(v.name)}.</span></label>
 <button type="submit">Register preview</button></form>`:'';
 const help=p.state==='pending'&&!decision?`<p class="notice">Review the approved room count and provide an approved phone number or email.</p>
 ${link(v.base+'/profile','Review hotel profile')}`:'';
 const date=t=>e(new Intl.DateTimeFormat('en-GB',{timeZone:v.zone,dateStyle:'medium',timeStyle:'short'}).format(t));
 const allowance=p.roomLimit?`${p.roomLimit} rooms`:'No operating plan';
 const capacity=p.roomLimit>0&&v.rooms>p.roomLimit?`<p class="notice">This hotel exceeds the plan by ${v.rooms-p.roomLimit} room${v.rooms-p.roomLimit===1?'':'s'}. Ask for a capacity review.</p>`:'';
 return `<section class="opening-plan${slot?' illustrated':''}"><div>
 <p class="eyebrow">${e(v.name)} · ${e(v.city)}</p><h1>${title}</h1>
 <p class="intro">${message}</p>${capacity}${decision}${help}</div>${slot?profilePicture(profile,slot):''}</section>
 <section class="split terms"><div><h2>Plan details</h2>
 ${list([['Plan',plans[p.plan]],['Hotel size',v.rooms+' rooms'],['Plan limit',allowance],['Plan expiry',p.expires?date(p.expires):'No assigned term'],['Invitation expiry',date(v.expires)]])}
 <p class="zone">Local time · ${e(v.zone)}</p></div>
 <div><h2>Included modules</h2>
 ${p.policyVersion?`<p>Configuration V${p.policyVersion}</p>`:''}
 ${p.restricted?.length?`<p class="notice">Unavailable under current settings · ${p.restricted.map(k=>modules[k]).join(', ')}</p>`:''}
 ${p.features.length?`<ul>${p.features.map(k=>`<li>${modules[k]}</li>`).join('')}</ul>
 <p>${p.eligible?'The plan covers this hotel. Each module still needs verification.':'This assignment does not currently cover the hotel.'}</p>`:
 '<p>No operating modules are assigned. You can continue editing the private website.</p>'}
 ${link(activationURL(v.base,v.version,true),'Review activation checks')}</div></section>`;
}
function comparison(v){
 const q=v.quote,p=v.plan;
 if(!q)return '<p class="notice">An approved hotel proposal is required to compare prices and modules.</p>';
 const money=n=>q.currency+' '+n.toLocaleString('en-US');
 return `<section class="split comparison"><div><h2>Hotel proposal</h2>
 ${list([['Offer',q.plan],['One-time setup',money(q.setup)],['Monthly fee',money(q.monthly)],['First 12 months',money(q.total)]])}
 <p>${e(q.scope)}</p><p>${e(q.terms)}</p></div>
 <div><h2>Assigned coverage</h2>
 ${list([['Plan code',p.plan],['Room limit',p.roomLimit||'Pending'],['Available modules',p.features.join(', ')||'None']])}
 <p>Check the agreed price and scope against this assignment, including any restrictions. A plan name alone cannot confirm coverage.</p>
 ${p.restricted?.length?`<p>Restricted · ${e(p.restricted.join(', '))}</p>`:''}</div></section>`;
}
function review(v,proof){
 const template=v.template?`<details><summary>Operator review form</summary>
 <p>Give this blank record to the authorized operator. Record evidence separately for this version and plan. Changing this copy has no effect.</p>
 <p>Enter the agreed currency, setup and monthly amounts under price. Under planFit enter the assigned plan code and the exact list of module codes covered by the agreement. Leave either check pending if the agreement differs.</p>
 <textarea readonly aria-label="Blank operator record" rows="10" spellcheck="false">${e(JSON.stringify(v.template,null,2))}</textarea></details>`:'';
 return `<section class="heading"><p class="eyebrow">${e(v.name)} · V${v.version}</p><h1>Activation checks</h1>
 <p class="intro">${proof.complete?'All listed checks have current evidence. A separate decision is required to open services.':
 'Review the hotel records first. The operator verifies the agreement, price, contact details, media rights and module coverage.'}</p></section>
 ${v.decision?`<section class="notice"><h2>${e(v.checks.find(row=>row[2]==='decision')[0])}</h2>
 <p>${v.decision==='approved'?'The operator must verify this edition independently after owner approval.':
  v.decision==='pending'?'The owner must review the exact edition before the operator can confirm activation checks.':
  'Commercial onboarding is paused. Check owner permissions and the presentation link before resuming.'}</p>
 ${link(decisionURL(v.base,v.version,v.decision),v.decision==='approved'?'Open approved proposal':
  v.decision==='pending'?'Review and approve proposal':'Review publishing')}</section>`:''}
 ${comparison(v)}
 <div class="split checks"><section><h2>Hotel records</h2>${ledger(v.checks)}
 <div class="actions">${link(qualityURL(v.base,v.version),'Quality review')}${link(proposalURL(v.base,v.version,{lang:v.lang}),'Hotel proposal')}</div></section>
 <section><h2>Operator review</h2>${ledger(proof.rows,true)}
 ${proof.invalid?'<p>Previous evidence is invalid, out of date or belongs to a different review.</p>':''}
 ${template||'<p>Complete the hotel records to prepare the operator review.</p>'}</section></div>`;
}
export function renderActivation(v,proof,profile,checks,csrf){
 const tab=(selected,name)=>`<a href="${e(activationURL(v.base,v.version,selected))}"${selected===checks?' aria-current="page"':''}>${name}</a>`;
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><title>${e(v.name)} · ${checks?'Activation checks':'Activation'}</title>
 <link rel="stylesheet" href="/studio/website.css"><link rel="stylesheet" href="/studio/activation.css"></head>
 <body class="activation ${e(v.collection)}"><a class="skip" href="#main">Skip to content</a>
 <div class="review"><a href="${e(v.base)}">← Studio</a><span>Owner access · Private · V${v.version}</span></div>
 <header class="mast"><a class="identity" href="${e(ownerURL(v.base,v.version))}">ATELVIAN</a>
 <nav aria-label="Activation">${tab(false,'Plan')}${tab(true,'Checks')}</nav></header>
 <main id="main">${checks?review(v,proof):overview(v,profile,csrf)}</main>
 <footer><p>This review does not collect payments, open bookings or publish the website.</p>
 ${link(ownerURL(v.base,v.version)+'#onboarding','Owner onboarding')}
 ${link(ownerURL(v.base,v.version,'property'),'Digital property')}</footer></body></html>`;
}
