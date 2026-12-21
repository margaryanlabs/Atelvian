begin;
set local role atl_foundation_executor;
do $$
declare
 who uuid:=gen_random_uuid(); k text; t timestamptz; seen integer;
begin
 perform set_config('atelvian.actor_id',who::text,true);
 insert into atl_private.prepared_sessions(actor_id) values(who) returning request_key,started_at into k,t;
 if t is null or t>clock_timestamp() then raise exception 'start not measured'; end if;
 begin
  update atl_private.prepared_sessions set started_at=now() where request_key=k;
  raise exception 'editable start';
 exception when insufficient_privilege then null; end;
 begin
  update atl_private.prepared_sessions set finished_at=clock_timestamp(),draft_version=1,review_scope=repeat('a',64)
   where request_key=k;
  raise exception 'finish without project';
 exception when insufficient_privilege then null; end;
 perform set_config('atelvian.actor_id',gen_random_uuid()::text,true);
 select count(*) into seen from atl_private.prepared_sessions where request_key=k;
 if seen<>0 then raise exception 'foreign measurement'; end if;
end $$;
rollback;
