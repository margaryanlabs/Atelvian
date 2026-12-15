-- Run only in a fresh disposable database as a privileged migration/test operator.
-- psql -v ON_ERROR_STOP=1 -f database/tests/001_boundary.sql
begin;
create role atl_cycle011_test nologin nobypassrls;
grant usage on schema atl_private to atl_cycle011_test;
grant select on atl_private.memberships,atl_private.properties,atl_private.room_types,atl_private.rooms,atl_private.reservations,atl_private.room_nights,atl_private.stays to atl_cycle011_test;
grant update on atl_private.reservations to atl_cycle011_test;
grant insert,delete on atl_private.room_nights to atl_cycle011_test;
grant execute on function atl_private.actor_id(),atl_private.has_role(uuid,uuid,text[]),atl_private.confirm_reservation(uuid,uuid,integer),atl_private.cancel_unpaid_reservation(uuid,uuid,integer) to atl_cycle011_test;
insert into atl_private.organizations(id,name) values('10000000-0000-0000-0000-000000000001','A'),('10000000-0000-0000-0000-000000000002','B');
insert into atl_private.properties(id,org_id,name,city,country,currency,timezone,locale,room_count) values
 ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','A','Test','GE','GEL','Asia/Tbilisi','en',1),
 ('20000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000002','B','Test','GE','GEL','Asia/Tbilisi','en',1);
insert into atl_private.memberships(org_id,user_id,role) values('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','owner');
insert into atl_private.room_types(id,org_id,property_id,name,capacity) values('40000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','Double',2);
insert into atl_private.rooms(id,org_id,property_id,room_type_id,label) values('50000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001','204');
insert into atl_private.reservations(id,org_id,property_id,room_type_id,arrival,departure,guests,currency,total,quote) select
 ('60000000-0000-0000-0000-00000000000'||i)::uuid,'10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001','2027-01-01','2027-01-03',2,'GEL',20000,'{}'::jsonb from generate_series(1,2) i;
set local role atl_cycle011_test;
do $$ begin if (select count(*) from atl_private.properties)<>0 then raise exception 'anonymous visibility'; end if; end $$;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare blocked boolean:=false; begin
 if (select count(*) from atl_private.properties)<>1 then raise exception 'tenant isolation failure'; end if;
 begin
  perform atl_private.confirm_reservation('20000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000001',null);
 exception when raise_exception then if sqlerrm<>'version or state conflict' then raise; end if; blocked:=true; end;
 if not blocked or (select count(*) from atl_private.room_nights)<>0 or not exists(select 1 from atl_private.reservations where id='60000000-0000-0000-0000-000000000001' and status='requested' and version=1) then raise exception 'null confirmation mutated state'; end if;
 blocked:=false;
 perform atl_private.confirm_reservation('20000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000001',1);
 begin
  perform atl_private.cancel_unpaid_reservation('20000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000001',null);
 exception when raise_exception then if sqlerrm<>'cannot cancel' then raise; end if; blocked:=true; end;
 if not blocked or (select count(*) from atl_private.room_nights)<>2 or not exists(select 1 from atl_private.reservations where id='60000000-0000-0000-0000-000000000001' and status='confirmed' and version=2) then raise exception 'null cancellation mutated state'; end if;
 blocked:=false;
 if (select count(*) from atl_private.room_nights)<>2 then raise exception 'night count mismatch'; end if;
 begin
  perform atl_private.confirm_reservation('20000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000002',1);
 exception when raise_exception then if sqlerrm<>'inventory conflict' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'overbooking not rejected'; end if;
 perform atl_private.cancel_unpaid_reservation('20000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000001',2);
 perform atl_private.confirm_reservation('20000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000002',1);
 if (select count(*) from atl_private.room_nights)<>2 then raise exception 'reallocation mismatch'; end if;
end $$;
reset role;
rollback;
