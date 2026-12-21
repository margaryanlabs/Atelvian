begin;
insert into atl_private.commercial_founders(user_id) values('30000000-0000-0000-0000-000000000009');
set local role atl_intake_executor;
do $$ declare i int; begin
 for i in 1..2 loop
  perform atl_private.sovereign_receive(('10000000-0000-4000-8000-00000000000'||i)::uuid,'Owner','Fictional','qa@example.invalid','small','design','presentation_contact','request-v1');
 end loop;
end $$;
reset role;
set local role atl_commercial_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000008',true);
do $$ declare a uuid:='10000000-0000-4000-8000-000000000001'; b uuid:='10000000-0000-4000-8000-000000000002'; proof uuid:=gen_random_uuid(); begin
 begin perform atl_private.sovereign_withdraw(a,1,proof);
  raise exception 'non-founder'; exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
 perform set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000009',true);
 perform atl_private.sovereign_withdraw(a,1,proof);
 begin perform atl_private.sovereign_withdraw(b,1,proof); raise exception 'reused evidence'; exception when unique_violation then null; end;
 if not exists(select from atl_private.presentation_requests where request_id=b and version=1 and state='received')
  or exists(select from atl_private.presentation_events where request_id=b) then raise exception 'non-atomic'; end if;
 begin perform count(*) from atl_private.presentation_withdrawals; raise exception 'read proof'; exception when insufficient_privilege then null; end;
 begin perform atl_private.clear_withdrawn_contact(a,2,gen_random_uuid()); raise exception 'founder cleared'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role atl_privacy_executor;
do $$ declare a uuid:='10000000-0000-4000-8000-000000000001'; b uuid:='10000000-0000-4000-8000-000000000002'; proof uuid:=gen_random_uuid(); begin
 begin perform count(*) from atl_private.presentation_requests; raise exception 'custodian read'; exception when insufficient_privilege then null; end;
 if atl_private.clear_withdrawn_contact(a,1,proof) then raise exception 'wrong version'; end if;
 if atl_private.clear_withdrawn_contact(b,1,proof) then raise exception 'still open'; end if;
 begin perform atl_private.clear_withdrawn_contact(a,2,null); raise exception 'no authority'; exception when check_violation then null; end;
 if not atl_private.clear_withdrawn_contact(a,2,proof) then raise exception 'no clearance'; end if;
 if atl_private.clear_withdrawn_contact(a,2,gen_random_uuid()) then raise exception 'replay'; end if;
end $$;
reset role;
set local role atl_intake_executor;
do $$ begin
 begin perform atl_private.sovereign_receive('10000000-0000-4000-8000-000000000001','Owner','Fictional','qa@example.invalid','small','design','presentation_contact','request-v1');
  raise exception 'reactivated'; exception when raise_exception then if sqlerrm<>'request conflict' then raise; end if; end;
end $$;
reset role;
do $$ begin
 if not exists(select from atl_private.presentation_requests r join atl_private.presentation_withdrawals w using(request_id,version)
  where r.request_id='10000000-0000-4000-8000-000000000001' and r.email is null and r.hotel_name is null and r.contact_name is null
   and r.cleared_at is not null and r.cleared_by=session_user and r.state='withdrawn' and r.version=2)
 then raise exception 'missing audit'; end if;
end $$;
rollback;
