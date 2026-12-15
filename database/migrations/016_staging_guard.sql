-- Isolated staging guard. No user data or IP addresses; bounded global buckets.
begin;
create role atl_rate_executor nologin noinherit nobypassrls;
grant usage on schema atl_private to atl_rate_executor;
create table atl_private.staging_rate_buckets(
 action text primary key check(action in ('login','register','google','callback','guest','logout')),
 window_start timestamptz not null,
 hits integer not null check(hits between 1 and 120)
);
alter table atl_private.staging_rate_buckets enable row level security;
alter table atl_private.staging_rate_buckets force row level security;
revoke all on atl_private.staging_rate_buckets from public;
grant select,insert,update on atl_private.staging_rate_buckets to atl_rate_executor;
create policy staging_rate_scope on atl_private.staging_rate_buckets to atl_rate_executor using(true) with check(true);
create function atl_private.staging_allow_attempt(a text) returns boolean
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare w timestamptz:=date_trunc('minute',clock_timestamp()); cap integer; accepted integer;
begin
 cap:=case a when 'register' then 10 when 'guest' then 30 when 'login' then 30 when 'google' then 30 when 'callback' then 60 when 'logout' then 120 else null end;
 if cap is null then return false; end if;
 insert into atl_private.staging_rate_buckets as b(action,window_start,hits) values(a,w,1)
 on conflict(action) do update set window_start=greatest(b.window_start,excluded.window_start),hits=case when b.window_start<excluded.window_start then 1 else b.hits+1 end
 where b.window_start<excluded.window_start or (b.window_start=excluded.window_start and b.hits<cap)
 returning hits into accepted;
 return accepted is not null;
end $$;
revoke all on function atl_private.staging_allow_attempt(text) from public;
grant execute on function atl_private.staging_allow_attempt(text) to atl_rate_executor;
commit;
