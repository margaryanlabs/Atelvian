-- Attest evidence from an independent register. No transport or web write grant.
begin;
create role atl_outcome_executor nologin noinherit nobypassrls;
create role atl_outcome_writer nologin noinherit nobypassrls;
grant usage on schema atl_private to atl_outcome_executor,atl_outcome_writer;
create table atl_private.reply_outcomes(
 request_id uuid not null,revision integer not null,channel text not null,sequence integer not null,
 kind text not null check(kind in ('sent','delivered','response')),
 occurred_at timestamptz not null,recorded_at timestamptz not null default clock_timestamp(),
 recorded_by name not null default session_user,
 evidence_id uuid not null unique check(evidence_id not in(request_id,'00000000-0000-0000-0000-000000000000')),
 primary key(request_id,revision,channel,sequence,kind),
 foreign key(request_id,revision,channel,sequence)
  references atl_private.presentation_replies(request_id,revision,channel,sequence),
 check(isfinite(occurred_at) and occurred_at<=recorded_at)
);
alter table atl_private.reply_outcomes enable row level security;
alter table atl_private.reply_outcomes force row level security;
revoke all on atl_private.reply_outcomes from public;
grant select(request_id,revision,channel,sequence,kind,occurred_at) on atl_private.reply_outcomes to atl_commercial_executor;
create policy outcome_read on atl_private.reply_outcomes for select to atl_commercial_executor
 using(atl_private.meridian_is_founder() and exists(
  select from atl_private.presentation_replies r where r.request_id=reply_outcomes.request_id
   and r.revision=reply_outcomes.revision and r.channel=reply_outcomes.channel and r.sequence=reply_outcomes.sequence
   and r.decision='approve'));
grant select,insert on atl_private.reply_outcomes to atl_outcome_writer;
create policy outcome_append on atl_private.reply_outcomes to atl_outcome_writer using(true) with check(recorded_by=session_user);
grant select(request_id,state,version),update(updated_at) on atl_private.presentation_requests to atl_outcome_writer;
create policy outcome_receipt on atl_private.presentation_requests for select to atl_outcome_writer using(state='qualified');
create policy outcome_lock on atl_private.presentation_requests for update to atl_outcome_writer using(state='qualified') with check(false);
grant select(request_id,revision,method,country,evidence_id) on atl_private.presentation_reviews to atl_outcome_writer;
create policy outcome_review on atl_private.presentation_reviews for select to atl_outcome_writer using(true);
grant select(request_id,receipt_version,revision,channel,sequence,decision,draft_scope,evidence_id,decided_at)
 on atl_private.presentation_replies to atl_outcome_writer;
create policy outcome_approval on atl_private.presentation_replies for select to atl_outcome_writer using(true);
-- Managed PG17 checks EXECUTE at trigger creation. Restore the original role graph immediately.
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant atl_contact_guard to %I with inherit true, set true granted by %I',current_user,current_user);
 end if;
end $$;
create trigger outcome_hold before insert on atl_private.reply_outcomes
 for each row execute function atl_private.guard_contact_write();
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke atl_contact_guard from %I granted by %I',current_user,current_user);
 end if;
end $$;

create function atl_private.attest_reply(rid uuid,rev integer,via text,seq integer,fingerprint text,
 event_kind text,observed timestamptz,proof uuid)
returns boolean language plpgsql security definer set search_path=pg_catalog,atl_private as $$
declare v integer; a record; c record;
begin
 select version into v from atl_private.presentation_requests where request_id=rid for update;
 if not found then raise exception 'evidence unavailable' using errcode='42501'; end if;
 select revision,method,country,evidence_id into c from atl_private.presentation_reviews
  where request_id=rid order by revision desc limit 1;
 select receipt_version,sequence,decision,draft_scope,evidence_id,decided_at into a from atl_private.presentation_replies
  where request_id=rid and revision=rev and channel=via order by sequence desc limit 1;
 if not coalesce(c.revision=rev and c.method<>'retracted' and c.country<>'AM'
  and a.receipt_version=v and a.sequence=seq and a.decision='approve' and a.draft_scope=fingerprint
  and observed>=a.decided_at and observed<=clock_timestamp()
  and proof<>c.evidence_id and proof<>a.evidence_id
  and (event_kind='sent' or (event_kind in ('delivered','response') and exists(
    select from atl_private.reply_outcomes o where o.request_id=rid and o.revision=rev and o.channel=via
     and o.sequence=seq and o.kind='sent' and o.occurred_at<=observed))),false)
 then raise exception 'evidence unavailable' using errcode='42501'; end if;
 insert into atl_private.reply_outcomes(request_id,revision,channel,sequence,kind,occurred_at,evidence_id)
 values(rid,rev,via,seq,event_kind,observed,proof);
 return true;
end $$;
grant create on schema atl_private to atl_outcome_writer;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant atl_outcome_writer to %I with inherit true, set true granted by %I',current_user,current_user);
 end if;
end $$;
alter function atl_private.attest_reply(uuid,integer,text,integer,text,text,timestamptz,uuid) owner to atl_outcome_writer;
revoke create on schema atl_private from atl_outcome_writer;
revoke all on function atl_private.attest_reply(uuid,integer,text,integer,text,text,timestamptz,uuid) from public;
grant execute on function atl_private.attest_reply(uuid,integer,text,integer,text,text,timestamptz,uuid) to atl_outcome_executor;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke atl_outcome_writer from %I granted by %I',current_user,current_user);
 end if;
end $$;
commit;
