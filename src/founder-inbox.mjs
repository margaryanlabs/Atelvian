export const queues=Object.freeze({
 matches:'Possible hotel matches',qualify:'Awaiting qualification',verify:'Verify properties',reviewed:'Reviewed requests',
 evidence:'Incomplete contact records',replies:'Responses received',handoffs:'Owner decisions',holds:'Contact holds',
 followup:'Responses awaiting owner decision',due:'Owner deadlines within 48 hours',
 awaiting:'Proposals awaiting a decision',approved:'Recorded proposal approvals',withdrawals:'Withdrawn proposal approvals',
 expired:'Past owner deadlines',removed:'Removed owner links'
});

// Resolve the last decision before filtering revocations. The limited history
// shown on a receipt cannot stand in for a check of the exact approval.
export const channelFacts=`SELECT a.channel,a.sequence,o.sent,o.delivered,o.response
 FROM (
  SELECT DISTINCT ON (channel) channel,sequence,decision
  FROM atl_private.presentation_replies
  WHERE request_id=c.request_id AND revision=c.revision
  ORDER BY channel,sequence DESC
 ) a CROSS JOIN LATERAL (
  SELECT max(occurred_at) FILTER (WHERE kind='sent') AS sent,
   max(occurred_at) FILTER (WHERE kind='delivered') AS delivered,
   max(occurred_at) FILTER (WHERE kind='response') AS response
  FROM atl_private.reply_outcomes
  WHERE request_id=c.request_id AND revision=c.revision AND channel=a.channel AND sequence=a.sequence
 ) o WHERE a.decision='approve'`;

export const missingOutcome='f.sent IS NOT NULL AND (f.delivered IS NULL OR f.response IS NULL)';
// This is evidence from the latest qualifying review. Only the owner can
// recheck the separate G19 grant and release in the private Studio.
const unexpired='d.removed_at IS NULL AND d.deadline>statement_timestamp()';
export const ownerDeadlines=Object.freeze({
 awaiting:unexpired+' AND d.approved_at IS NULL',
 approved:unexpired+' AND d.approved_at IS NOT NULL AND d.withdrawn_at IS NULL',
 withdrawals:unexpired+' AND d.withdrawn_at IS NOT NULL',
 due:unexpired+" AND d.deadline<=statement_timestamp()+interval '48 hours'",
 expired:'d.removed_at IS NULL AND d.deadline<=statement_timestamp()',
 removed:'d.removed_at IS NOT NULL'
});

// The normalized key never leaves the commercial executor. Group before paging,
// keeping each receipt, consent record, goal and transition independent.
const query=`WITH source AS MATERIALIZED (
 SELECT request_id,hotel_name,size,goal,state,version,received_at,
  lower(regexp_replace(btrim(hotel_name),'[[:space:]]+',' ','g')) AS hotel_key,
  lower(btrim(email)) AS mailbox
 FROM atl_private.presentation_requests WHERE state<>'withdrawn'
), ranked AS (
 SELECT *,count(*) OVER family AS copies,
  count(*) FILTER (WHERE state<>'closed') OVER family AS active,
  row_number() OVER (family ORDER BY (state='closed'),received_at DESC,request_id) AS position
 FROM source WINDOW family AS (PARTITION BY hotel_key,mailbox)
), cases AS MATERIALIZED (
 SELECT * FROM ranked WHERE position=1
), selection AS MATERIALIZED (
 SELECT r.request_id,hotel_name,size,goal,state,version,received_at,copies,active,d.deadline,d.removed_at,d.approved_at,d.withdrawn_at,g.incomplete
 FROM ranked r
 LEFT JOIN LATERAL (
  SELECT request_id,method,country,revision FROM atl_private.presentation_reviews
   WHERE request_id=r.request_id ORDER BY revision DESC LIMIT 1
 ) c ON r.state='qualified' AND $2::text IN ('verify','reviewed','evidence','replies','handoffs','followup','due','expired','removed','awaiting','approved','withdrawals')
 LEFT JOIN LATERAL (
  SELECT expires_at AS deadline,revoked_at AS removed_at,approved_at,withdrawn_at FROM atl_private.presentation_handoffs
  WHERE request_id=r.request_id AND revision=c.revision
 ) d ON $2 IN ('handoffs','followup','due','expired','removed','awaiting','approved','withdrawals')
 LEFT JOIN LATERAL (
  SELECT jsonb_agg(f ORDER BY f.channel) AS incomplete
  FROM (${channelFacts}) f
  WHERE $2='evidence' AND ${missingOutcome}
 ) g ON $2='evidence'
 WHERE CASE WHEN $1::uuid IS NOT NULL THEN EXISTS(
  SELECT 1 FROM source s WHERE s.request_id=$1 AND (r.hotel_key,r.mailbox)=(s.hotel_key,s.mailbox))
 WHEN $2='qualify' THEN r.state='received'
 WHEN $2='verify' THEN r.state='qualified' AND (c.method IS NULL OR c.method='retracted')
 WHEN $2='holds' THEN r.state='qualified' AND atl_private.contact_held(r.request_id)
 WHEN $2 IN ('reviewed','evidence','replies','handoffs','followup','due','expired','removed','awaiting','approved','withdrawals') THEN
  r.state='qualified' AND c.method<>'retracted' AND c.country<>'AM' AND NOT atl_private.contact_held(r.request_id)
  AND CASE $2
  WHEN 'evidence' THEN g.incomplete IS NOT NULL
  ${Object.entries(ownerDeadlines).map(([key,condition])=>`WHEN '${key}' THEN ${condition}`).join('\n  ')}
  WHEN 'followup' THEN d.deadline IS NULL AND EXISTS (
   SELECT 1 FROM atl_private.reply_outcomes o WHERE o.request_id=r.request_id AND o.revision=c.revision AND kind='response'
  )
  WHEN 'replies' THEN EXISTS (
   SELECT 1 FROM atl_private.reply_outcomes o WHERE o.request_id=r.request_id AND o.revision=c.revision AND kind='response'
  ) WHEN 'handoffs' THEN EXISTS (
   SELECT 1 FROM atl_private.presentation_handoffs h WHERE h.request_id=r.request_id AND h.revision=c.revision
  ) ELSE true END
 ELSE position=1 AND CASE $2::text WHEN 'open' THEN active>0 WHEN 'closed' THEN active=0 ELSE copies>1 END END
), slice AS (
 SELECT *,atl_private.contact_held(s.request_id) AS held,CASE WHEN $1 IS NOT NULL THEN (
   SELECT jsonb_agg(jsonb_build_object('state',e.state,'at',e.created_at) ORDER BY e.version)
   FROM atl_private.presentation_events e WHERE e.request_id=s.request_id
 ) END AS history,
 CASE WHEN $1 IS NOT NULL AND s.state='qualified' AND NOT atl_private.contact_held(s.request_id) THEN (
  SELECT jsonb_build_object('method',c.method,'revision',c.revision,'country',c.country,'city',c.city,'at',c.reviewed_at,
   'channels',(SELECT jsonb_agg(f ORDER BY f.channel) FROM (${channelFacts}) f),
   'outcomes',(SELECT jsonb_agg(to_jsonb(facts) ORDER BY facts.at DESC,facts.sequence DESC,facts.channel,facts.kind)
    FROM (SELECT channel,sequence,kind,occurred_at AS at FROM atl_private.reply_outcomes
     WHERE request_id=c.request_id AND revision=c.revision
     ORDER BY occurred_at DESC,sequence DESC,channel,kind LIMIT 24) facts),
   'replies',(SELECT jsonb_object_agg(latest.channel,jsonb_build_object('sequence',latest.sequence,
     'decision',latest.decision,'scope',latest.draft_scope,'at',latest.decided_at))
    FROM (SELECT DISTINCT ON (channel) channel,sequence,decision,draft_scope,decided_at
     FROM atl_private.presentation_replies WHERE request_id=c.request_id AND revision=c.revision
     ORDER BY channel,sequence DESC) latest),
   'decision',(SELECT jsonb_build_object('linked',h.linked_at,'revoked',h.revoked_at,'expires',h.expires_at,
     'expired',h.expires_at<=statement_timestamp(),'approved',h.approved_at,'withdrawn',h.withdrawn_at)
    FROM atl_private.presentation_handoffs h WHERE h.request_id=c.request_id AND h.revision=c.revision))
  FROM atl_private.presentation_reviews c WHERE c.request_id=s.request_id ORDER BY revision DESC LIMIT 1
 ) END AS review FROM selection s ORDER BY (request_id=$1) DESC,CASE WHEN $2 IN ('due','awaiting','approved') THEN deadline END ASC,received_at DESC,request_id LIMIT 12 OFFSET $3::integer
)
SELECT CASE WHEN atl_private.meridian_is_founder() THEN jsonb_build_object(
 'open',(SELECT count(*) FROM cases WHERE active>0),
 'closed',(SELECT count(*) FROM cases WHERE active=0),
 'repeats',(SELECT count(*) FROM cases WHERE copies>1),
 'total',(SELECT count(*) FROM selection),
 'rows',coalesce((SELECT jsonb_agg(to_jsonb(slice) ORDER BY (request_id=$1) DESC,CASE WHEN $2 IN ('due','awaiting','approved') THEN deadline END ASC,received_at DESC,request_id) FROM slice),'[]'::jsonb)
) END AS result`;

export function inboxBridge(call,id){
 return (actor,input={})=>{
  if(Object.keys(input).length===1&&input.probe===true)
   return call(actor,'SELECT atl_private.meridian_is_founder() AS result',[]);
  const {page=1,view='open',request}=input;
  if(!Number.isInteger(page)||page<1||page>100000||typeof view!=='string'||
   !['open','closed','repeats'].includes(view)&&!Object.hasOwn(queues,view)||
   Object.keys(input).some(k=>!['page','view','request'].includes(k))||
   Object.hasOwn(input,'request')&&(Object.hasOwn(input,'view')&&view!=='matches'||typeof request!=='string'))throw Error('Invalid inbox view');
  if(view==='matches')return call(actor,matches,[request===undefined?null:id(request),(page-1)*12]);
  return call(actor,query,[request===undefined?null:id(request),view,(page-1)*12]);
 };
}

// Only the current check can qualify a receipt. Keep mailbox comparison,
// grouping keys and proof references inside the founder's RLS snapshot.
const matches=`WITH checked AS MATERIALIZED (
 SELECT r.request_id,r.hotel_name,r.size,r.goal,r.received_at,c.country,c.city,c.method,c.reviewed_at,
  lower(btrim(regexp_replace(normalize(r.hotel_name),'[[:space:]]+',' ','g'))) AS hotel_key,
  lower(btrim(regexp_replace(normalize(c.city),'[[:space:]]+',' ','g'))) AS city_key,
  lower(btrim(r.email)) AS mailbox
 FROM atl_private.presentation_requests r
 CROSS JOIN LATERAL (
  SELECT country,city,method,reviewed_at FROM atl_private.presentation_reviews
  WHERE request_id=r.request_id ORDER BY revision DESC LIMIT 1
 ) c
 WHERE r.state='qualified' AND c.method<>'retracted' AND c.country<>'AM'
  AND NOT atl_private.contact_held(r.request_id)
), ranked AS (
 SELECT *,count(*) OVER place AS receipts,
  min(mailbox) OVER place <> max(mailbox) OVER place AS multiple,
  row_number() OVER (place ORDER BY received_at DESC,request_id) AS position
 FROM checked WINDOW place AS (PARTITION BY hotel_key,country,city_key)
), selection AS MATERIALIZED (
 SELECT request_id,hotel_name,received_at,country,city,receipts,
  CASE WHEN $1::uuid IS NOT NULL THEN jsonb_build_object(
   'goal',goal,'size',size,'method',method,'at',reviewed_at) END AS check_info
 FROM ranked r WHERE multiple AND hotel_key<>'' AND city_key<>'' AND
 CASE WHEN $1 IS NULL THEN position=1 ELSE EXISTS(
  SELECT 1 FROM checked a WHERE a.request_id=$1 AND
  (r.hotel_key,r.country,r.city_key)=(a.hotel_key,a.country,a.city_key)
 ) END
), slice AS (
 SELECT * FROM selection ORDER BY received_at DESC,request_id LIMIT 12 OFFSET $2::integer
)
SELECT CASE WHEN atl_private.meridian_is_founder() THEN jsonb_build_object(
 'total',(SELECT count(*) FROM selection),
 'rows',coalesce((SELECT jsonb_agg(to_jsonb(slice) ORDER BY received_at DESC,request_id) FROM slice),'[]'::jsonb)
) END AS result`;
