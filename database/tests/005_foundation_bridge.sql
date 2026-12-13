-- Disposable cluster only; rollback all fixture changes.
begin;
set local role atl_foundation_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare a jsonb; b jsonb; p uuid; blocked boolean:=false; dna jsonb:='{"name":"Test","city":"Tbilisi","country":"GE","currency":"GEL","timezone":"Asia/Tbilisi","locale":"en","roomCount":2}'; site jsonb:='{"schemaVersion":2,"collection":"signature","pages":[{"slug":"home","title":"Test","body":"Private draft","layout":"editorial"}]}'; begin
 a:=atl_private.bridge_onboard('req1',repeat('a',64),dna,site);
 p:=(a->'property'->>'id')::uuid;
 if p is null or (a->'draft'->>'version')::integer<>1 then raise exception 'bootstrap failed'; end if;
 b:=atl_private.bridge_onboard('req1',repeat('a',64),dna,site);
 if b->'property'->>'id' is distinct from p::text or not (b->>'replayed')::boolean then raise exception 'replay failed'; end if;
 begin perform atl_private.bridge_onboard('req1',repeat('b',64),dna,site); exception when raise_exception then if sqlerrm<>'request identity conflict' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'conflicting replay accepted'; end if;
 b:=atl_private.bridge_save_draft(p,1,site);
 if (b->>'version')::integer<>2 then raise exception 'version failed'; end if;
 blocked:=false;
 begin perform atl_private.bridge_save_draft(p,1,site); exception when raise_exception then if sqlerrm<>'version conflict' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'stale write accepted'; end if;
 perform set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000002',true);
 if atl_private.bridge_hotel(p) is not null or atl_private.bridge_draft(p,null) is not null then raise exception 'tenant leak'; end if;
end $$;
reset role;
rollback;
