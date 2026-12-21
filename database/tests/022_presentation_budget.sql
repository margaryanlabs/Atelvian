begin;
set local role atl_intake_executor;
do $$ begin
 begin perform atl_private.presentation_attempt(1); raise exception 'intake borrowed rate privileges'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role atl_budget_executor;
do $$ begin
 begin perform count(*) from atl_private.presentation_requests; raise exception 'budget read lead'; exception when insufficient_privilege then null; end;
 begin perform atl_private.staging_allow_attempt('login'); raise exception 'budget altered login'; exception when insufficient_privilege then null; end;
 if atl_private.presentation_attempt(null) or atl_private.presentation_attempt(-1) or atl_private.presentation_attempt(0)
  then raise exception 'invalid limit accepted'; end if;
 if not atl_private.presentation_attempt(2) then raise exception 'initial attempt denied'; end if;
 update atl_private.presentation_budget set minute_start=now()+interval '1 day';
 if atl_private.presentation_attempt(2) then raise exception 'clock rollback'; end if;
 update atl_private.presentation_budget set minute_start=now()-interval '1 day';
 if not atl_private.presentation_attempt(1) then raise exception 'new window denied'; end if;
 if not exists(select from atl_private.presentation_budget where used=1 and capacity=1) then raise exception 'bad reset'; end if;
 begin delete from atl_private.presentation_budget; raise exception 'deletion'; exception when insufficient_privilege then null; end;
end $$;
rollback;
