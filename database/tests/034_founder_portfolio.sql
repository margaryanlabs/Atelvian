-- Disposable privileged database only; no persisted fixtures.
begin;
insert into atl_private.organizations(id,name) values
 ('10000000-0000-0000-0000-000000000001','Portfolio A'),('10000000-0000-0000-0000-000000000002','Portfolio B');
insert into atl_private.properties(id,org_id,name,city,country,currency,timezone,locale,room_count) values
 ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','A','Test','GE','GEL','UTC','en',1),
 ('20000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000002','B','Test','GE','GEL','UTC','en',2);
insert into atl_private.memberships(org_id,user_id,role,property_id) values
 ('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','owner',null);
insert into atl_private.commercial_founders(user_id,enabled) values
 ('30000000-0000-0000-0000-000000000003',true),('30000000-0000-0000-0000-000000000004',false);
set local role atl_commercial_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ begin
 if exists(select id from atl_private.properties) then raise exception 'owner used commercial portfolio'; end if;
end $$;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000003',true);
do $$ begin
 if (select count(id) from atl_private.properties)<>2 then raise exception 'founder portfolio not complete'; end if;
 if has_column_privilege(current_user,'atl_private.properties','org_id','SELECT') or
    has_table_privilege(current_user,'atl_private.properties','UPDATE') or
    has_table_privilege(current_user,'atl_private.reservations','SELECT') or
    has_table_privilege(current_user,'atl_private.stays','SELECT')
 then raise exception 'portfolio granted broad data access'; end if;
end $$;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000004',true);
do $$ begin
 if exists(select id from atl_private.properties) then raise exception 'disabled founder can read portfolio'; end if;
end $$;
reset role;
rollback;
