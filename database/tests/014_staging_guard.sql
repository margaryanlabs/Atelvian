begin;
set local role atl_rate_executor;
do $$ begin
 if atl_private.staging_allow_attempt('unknown') then raise exception 'unknown scope accepted'; end if;
 for i in 1..10 loop
  if not atl_private.staging_allow_attempt('register') then raise exception 'unexpected limit'; end if;
 end loop;
 if atl_private.staging_allow_attempt('register') then raise exception 'limit bypass'; end if;
 if not atl_private.staging_allow_attempt('login') then raise exception 'action isolation failed'; end if;
 update atl_private.staging_rate_buckets set window_start=date_trunc('minute',clock_timestamp())-interval '1 minute' where action='register';
 if not atl_private.staging_allow_attempt('register') then raise exception 'window reset failed'; end if;
end $$;
reset role;
rollback;
