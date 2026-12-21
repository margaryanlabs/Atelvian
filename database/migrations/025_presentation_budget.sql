-- One anonymous, fixed capacity window for the deployment. No client keys.
begin;
create role atl_budget_executor nologin noinherit nobypassrls;
grant usage on schema atl_private to atl_budget_executor;
create table atl_private.presentation_budget(
 singleton boolean primary key default true check(singleton),
 minute_start timestamptz not null,
 capacity integer not null check(capacity>0),
 used integer not null check(used between 1 and capacity)
);
alter table atl_private.presentation_budget enable row level security;
alter table atl_private.presentation_budget force row level security;
revoke all on atl_private.presentation_budget from public;
grant select,insert,update(minute_start,capacity,used) on atl_private.presentation_budget to atl_budget_executor;
create policy presentation_budget_access on atl_private.presentation_budget to atl_budget_executor using(true) with check(true);

create function atl_private.presentation_attempt(maximum integer) returns boolean
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare current_minute timestamptz:=date_bin('1 minute',clock_timestamp(),timestamptz 'epoch');
begin
 if maximum is null or maximum<1 then return false; end if;
 insert into atl_private.presentation_budget as b(minute_start,capacity,used) values(current_minute,maximum,1)
 on conflict(singleton) do update set
  minute_start=excluded.minute_start,capacity=excluded.capacity,
  used=case when b.minute_start<excluded.minute_start then 1 else b.used+1 end
 where b.minute_start<excluded.minute_start or
  (b.minute_start=excluded.minute_start and b.capacity=excluded.capacity and b.used<b.capacity);
 return found;
end $$;
revoke all on function atl_private.presentation_attempt(integer) from public;
grant execute on function atl_private.presentation_attempt(integer) to atl_budget_executor;
commit;
