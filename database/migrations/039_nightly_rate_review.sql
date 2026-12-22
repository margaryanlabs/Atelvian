-- Manager review of a continuous stay window. Share the booking category lock.
begin;
create policy nightly_rates_log on atl_private.audit_events for insert to atl_operations_executor
 with check(actor_id=atl_private.actor_id() and action='room.rates_changed' and
  atl_private.has_role(org_id,property_id,array['owner','manager']));

create function atl_private.continuum_rate_window(p uuid,t uuid,a date,d date,cur text,expected bigint[],price bigint)
returns boolean language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; base bigint; current_rates bigint[]; i integer;
begin
 select rt.org_id,rt.base_rate into o,base from atl_private.room_types rt
 join atl_private.properties h on h.id=rt.property_id
 where rt.property_id=p and rt.id=t and h.currency=cur and a>=(now() at time zone h.timezone)::date
 and atl_private.has_role(rt.org_id,p,array['owner','manager']);
 if not found or d is null or d-a not between 1 and 90 or price is null or price not between 0 and 100000000
  or cardinality(expected) is distinct from d-a then raise exception 'invalid rate review'; end if;
 perform pg_advisory_xact_lock(hashtextextended(t::text,0));
 select array_agg(coalesce(n.amount,base) order by days.offset_day) into current_rates
 from generate_series(0,d-a-1) as days(offset_day)
 left join atl_private.nightly_rates n on n.room_type_id=t and n.night=a+days.offset_day;
 if current_rates is distinct from expected or price=all(current_rates) then return false; end if;
 for i in 1..d-a loop
  if current_rates[i]<>price then perform atl_private.continuum_set_rate(p,t,a+(i-1),price); end if;
 end loop;
 insert into atl_private.audit_events(org_id,property_id,actor_id,action)
 values(o,p,atl_private.actor_id(),'room.rates_changed');
 return true;
end $$;
revoke all on function atl_private.continuum_rate_window(uuid,uuid,date,date,text,bigint[],bigint) from public;
grant execute on function atl_private.continuum_rate_window(uuid,uuid,date,date,text,bigint[],bigint) to atl_operations_executor;
commit;
