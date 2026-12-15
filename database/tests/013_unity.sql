-- Disposable only; reuse the 007 flow fixture pattern.
begin;
insert into atl_private.organizations(id,name) values('10000000-0000-0000-0000-000000000001','Unity');
insert into atl_private.properties(id,org_id,name,city,country,currency,timezone,locale,room_count) values('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','Unity','Test','GE','GEL','UTC','en',2);
insert into atl_private.memberships(org_id,user_id,role,property_id) values
 ('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','owner',null),
 ('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000002','housekeeping','20000000-0000-0000-0000-000000000001');
set local role atl_operations_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare j jsonb; begin
 j:=atl_private.unity_team('20000000-0000-0000-0000-000000000001');
 if j->>'scope' is distinct from 'property' or jsonb_array_length(j->'workers')<>1 then raise exception 'management projection mismatch'; end if;
end $$;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000002',true);
do $$ declare j jsonb; begin
 j:=atl_private.unity_team('20000000-0000-0000-0000-000000000001');
 if j->>'scope' is distinct from 'assigned_tasks' or jsonb_array_length(j->'workers')<>0 then raise exception 'worker projection mismatch'; end if;
end $$;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000003',true);
do $$ declare blocked boolean:=false; begin
 begin perform atl_private.unity_team('20000000-0000-0000-0000-000000000001'); exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'tenant leak'; end if;
end $$;
reset role;
rollback;
