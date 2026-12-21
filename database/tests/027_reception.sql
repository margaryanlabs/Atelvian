-- Privileged disposable fixture only. Role created by 006; no login credentials.
begin;
insert into atl_private.organizations(id,name) values('10000000-0000-0000-0000-000000000001','A');
insert into atl_private.properties(id,org_id,name,city,country,currency,timezone,locale,room_count) values('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','A','Test','GE','GEL','UTC','en',1);
insert into atl_private.memberships(org_id,user_id,role) values('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','owner');
insert into atl_private.room_types(id,org_id,property_id,name,capacity) values('40000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','Double',2);
insert into atl_private.rooms(id,org_id,property_id,room_type_id,label,readiness) values('50000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001','204','occupied');
insert into atl_private.reservations(id,org_id,property_id,room_type_id,arrival,departure,guests,currency,total,quote,status) values('60000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001',current_date,current_date+1,2,'GEL',20000,'{}','confirmed');
insert into atl_private.stays(id,org_id,property_id,room_id,reservation_id,ends_at) values('70000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000001',now()+interval '1 hour');
insert into atl_private.memberships(org_id,property_id,user_id,role)
 select org_id,id,'30000000-0000-0000-0000-000000000002','reception' from atl_private.properties;
set local role atl_identity_executor;
set local atelvian.actor_id='30000000-0000-0000-0000-000000000002';
do $$
declare p uuid:='20000000-0000-0000-0000-000000000001'; s uuid:='70000000-0000-0000-0000-000000000001'; last_id uuid;
begin
 if has_table_privilege('atl_operations_executor','atl_private.stay_pairings','SELECT')
 or has_function_privilege('atl_operations_executor','atl_private.vault_pairing_redeem(uuid,text,text)','EXECUTE')
 then raise exception 'pairing boundary lost'; end if;
 perform atl_private.vault_issue_guest(p,s,repeat('a',64));
 perform atl_private.vault_pairing_issue(p,s,repeat('b',64),null);
 if atl_private.vault_resolve_guest(repeat('a',64)) is null or atl_private.vault_resolve_guest(repeat('b',64)) is not null
 then raise exception 'premature rotation'; end if;
 begin
  perform atl_private.vault_pairing_redeem(gen_random_uuid(),repeat('b',64),repeat('c',64));
  raise exception 'foreign redemption';
 exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
 perform atl_private.vault_pairing_redeem(p,repeat('b',64),repeat('c',64));
 if atl_private.vault_resolve_guest(repeat('a',64)) is not null or atl_private.vault_resolve_guest(repeat('c',64)) is null
 then raise exception 'redemption did not rotate'; end if;
 begin
  perform atl_private.vault_pairing_redeem(p,repeat('b',64),repeat('e',64));
  raise exception 'replay accepted';
 exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
 select id into last_id from atl_private.stay_pairings where code_hash=repeat('b',64);
 perform atl_private.vault_pairing_issue(p,s,repeat('d',64),last_id);
 perform atl_private.vault_revoke_guest(p,s);
 if exists(select 1 from atl_private.stay_pairings where code_hash=repeat('d',64) and cancelled_at is null)
 or atl_private.vault_resolve_guest(repeat('c',64)) is not null then raise exception 'revoke failed'; end if;
 select id into last_id from atl_private.stay_pairings where code_hash=repeat('d',64);
 perform atl_private.vault_pairing_issue(p,s,repeat('e',64),last_id);
end $$;
reset role;
update atl_private.memberships set revoked_at=now() where role='reception';
set local role atl_identity_executor;
do $$ begin
 perform atl_private.vault_pairing_redeem('20000000-0000-0000-0000-000000000001',repeat('e',64),repeat('f',64));
 raise exception 'revoked issuer accepted';
exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end $$;
reset role;
update atl_private.memberships set revoked_at=null where role='reception';
update atl_private.stay_pairings set issued_at=now()-interval '6 minutes',expires_at=now()-interval '1 minute' where code_hash=repeat('e',64);
set local role atl_identity_executor;
do $$ begin
 perform atl_private.vault_pairing_redeem('20000000-0000-0000-0000-000000000001',repeat('e',64),repeat('f',64));
 raise exception 'expired code accepted';
exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end $$;
reset role;
rollback;
