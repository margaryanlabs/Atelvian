import {queues,channelFacts,missingOutcome,ownerDeadlines} from './founder-inbox.mjs';
// One snapshot on the existing founder-only executor. No guest data,
// recipient fields, property IDs, evidence IDs or billing assumptions.
const contactCounts=`
 'contact',(select jsonb_build_object(
  'held',count(*) filter(where held),
  'checked',count(*) filter(where not held and country<>'AM' and method<>'retracted'),
  'sent',count(*) filter(where facts.sent),
  'delivered',count(*) filter(where facts.delivered),
  'response',count(*) filter(where facts.response)
 ) from receipt r
 left join lateral (
  select bool_or(kind='sent') as sent,bool_or(kind='delivered') as delivered,bool_or(kind='response') as response
  from atl_private.reply_outcomes where request_id=r.request_id and revision=r.revision
 ) facts on not r.held and r.country<>'AM' and r.method<>'retracted'
 where r.state='qualified'),
 'work',(select jsonb_build_object(
  'evidence',count(*) filter(where exists (select 1 from (${channelFacts}) f where ${missingOutcome})),
  'handoffs',count(d.deadline),
  ${Object.entries(ownerDeadlines).map(([key,condition])=>`'${key}',count(*) filter(where ${condition})`).join(',\n  ')},
  'followup',count(*) filter(where d.deadline is null and exists (
   select 1 from atl_private.reply_outcomes o
   where o.request_id=c.request_id and o.revision=c.revision and kind='response'))
 ) from receipt c
 left join (select request_id,revision,expires_at as deadline,revoked_at as removed_at,approved_at,withdrawn_at
  from atl_private.presentation_handoffs) d using(request_id,revision)
 where c.state='qualified' and not c.held and c.country<>'AM' and c.method<>'retracted'),`;

const command=extended=>`WITH receipt AS MATERIALIZED (
 SELECT r.state, r.received_at, c.method,c.country
 ${extended?",r.request_id,c.revision,case when r.state='qualified' then atl_private.contact_held(r.request_id) end as held":''}
 FROM atl_private.presentation_requests r
 LEFT JOIN LATERAL (
  SELECT method,country,revision FROM atl_private.presentation_reviews
   WHERE request_id=r.request_id ORDER BY revision DESC LIMIT 1
 ) c ON r.state='qualified'
 WHERE r.state<>'withdrawn'
), terms AS (
 SELECT CASE WHEN state IN ('trial','active') AND expires_at<=now() THEN 'expired' ELSE state END AS status,
  expires_at FROM atl_private.entitlements
)
SELECT CASE WHEN atl_private.meridian_is_founder() THEN jsonb_build_object(
 'at',now(),${extended?contactCounts:''}
 'requests',(select jsonb_build_object(
  'received',count(*) filter(where state='received'),
  'qualified',count(*) filter(where state='qualified'),
  'ready',count(*) filter(where state='presentation_ready'),
  'contacted',count(*) filter(where state='contacted'),
  'closed',count(*) filter(where state='closed'),
  'unchecked',count(*) filter(where state='qualified' and (method is null or method='retracted')),
  'excluded',count(*) filter(where state='qualified' and country='AM'),
  'recent',count(*) filter(where received_at>now()-interval '168 hours' and received_at<=now())
 ) from receipt),
 'terms',(select jsonb_build_object(
  'preview',count(*) filter(where status='preview'),
  'trial',count(*) filter(where status='trial'),
  'active',count(*) filter(where status='active'),
  'suspended',count(*) filter(where status='suspended'),
  'expired',count(*) filter(where status='expired'),
  'due',count(*) filter(where status in ('active','trial') and expires_at<=now()+interval '168 hours')
 ) from terms)
) END AS result`;

export function commandBridge(call,extended=false){
 const query=command(extended);
 return (actor,property,input)=>{
  if(property!=null||Object.keys(input).length)throw Error('Invalid overview');
  return call(actor,query,[]);
 };
}

// Keep portfolio totals anonymous. Only return positions in the operator's
// supplied list for matching terms, with both views read at the same instant.
const deadlineQuery=`WITH due AS MATERIALIZED (
 SELECT state,expires_at,(expires_at AT TIME ZONE 'UTC')::date AS day,
  array_position($1::uuid[],property_id) AS position
 FROM atl_private.entitlements
 WHERE state IN ('trial','active') AND expires_at>now() AND expires_at<=now()+interval '168 hours'
), calendar AS (
 SELECT day,count(*) FILTER(WHERE state='trial') AS trial,count(*) FILTER(WHERE state='active') AS active
 FROM due GROUP BY day
)
SELECT CASE WHEN atl_private.meridian_is_founder() THEN jsonb_build_object(
 'at',now(),'until',now()+interval '168 hours',
 'days',coalesce((SELECT jsonb_agg(calendar ORDER BY day) FROM calendar),'[]'),
 'matches',coalesce((SELECT jsonb_agg(jsonb_build_object('position',position,'state',state,'expires',expires_at)
   ORDER BY expires_at,position) FROM due WHERE position IS NOT NULL),'[]')
) END AS result`;

// Suspensions remain a separate owner decision even after the scheduled end.
const inactiveQuery=`WITH inactive AS MATERIALIZED (
 SELECT state,expires_at,array_position($1::uuid[],property_id) AS position
 FROM atl_private.entitlements
 WHERE state='suspended' OR (state IN ('trial','active') AND expires_at<=now())
)
SELECT CASE WHEN atl_private.meridian_is_founder() THEN jsonb_build_object(
 'at',now(),'trial',count(*) filter(where state='trial'),'active',count(*) filter(where state='active'),
 'suspended',count(*) filter(where state='suspended'),
 'matches',coalesce(jsonb_agg(jsonb_build_object('position',position,'state',state,'expires',expires_at)
  ORDER BY position) filter(where position is not null),'[]')
) END AS result FROM inactive`;

export function deadlinesBridge(call,id,inactive=false){
 return (actor,property,input)=>{
  if(property!=null||Object.keys(input).length!==1||!Array.isArray(input.properties)||input.properties.length>20)
   throw Error('Invalid deadline check');
  const properties=Array.from(input.properties,p=>id(p).toLowerCase());
  if(new Set(properties).size!==properties.length)throw Error('Duplicate property');
  return call(actor,inactive?inactiveQuery:deadlineQuery,[properties]);
 };
}

const dates=new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'});
export function renderCommand({at,requests:r,terms:t,contact:c,work},settings=false){
 const count=n=>{
  if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid snapshot');
  return n;
 };
 const line=(title,n)=>`<div><dt>${title}</dt><dd>${count(n)}</dd></div>`;
 const open=count(r.received)+count(r.qualified)+count(r.ready)+count(r.contacted);
 const enrolled=count(t.preview)+count(t.trial)+count(t.active)+count(t.suspended)+count(t.expired);
 if(r.unchecked+r.excluded>r.qualified||t.due>t.active+t.trial||r.recent>open+r.closed)throw Error('Inconsistent snapshot');
 if(work!==undefined){
  const decisions=count(work.awaiting)+count(work.approved)+count(work.withdrawals);
  if(decisions+count(work.expired)+count(work.removed)!==work.handoffs||count(work.due)>decisions)
   throw Error('Inconsistent proposal counts');
  if(!c||count(work.evidence)>c.sent||count(work.handoffs)>c.checked||
   count(work.followup)>c.response||work.followup+work.handoffs>c.checked)throw Error('Inconsistent work counts');
 }
 let evidence='';
 if(c!==undefined){
  if(count(c.held)+count(c.checked)>r.qualified||c.checked>r.qualified-r.unchecked-r.excluded||count(c.sent)>c.checked||
   count(c.delivered)>c.sent||count(c.response)>c.sent)throw Error('Inconsistent evidence');
  evidence=`<div class="brief evidence"><section><p class="kicker">Current property checks</p>
  <h2>${c.checked} reviewed</h2>
  <p>Qualified requests with a current check outside Armenia and no address hold. Verify contact permission separately.</p>
  <dl>${line('On hold · all qualified requests',c.held)}</dl>
  <p>A hold may overlap with a missing check or a geographic exclusion.</p></section>
  <section><p class="kicker">Custodian reports</p><h2>Contact history</h2>
  <dl>${line('Sent',c.sent)}${line('Delivered',c.delivered)}${line('Response received',c.response)}</dl>
  <p>Each reviewed request counts once per event type across channels. A response can be recorded without delivery evidence.</p></section></div>`;
 }
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><title>Founder Command · ATELVIAN</title>
 <link rel="stylesheet" href="/studio/inbox.css"></head><body>
 <header><span>ATELVIAN</span><a href="/studio">← Hotel studio</a></header>
 <main class="command"><p class="kicker">Founder Command · ${dates.format(new Date(at))} UTC</p>
 <h1>Commercial overview</h1>
 <nav aria-label="Founder workspace"><a href="/studio#portfolio">Hotel portfolio</a><a href="/studio#create">Create a hotel</a><a href="/studio/inbox">Presentation inbox</a>
 <a href="/studio/inbox?view=repeats">Repeat enquiries</a>${settings?'<a href="/studio/platform">Platform settings</a>':''}</nav>
 <div class="command-register">
 <a href="/studio/inbox?view=open"><span>Open requests</span><strong>${count(open)}</strong></a>
 <a href="/studio/inbox?view=qualify"><span>Awaiting qualification</span><strong>${count(r.received)}</strong></a>
 <a href="#hotel-plans"><span>Enrolled hotels</span><strong>${count(enrolled)}</strong></a>
 </div>
 <section class="next-actions"><h2>Work by stage</h2>
 <div>${Object.entries(queues).map(([key,name])=>{
  const size={qualify:r.received,verify:r.unchecked,reviewed:c?.checked,replies:c?.response,holds:c?.held,
   evidence:work?.evidence,handoffs:work?.handoffs,followup:work?.followup,due:work?.due,expired:work?.expired,removed:work?.removed,
   awaiting:work?.awaiting,approved:work?.approved,withdrawals:work?.withdrawals}[key];
  return `<a href="/studio/inbox?view=${key}"><span>${name}</span><strong>${size===undefined?'Review':count(size)} →</strong></a>`;
 }).join('')}</div><p>Possible matches group requests by hotel. Other stages list individual requests. Each request counts once per stage, even across channels. Stages may overlap. Owner decisions include removed and expired links. The three proposal queues cover the remaining links. Recheck access in Studio before onboarding.</p></section>
 <div class="brief"><section><p class="kicker">Presentation requests</p>
 <h2>${count(open)} open</h2>
 <p>${count(r.recent)} received in the last seven days. Each request counts once, including repeats. Withdrawn requests are excluded.</p>
 <dl>${line('Awaiting qualification',r.received)}${line('Qualified',r.qualified)}${line('Presentation ready',r.ready)}${line('Contact recorded',r.contacted)}${line('Closed',r.closed)}</dl>
 ${open?'<a href="/studio/inbox?view=open">Review open requests →</a>':'<p>No open requests.</p>'}
 </section><section id="hotel-plans"><p class="kicker">Hotel plans</p><h2>${count(enrolled)} enrolled</h2>
 <p>${count(t.due)} trial or active ${t.due===1?'term expires':'terms expire'} in the next seven days. Each hotel counts once, under its current term.</p>
 <dl>${line('Preview',t.preview)}${line('Trial',t.trial)}${line('Active',t.active)}${line('Expired',t.expired)}${line('Suspended',t.suspended)}</dl>
 ${settings?'<a href="/studio/platform?deadlines=week">Review upcoming deadlines →</a><a href="/studio/platform?deadlines=inactive">Review inactive terms →</a>':''}
 <p>Plan status does not confirm payment or publication.</p></section></div>
 <aside><h2>Qualified requests</h2><dl>${line('Property check needed',r.unchecked)}${line('Armenia · excluded from initial outreach',r.excluded)}</dl>
 <p>Review current consent and ownership before any contact. A recorded status alone does not establish delivery or a reply.</p></aside>${evidence}
 </main></body></html>`;
}
