import {queues} from './founder-inbox.mjs';
import {terms,schedule} from './factory-proposal.mjs';
import {publicPlans,offerDisclaimer} from './public-offers.mjs';
import {commercialComparison} from './commercial-guidance.mjs';
import {responseDraft,replyInput,eligible,channelEvidence} from './founder-reply.mjs';
import {reviewPanel,reviewInput,proposalHistory} from './founder-review.mjs';
import {readFile} from 'node:fs/promises';
import {e,hidden} from './factory-revenue-format.mjs';

export const inboxCSS=await readFile(new URL('../public/founder-inbox.css',import.meta.url));
const path='/studio/inbox';
const stages={received:'Received',qualified:'Qualified',presentation_ready:'Presentation ready',contacted:'Contact recorded',closed:'Closed'};
const goals={bookings:'Direct bookings',design:'Website design',guest:'Guest experience',growth:'Growth'};
const filters={open:'Open',repeats:'Repeat enquiries',closed:'Closed'};
const dates=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'UTC'});
const date=t=>dates.format(new Date(t))+' UTC';
const detail=(id,from)=>path+'?request='+encodeURIComponent(id)+(from?'&from='+from:'');
const lists={...filters,...queues};
const resume=from=>path+'?resume='+from;
// This is navigation only. Never pass a return address or a queue selector to
// a decision, a receipt lookup or the commercial executor.
function position(value){
 const match=/^([a-z]+)\.([1-9]\d{0,5})$/.exec(value);
 if(!match||!Object.hasOwn(lists,match[1])||match[1]==='matches'||Number(match[2])>100000)return null;
 return {view:match[1],page:Number(match[2])};
}

function nextStep(r){
 if(r.held||r.state==='closed')return '';
 const step=(label,target,text)=>`<div class="sales-step"><p>${text}</p><a href="#${target}-${e(r.request_id)}">${label} ↓</a></div>`;
 if(r.state==='received')return step('Review qualification','decision','Check the request and any related submissions before qualifying this hotel.');
 if(r.state!=='qualified')return '';
 if(!r.review||r.review.method==='retracted')return step('Verify property','property','Confirm the location and record the source of the check.');
 if(!eligible(r))return '';
 const d=r.review.decision;
 if(d){
  const note=d.revoked?'The owner removed the link. Keep onboarding paused.':
   d.withdrawn?'The owner withdrew approval. Stop onboarding and require a new property check and link.':
   d.expired?'The original deadline passed. Pause onboarding until a new review.':
   d.approved?'Confirm the saved edition with the owner in Publishing. Check agreement, rights, price and modules separately.':
   'The link has no proposal approval. The owner can review the exact terms in Publishing.';
  return step('Review owner decision','property',note);
 }
 if(!Object.hasOwn(demonstrations,r.goal))return '';
 return step('Compare proposal terms','proposal','Prepare a demonstration for this request. Check contact permission separately.');
}

function decisions(r,csrf,action){
 if(r.state==='closed')return '';
 return `<form id="decision-${e(r.request_id)}" tabindex="-1" action="${e(action)}" method="post">${hidden('request',r.request_id)}${hidden('version',r.version)}${hidden('csrf',csrf)}
 <label><input type="checkbox" required name="confirm" value="yes"> Apply to this request only</label>
 ${!r.held&&r.state==='received'?'<button name="state" value="qualified">Qualify request</button>':''}
 <button class="close" name="state" value="closed">Close request</button></form>`;
}
function withdrawal(r,csrf,action){
 return `<details class="withdrawal"><summary>Record a consent withdrawal</summary>
 <p>Only this request will leave the inbox. Its presentation association will be suspended. Check related requests and revoke separate preview access where required. This action cannot be undone here.</p>
 <form action="${e(action)}" method="post">${hidden('request',r.request_id)}${hidden('version',r.version)}${hidden('csrf',csrf)}
 <label>Withdrawal evidence ID<input name="evidence" maxlength="36" minlength="36" required autocomplete="off"></label>
 <label class="agree"><input type="checkbox" required name="confirm" value="yes"> I verified the requester and the scope of this withdrawal.</label>
 ${r.held?'':'<label class="agree"><input type="checkbox" name="hold" value="mailbox"> The verified objection covers this email address across all properties. Block email and WhatsApp drafts and presentation links for current and future requests using this address.</label>'}
 <button name="state" value="withdrawn" class="close">Record withdrawal</button>
 </form></details>`;
}
const guidance=Object.freeze({
 evidence:'These approvals have a send record but lack delivery or response evidence. Check each channel separately. Do not resend based on this list.',
 followup:'Review the recorded response and verify the owner before onboarding. A response does not grant permission to send a proposal.',
 awaiting:'No approval is recorded. The owner can review the proposal in Publishing. A link alone does not confirm acceptance.',
 approved:'Confirm that the same edition is still available to the owner. Verify the agreement and activation checks independently.',
 withdrawals:'Stop onboarding. A withdrawn edition cannot be approved again. Respect separate contact restrictions.',
 due:'Check onboarding with the verified owner. Original deadlines appear soonest first. Confirm current access separately.',
 expired:'The original deadline has passed. Require a fresh verified decision before resuming onboarding.',
 removed:'The owner link was removed. Keep onboarding paused and respect withdrawal.'
});
const demonstrations={
 bookings:'Walk through a room enquiry, the availability check and the reception decision. Confirm the booking channel and who can accept a request.',
 design:'Compare a room page on phone and desktop. Confirm image rights, brand direction and the languages the hotel can approve.',
 guest:'Show a sample arrival, a towel request and its inbox update through checkout. Confirm staff coverage and the guest identity procedure.',
 growth:'Review a destination page and local search information. Confirm target markets, seasonal priorities and access to measurement accounts.'
};
function proposalReview(r){
 if(!eligible(r)||!Object.hasOwn(demonstrations,r.goal)||r.review.decision)return '';
 const group='period-'+r.request_id;
 return `<details class="sales"><summary id="proposal-${e(r.request_id)}">Prepare demonstration and proposal</summary>
 <h3>${e(goals[r.goal])}</h3><p>${demonstrations[r.goal]}</p>
 <p>Use sample data. Confirm property size, decision maker and constraints before discussing a plan.</p>
 <fieldset><legend>Estimate period · USD</legend>
 ${terms.map(n=>`<label><input type="radio" name="${e(group)}" value="${n}"${n===12?' checked':''}> ${n} mo</label>`).join('')}
 <div class="offers">${publicPlans.map((plan,i)=>`<section>
 <h3>${e(plan.name)}</h3><p>$${plan.setup} setup + $${plan.monthly} per month</p>
 ${terms.map(n=>`<strong data-months="${n}">$${schedule(plan,n).total} over ${n} month${n===1?'':'s'}</strong>`).join('')}
 <details><summary>Compare scope</summary><dl>${commercialComparison.map(row=>`<dt>${e(row.name)}</dt><dd>${e(row.values[i])}</dd>`).join('')}</dl></details>
 </section>`).join('')}</div></fieldset>
 <p>${e(offerDisclaimer)}</p><p>Internal estimate only. Review the approved offer with the verified owner in Hotel proposal before onboarding. Selections stay on this page.</p></details>`;
}
function row(r,detailView,csrf,selected,view,from){
 const action=from?path+'?from='+from:path;
 const history=[{state:'received',at:r.received_at},...r.history??[]];
 return `<article><div class="line"><time>${date(r.received_at)}</time><span class="status">${stages[r.state]}</span></div>
 <h2>${e(r.hotel_name)}</h2><p>${goals[r.goal]} · ${e(r.size)} property</p>
 ${view==='evidence'&&!r.held&&r.state==='qualified'?channelEvidence(r.incomplete,date):''}
 ${r.removed_at?`<p>Link removed · ${date(r.removed_at)}</p>`:r.deadline?`<p>Original deadline · ${date(r.deadline)}</p>`:''}
 ${!detailView&&!r.held&&r.deadline?proposalHistory(r.approved_at,r.withdrawn_at,date):''}
 ${r.held?'<p class="note">Do not contact · This address is on hold. Draft approvals and presentation links are suspended.</p>':''}
 ${selected?nextStep(r):''}
 ${detailView?`<details><summary>Request history · V${r.version}</summary><ol>${history.map(h=>
  `<li>${stages[h.state]} · ${date(h.at)}</li>`).join('')}</ol></details>${selected?proposalReview(r):''}${responseDraft(r,csrf,date,action)}${decisions(r,csrf,action)}${r.held?'':reviewPanel(r,csrf,date,action)}${withdrawal(r,csrf,action)}`:
 `<div class="line base"><span>${r.copies===1?'One request':r.copies+' requests · '+r.active+' open'}</span>
 <a href="${e(detail(r.request_id,from))}" aria-label="Review ${e(r.hotel_name)}">Review →</a></div>`}
 </article>`;
}

function matchCard(r){
 const info=r.check_info;
 return `<article><p class="kicker">${e(r.city)} · ${e(r.country)}</p>
 <h2>${e(r.hotel_name)}</h2>
 ${info?`<p>${goals[info.goal]} · ${e(info.size)} property</p>
 <p class="note">${info.method==='business_register'?'Business register':'Owner confirmation'} · ${date(info.at)}</p>
 <div class="line base"><time>${date(r.received_at)}</time><a href="${detail(r.request_id)}">Review request →</a></div>`:
 `<div class="line base"><span>${r.receipts} requests</span><a href="${detail(r.request_id)}&amp;view=matches">Compare requests →</a></div>`}
 </article>`;
}

export function renderInbox(data,{request,view='open',page=1,from},csrf){
 const back=position(from);
 const matching=view==='matches';
 const href=n=>(request?e(detail(request,from))+(matching?'&amp;view=matches':''):path+'?view='+view)+'&amp;page='+n;
 const last=Math.max(Math.ceil(data.total/12),1);
 const queue=Object.hasOwn(queues,view);
 const title=matching&&request?'Compare requests':request?'Request history':queue?queues[view]:'Presentation inbox';
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><title>${title} · ATELVIAN</title>
 <link rel="stylesheet" href="/studio/inbox.css"></head><body>
 <header><span>ATELVIAN</span><a href="/studio/command">Founder Command</a><a href="/studio#portfolio">Hotel portfolio</a><a href="/studio">← Hotel studio</a></header><main>
 <p class="kicker">Founder workspace</p>
 ${back?`<a class="back-list" href="${e(resume(from))}">← ${lists[back.view]} · Page ${back.page}</a>`:''}<h1>${title}</h1>
 <p class="note">${matching?`${data.total} ${request?'qualified requests':data.total===1?'possible match':'possible matches'}. The hotel name, country and city agree across different email addresses. Check each request separately before taking action. Records and permissions stay separate.`:request?(data.total===1?'One presentation request. Status changes send no messages.':(page===1?'The selected request appears first. ':'')+'These requests share a hotel name and email address. Review each separately. Status changes send no messages.'):
 queue?`${data.total} individual ${data.total===1?'request':'requests'}. ${view==='evidence'?'Review the selected request alongside related submissions.':'Review opens the selected request first, followed by related submissions. A recorded decision does not establish current access or permission to contact.'}`:
 'Requests from the presentation form are grouped by hotel name and email address. Each group shows the most recent open request, or the last closed one.'}</p>
 ${queue&&Object.hasOwn(guidance,view)?`<p class="note">${guidance[view]}</p>`:''}
 ${matching?`<nav aria-label="Match review"><a href="${path}">Presentation inbox</a>${request?`<a href="${path}?view=matches">All possible matches</a>`:''}</nav>`:`<nav aria-label="Inbox filters">${Object.entries(filters).map(([key,label])=>
 `<a href="${path}?view=${key}"${!request&&key===view?' aria-current="page"':''}>${label} <strong>${data[key]}</strong></a>`).join('')}</nav>`}
 ${!request?`<details class="queues"${queue?' open':''}><summary>Work by stage</summary>
 <nav aria-label="Request stages">${Object.entries(queues).map(([key,name])=>
  `<a href="${path}?view=${key}"${key===view?' aria-current="page"':''}>${name}</a>`).join('')}</nav></details>`:''}
 <div class="${request?'records':'overview'}">${data.rows.map(matching?matchCard:r=>row(r,!!request,csrf,r.request_id===request,view,request?from:view+'.'+page)).join('')||'<p>No requests in this view.</p>'}</div>
 ${last>1?`<nav aria-label="Pages">${page>1?`<a href="${href(page-1)}">← Previous</a>`:''}<span>Page ${page} of ${last}</span>
 ${page<last?`<a href="${href(page+1)}">Next →</a>`:''}</nav>`:''}</main></body></html>`;
}

export async function inboxRequest({call,params,csrf,form,send,failure,redirect,res,isId}){
 res.setHeader('Cache-Control','private, no-store');
 res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
 const invalid=()=>failure(400,'Check the inbox selection.');
 const from=params.get('from');
 if(from!==null&&(!position(from)||params.getAll('from').length!==1))return invalid();
 if(form){
  if(params.size!==(from?1:0)||form.csrf!==csrf||form.confirm!=='yes'||!isId(form.request)||
   !/^[1-9]\d{0,9}$/.test(form.version)||Number(form.version)>=2147483647)return invalid();
  if(Object.hasOwn(form,'channel')){
   const {request,csrf:token,confirm,version,revision,sequence,...fields}=form;
   if(!/^[1-9]\d{0,9}$/.test(revision)||!/^(0|[1-9]\d{0,9})$/.test(sequence))return invalid();
   const input={...fields,version:Number(version),revision:Number(revision),sequence:Number(sequence)};
   if(!replyInput(input)||input.evidence?.toLowerCase()===request.toLowerCase())return invalid();
   try{
    const result=await call('founder.reply.v1',request,input);
    if(result.requestId!==request||result.sequence!==input.sequence+1||result.channel!==input.channel||
     result.decision!==input.decision)throw Error();
    return redirect(detail(request,from));
   }catch(err){
    if(err.message==='version conflict')return failure(409,'Reopen the latest request and review the wording.');
    if(err.code==='23505')return failure(400,'Use a separate evidence reference for this decision.');
    return failure(403,'Reply approval unavailable.');
   }
  }
  if(Object.hasOwn(form,'method')){
   const {request,csrf:token,confirm,version,revision,...fields}=form;
   if(!/^(0|[1-9]\d{0,9})$/.test(revision))return invalid();
   const input=reviewInput({...fields,version:Number(version),revision:Number(revision)});
   if(!input)return invalid();
   try{
    const result=await call('founder.review.v1',request,input);
    if(result.requestId!==request||result.revision!==input.revision+1)throw Error();
    return redirect(detail(request,from));
   }catch(err){
    if(err.message==='version conflict')return failure(409,'Reopen the latest request.');
    if(['23505','23514'].includes(err.code))return failure(400,'Check the country and evidence reference.');
    return failure(403,'Review unavailable.');
   }
  }
  if(form.state==='withdrawn'){
   const hold=Object.hasOwn(form,'hold');
   if(hold&&form.hold!=='mailbox'||Object.keys(form).length!==(hold?7:6)||!isId(form.evidence)||!/[1-9a-f]/i.test(form.evidence)||
    form.evidence.toLowerCase()===form.request.toLowerCase())return invalid();
   try{
    const result=await call(hold?'founder.hold.v1':'founder.withdraw.v1',form.request,{version:Number(form.version),evidence:form.evidence});
    if(result.requestId!==form.request||result.state!=='withdrawn'||result.version!==Number(form.version)+1)throw Error();
    return redirect(from?resume(from):path);
   }catch(err){
    if(err.message==='version conflict')return failure(409,'Reopen the latest request.');
    if(err.code==='23505')return failure(400,'Check the withdrawal evidence reference.');
    return failure(403,'Withdrawal unavailable.');
   }
  }
  if(Object.keys(form).length!==5||!['qualified','closed'].includes(form.state))return invalid();
  try{
   const result=await call('founder.presentation_transition',form.request,{state:form.state,version:Number(form.version)});
   if(result.requestId!==form.request||result.state!==form.state||result.version!==Number(form.version)+1)throw Error();
   return redirect(detail(form.request,from));
  }catch(err){
   if(err.message==='version conflict')return failure(409,'Reopen the latest request.');
   return failure(403,'Request unavailable.');
  }
 }
 if(params.has('resume')){
  const back=position(params.get('resume'));
  if(!back||params.size!==1)return invalid();
  try{
   const {total}=await call('founder.inbox.v1',null,back);
   const page=Math.min(back.page,Math.max(1,Math.ceil(total/12)));
   return redirect(path+'?view='+back.view+(page>1?'&page='+page:''));
  }catch{return failure(403,'Inbox unavailable.')}
 }
 if(from&&(!params.has('request')||params.has('view')))return invalid();
 if([...params.keys()].some(k=>!['request','page','view','from'].includes(k)||params.getAll(k).length!==1))return invalid();
 const selection=Object.fromEntries(params);
 delete selection.from;
 if(params.has('request')&&(!isId(selection.request)||params.has('view')&&selection.view!=='matches')||
  params.has('view')&&!Object.hasOwn(filters,selection.view)&&!Object.hasOwn(queues,selection.view))return invalid();
 if(params.has('page')){
  if(!/^[1-9]\d{0,5}$/.test(selection.page)||Number(selection.page)>100000)return invalid();
  selection.page=Number(selection.page);
 }
 try{
  const data=await call('founder.inbox.v1',null,selection);
  if(!data.rows.length&&(selection.request||selection.page>1))return failure(404,'Request unavailable.');
  return send(200,renderInbox(data,{...selection,from},csrf));
 }catch{return failure(403,'Inbox unavailable.')}
}
