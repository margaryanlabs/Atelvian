// One snapshot on the existing founder-only executor. No guest data,
// recipient fields, property IDs, evidence IDs or billing assumptions.
const command=`WITH receipt AS (
 SELECT r.state, r.received_at, c.method,c.country
 FROM atl_private.presentation_requests r
 LEFT JOIN LATERAL (
  SELECT method,country FROM atl_private.presentation_reviews
   WHERE request_id=r.request_id ORDER BY revision DESC LIMIT 1
 ) c ON r.state='qualified'
 WHERE r.state<>'withdrawn'
), terms AS (
 SELECT CASE WHEN state IN ('trial','active') AND expires_at<=now() THEN 'expired' ELSE state END AS status,
  expires_at FROM atl_private.entitlements
)
SELECT CASE WHEN atl_private.meridian_is_founder() THEN jsonb_build_object(
 'at',now(),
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

export function commandBridge(call){
 return (actor,property,input)=>{
  if(property!=null||Object.keys(input).length)throw Error('Invalid overview');
  return call(actor,command,[]);
 };
}

const dates=new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'});
export function renderCommand({at,requests:r,terms:t},settings=false){
 const count=n=>{
  if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid snapshot');
  return n;
 };
 const line=(title,n)=>`<div><dt>${title}</dt><dd>${count(n)}</dd></div>`;
 const open=count(r.received)+count(r.qualified)+count(r.ready)+count(r.contacted);
 const enrolled=count(t.preview)+count(t.trial)+count(t.active)+count(t.suspended)+count(t.expired);
 if(r.unchecked+r.excluded>r.qualified||t.due>t.active+t.trial||r.recent>open+r.closed)throw Error('Inconsistent snapshot');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><title>Founder Command · ATELVIAN</title>
 <link rel="stylesheet" href="/studio/inbox.css"></head><body>
 <header><span>ATELVIAN</span><a href="/studio">← Hotel studio</a></header>
 <main class="command"><p class="kicker">Founder Command · ${dates.format(new Date(at))} UTC</p>
 <h1>Commercial overview</h1>
 <nav aria-label="Founder workspace"><a href="/studio/inbox">Presentation inbox</a>
 <a href="/studio/inbox?view=repeats">Repeat enquiries</a>${settings?'<a href="/studio/platform">Platform settings</a>':''}</nav>
 <div class="brief"><section><p class="kicker">Presentation requests</p>
 <h2>${count(open)} open</h2>
 <p>${count(r.recent)} received in the last seven days. Each request counts once, including repeats. Withdrawn requests are excluded.</p>
 <dl>${line('Awaiting qualification',r.received)}${line('Qualified',r.qualified)}${line('Presentation ready',r.ready)}${line('Contact recorded',r.contacted)}${line('Closed',r.closed)}</dl>
 ${open?'<a href="/studio/inbox?view=open">Review open requests →</a>':'<p>No open requests.</p>'}
 </section><section><p class="kicker">Hotel plans</p><h2>${count(enrolled)} enrolled</h2>
 <p>${count(t.due)} trial or active ${t.due===1?'term expires':'terms expire'} in the next seven days. Each hotel counts once, under its current term.</p>
 <dl>${line('Preview',t.preview)}${line('Trial',t.trial)}${line('Active',t.active)}${line('Expired',t.expired)}${line('Suspended',t.suspended)}</dl>
 <p>Plan status does not confirm payment or publication.</p></section></div>
 <aside><h2>Qualified requests</h2><dl>${line('Property check needed',r.unchecked)}${line('Armenia · excluded from initial outreach',r.excluded)}</dl>
 <p>Review current consent and ownership before any contact. A recorded status alone does not establish delivery or a reply.</p></aside>
 </main></body></html>`;
}
