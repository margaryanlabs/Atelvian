-- SOV-22 / 24. A verified withdrawal applies to ONE receipt. No automatic erasure.
begin;
create table atl_private.presentation_withdrawals(
 request_id uuid primary key, version integer not null,
 evidence_id uuid unique not null check(evidence_id not in(request_id,'00000000-0000-0000-0000-000000000000')),
 foreign key(request_id,version) references atl_private.presentation_events(request_id,version)
);
alter table atl_private.presentation_withdrawals enable row level security;
alter table atl_private.presentation_withdrawals force row level security;
revoke all on atl_private.presentation_withdrawals from public;
grant insert on atl_private.presentation_withdrawals to atl_commercial_executor;
create policy record_withdrawal on atl_private.presentation_withdrawals for insert to atl_commercial_executor
 with check(atl_private.meridian_is_founder() and exists(
  select from atl_private.presentation_events e where e.request_id=presentation_withdrawals.request_id
   and e.version=presentation_withdrawals.version and e.actor_id=atl_private.actor_id() and e.state='withdrawn'));

create function atl_private.sovereign_withdraw(rid uuid,v integer,proof uuid)
returns jsonb language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare receipt jsonb;
begin
 receipt:=atl_private.sovereign_transition(rid,v,'withdrawn');
 insert into atl_private.presentation_withdrawals(request_id,version,evidence_id) values(rid,v+1,proof);
 return receipt;
end $$;
revoke all on function atl_private.sovereign_withdraw(uuid,integer,uuid) from public;
grant execute on function atl_private.sovereign_withdraw(uuid,integer,uuid) to atl_commercial_executor;

-- Preserve the receipt and its replay guard. Only a separate custodian can
-- clear identifying form fields after an independently authorized decision.
create role atl_privacy_executor nologin noinherit nobypassrls;
create role atl_privacy_guard nologin noinherit nobypassrls;
grant usage on schema atl_private to atl_privacy_executor,atl_privacy_guard;
alter table atl_private.presentation_requests
 alter column contact_name drop not null, alter column email drop not null, alter column hotel_name drop not null,
 add column cleared_at timestamptz, add column clearance_id uuid unique,
 add column cleared_by name,
 add constraint presentation_contact_integrity check(
  (contact_name is not null and email is not null and hotel_name is not null and cleared_at is null and clearance_id is null and cleared_by is null)
  or (state='withdrawn' and contact_name is null and email is null and hotel_name is null and cleared_at is not null
      and cleared_by is not null and clearance_id is not null and clearance_id not in(request_id,'00000000-0000-0000-0000-000000000000')));
grant select(request_id,state,version,cleared_at),update(contact_name,email,hotel_name,cleared_at,clearance_id,cleared_by)
 on atl_private.presentation_requests to atl_privacy_guard;
create policy privacy_scope on atl_private.presentation_requests for select to atl_privacy_guard using(state='withdrawn');
create policy privacy_clear on atl_private.presentation_requests for update to atl_privacy_guard
 using(state='withdrawn' and cleared_at is null) with check(state='withdrawn' and cleared_at is not null);
create function atl_private.clear_withdrawn_contact(rid uuid,v integer,authority uuid)
returns boolean language plpgsql security definer set search_path=pg_catalog,atl_private as $$
begin
 update atl_private.presentation_requests set contact_name=null,email=null,hotel_name=null,
  cleared_at=clock_timestamp(),clearance_id=authority,cleared_by=session_user
 where request_id=rid and version=v and state='withdrawn' and cleared_at is null;
 return found;
end $$;
grant create on schema atl_private to atl_privacy_guard;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant atl_privacy_guard to %I with inherit true, set true granted by %I',current_user,current_user);
 end if;
end $$;
alter function atl_private.clear_withdrawn_contact(uuid,integer,uuid) owner to atl_privacy_guard;
revoke create on schema atl_private from atl_privacy_guard;
revoke all on function atl_private.clear_withdrawn_contact(uuid,integer,uuid) from public;
grant execute on function atl_private.clear_withdrawn_contact(uuid,integer,uuid) to atl_privacy_executor;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke atl_privacy_guard from %I granted by %I',current_user,current_user);
 end if;
end $$;
commit;
