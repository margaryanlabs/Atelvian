-- Run as part of the disposable verifier. Never use an existing property.
begin;
do $$
declare
 a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); stranger uuid:=gen_random_uuid();
 o uuid:=gen_random_uuid(); p uuid:=gen_random_uuid(); q uuid:=gen_random_uuid();
 typ uuid:=gen_random_uuid(); room uuid:=gen_random_uuid();
 invitation uuid; replacement uuid; r jsonb;
begin
 insert into atl_private.organizations(id,name) values(o,'Fictional group');
 insert into atl_private.properties(id,org_id,name,city,country,currency,timezone,locale,room_count)
 select x,o,'Fictional','Lisbon','PT','EUR','Europe/Lisbon','en',10 from unnest(array[p,q]) x;
 insert into atl_private.memberships(org_id,user_id,role) values(o,a,'owner');
 insert into atl_private.room_types(id,org_id,property_id,name,capacity) values(typ,o,p,'Suite',2);
 insert into atl_private.rooms(id,org_id,property_id,room_type_id,label) values(room,o,p,typ,'1');
 if has_function_privilege('atl_operations_executor','atl_private.hotel_access_v1(text,uuid,uuid,text,text)','execute')
  or has_table_privilege('atl_foundation_executor','atl_private.hotel_invitations','select')
 then raise exception 'excess privilege'; end if;
 set local role atl_foundation_executor;
 perform set_config('atelvian.actor_id',a::text,true);
 begin
  perform atl_private.hotel_access_v1('issue',p,b,'owner',repeat('f',64));
  raise exception 'elevation allowed';
 exception when check_violation then null; end;
 r:=atl_private.hotel_access_v1('issue',p,b,'housekeeping',repeat('a',64));
 invitation:=(r->>'id')::uuid;
 if (atl_private.hotel_access_v1('list',p,null,null,null)::text like '%'||repeat('a',64)||'%')
 then raise exception 'hash exposed'; end if;
 perform set_config('atelvian.actor_id',stranger::text,true);
 begin
  perform atl_private.hotel_access_v1('accept',p,null,'housekeeping',repeat('a',64));
  raise exception 'foreign acceptance';
 exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
 perform set_config('atelvian.actor_id',b::text,true);
 begin
  perform atl_private.hotel_access_v1('accept',q,null,'housekeeping',repeat('a',64));
  raise exception 'property changed';
 exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
 perform atl_private.hotel_access_v1('accept',p,null,'housekeeping',repeat('a',64));
 if not atl_private.has_role(o,p,array['housekeeping']) or atl_private.has_role(o,q,array['housekeeping'])
 then raise exception 'membership scope'; end if;
 reset role;
 insert into atl_private.service_tasks(org_id,property_id,room_id,kind,status,assigned_to)
 values(o,p,room,'cleaning','completed',b);
 set local role atl_foundation_executor;
 perform set_config('atelvian.actor_id',a::text,true);
 perform atl_private.hotel_access_v1('revoke',p,invitation,null,null);
 set local role atl_operations_executor;
 if atl_private.flow_can_assign(o,p,b,'housekeeping') or atl_private.unity_workers(o,p)<>'[]'::jsonb
 then raise exception 'stale directory'; end if;
 perform set_config('atelvian.actor_id',b::text,true);
 if atl_private.has_role(o,p,array['housekeeping']) or exists(select 1 from atl_private.service_tasks where assigned_to=b)
 then raise exception 'revoked task visible'; end if;
 set local role atl_foundation_executor;
 perform set_config('atelvian.actor_id',a::text,true);
 replacement:=(atl_private.hotel_access_v1('issue',p,b,'manager',repeat('b',64))->>'id')::uuid;
 perform set_config('atelvian.actor_id',b::text,true);
 perform atl_private.hotel_access_v1('accept',p,null,'manager',repeat('b',64));
 begin
  perform atl_private.hotel_access_v1('list',p,null,null,null);
  raise exception 'manager could administer grants';
 exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
 perform set_config('atelvian.actor_id',a::text,true);
 begin
  perform atl_private.hotel_access_v1('revoke',p,invitation,null,null);
  raise exception 'stale action revoked replacement';
 exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
 perform atl_private.hotel_access_v1('revoke',p,replacement,null,null);
 invitation:=(atl_private.hotel_access_v1('issue',p,b,'manager',repeat('c',64))->>'id')::uuid;
 perform atl_private.hotel_access_v1('cancel',p,invitation,null,null);
 perform set_config('atelvian.actor_id',b::text,true);
 begin
  perform atl_private.hotel_access_v1('accept',p,null,'manager',repeat('c',64));
  raise exception 'cancelled grant';
 exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
 reset role;
 if (select count(*) from atl_private.audit_events where property_id=p and action like 'access.v1.%')<>8
  or not exists(select 1 from atl_private.service_tasks where assigned_to=b and status='completed')
 then raise exception 'missing audit or task history'; end if;
 insert into atl_private.hotel_invitations(org_id,property_id,issuer,recipient,role,token_hash,issued_at,expires_at)
 values(o,p,a,b,'manager',repeat('d',64),now()-interval '2 hours',now()-interval '1 hour');
 set local role atl_foundation_executor;
 begin
  perform atl_private.hotel_access_v1('accept',p,null,'manager',repeat('d',64));
  raise exception 'expired grant';
 exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
 reset role;
end $$;
rollback;
