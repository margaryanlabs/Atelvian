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
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000002',true);
select atl_private.meridian_assign('20000000-0000-0000-0000-000000000001',0,'intelligence','active',now()+interval '1 day','QA term');
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001'; j jsonb; begin
 j:=atl_private.meridian_configure(p,0,1,array['operations'],null);
 if j->'features' is distinct from '["website","reservations","growth"]'::jsonb then raise exception 'commerce dependency %',j; end if;
end $$;
reset role;
set local role atl_foundation_executor;
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001'; begin
 if atl_private.meridian_settings(p) is not null then raise exception 'founder read as owner'; end if;
end $$;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001'; j jsonb; begin
 begin perform atl_private.meridian_configure(p,1,1,null,1); raise exception 'wrong layer';
 exception when raise_exception then if sqlerrm<>'unknown revision' then raise; end if; end;
 j:=atl_private.meridian_configure(p,1,1,array['website'],null);
 if j->'features' is distinct from '["reservations"]'::jsonb then raise exception 'growth dependency %',j; end if;
 begin perform atl_private.meridian_configure(p,1,1,null,0); raise exception 'replay';
 exception when raise_exception then if sqlerrm<>'version conflict' then raise; end if; end;
 begin perform atl_private.meridian_configure(p,2,2,null,0); raise exception 'wrong plan';
 exception when raise_exception then if sqlerrm<>'version conflict' then raise; end if; end;
end $$;
reset role;
set local role atl_operations_executor;
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001'; f text; begin
 perform atl_private.meridian_require(p,'reservations');
 foreach f in array array['website','growth','commerce','operations'] loop
  begin perform atl_private.meridian_require(p,f); raise exception 'unexpected feature';
  exception when raise_exception then if sqlerrm<>'entitlement required' then raise; end if; end;
 end loop;
end $$;
reset role;
set local role atl_foundation_executor;
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001'; j jsonb; begin
 j:=atl_private.meridian_configure(p,2,1,null,0);
 if j->'features' is distinct from '["website","reservations","growth"]'::jsonb then raise exception 'lost override'; end if;
 j:=atl_private.meridian_configure(p,3,1,null,2);
 if j->'features' is distinct from '["reservations"]'::jsonb then raise exception 'rollback'; end if;
 if jsonb_array_length(atl_private.meridian_settings(p)->'history')<>4 then raise exception 'missing history'; end if;
end $$;
reset role;
do $$ begin
 if (select count(*) from atl_private.module_events where property_id='20000000-0000-0000-0000-000000000001'
  and plan_version=1 and actor_id is not null)<>4 then raise exception 'audit mismatch'; end if;
end $$;
rollback;
