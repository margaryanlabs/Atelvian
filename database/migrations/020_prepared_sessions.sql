-- G20 operational measurement only. A run can never grant an approval.
begin;
create table atl_private.prepared_sessions (
 actor_id uuid not null default atl_private.actor_id(),
 request_key text not null default gen_random_uuid()::text,
 started_at timestamptz not null default clock_timestamp(),
 finished_at timestamptz, draft_version integer, review_scope text,
 primary key(actor_id,request_key),
 check((finished_at is null and draft_version is null and review_scope is null) or
       (finished_at is not null and finished_at>started_at and draft_version is not null and draft_version>0
        and review_scope is not null and review_scope ~ '^[a-f0-9]{64}$'))
);
alter table atl_private.prepared_sessions enable row level security;
alter table atl_private.prepared_sessions force row level security;
revoke all on atl_private.prepared_sessions from public;
grant select,insert(actor_id),update(finished_at,draft_version,review_scope)
 on atl_private.prepared_sessions to atl_foundation_executor;
create policy prepared_read on atl_private.prepared_sessions for select to atl_foundation_executor
 using(actor_id=atl_private.actor_id());
create policy prepared_begin on atl_private.prepared_sessions for insert to atl_foundation_executor
 with check(actor_id=atl_private.actor_id() and finished_at is null);
create policy prepared_finish on atl_private.prepared_sessions for update to atl_foundation_executor
 using(actor_id=atl_private.actor_id() and finished_at is null)
 with check(actor_id=atl_private.actor_id() and finished_at is not null and exists(
  select 1 from atl_private.onboarding_requests r
  where r.actor_id=prepared_sessions.actor_id and r.request_key=prepared_sessions.request_key
   and r.created_at>=prepared_sessions.started_at and atl_private.has_role(r.org_id,r.property_id,array['owner'])));
commit;
