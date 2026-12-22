import {createHash} from 'node:crypto';
import {commercialTransaction} from './commercial-transaction.mjs';
import {e,hidden} from './factory-revenue-format.mjs';

const channels={email:'Email',whatsapp:'WhatsApp'};
const prompts={
 bookings:'How do guests currently reach you to request a room, and where would you like that enquiry to arrive?',
 design:'Which rooms and details of the property would you most like a guest to see first?',
 guest:'What do guests most often ask your team before or during their stay?',
 growth:'Which guest markets or seasons would you like us to focus on?'
};
export const eligible=r=>!r.held&&r.state==='qualified'&&['owner_confirmation','business_register'].includes(r.review?.method)&&
 /^[A-Z]{2}$/.test(r.review.country)&&r.review.country!=='AM';
export function replyDraft(r,channel){
 if(!Object.hasOwn(channels,channel)||!Object.hasOwn(prompts,r.goal))throw Error('Invalid draft');
 const intro='Thank you for requesting an ATELVIAN presentation for '+r.hotel_name+'.';
 const body=channel==='email'?`Hello,

${intro}

${prompts[r.goal]}

A short reply will help us tailor the presentation to your hotel.

ATELVIAN`:`Hello from ATELVIAN. ${intro} ${prompts[r.goal]}`;
 const scope=createHash('sha256').update(JSON.stringify(['reply-v1',r.request_id,r.version,r.review?.revision,
  r.review?.country,r.review?.city,channel,body])).digest('hex');
 return {body,scope};
}

export function replyInput(i){
 const {channel,decision,revision,version,sequence,scope,evidence}=i;
 const approve=decision==='approve';
 const valid=x=>Number.isInteger(x)&&x>=0&&x<2147483647;
 if(!valid(revision)||!revision||!valid(version)||!version||!valid(sequence)||
  typeof channel!=='string'||!Object.hasOwn(channels,channel)||!['approve','revoke'].includes(decision)||
  typeof scope!=='string'||!/^[a-f0-9]{64}$/.test(scope)||Object.keys(i).length!==(approve?7:6))return null;
 if(approve&&(typeof evidence!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(evidence)||!/[1-9a-f]/i.test(evidence)))return null;
 if(!approve&&!sequence)return null;
 return {channel,decision,revision,version,sequence,scope,evidence:approve?evidence:null};
}

export function replyBridge(pool,id){
 return (actor,request,input)=>{
  const u=id(actor.userId),rid=id(request),i=replyInput(input);
  if(!i||i.evidence?.toLowerCase()===rid.toLowerCase())throw Error('Invalid decision');
  return commercialTransaction(pool,'commercial',async c=>{
   await c.query("SELECT set_config('atelvian.actor_id', $1, true)",[u]);
   // Match the lock order used by property checks and receipt transitions.
   const {rows:[row]}=await c.query(`SELECT request_id,hotel_name,goal,state,version,atl_private.contact_held(request_id) AS held FROM atl_private.presentation_requests
    WHERE request_id=$1 AND consent_scope='presentation_contact' AND privacy_version='request-v1' FOR UPDATE`,[rid]);
   if(!row)throw Error('Access denied');
   const conflict=()=>{throw Error('version conflict')};
   row.review=(await c.query(`SELECT revision,country,city,method FROM atl_private.presentation_reviews
    WHERE request_id=$1 ORDER BY revision DESC LIMIT 1`,[rid])).rows[0];
   if(row.version!==i.version||!eligible(row)||row.review.revision!==i.revision||replyDraft(row,i.channel).scope!==i.scope)conflict();
   const {rows:[last]}=await c.query(`SELECT sequence,decision,draft_scope FROM atl_private.presentation_replies
    WHERE request_id=$1 AND revision=$2 AND channel=$3 ORDER BY sequence DESC LIMIT 1`,[rid,i.revision,i.channel]);
   const current=last?.decision==='approve'&&last.draft_scope===i.scope;
   if((last?.sequence??0)!==i.sequence||current!==(i.decision==='revoke'))conflict();
   await c.query(`INSERT INTO atl_private.presentation_replies
    (request_id,revision,channel,sequence,receipt_version,draft_scope,decision,evidence_id,actor_id)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,atl_private.actor_id())`,
    [rid,i.revision,i.channel,i.sequence+1,row.version,i.scope,i.decision,i.evidence]);
   return {requestId:rid,sequence:i.sequence+1,channel:i.channel,decision:i.decision};
  });
 };
}

export function channelEvidence(rows,date){
 if(!rows?.length)return '';
 const cards=rows.map(({channel,sequence,sent,delivered,response})=>{
  if(!Object.hasOwn(channels,channel)||!Number.isSafeInteger(sequence)||sequence<1||
   (!sent&&(delivered||response)))throw Error('Invalid channel record');
  const fact=(label,time)=>`<div><dt>${label}</dt><dd>${time?date(time):'No record'}</dd></div>`;
  return `<section><h3>${channels[channel]} · Approval ${sequence}</h3>
   <dl>${fact('Sent',sent)}${fact('Delivered',delivered)}${fact('Response',response)}</dl></section>`;
 }).join('');
 return `<div class="channel-records">${cards}
 <p class="note">Missing records do not prove a message failed. Check the independent register before any further contact.</p></div>`;
}

function outcomeHistory(rows,date){
 if(!rows?.length)return '';
 const labels={sent:'Sent',delivered:'Delivered',response:'Response received'};
 const items=rows.map(({channel,sequence,kind,at})=>{
  if(!Object.hasOwn(channels,channel)||!Object.hasOwn(labels,kind)||!Number.isSafeInteger(sequence)||sequence<1)
   throw Error('Invalid evidence record');
  return `<li><strong>${labels[kind]}</strong> · ${channels[channel]} · Approval ${sequence}<br><time>${date(at)}</time></li>`;
 }).join('');
 return `<section class="outcomes"><p class="kicker">Contact history</p>
 <h3>Reported by the evidence custodian</h3><ol>${items}</ol>
 <p>Up to 24 recent events for this property check. Each event requires separate evidence. Approval numbers refer to earlier decisions on each channel.</p></section>`;
}

export function responseDraft(r,csrf,date,action='/studio/inbox'){
 if(r.held||r.state!=='qualified'||r.review?.country==='AM'||r.review?.method==='retracted')return '';
 const checked=eligible(r);
 const history=checked?channelEvidence(r.review.channels,date)+outcomeHistory(r.review.outcomes,date):'';
 return history+(checked?Object.keys(channels):['email']).map(channel=>{
  const {body,scope}=replyDraft(r,channel);
  const last=r.review?.replies?.[channel];
  const approved=last?.decision==='approve'&&last.scope===scope;
  const name=channels[channel];
  return `<details class="draft"><summary>${channel==='email'?'Review a reply draft':'Review a WhatsApp draft'}</summary>
  <p>Source · Presentation form · Contact request v1</p>
  <p>${channel==='whatsapp'?'The form gives no WhatsApp permission. Verify a separate opt-in for this recipient.':'Verify the recipient and contact permission before approval.'} Studio does not send messages.</p>
  <label>Draft ${name}<textarea rows="${channel==='email'?10:5}" readonly>${e(body)}</textarea></label>
  ${checked?`${last?`<p class="reply-status">${approved?'Approved for manual review':last.decision==='revoke'?'Approval revoked':'Draft changed'} · ${date(last.at)}</p>`:''}
  <form class="reply" method="post" action="${e(action)}">
  ${hidden('csrf',csrf)}${hidden('request',r.request_id)}${hidden('version',r.version)}${hidden('revision',r.review.revision)}
  ${hidden('scope',scope)}${hidden('sequence',last?.sequence??0)}${hidden('channel',channel)}
  ${approved?'':`<label>Channel permission evidence ID<input required autocomplete="off" name="evidence" minlength="36" maxlength="36"></label>`}
  <label class="agree"><input type="checkbox" required name="confirm" value="yes">${approved?'Withdraw approval for this wording.':'I verified this recipient, permission for '+name+', the exact wording and any contact restrictions.'}</label>
  <button name="decision" value="${approved?'revoke':'approve'}">${approved?'Revoke approval':'Approve draft'}</button></form>`:
  '<p>Record a property check to review this wording for approval.</p>'}</details>`;
 }).join('');
}
