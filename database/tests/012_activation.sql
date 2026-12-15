begin;
set local role atl_foundation_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare a jsonb; p uuid; begin
 a:=atl_private.bridge_onboard('activation-fixture',repeat('a',64),'{"name":"Test hotel","city":"Tbilisi","country":"GE","currency":"GEL","timezone":"Asia/Tbilisi","locale":"en","roomCount":2}','{"schemaVersion":2,"collection":"signature","pages":[{"slug":"home","title":"Test","body":"Private draft","layout":"editorial"}]}');
 p:=(a->'property'->>'id')::uuid;
 if jsonb_array_length(atl_private.bridge_projects())<>1 or atl_private.bridge_projects()->0->>'id' is distinct from p::text then raise exception 'project missing'; end if;
 perform set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000002',true);
 if jsonb_array_length(atl_private.bridge_projects())<>0 then raise exception 'tenant leak'; end if;
end $$;
reset role;
rollback;
