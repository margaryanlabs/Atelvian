-- Disposable cluster only.
begin;
insert into atl_private.organizations(id,name) values('10000000-0000-0000-0000-000000000001','A');
insert into atl_private.properties(id,org_id,name,city,country,currency,timezone,locale,room_count) values('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','A','Test','GE','GEL','UTC','en',1);
insert into atl_private.memberships(org_id,user_id,role) values('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','owner');
set local role atl_operations_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001'; t uuid; rm uuid; b uuid; j jsonb; a date:=(now() at time zone 'UTC')::date+1; blocked boolean:=false; begin
 t:=(atl_private.continuum_add_type(p,'Double',2,10000)->>'id')::uuid;
 rm:=(atl_private.continuum_add_room(p,t,'204')->>'id')::uuid;
 begin perform atl_private.continuum_add_room(p,t,'205'); exception when raise_exception then if sqlerrm<>'inventory limit' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'room limit failed'; end if;
 perform atl_private.continuum_inspect(p,rm,1);
 perform atl_private.continuum_set_rate(p,t,a+1,15000);
 j:=atl_private.continuum_request(p,t,a,a+2,2,'req1','direct_website'); b:=(j->>'id')::uuid;
 if (j->>'total')::bigint<>25000 then raise exception 'quote mismatch'; end if;
 perform atl_private.continuum_set_rate(p,t,a+1,18000);
 j:=atl_private.continuum_request(p,t,a,a+2,2,'req1','direct_website');
 if (j->>'id')::uuid is distinct from b or (j->>'total')::bigint<>25000 or not (j->>'replayed')::boolean then raise exception 'replay failed'; end if;
 if atl_private.confirm_reservation(p,b,1) is distinct from rm then raise exception 'allocation failed'; end if;
 if jsonb_array_length(atl_private.continuum_list(p))<>1 then raise exception 'ledger mismatch'; end if;
 perform set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000002',true);
 blocked:=false;
 begin perform atl_private.continuum_list(p); exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'tenant leak'; end if;
end $$;
reset role;
rollback;
