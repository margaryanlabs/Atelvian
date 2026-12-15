-- SOVEREIGN: presentation intake only; no billing, outreach or tenant access.
begin;
create role atl_intake_executor nologin noinherit nobypassrls;
create role atl_intake_writer nologin noinherit nobypassrls;
-- Temporary managed-PostgreSQL migration administrator membership only.
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant %I to %I with inherit true, set true granted by %I','atl_intake_writer',current_user,current_user);
 end if;
end $$;
grant usage on schema atl_private to atl_intake_executor,atl_intake_writer;
create table atl_private.presentation_requests(
 request_id uuid primary key,
 contact_name text not null check(length(trim(contact_name)) between 1 and 100 and contact_name !~ '[[:cntrl:]]'),
 hotel_name text not null check(length(trim(hotel_name)) between 1 and 160 and hotel_name !~ '[[:cntrl:]]'),
 email text not null check(length(email) between 3 and 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' and email !~ '[[:cntrl:]]'),
 size text not null check(size in ('small','medium','large','custom')),
 goal text not null check(goal in ('bookings','design','guest','growth')),
 consent_scope text not null check(consent_scope='presentation_contact'),
 privacy_version text not null check(privacy_version='request-v1'),
 state text not null default 'received' check(state in ('received','qualified','presentation_ready','contacted','closed','withdrawn')),
 version integer not null default 1 check(version>=1),
 received_at timestamptz not null default clock_timestamp(),
 updated_at timestamptz not null default clock_timestamp()
);
create table atl_private.presentation_events(
 request_id uuid not null references atl_private.presentation_requests(request_id),
 version integer not null, actor_id uuid not null, state text not null,
 created_at timestamptz not null default clock_timestamp(), primary key(request_id,version)
);
alter table atl_private.presentation_requests enable row level security;
alter table atl_private.presentation_requests force row level security;
alter table atl_private.presentation_events enable row level security;
alter table atl_private.presentation_events force row level security;
revoke all on atl_private.presentation_requests,atl_private.presentation_events from public;
grant select,insert on atl_private.presentation_requests to atl_intake_writer;
create policy sovereign_intake_insert on atl_private.presentation_requests for insert to atl_intake_writer with check(state='received' and version=1);
create policy sovereign_intake_read on atl_private.presentation_requests for select to atl_intake_writer using(true);
grant select on atl_private.presentation_requests,atl_private.presentation_events to atl_commercial_executor;
grant update(state,version,updated_at) on atl_private.presentation_requests to atl_commercial_executor;
grant insert on atl_private.presentation_events to atl_commercial_executor;
create policy sovereign_founder_read on atl_private.presentation_requests for select to atl_commercial_executor using(atl_private.meridian_is_founder());
create policy sovereign_founder_update on atl_private.presentation_requests for update to atl_commercial_executor using(atl_private.meridian_is_founder()) with check(atl_private.meridian_is_founder());
create policy sovereign_event_read on atl_private.presentation_events for select to atl_commercial_executor using(atl_private.meridian_is_founder());
create policy sovereign_event_insert on atl_private.presentation_events for insert to atl_commercial_executor with check(atl_private.meridian_is_founder() and actor_id=atl_private.actor_id());
-- The intake executor can only invoke this receipt function, cannot enumerate PII.
-- Writer is a distinct NOLOGIN owner of the function, not the table.
create function atl_private.sovereign_receive(rid uuid,n text,h text,em text,sz text,g text,consent text,pv text)
returns jsonb language plpgsql security definer set search_path=pg_catalog,atl_private as $$
declare old atl_private.presentation_requests%rowtype;
begin
 if rid is null or n is null or h is null or em is null or sz is null or g is null or consent is distinct from 'presentation_contact' or pv is distinct from 'request-v1' then raise exception 'invalid request'; end if;
 perform pg_advisory_xact_lock(hashtextextended('presentation:'||rid::text,0));
 select * into old from atl_private.presentation_requests where request_id=rid;
 if found then
  if old.state='withdrawn' or (old.contact_name,old.hotel_name,old.email,old.size,old.goal,old.consent_scope,old.privacy_version) is distinct from (trim(n),trim(h),lower(trim(em)),sz,g,consent,pv) then raise exception 'request conflict'; end if;
 else
  insert into atl_private.presentation_requests(request_id,contact_name,hotel_name,email,size,goal,consent_scope,privacy_version) values(rid,trim(n),trim(h),lower(trim(em)),sz,g,consent,pv);
 end if;
 return jsonb_build_object('persisted',true,'requestId',rid);
end $$;
grant create on schema atl_private to atl_intake_writer;
alter function atl_private.sovereign_receive(uuid,text,text,text,text,text,text,text) owner to atl_intake_writer;
revoke create on schema atl_private from atl_intake_writer;
revoke all on function atl_private.sovereign_receive(uuid,text,text,text,text,text,text,text) from public;
grant execute on function atl_private.sovereign_receive(uuid,text,text,text,text,text,text,text) to atl_intake_executor;
-- Founder scope is independent of hotel membership. No contact information in list projection.
create function atl_private.sovereign_list() returns jsonb language plpgsql stable security invoker set search_path=pg_catalog,atl_private as $$
begin
 if not atl_private.meridian_is_founder() then raise exception 'access denied'; end if;
 return coalesce((select jsonb_agg(to_jsonb(q) order by q.received_at desc,q.request_id) from (select request_id,hotel_name,size,goal,state,version,received_at from atl_private.presentation_requests where state<>'withdrawn' order by received_at desc,request_id limit 200) q),'[]'::jsonb);
end $$;
create function atl_private.sovereign_transition(rid uuid,v integer,next_state text) returns jsonb language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare r atl_private.presentation_requests%rowtype;
begin
 if not atl_private.meridian_is_founder() then raise exception 'access denied'; end if;
 select * into r from atl_private.presentation_requests where request_id=rid for update;
 if not found then raise exception 'access denied'; end if;
 if r.version is distinct from v then raise exception 'version conflict'; end if;
 if next_state is null or not coalesce(next_state=any(case r.state when 'received' then array['qualified','closed','withdrawn'] when 'qualified' then array['presentation_ready','closed','withdrawn'] when 'presentation_ready' then array['contacted','closed','withdrawn'] when 'contacted' then array['closed','withdrawn'] when 'closed' then array['withdrawn'] else array[]::text[] end),false) then raise exception 'invalid transition'; end if;
 update atl_private.presentation_requests set state=next_state,version=version+1,updated_at=clock_timestamp() where request_id=rid returning * into r;
 insert into atl_private.presentation_events(request_id,version,actor_id,state) values(rid,r.version,atl_private.actor_id(),r.state);
 return jsonb_build_object('requestId',rid,'version',r.version,'state',r.state);
end $$;
revoke all on function atl_private.sovereign_list(),atl_private.sovereign_transition(uuid,integer,text) from public;
grant execute on function atl_private.sovereign_list(),atl_private.sovereign_transition(uuid,integer,text) to atl_commercial_executor;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke %I from %I granted by %I','atl_intake_writer',current_user,current_user);
 end if;
end $$;
commit;
