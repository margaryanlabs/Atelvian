-- Manual draft decisions only. No delivery, contact details or external credentials.
begin;
create table atl_private.presentation_replies(
 request_id uuid not null,
 revision integer not null,
 channel text not null check(channel in ('email','whatsapp')),
 sequence integer not null check(sequence>0),
 receipt_version integer not null check(receipt_version>0),
 draft_scope text not null check(draft_scope ~ '^[0-9a-f]{64}$'),
 decision text not null check(decision in ('approve','revoke')),
 evidence_id uuid unique,
 decided_at timestamptz not null default clock_timestamp(),
 actor_id uuid not null,
 primary key(request_id,revision,channel,sequence),
 foreign key(request_id,revision) references atl_private.presentation_reviews(request_id,revision),
 check((decision='approve' and evidence_id is not null and evidence_id not in(request_id,'00000000-0000-0000-0000-000000000000'))
    or (decision='revoke' and evidence_id is null))
);
alter table atl_private.presentation_replies enable row level security;
alter table atl_private.presentation_replies force row level security;
revoke all on atl_private.presentation_replies from public;
grant select(request_id,revision,channel,sequence,receipt_version,draft_scope,decision,decided_at),insert
 on atl_private.presentation_replies to atl_commercial_executor;
create policy reply_read on atl_private.presentation_replies for select to atl_commercial_executor using(
 atl_private.meridian_is_founder() and exists(select from atl_private.presentation_requests r
 where r.request_id=presentation_replies.request_id and r.state='qualified' and r.version=presentation_replies.receipt_version));
create policy reply_append on atl_private.presentation_replies for insert to atl_commercial_executor with check(
 actor_id=atl_private.actor_id() and atl_private.meridian_is_founder() and exists(
 select from atl_private.presentation_requests r join atl_private.presentation_reviews c using(request_id)
 where r.request_id=presentation_replies.request_id and r.version=presentation_replies.receipt_version
  and r.state='qualified' and r.consent_scope='presentation_contact' and r.privacy_version='request-v1'
  and c.revision=presentation_replies.revision and c.method<>'retracted' and c.country<>'AM'
  and (presentation_replies.evidence_id is null or presentation_replies.evidence_id<>c.evidence_id)
  and not exists(select from atl_private.presentation_reviews newer where newer.request_id=r.request_id and newer.revision>c.revision)));
commit;
