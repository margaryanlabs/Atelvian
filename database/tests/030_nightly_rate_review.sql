-- Privileged disposable cluster only. All fixture data rolled back.
begin;
insert into atl_private.organizations(id,name) values('10000000-0000-0000-0000-000000000001','A');
insert into atl_private.properties(id,org_id,name,city,country,currency,timezone,locale,room_count) values('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','A','Test','GE','GEL','UTC','en',2);
insert into atl_private.memberships(org_id,user_id,role,property_id) values
 ('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','manager','20000000-0000-0000-0000-000000000001'),
 ('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000002','reception','20000000-0000-0000-0000-000000000001');
insert into atl_private.room_types(id,org_id,property_id,name,capacity,base_rate) values
 ('40000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','Double',2,10000);
set local role atl_operations_executor;
do $$
declare p uuid:='20000000-0000-0000-0000-000000000001'; t uuid:='40000000-0000-0000-0000-000000000001';
 a date:=current_date+2; old_quote jsonb; next_quote jsonb; initial bigint[]:=array[10000,10000];
begin
 perform set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000002',true);
 begin
  perform atl_private.continuum_rate_window(p,t,a,a+2,'GEL',initial,13200);
  raise exception 'reception edited rates';
 exception when raise_exception then if sqlerrm<>'invalid rate review' then raise; end if; end;
 perform set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
 old_quote:=atl_private.continuum_request(p,t,a,a+3,1,'prior','walk_in');
 perform atl_private.continuum_set_rate(p,t,a+1,10200);
 if atl_private.continuum_rate_window(p,t,a,a+2,'GEL',initial,13200) then raise exception 'lost concurrent change'; end if;
 if exists(select 1 from atl_private.nightly_rates where night=a) then raise exception 'partial change'; end if;
 if not atl_private.continuum_rate_window(p,t,a,a+2,'GEL',array[10000,10200]::bigint[],13200) then raise exception 'window failed'; end if;
 if atl_private.continuum_rate_window(p,t,a,a+2,'GEL',array[10000,10200]::bigint[],13200) then raise exception 'replay'; end if;
 next_quote:=atl_private.continuum_request(p,t,a,a+3,1,'next','direct_phone');
 if (next_quote->>'total')::int<>36400 or (old_quote->>'total')::int<>30000
  or (atl_private.continuum_request(p,t,a,a+3,1,'prior','walk_in')->'quote') is distinct from (old_quote->'quote')
 then raise exception 'incorrect quote'; end if;
end $$;
reset role;
do $$ begin
 if (select count(*) from atl_private.audit_events where action='room.rates_changed')<>1 then raise exception 'missing or duplicate audit'; end if;
end $$;
rollback;
