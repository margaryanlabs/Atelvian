-- Existing records remain readable. Only the audited writer can change state.
begin;
create role atl_receipt_writer nologin noinherit nobypassrls;
grant usage on schema atl_private to atl_receipt_writer;
grant execute on function atl_private.actor_id(),atl_private.meridian_is_founder() to atl_receipt_writer;
grant select(user_id,enabled) on atl_private.commercial_founders to atl_receipt_writer;
grant select(request_id,state,version),update(state,version,updated_at) on atl_private.presentation_requests to atl_receipt_writer;
grant select,insert on atl_private.presentation_events to atl_receipt_writer;
grant insert on atl_private.presentation_withdrawals to atl_receipt_writer;
alter policy meridian_founder_self on atl_private.commercial_founders to atl_commercial_executor,atl_receipt_writer;
alter policy sovereign_founder_read on atl_private.presentation_requests to atl_commercial_executor,atl_receipt_writer;
alter policy sovereign_founder_update on atl_private.presentation_requests to atl_receipt_writer;
alter policy sovereign_event_read on atl_private.presentation_events to atl_commercial_executor,atl_receipt_writer;
alter policy sovereign_event_insert on atl_private.presentation_events to atl_receipt_writer;
alter policy record_withdrawal on atl_private.presentation_withdrawals to atl_receipt_writer;
revoke update(state,version) on atl_private.presentation_requests from atl_commercial_executor;
revoke insert on atl_private.presentation_events,atl_private.presentation_withdrawals from atl_commercial_executor;
-- Keep SELECT FOR UPDATE available for review and reply serialization only.
create policy receipt_lock on atl_private.presentation_requests for update to atl_commercial_executor
 using(atl_private.meridian_is_founder()) with check(false);

-- Managed PG17 checks EXECUTE at trigger creation. Restore the original role graph immediately.
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant atl_contact_guard to %I with inherit true, set true granted by %I',current_user,current_user);
 end if;
end $$;
create trigger check_qualification before update of state on atl_private.presentation_requests
 for each row when (new.state='qualified') execute function atl_private.guard_contact_write();
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke atl_contact_guard from %I granted by %I',current_user,current_user);
 end if;
end $$;

create function atl_private.receipt_write(rid uuid,v integer,target text,proof uuid,withdrawal_scope text)
returns jsonb language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare current_state text; current_version integer;
begin
 if not atl_private.meridian_is_founder() then raise exception 'access denied'; end if;
 select state,version into current_state,current_version from atl_private.presentation_requests where request_id=rid for update;
 if not found then raise exception 'access denied'; end if;
 if current_version is distinct from v then raise exception 'version conflict'; end if;
 if not coalesce(
  (target='withdrawn' and current_state<>'withdrawn' and proof is not null and withdrawal_scope in ('receipt','mailbox'))
  or (target='closed' and current_state in ('received','qualified','presentation_ready','contacted'))
  or (target='qualified' and current_state='received'),false)
 then
  raise exception 'unsupported receipt decision' using errcode='42501';
 end if;
 update atl_private.presentation_requests set state=target,version=v+1,updated_at=clock_timestamp() where request_id=rid;
 if not found then raise exception 'access denied'; end if;
 insert into atl_private.presentation_events(request_id,version,actor_id,state) values(rid,v+1,atl_private.actor_id(),target);
 if target='withdrawn' then
  insert into atl_private.presentation_withdrawals(request_id,version,evidence_id,scope) values(rid,v+1,proof,withdrawal_scope);
 end if;
 return jsonb_build_object('requestId',rid,'version',v+1,'state',target);
end $$;
revoke all on function atl_private.receipt_write(uuid,integer,text,uuid,text) from public;
grant execute on function atl_private.receipt_write(uuid,integer,text,uuid,text) to atl_receipt_writer;
create or replace function atl_private.sovereign_transition(rid uuid,v integer,next_state text)
returns jsonb language sql security definer set search_path=pg_catalog,atl_private as $$
 select atl_private.receipt_write(rid,v,next_state,null,null)
$$;
create or replace function atl_private.sovereign_withdraw(rid uuid,v integer,proof uuid)
returns jsonb language sql security definer set search_path=pg_catalog,atl_private as $$
 select atl_private.receipt_write(rid,v,'withdrawn',proof,'receipt')
$$;
create or replace function atl_private.sovereign_hold(rid uuid,v integer,proof uuid)
returns jsonb language sql security definer set search_path=pg_catalog,atl_private as $$
 select atl_private.receipt_write(rid,v,'withdrawn',proof,'mailbox')
$$;
grant create on schema atl_private to atl_receipt_writer;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant atl_receipt_writer to %I with inherit true, set true granted by %I',current_user,current_user);
 end if;
end $$;
alter function atl_private.sovereign_transition(uuid,integer,text) owner to atl_receipt_writer;
alter function atl_private.sovereign_withdraw(uuid,integer,uuid) owner to atl_receipt_writer;
alter function atl_private.sovereign_hold(uuid,integer,uuid) owner to atl_receipt_writer;
revoke create on schema atl_private from atl_receipt_writer;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke atl_receipt_writer from %I granted by %I',current_user,current_user);
 end if;
end $$;
commit;
