-- Privileged disposable cluster only. Roll back fixture and founder registry.
begin;
insert into atl_private.organizations(id,name) values('10000000-0000-0000-0000-000000000001','A');
insert into atl_private.properties(id,org_id,name,city,country,currency,timezone,locale,room_count) values('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','A','Test','GE','GEL','UTC','en',12);
insert into atl_private.memberships(org_id,user_id,role) values('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','owner');
insert into atl_private.commercial_founders(user_id) values('30000000-0000-0000-0000-000000000002');
set local role atl_foundation_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001'; j jsonb; begin
 j:=atl_private.meridian_enroll(p);
 if j->>'plan' is distinct from 'preview' or (j->>'version')::int is distinct from 0 then raise exception 'enrollment mismatch'; end if;
 perform atl_private.meridian_enroll(p);
end $$;
reset role;
set local role atl_commercial_executor;
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001'; blocked boolean:=false; begin
 begin perform atl_private.meridian_assign(p,0,'professional','trial',now()+interval '30 days','fixture'); exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'nonfounder assignment accepted'; end if;
end $$;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000002',true);
select atl_private.meridian_assign('20000000-0000-0000-0000-000000000001',0,'starter','trial',now()+interval '30 days','fixture');
reset role;
set local role atl_operations_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare blocked boolean:=false; begin
 begin perform atl_private.meridian_require('20000000-0000-0000-0000-000000000001','reservations'); exception when raise_exception then if sqlerrm<>'plan room limit exceeded' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'room limit bypass'; end if;
end $$;
reset role;
set local role atl_commercial_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000002',true);
select atl_private.meridian_assign('20000000-0000-0000-0000-000000000001',1,'professional','active',now()+interval '30 days','fixture upgrade');
reset role;
set local role atl_operations_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001'; blocked boolean:=false; begin
 if not atl_private.meridian_require(p,'operations') then raise exception 'professional denied'; end if;
 begin perform atl_private.meridian_require(p,'growth'); exception when raise_exception then if sqlerrm<>'entitlement required' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'feature bypass'; end if;
end $$;
reset role;
set local role atl_commercial_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000002',true);
select atl_private.meridian_assign('20000000-0000-0000-0000-000000000001',2,'professional','suspended',now()+interval '30 days','fixture suspension');
do $$ begin if jsonb_array_length(atl_private.meridian_audit('20000000-0000-0000-0000-000000000001'))<>3 then raise exception 'audit mismatch'; end if; end $$;
reset role;
set local role atl_operations_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare blocked boolean:=false; begin
 begin perform atl_private.meridian_require('20000000-0000-0000-0000-000000000001','reservations'); exception when raise_exception then if sqlerrm<>'entitlement required' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'suspension bypass'; end if;
end $$;
reset role;
rollback;
