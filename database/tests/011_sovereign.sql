-- Disposable fixture. No real contacts.
begin;
insert into atl_private.commercial_founders(user_id) values('30000000-0000-0000-0000-000000000009');
set local role atl_intake_executor;
do $$ declare j jsonb; blocked boolean:=false; begin
 j:=atl_private.sovereign_receive('10000000-0000-4000-8000-000000000009','Sample','Sample Hotel','sample@example.invalid','medium','growth','presentation_contact','request-v1');
 if j->>'persisted' is distinct from 'true' then raise exception 'receipt mismatch'; end if;
 perform atl_private.sovereign_receive('10000000-0000-4000-8000-000000000009','Sample','Sample Hotel','sample@example.invalid','medium','growth','presentation_contact','request-v1');
 begin perform atl_private.sovereign_receive('10000000-0000-4000-8000-000000000009','Other','Sample Hotel','sample@example.invalid','medium','growth','presentation_contact','request-v1'); exception when raise_exception then if sqlerrm<>'request conflict' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'idempotency conflict accepted'; end if;
 blocked:=false;
 begin perform count(*) from atl_private.presentation_requests; exception when insufficient_privilege then blocked:=true; end;
 if not blocked then raise exception 'intake read permitted'; end if;
end $$;
reset role;
set local role atl_commercial_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000008',true);
do $$ declare blocked boolean:=false; begin
 begin perform atl_private.sovereign_list(); exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'nonfounder read permitted'; end if;
end $$;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000009',true);
do $$ declare rid uuid:='10000000-0000-4000-8000-000000000009'; j jsonb; blocked boolean:=false; begin
 j:=atl_private.sovereign_list();
 if jsonb_array_length(j)<>1 or (j->0 ? 'email') then raise exception 'list projection mismatch'; end if;
 perform atl_private.sovereign_transition(rid,1,'qualified');
 begin perform atl_private.sovereign_transition(rid,1,'presentation_ready'); exception when raise_exception then if sqlerrm<>'version conflict' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'stale version accepted'; end if;
 perform atl_private.sovereign_withdraw(rid,2,gen_random_uuid());
 if jsonb_array_length(atl_private.sovereign_list())<>0 then raise exception 'withdrawn still visible'; end if;
 if (select count(*) from atl_private.presentation_events where request_id=rid)<>2 then raise exception 'event mismatch'; end if;
end $$;
reset role;
rollback;
