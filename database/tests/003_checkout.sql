-- Fresh disposable database; fixture rolls back. Seed an already elapsed stay.
begin;
create role atl_cycle022_test nologin nobypassrls;
grant usage on schema atl_private to atl_cycle022_test;
grant select on atl_private.memberships,atl_private.properties,atl_private.room_types,atl_private.rooms,atl_private.reservations,atl_private.stays,atl_private.service_tasks to atl_cycle022_test;
grant update on atl_private.rooms,atl_private.reservations,atl_private.stays,atl_private.service_tasks to atl_cycle022_test;
grant insert on atl_private.service_tasks to atl_cycle022_test;
grant execute on function atl_private.actor_id(),atl_private.has_role(uuid,uuid,text[]),atl_private.check_out_reserved_room(uuid,uuid,integer) to atl_cycle022_test;
insert into atl_private.organizations(id,name) values('10000000-0000-0000-0000-000000000001','A');
insert into atl_private.properties(id,org_id,name,city,country,currency,timezone,locale,room_count) values('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','A','Test','GE','GEL','UTC','en',1);
insert into atl_private.memberships(org_id,user_id,role) values('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','owner');
insert into atl_private.room_types(id,org_id,property_id,name,capacity) values('40000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','Double',2);
insert into atl_private.rooms(id,org_id,property_id,room_type_id,label,readiness,version) values('50000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001','204','occupied',3);
insert into atl_private.reservations(id,org_id,property_id,room_type_id,arrival,departure,guests,currency,total,quote,status,version) values('60000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001',(now() at time zone 'UTC')::date-1,(now() at time zone 'UTC')::date,2,'GEL',20000,'{}','confirmed',2);
insert into atl_private.stays(id,org_id,property_id,room_id,reservation_id,ends_at,checked_in_at,dnd) values('70000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000001',now()-interval '1 hour',now()-interval '1 day',true);
insert into atl_private.service_tasks(org_id,property_id,room_id,stay_id,kind) select '10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000001','70000000-0000-0000-0000-000000000001',k from unnest(array['maintenance','towels']) k;
-- Simulate a stale-but-unrevoked capability for the elapsed stay.
insert into atl_private.stay_access(token_hash,org_id,property_id,stay_id,expires_at)
 values(repeat('e',64),'10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','70000000-0000-0000-0000-000000000001',now()+interval '1 hour');
set local role atl_identity_executor;
select set_config('atelvian.guest_hash',repeat('e',64),true);
do $$ begin
 if atl_private.flow_guest_scope('70000000-0000-0000-0000-000000000001') then raise exception 'elapsed stay scope accepted'; end if;
end $$;
reset role;
set local role atl_cycle022_test;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare j jsonb; blocked boolean:=false; begin
 begin perform atl_private.check_out_reserved_room('20000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000001',2); exception when raise_exception then if sqlerrm<>'room conflict' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'stale checkout accepted'; end if;
 j:=atl_private.check_out_reserved_room('20000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000001',3);
 if (j->>'outstanding')::bigint<>20000 then raise exception 'outstanding lost'; end if;
 if not exists(select 1 from atl_private.rooms where readiness='dirty' and version=4) then raise exception 'room not dirty'; end if;
 if not exists(select 1 from atl_private.stays where state='checked_out' and not dnd and checked_out_at is not null) then raise exception 'stay not closed'; end if;
 if not exists(select 1 from atl_private.reservations where status='completed') then raise exception 'reservation not closed'; end if;
 if not exists(select 1 from atl_private.service_tasks where kind='maintenance' and stay_id is null and status='requested') then raise exception 'maintenance lost'; end if;
 if not exists(select 1 from atl_private.service_tasks where kind='towels' and status='cancelled') then raise exception 'guest task not closed'; end if;
 if not exists(select 1 from atl_private.service_tasks where kind='cleaning' and stay_id is null and status='requested') then raise exception 'turnaround missing'; end if;
end $$;
reset role;
do $$ begin
 if not exists(select 1 from atl_private.stay_access where token_hash=repeat('e',64) and revoked_at is not null) then raise exception 'checkout did not revoke capability'; end if;
end $$;
rollback;
