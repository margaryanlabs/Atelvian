-- An independently verified objection is stronger than a receipt withdrawal.
begin;
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create role atl_contact_guard nologin noinherit nobypassrls;
grant usage on schema atl_private,extensions to atl_contact_guard;
grant execute on function extensions.hmac(bytea,bytea,text) to atl_contact_guard;
alter table atl_private.presentation_withdrawals
 add column scope text not null default 'receipt' check(scope in ('receipt','mailbox'));
create table atl_private.contact_key(
 singleton boolean primary key default true check(singleton),
 secret bytea not null check(octet_length(secret)=32)
);
insert into atl_private.contact_key(secret) values(extensions.gen_random_bytes(32));
create table atl_private.contact_holds(
 request_id uuid primary key references atl_private.presentation_withdrawals,
 tag bytea not null check(octet_length(tag)=32)
);
create index contact_hold_lookup on atl_private.contact_holds(tag);
alter table atl_private.contact_key enable row level security;
alter table atl_private.contact_key force row level security;
alter table atl_private.contact_holds enable row level security;
alter table atl_private.contact_holds force row level security;
revoke all on atl_private.contact_key,atl_private.contact_holds from public;
grant select on atl_private.contact_key to atl_contact_guard;
grant select,insert on atl_private.contact_holds to atl_contact_guard;
grant select(request_id,email) on atl_private.presentation_requests to atl_contact_guard;
create policy guard_key on atl_private.contact_key for select to atl_contact_guard using(true);
create policy guard_holds on atl_private.contact_holds to atl_contact_guard using(true) with check(true);
create policy guard_address on atl_private.presentation_requests for select to atl_contact_guard using(true);

create function atl_private.contact_tag(rid uuid) returns bytea
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare k bytea; result bytea;
begin
 select secret into strict k from atl_private.contact_key;
 select extensions.hmac(convert_to(lower(btrim(email)),'UTF8'),k,'sha256')
 into result from atl_private.presentation_requests where request_id=rid;
 return result;
end $$;
revoke all on function atl_private.contact_tag(uuid) from public;
grant execute on function atl_private.contact_tag(uuid) to atl_contact_guard;

create function atl_private.link_held(rid uuid) returns boolean
language plpgsql security definer set search_path=pg_catalog,atl_private as $$
declare t bytea:=atl_private.contact_tag(rid);
begin
 return t is null or exists(select from atl_private.contact_holds where tag=t);
end $$;

grant select(user_id,enabled) on atl_private.commercial_founders to atl_contact_guard;
grant execute on function atl_private.actor_id(),atl_private.meridian_is_founder() to atl_contact_guard;
create policy contact_founder on atl_private.commercial_founders for select to atl_contact_guard
 using(user_id=atl_private.actor_id() and enabled);
create function atl_private.contact_held(rid uuid) returns boolean
language plpgsql security definer set search_path=pg_catalog,atl_private as $$
begin
 if not atl_private.meridian_is_founder() then raise exception 'access denied' using errcode='42501'; end if;
 return atl_private.link_held(rid);
end $$;

-- Serialize a verified objection with decisions on any receipt for that address.
create function atl_private.guard_contact_write() returns trigger
language plpgsql security definer set search_path=pg_catalog,atl_private as $$
declare t bytea:=atl_private.contact_tag(new.request_id);
begin
 if t is null or current_setting('transaction_isolation')<>'read committed' then
  raise exception 'contact unavailable' using errcode='42501';
 end if;
 perform pg_advisory_xact_lock(hashtextextended('contact:'||encode(t,'hex'),0));
 if tg_table_name='presentation_withdrawals' then
  insert into atl_private.contact_holds(request_id,tag) values(new.request_id,t);
 elsif exists(select from atl_private.contact_holds where tag=t) then
  raise exception 'contact unavailable' using errcode='42501';
 end if;
 return new;
end $$;
create trigger hold_contact after insert on atl_private.presentation_withdrawals
 for each row when (new.scope='mailbox') execute function atl_private.guard_contact_write();
create trigger check_reply before insert on atl_private.presentation_replies
 for each row when (new.decision='approve') execute function atl_private.guard_contact_write();
create trigger check_link before insert on atl_private.presentation_handoffs
 for each row execute function atl_private.guard_contact_write();
create trigger check_contact_state before update of state on atl_private.presentation_requests
 for each row when (new.state in ('presentation_ready','contacted')) execute function atl_private.guard_contact_write();
grant create on schema atl_private to atl_contact_guard;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant atl_contact_guard to %I with inherit true, set true granted by %I',current_user,current_user);
 end if;
end $$;
alter function atl_private.link_held(uuid) owner to atl_contact_guard;
alter function atl_private.contact_held(uuid) owner to atl_contact_guard;
alter function atl_private.guard_contact_write() owner to atl_contact_guard;
revoke create on schema atl_private from atl_contact_guard;
revoke all on function atl_private.link_held(uuid),atl_private.contact_held(uuid),atl_private.guard_contact_write() from public;
grant execute on function atl_private.contact_held(uuid) to atl_commercial_executor;
grant execute on function atl_private.link_held(uuid) to atl_handoff_guard;
create policy suppress_handoff on atl_private.presentation_requests as restrictive for select to atl_handoff_guard
 using(not atl_private.link_held(request_id));
create policy suppress_reply on atl_private.presentation_replies as restrictive for select to atl_commercial_executor
 using(not atl_private.contact_held(request_id));
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke atl_contact_guard from %I granted by %I',current_user,current_user);
 end if;
end $$;

create function atl_private.sovereign_hold(rid uuid,v integer,proof uuid)
returns jsonb language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare receipt jsonb;
begin
 receipt:=atl_private.sovereign_transition(rid,v,'withdrawn');
 insert into atl_private.presentation_withdrawals(request_id,version,evidence_id,scope) values(rid,v+1,proof,'mailbox');
 return receipt;
end $$;
revoke all on function atl_private.sovereign_hold(uuid,integer,uuid) from public;
grant execute on function atl_private.sovereign_hold(uuid,integer,uuid) to atl_commercial_executor;
commit;
