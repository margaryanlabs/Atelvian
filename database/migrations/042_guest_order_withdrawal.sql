-- Reuse the stay and order locks. Only the guest cancellation flag is writable.
begin;
alter table atl_private.service_orders add column guest_cancelled boolean not null default false,
 add check(not guest_cancelled or status='cancelled');
grant update(guest_cancelled) on atl_private.service_orders to atl_identity_executor;
create policy guest_pending_order on atl_private.service_orders for update to atl_identity_executor
 using(status='requested' and atl_private.flow_guest_scope(stay_id) and exists(
  select from atl_private.stays s where s.id=stay_id and s.state='active' and s.ends_at>clock_timestamp()))
 with check(guest_cancelled and status='cancelled' and atl_private.flow_guest_scope(stay_id));

create function atl_private.mark_guest_withdrawal() returns trigger
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
begin
 if old.guest_cancelled or not new.guest_cancelled or old.status<>'requested'
  or current_user<>'atl_identity_executor' then raise exception 'order conflict'; end if;
 new.status:='cancelled';
 new.version:=old.version+1;
 new.updated_at:=clock_timestamp();
 return new;
end $$;
revoke all on function atl_private.mark_guest_withdrawal() from public;
create trigger guest_withdrawal before update of guest_cancelled on atl_private.service_orders
 for each row execute function atl_private.mark_guest_withdrawal();

create function atl_private.withdraw_order(h text,item uuid,expected integer) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare sid uuid; rev integer; placed timestamptz; receipt_page integer;
begin
 if h is null or h !~ '^[0-9a-f]{64}$' then raise exception 'access denied'; end if;
 perform set_config('atelvian.guest_hash',h,true);
 sid:=(atl_private.vault_resolve_guest(h)->>'stayId')::uuid;
 if sid is null then raise exception 'access denied'; end if;
 perform pg_advisory_xact_lock(hashtextextended('stay:'||sid::text,0));
 perform 1 from atl_private.stays where id=sid and state='active' and ends_at>clock_timestamp() for update;
 if not found or not atl_private.flow_guest_scope(sid) then raise exception 'access denied'; end if;
 update atl_private.service_orders set guest_cancelled=true
  where id=item and stay_id=sid and version=expected and status='requested'
  returning version,created_at into rev,placed;
 if not found then raise exception 'order conflict'; end if;
 -- The guest just made this decision. Keep it out of unread hotel responses.
 insert into atl_private.order_reads(order_id,revision) values(item,rev);
 select 1+count(*)/12 into receipt_page from atl_private.service_orders
  where stay_id=sid and status not in ('requested','accepted')
   and (created_at>placed or (created_at=placed and id<item));
 return jsonb_build_object('page',receipt_page);
end $$;
revoke all on function atl_private.withdraw_order(text,uuid,integer) from public;
grant execute on function atl_private.withdraw_order(text,uuid,integer) to atl_identity_executor;
commit;
